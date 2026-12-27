import {gearRecipeRefSchema,progressionRecipeRefSchema} from './recipeRef'
import {widgetLayoutSchema,visualQualitySchema,type WidgetLayout} from './dashboardPreferences'
import Dexie, { type Table } from 'dexie'
import { z } from 'zod'
import { targetSchema, targetInputSchema, targetUrgency, targetProgress, remainingTotals, trimReservations, reservationSchema, type Reservation, type Target, type TargetInput, allocateTargets, summarizeQueue } from './planner'
import { parseCatalog, catalogReferenceSchema, type Catalog } from './catalog'
import {catalogDiff,sameCatalog} from './catalogUpdate'
import {collectionCatalogRows} from './collectionCatalog'
import { blankHunter, hunterSchema, remapHunter, type Hunter, ownedSchema, ownedKinds } from './hunter'
import {wikiDatasetSchema,type WikiDataset} from './wikiDataset'
import {makeWikiBundle,sameVisage,type WikiPhoto} from './wikiMedia'
import type {Plan} from './wikiEngine'
import {progressionKey,progressionKind,slotItem} from './buildProgressionIdentity'
import {identityKey} from './resourceIdentity'
import {queueReplenish,conversionIdentity} from './queueReplenish'
import { blankActivity,activitySchema,remapActivity,type Activity } from './activities'

const id=z.string().uuid()
const name=z.string().trim().min(1).max(100)
const time=z.string().datetime()
const qty=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER)
const delta=z.number().int().min(-Number.MAX_SAFE_INTEGER).max(Number.MAX_SAFE_INTEGER)
const kind=z.enum(['currency','material','item'])
const profileSchema=z.object({id,nickname:name,created_at:time,updated_at:time,next_sequence:qty,dashboard_widgets:widgetLayoutSchema.optional()}).strict()
const entitySchema=z.object({id,profile_id:id,original_name:name,kind,created_at:time,status:z.literal('user_provided'),catalog_ref:catalogReferenceSchema.optional(),pinned:z.boolean().optional()}).strict()
const balanceSchema=z.object({profile_id:id,entity_id:id,quantity:qty,updated_at:time}).strict()
const txSchema=z.object({id,profile_id:id,entity_id:id,sequence:qty.min(1),delta,mode:z.enum(['set','add','subtract']),occurred_at:time,reason:z.string().max(300)}).strict()
const preferencesSchema=z.object({id:z.literal('device'),active_profile_id:id.nullable(),locale:z.enum(['id','en']),theme:z.enum(['dark','light','system']),backup_reminder:z.enum(['daily','weekly','monthly','off']).optional(),last_workspace_export:time.optional(),visual_quality:visualQualitySchema.optional()}).strict()
const backupV1=z.object({app:z.literal('avenor-mho-companion'),backup_schema_version:z.literal(1),created_at:time,catalog_version:z.null(),profile:profileSchema,entities:z.array(entitySchema).max(10000),balances:z.array(balanceSchema).max(10000),transactions:z.array(txSchema).max(100000)}).strict()

export type Profile=z.infer<typeof profileSchema>
export type Entity=z.infer<typeof entitySchema>
export type Balance=z.infer<typeof balanceSchema>
export type LedgerEntry=z.infer<typeof txSchema>
export type Preferences=z.infer<typeof preferencesSchema>
const backupV2=backupV1.extend({backup_schema_version:z.literal(2),targets:z.array(targetSchema).max(1000)})
const backupV3=backupV2.extend({backup_schema_version:z.literal(3),hunter:hunterSchema})
const backupV4=backupV3.extend({backup_schema_version:z.literal(4),activity:activitySchema})
const backupV5=backupV4.extend({backup_schema_version:z.literal(5)})
export type Backup=z.infer<typeof backupV5>
export type ResourceKind=z.infer<typeof kind>
export type AdjustmentMode=LedgerEntry['mode']
const batchExistingSchema=z.object({entity_id:id,quantity:qty,expected:z.object({quantity:qty,updated_at:time}).strict().nullable()}).strict()
const batchNewSchema=z.object({name,kind,quantity:qty.nullable(),pinned:z.boolean()}).strict()
const batchSchema=z.object({existing:z.array(batchExistingSchema).max(100),created:z.array(batchNewSchema).max(100)}).strict()
export type BatchRecord=z.infer<typeof batchSchema>
export const resourceNameKey=(label:string,type:ResourceKind)=>identityKey(label,type)
export const defaults:Preferences={id:'device',active_profile_id:null,locale:'id',theme:'dark'}
const now=()=>new Date().toISOString()
const uuid=()=>crypto.randomUUID()

// Unknown balance is undefined, and can only be initialized explicitly via set.
export function calculateBalance(previous:number|undefined,mode:AdjustmentMode,amount:number){
  qty.parse(amount)
  if(previous===undefined&&mode!=='set')throw new Error('UNKNOWN_BALANCE')
  if(previous!==undefined)qty.parse(previous)
  const before=previous??0
  const next=qty.parse(mode==='set'?amount:mode==='add'?before+amount:before-amount)
  return {quantity:next,delta:delta.parse(next-before)}
}

export function parseBackup(input:string):Backup{
  // 20 MiB cap keeps untrusted local input bounded.
  if(new Blob([input]).size>20*1024*1024)throw new Error('BACKUP_TOO_LARGE')
  const raw=JSON.parse(input)
  const legacy=raw?.backup_schema_version===1?{...backupV1.parse(raw),backup_schema_version:2 as const,targets:[]}:raw?.backup_schema_version===2?backupV2.parse(raw):null
  const v3=legacy?{...legacy,backup_schema_version:3 as const,hunter:blankHunter(legacy.profile.id)}:raw?.backup_schema_version===3?backupV3.parse(raw):null
  const v4=v3?{...v3,backup_schema_version:4 as const,activity:blankActivity(v3.profile.id)}:raw?.backup_schema_version===4?backupV4.parse(raw):null
  const b:Backup=v4?{...v4,backup_schema_version:5}:backupV5.parse(raw), pid=b.profile.id
  if(b.hunter.profile_id!==pid||b.activity.profile_id!==pid)throw Error('INVALID_PROFILE')
  const catalogIds=new Set<string>()
  const entities=new Set<string>(),balanceIds=new Set<string>(),txIds=new Set<string>(),sums=new Map<string,number>()
  for(const e of b.entities){
    if(e.profile_id!==pid||entities.has(e.id))throw new Error('INVALID_ENTITY')
    entities.add(e.id)
    if(e.catalog_ref){if(catalogIds.has(e.catalog_ref.id))throw Error('DUPLICATE_CATALOG_RESOURCE');catalogIds.add(e.catalog_ref.id)}
  }
  if(b.profile.next_sequence!==b.transactions.length+1)throw new Error('INVALID_SEQUENCE')
  for(const [i,t] of [...b.transactions].sort((a,c)=>a.sequence-c.sequence).entries()){
    if(t.profile_id!==pid||!entities.has(t.entity_id)||txIds.has(t.id)||t.sequence!==i+1)throw new Error('INVALID_LEDGER')
    txIds.add(t.id)
    const old=sums.get(t.entity_id)
    if(old===undefined&&t.mode!=='set')throw new Error('UNKNOWN_BALANCE')
    if(t.mode==='add'&&t.delta<0||t.mode==='subtract'&&t.delta>0)throw new Error('INVALID_DELTA')
    sums.set(t.entity_id,qty.parse((old??0)+t.delta))
  }
  for(const b1 of b.balances){
    if(b1.profile_id!==pid||!entities.has(b1.entity_id)||balanceIds.has(b1.entity_id)||sums.get(b1.entity_id)!==b1.quantity)throw new Error('BALANCE_MISMATCH')
    balanceIds.add(b1.entity_id)
  }
  if(sums.size!==balanceIds.size)throw new Error('MISSING_BALANCE')
  if(b.activity.farming.some(f=>!entities.has(f.resource_id))||b.activity.offers.some(o=>!b.entities.some(e=>e.id===o.currency_id&&e.kind==='currency')))throw Error('INVALID_ACTIVITY_RESOURCE')
  const targetIds=new Set<string>()
  for(const t of b.targets){
    if(t.profile_id!==pid||targetIds.has(t.id)||t.costs.some(c=>!entities.has(c.entity_id)))throw Error('INVALID_TARGET_REFERENCE')
    targetIds.add(t.id)
  }
  return b
}

export type WorkspaceBackup={app:'avenor-mho-companion';workspace_backup_version:1;created_at:string;profiles:Backup[];catalog:Catalog|null}
export const MAX_WORKSPACE_BACKUP=50*1024*1024
export function parseWorkspaceBackup(input:string):WorkspaceBackup{
  if(new Blob([input]).size>MAX_WORKSPACE_BACKUP)throw Error('WORKSPACE_BACKUP_TOO_LARGE')
  const raw=z.object({app:z.literal('avenor-mho-companion'),workspace_backup_version:z.literal(1),created_at:time,profiles:z.array(z.unknown()).max(50),catalog:z.unknown()}).strict().parse(JSON.parse(input))
  const profiles=raw.profiles.map(p=>parseBackup(JSON.stringify(p)))
  if(new Set(profiles.map(p=>p.profile.id)).size!==profiles.length)throw Error('DUPLICATE_PROFILE')
  const catalog=raw.catalog===null?null:parseCatalog(JSON.stringify(raw.catalog))
  if(!profiles.length&&!catalog)throw Error('EMPTY_WORKSPACE_BACKUP')
  return {...raw,profiles,catalog}
}

export type CatalogHistoryRow={id:string;data:Catalog;installed_at?:string}
const historyIds=['history:1','history:2','history:3'] as const
export type RecoveryRow={id:string;profile_id:string;nickname:string;created_at:string;bytes:number;payload:string}
export class AvenorDB extends Dexie {
  profiles!:Table<Profile,string>
  entities!:Table<Entity,string>
  balances!:Table<Balance,[string,string]>
  ledger!:Table<LedgerEntry,string>
  preferences!:Table<Preferences,string>
  targets!:Table<Target,string>
  catalog!:Table<CatalogHistoryRow,string>
  hunter!:Table<Hunter,string>
  activity!:Table<Activity,string>
  wikiCatalog!:Table<{id:'active';data:WikiDataset;revision?:string},string>
  wikiMedia!:Table<WikiPhoto,string>
  recovery!:Table<RecoveryRow,string>

  constructor(dbName='avenor-personal'){
    super(dbName)
    this.version(1).stores({
      profiles:'id,created_at',
      entities:'id,profile_id,[profile_id+kind]',
      balances:'[profile_id+entity_id],profile_id',
      ledger:'id,profile_id,&[profile_id+sequence],[profile_id+entity_id]',
      preferences:'id'
    })
    this.version(2).stores({targets:'id,profile_id',catalog:'id'})
    this.version(3).stores({hunter:'profile_id'})
    this.version(4).stores({activity:'profile_id'})
    this.version(5).stores({wikiCatalog:'id'})
    this.version(6).stores({wikiMedia:'visage_id'})
    this.version(7).stores({recovery:'id,created_at'})
  }
  async createProfile(nickname:string){
    const date=now(), p=profileSchema.parse({id:uuid(),nickname,created_at:date,updated_at:date,next_sequence:1})
    await this.transaction('rw',this.profiles,this.preferences,async()=>{
      await this.profiles.add(p)
      const prefs=await this.preferences.get('device')??defaults
      await this.preferences.put({...prefs,active_profile_id:p.id})
    })
    return p
  }
  async selectProfile(pid:string){
    id.parse(pid)
    await this.transaction('rw',this.profiles,this.preferences,async()=>{
      if(!await this.profiles.get(pid))throw new Error('PROFILE_NOT_FOUND')
      await this.preferences.put({...await this.preferences.get('device')??defaults,active_profile_id:pid})
    })
  }
  async setPreferences(patch:Partial<Pick<Preferences,'theme'|'locale'|'backup_reminder'|'last_workspace_export'|'visual_quality'>>){
    await this.transaction('rw',this.preferences,async()=>{
      const p=preferencesSchema.parse({...await this.preferences.get('device')??defaults,...patch})
      await this.preferences.put(p)
    })
  }
  async setDashboardWidgets(pid:string,layout:WidgetLayout){
    id.parse(pid);const parsed=widgetLayoutSchema.parse(layout)
    await this.transaction('rw',this.profiles,async()=>{
      if(!await this.profiles.get(pid))throw Error('PROFILE_NOT_FOUND')
      await this.profiles.update(pid,{dashboard_widgets:parsed,updated_at:now()})
    })
  }
  async renameProfile(pid:string,nickname:string){
    id.parse(pid);nickname=name.parse(nickname)
    await this.transaction('rw',this.profiles,async()=>{
      if(!await this.profiles.get(pid))throw new Error('PROFILE_NOT_FOUND')
      await this.profiles.update(pid,{nickname,updated_at:now()})
    })
  }
  async addEntity(pid:string,label:string,type:ResourceKind){
    const e=entitySchema.parse({id:uuid(),profile_id:pid,original_name:label,kind:type,created_at:now(),status:'user_provided'})
    await this.transaction('rw',this.profiles,this.entities,async()=>{
      if(!await this.profiles.get(pid))throw new Error('PROFILE_NOT_FOUND')
      await this.entities.add(e)
    })
    return e
  }
  async setResourcePinned(pid:string,eid:string,pinned:boolean){
    id.parse(pid);id.parse(eid);z.boolean().parse(pinned)
    await this.transaction('rw',this.entities,async()=>{
      const e=await this.entities.get(eid)
      if(!e||e.profile_id!==pid)throw Error('PROFILE_MISMATCH')
      await this.entities.put(entitySchema.parse({...e,pinned}))
    })
  }
  // Categorization is metadata only. Preserve identity, ledger and target references.
  async setResourceKind(pid:string,eid:string,nextKind:ResourceKind,expectedKind:ResourceKind){
    id.parse(pid);id.parse(eid);kind.parse(nextKind);kind.parse(expectedKind)
    await this.transaction('rw',this.entities,this.activity,async()=>{
      const e=await this.entities.get(eid)
      if(!e||e.profile_id!==pid)throw Error('PROFILE_MISMATCH')
      if(e.kind!==expectedKind)throw Error('STALE_CATEGORY')
      if(e.kind===nextKind)return
      if(e.catalog_ref)throw Error('CATALOG_CATEGORY_LOCKED')
      if(e.kind==='currency'&&nextKind!=='currency'){
        const activity=await this.activity.get(pid)
        if(activity?.offers.some(offer=>offer.currency_id===eid))throw Error('SHOP_CURRENCY_IN_USE')
      }
      const all=await this.entities.where('profile_id').equals(pid).toArray()
      if(all.some(row=>row.id!==eid&&resourceNameKey(row.original_name,row.kind)===resourceNameKey(e.original_name,nextKind)))throw Error('DUPLICATE_RESOURCE')
      await this.entities.put(entitySchema.parse({...e,kind:nextKind}))
    })
  }
  async adjust(pid:string,eid:string,mode:AdjustmentMode,amount:number,reason='',requestId=uuid(),expected?:{quantity:number|undefined}){
    id.parse(pid);id.parse(eid);id.parse(requestId);z.enum(['set','add','subtract']).parse(mode);qty.parse(amount);z.string().max(300).parse(reason)
    // No fabricated balance; validate ownership and write ledger + balance atomically.
    return this.transaction('rw',this.profiles,this.entities,this.balances,this.ledger,async()=>{
      const p=await this.profiles.get(pid),e=await this.entities.get(eid)
      if(!p||!e||e.profile_id!==pid)throw new Error('PROFILE_MISMATCH')
      if(await this.ledger.get(requestId))throw new Error('DUPLICATE_ADJUSTMENT')
      const old=await this.balances.get([pid,eid])
      if(expected&&old?.quantity!==expected.quantity)throw new Error('STALE_BALANCE')
      const next=calculateBalance(old?.quantity,mode,amount),date=now()
      const t=txSchema.parse({id:requestId,profile_id:pid,entity_id:eid,sequence:p.next_sequence,delta:next.delta,mode,occurred_at:date,reason})
      const nextSequence=qty.parse(p.next_sequence+1)
      await this.ledger.add(t)
      await this.balances.put({profile_id:pid,entity_id:eid,quantity:next.quantity,updated_at:date})
      await this.profiles.update(pid,{next_sequence:nextSequence,updated_at:date})
      return next.quantity
    })
  }
  // One explicit set-total batch, with optional new resource rows. No schema change.
  async recordBatch(pid:string,input:BatchRecord){
    id.parse(pid)
    const {existing,created}=batchSchema.parse(input)
    if(!existing.length&&!created.length||existing.length+created.length>100)throw Error('BATCH_LIMIT')
    if(new Set(existing.map(e=>e.entity_id)).size!==existing.length)throw Error('DUPLICATE_RESOURCE')
    return this.transaction('rw',this.profiles,this.entities,this.balances,this.ledger,async()=>{
      const p=await this.profiles.get(pid)
      if(!p)throw Error('PROFILE_NOT_FOUND')
      const owned=await this.entities.where('profile_id').equals(pid).toArray()
      const byId=new Map(owned.map(e=>[e.id,e])), keys=new Set(owned.map(e=>resourceNameKey(e.original_name,e.kind)))
      if(owned.length+created.length>10000)throw Error('RESOURCE_LIMIT')
      const date=now(),newEntities:Entity[]=[],balances:Balance[]=[],entries:LedgerEntry[]=[]
      let sequence=p.next_sequence
      const record=(eid:string,quantity:number,previous:number|undefined)=>{
        const next=calculateBalance(previous,'set',quantity)
        if(previous===quantity)return
        entries.push(txSchema.parse({id:uuid(),profile_id:pid,entity_id:eid,sequence,delta:next.delta,mode:'set',occurred_at:date,reason:'Quick capture / Catat cepat'}))
        sequence=qty.parse(sequence+1)
        balances.push(balanceSchema.parse({profile_id:pid,entity_id:eid,quantity:next.quantity,updated_at:date}))
      }
      for(const row of existing){
        if(!byId.has(row.entity_id))throw Error('PROFILE_MISMATCH')
        const old=await this.balances.get([pid,row.entity_id])
        if(row.expected===null?old!==undefined:old?.quantity!==row.expected.quantity||old?.updated_at!==row.expected.updated_at)throw Error('STALE_BALANCE')
        record(row.entity_id,row.quantity,old?.quantity)
      }
      for(const row of created){
        const key=resourceNameKey(row.name,row.kind)
        if(keys.has(key))throw Error('DUPLICATE_RESOURCE')
        keys.add(key)
        const e=entitySchema.parse({id:uuid(),profile_id:pid,original_name:row.name,kind:row.kind,created_at:date,status:'user_provided',pinned:row.pinned})
        newEntities.push(e)
        if(row.quantity!==null)record(e.id,row.quantity,undefined)
      }
      if(sequence-1>100000)throw Error('LEDGER_LIMIT')
      if(newEntities.length)await this.entities.bulkAdd(newEntities)
      if(entries.length){await this.ledger.bulkAdd(entries);await this.balances.bulkPut(balances)}
      if(newEntities.length||entries.length)await this.profiles.update(pid,{next_sequence:sequence,updated_at:date})
      return {created:newEntities.length,recorded:entries.length}
    })
  }
  async saveTarget(pid:string,input:TargetInput,targetId?:string){
    const data=targetInputSchema.parse(input)
    return this.transaction('rw',this.profiles,this.entities,this.targets,async()=>{
      if(!await this.profiles.get(pid))throw Error('PROFILE_NOT_FOUND')
      const old=targetId?await this.targets.get(targetId):undefined
      if(targetId&&old?.profile_id!==pid)throw Error('PROFILE_MISMATCH')
      for(const c of data.costs){if((await this.entities.get(c.entity_id))?.profile_id!==pid)throw Error('PROFILE_MISMATCH')}
      if(!old&&await this.targets.where('profile_id').equals(pid).count()>=1000)throw Error('TARGET_LIMIT')
      if(old&&data.progress_stage!==old.progress_stage)throw Error('USE_PROGRESS_WORKFLOW')
      if(old?.progress_history?.length&&(data.from_stage!==old.from_stage||data.to_stage!==old.to_stage||data.multiplier!==old.multiplier))throw Error('PROGRESS_HISTORY_LOCKED')
      if(old?.status==='done'&&data.status==='active'&&targetProgress(old)===old.to_stage)throw Error('CREATE_NEW_TARGET')
      const completing=data.status==='done'&&old?.status!=='done'
      const history=completing&&old?[...(old.progress_history??[]),{at:now(),from:targetProgress(old),to:data.to_stage,done:true,consumption:[]}]:old?.progress_history
      const draft={...data,...(completing?{progress_stage:data.to_stage}:{}),id:old?.id??uuid(),profile_id:pid,created_at:old?.created_at??now(),progress_history:history,build_origin:old?.build_origin,manual_reservations:old?.manual_reservations}
      const target=targetSchema.parse({...draft,manual_reservations:trimReservations(draft)})
      await this.targets.put(target)
      return target
    })
  }
  // A single transaction records actual, explicitly entered costs and progress.
  // The expected stage and target snapshot prevent stale/double submissions.
  async advanceTarget(pid:string,targetId:string,expectedStage:number,nextStage:number,markDone:boolean,actual:{entity_id:string;quantity:number;expected:number}[]=[],expectedTarget?:Target){
    id.parse(pid);id.parse(targetId);z.number().int().min(0).max(100).parse(expectedStage);z.number().int().min(0).max(100).parse(nextStage)
    const consumed=z.array(z.object({entity_id:id,quantity:qty.min(1).max(100000000),expected:qty}).strict()).max(100).parse(actual)
    if(new Set(consumed.map(r=>r.entity_id)).size!==consumed.length)throw Error('DUPLICATE_RESOURCE')
    return this.transaction('rw',[this.profiles,this.preferences,this.targets,this.entities,this.balances,this.ledger],async()=>{
      const profile=await this.profiles.get(pid),target=await this.targets.get(targetId)
      if(!profile||target?.profile_id!==pid||(await this.preferences.get('device'))?.active_profile_id!==pid)throw Error('PROFILE_MISMATCH')
      if(target.status!=='active'||targetProgress(target)!==expectedStage||expectedTarget&&JSON.stringify(expectedTarget)!==JSON.stringify(target))throw Error('STALE_TARGET')
      if(nextStage<expectedStage||nextStage>target.to_stage||nextStage===expectedStage&&(!markDone||consumed.length)||markDone&&nextStage!==target.to_stage)throw Error('INVALID_PROGRESS')
      const date=now(),history:{name:string;quantity:number}[]=[],entries:LedgerEntry[]=[],balances:Balance[]=[]
      let sequence=profile.next_sequence
      for(const r of consumed){
        const e=await this.entities.get(r.entity_id),old=await this.balances.get([pid,r.entity_id])
        if(e?.profile_id!==pid)throw Error('PROFILE_MISMATCH')
        if(old?.quantity!==r.expected)throw Error('STALE_BALANCE')
        const next=calculateBalance(old?.quantity,'subtract',r.quantity)
        entries.push(txSchema.parse({id:uuid(),profile_id:pid,entity_id:e.id,sequence:sequence++,delta:next.delta,mode:'subtract',occurred_at:date,reason:('Target '+target.name+' · '+expectedStage+' → '+nextStage).slice(0,300)}))
        balances.push(balanceSchema.parse({profile_id:pid,entity_id:e.id,quantity:next.quantity,updated_at:date}))
        history.push({name:e.original_name,quantity:r.quantity})
      }
      if(sequence-1>100000)throw Error('LEDGER_LIMIT')
      const draft:Target={...target,progress_stage:nextStage,status:markDone?'done':'active',progress_history:[...(target.progress_history??[]),{at:date,from:expectedStage,to:nextStage,done:markDone,consumption:history}]}
      const updated=targetSchema.parse({...draft,manual_reservations:trimReservations(draft)})
      if(entries.length){await this.ledger.bulkAdd(entries);await this.balances.bulkPut(balances);await this.profiles.update(pid,{next_sequence:sequence,updated_at:date})}
      await this.targets.put(updated)
      return updated
    })
  }
  async setTargetReservations(pid:string,expected:Target,requests:Reservation[]){
    const rows=z.array(reservationSchema).max(100).parse(requests)
    if(new Set(rows.map(r=>r.entity_id)).size!==rows.length)throw Error('DUPLICATE_RESOURCE')
    return this.transaction('rw',[this.profiles,this.preferences,this.targets,this.balances,this.entities],async()=>{
      const t=await this.targets.get(expected.id)
      if(!await this.profiles.get(pid)||t?.profile_id!==pid||(await this.preferences.get('device'))?.active_profile_id!==pid)throw Error('PROFILE_MISMATCH')
      if(t.status!=='active'||JSON.stringify(t)!==JSON.stringify(expected))throw Error('STALE_TARGET')
      const totals=remainingTotals(t),others=(await this.targets.where('profile_id').equals(pid).toArray()).filter(x=>x.status==='active'&&x.id!==t.id)
      for(const row of rows){
        const need=totals.get(row.entity_id),stock=await this.balances.get([pid,row.entity_id]),entity=await this.entities.get(row.entity_id)
        if(entity?.profile_id!==pid||!need||need.unknown||row.quantity>need.needed||!stock)throw Error('INVALID_RESERVATION')
        const held=others.reduce((n,x)=>n+((trimReservations(x)??[]).find(r=>r.entity_id===row.entity_id)?.quantity??0),0)
        if(row.quantity>Math.max(0,stock.quantity-held))throw Error('INSUFFICIENT_FREE_STOCK')
      }
      const updated=targetSchema.parse({...t,manual_reservations:rows})
      await this.targets.put(updated);return updated
    })
  }
  async confirmQueueConversions(pid:string,expected:ReturnType<typeof queueReplenish>['suggestions'],expectedStock:Record<string,number|undefined>){
    const requested=z.array(z.object({from:name,to:name,consume:qty.min(1),receive:qty.min(1)}).strict()).min(1).max(30).parse(expected)
    return this.transaction('rw',[this.profiles,this.preferences,this.targets,this.entities,this.balances,this.ledger],async()=>{
      const profile=await this.profiles.get(pid);if(!profile||(await this.preferences.get('device'))?.active_profile_id!==pid)throw Error('PROFILE_MISMATCH')
      const entities=await this.entities.where('profile_id').equals(pid).toArray(),targets=await this.targets.where('profile_id').equals(pid).toArray(),oldBalances=await this.balances.where('profile_id').equals(pid).toArray()
      const plan=queueReplenish(targets,entities,oldBalances)
      if(JSON.stringify(plan.suggestions)!==JSON.stringify(requested))throw Error('STALE_CONVERSION')
      const map=new Map(oldBalances.map(b=>[b.entity_id,b.quantity])),updated=new Map<string,Balance>(),entries:LedgerEntry[]=[],date=now()
      let sequence=profile.next_sequence
      for(const op of requested)for(const [label,amount,mode] of [[op.from,op.consume,'subtract'],[op.to,op.receive,'add']] as const){
        const e=conversionIdentity(entities,label),key=identityKey(e.original_name,e.kind)
        if(expectedStock[key]!==plan.stock[key])throw Error('STALE_BALANCE')
        const next=calculateBalance(map.get(e.id),mode,amount)
        map.set(e.id,next.quantity);updated.set(e.id,{profile_id:pid,entity_id:e.id,quantity:next.quantity,updated_at:date})
        entries.push(txSchema.parse({id:uuid(),profile_id:pid,entity_id:e.id,sequence:sequence++,delta:next.delta,mode,occurred_at:date,reason:'Confirmed in-game Replenish · '+op.from+' → '+op.to}))
      }
      if(sequence-1>100000)throw Error('LEDGER_LIMIT')
      await this.ledger.bulkAdd(entries);await this.balances.bulkPut([...updated.values()]);await this.profiles.update(pid,{next_sequence:sequence,updated_at:date})
      return entries.length
    })
  }
  async exportWiki(){
    return this.transaction('r',[this.wikiCatalog,this.wikiMedia],async()=>{
      const current=await this.wikiCatalog.get('active')
      return current?makeWikiBundle(current.data,await this.wikiMedia.toArray()):null
    })
  }
  async installWiki(data:WikiDataset,expected:WikiDataset|null,photos:WikiPhoto[]|null=null,expectedRevision?:string|null){
    const next=wikiDatasetSchema.parse(data),bundle=photos===null?null:makeWikiBundle(next,photos)
    return this.transaction('rw',[this.wikiCatalog,this.wikiMedia],async()=>{
      const row=await this.wikiCatalog.get('active'),current=row?.data??null
      if(JSON.stringify(current)!==JSON.stringify(expected)||expectedRevision!==undefined&&(row?.revision??null)!==expectedRevision)throw Error('STALE_WIKI')
      if(bundle){
        await this.wikiMedia.clear()
        if(bundle.photos.length)await this.wikiMedia.bulkAdd(bundle.photos)
      }else{
        const oldBy=new Map((current?.visages??[]).map(v=>[v.id,v])),newBy=new Map(next.visages.map(v=>[v.id,v]))
        const ids=(await this.wikiMedia.toCollection().primaryKeys()).filter(id=>!sameVisage(oldBy.get(id),newBy.get(id)))
        if(ids.length)await this.wikiMedia.bulkDelete(ids)
      }
      await this.wikiCatalog.put({id:'active',data:next,revision:uuid()})
    })
  }
  async saveWikiPlans(pid:string,plans:readonly Plan[],options:{name?:string;urgency?:'high'|'normal'|'low';build?:{id:string;revision:number;rows:{slot_id:string;gear_id:string}[]}}={}){
    const settings=z.object({name:name.optional(),urgency:targetUrgency.optional(),build:z.object({id,revision:qty,rows:z.array(z.object({slot_id:id,gear_id:z.string().min(1).max(160)}).strict()).min(1).max(20)}).strict().optional()}).strict().parse(options)
    const parsed=z.array(z.object({name,steps:z.array(z.object({label:z.string().min(1).max(160),complete:z.boolean(),evidence:z.enum(['observed','candidate','conflicting']),source:z.string().max(500).optional(),costs:z.array(z.object({name,kind,quantity:z.number().int().min(0).max(100000000).nullable(),sources:z.array(z.string()).optional()})).max(100)})).min(1).max(100),note:z.string().optional(),season:z.enum(['S0','S1']).optional(),recipeVersion:z.string().max(160).optional(),gearRef:gearRecipeRefSchema.optional(),progressionRef:progressionRecipeRefSchema.optional()})).min(1).max(20).parse(plans)
    // A recorded stage with no recipe can still be saved as an incomplete target.
    return this.transaction('rw',[this.profiles,this.preferences,this.entities,this.targets,this.hunter],async()=>{
      if(!await this.profiles.get(pid)||(await this.preferences.get('device'))?.active_profile_id!==pid)throw Error('PROFILE_MISMATCH')
      const entries=await this.entities.where('profile_id').equals(pid).toArray(),existing=await this.targets.where('profile_id').equals(pid).toArray(),created:Entity[]=[],targets:Target[]=[]
      if(existing.length+parsed.length>1000)throw Error('TARGET_LIMIT')
      const origin=settings.build
      const hunter=origin?await this.hunter.get(pid):undefined,build=origin?hunter?.builds.find(b=>b.id===origin.id):undefined
      if(origin&&(!build||build.status!=='active'||hunter?.revision!==origin.revision||origin.rows.length!==parsed.length||new Set(origin.rows.map(r=>r.slot_id)).size!==origin.rows.length||new Set(origin.rows.map(r=>r.gear_id)).size!==origin.rows.length))throw Error('STALE_BUILD')
      const ownedSeen=new Set<string>()
      const origins=origin?origin.rows.map((r,i)=>{
        const slot=build!.slots.find(s=>s.id===r.slot_id)
        if(!slot||!hunter)throw Error('INVALID_BUILD_SLOT')
        const item=slotItem(slot,hunter),pk=progressionKind(r.gear_id)
        if(!item)throw Error('INVALID_BUILD_SLOT')
        if(pk){
          if(slot.kind!==(pk==='apex'?'weapon':pk)||r.gear_id!==progressionKey(pk,item.name)||parsed[i].gearRef)throw Error('INVALID_BUILD_SLOT')
          if(pk==='apex'?!parsed[i].season:!!parsed[i].season)throw Error('INVALID_BUILD_SLOT')
        }else if(!['weapon','equipment'].includes(slot.kind)||parsed[i].gearRef?.id!==r.gear_id||parsed[i].gearRef?.type!==(slot.kind==='weapon'?'weapon':'armor'))throw Error('INVALID_BUILD_SLOT')
        const owned_id=item.owned?.id??null
        if(owned_id&&ownedSeen.has(owned_id))throw Error('DUPLICATE_BUILD_TARGET')
        if(owned_id)ownedSeen.add(owned_id)
        if(existing.some(t=>['active','paused'].includes(t.status)&&t.build_origin&&(t.build_origin.build_id===origin.id&&t.build_origin.slot_id===slot.id||owned_id!==null&&t.build_origin.owned_id===owned_id||owned_id===null&&t.build_origin.owned_id===null&&t.build_origin.gear_id===r.gear_id)))throw Error('DUPLICATE_BUILD_TARGET')
        return {build_id:origin.id,slot_id:slot.id,owned_id,gear_id:r.gear_id,build_name:build!.name,slot_label:slot.label}
      }):[]

      const date=now(),index=new Map<string,Entity[]>()
      for(const e of entries){const k=resourceNameKey(e.original_name,e.kind);index.set(k,[...(index.get(k)??[]),e])}
      let priority=Math.max(0,...existing.map(t=>t.priority))
      for(const [planIndex,p] of parsed.entries()){
        const costs:TargetInput['costs']=[]
        for(const [i,s] of p.steps.entries())for(const row of s.costs){
          const k=resourceNameKey(row.name,row.kind),matches=index.get(k)??[]
          if(matches.length>1)throw Error('AMBIGUOUS_RESOURCE')
          let e=matches[0]
          if(!e){e=entitySchema.parse({id:uuid(),profile_id:pid,original_name:row.name,kind:row.kind,created_at:date,status:'user_provided'});created.push(e);index.set(k,[e])}
          costs.push({stage:i+1,entity_id:e.id,quantity:row.quantity})
        }
        targets.push(targetSchema.parse({id:uuid(),profile_id:pid,name:(origin?p.name:settings.name?(parsed.length===1?settings.name:settings.name+' · '+p.name):p.name).slice(0,100),created_at:date,urgency:settings.urgency??'normal',build_origin:origins[planIndex],wiki_ref:{recipe_version:p.recipeVersion??'wiki-reference-2026-12-24',season:p.season??null,gear_ref:p.gearRef,progression_ref:p.progressionRef,stages:p.steps.map(({label,complete,evidence,source})=>({label,complete,evidence,source}))},from_stage:0,to_stage:p.steps.length,priority:Math.min(++priority,10000),multiplier:1,status:'active',costs_complete:false,costs,notes:('Wiki draft · Review costs. '+p.steps.map((s,i)=>(i+1)+': '+s.label).join('; ')+' · '+(p.note??'')).slice(0,300)}))
      }
      if(entries.length+created.length>10000)throw Error('RESOURCE_LIMIT')
      if(created.length)await this.entities.bulkAdd(created)
      await this.targets.bulkAdd(targets)
      return targets
    })
  }
  async addCatalogResource(pid:string,catalogId:string,version:string,existingId?:string){
    return this.transaction('rw',this.profiles,this.catalog,this.entities,async()=>{
      if(!await this.profiles.get(pid))throw Error('PROFILE_NOT_FOUND')
      const data=(await this.catalog.get('active'))?.data,entry=data?.entities.find(e=>e.id===catalogId)
      if(data?.dataset_version!==version||!entry||!kind.safeParse(entry.kind).success)throw Error('STALE_CATALOG')
      const list=await this.entities.where('profile_id').equals(pid).toArray()
      if(list.some(e=>e.catalog_ref?.id===catalogId))throw Error('CATALOG_ALREADY_LINKED')
      const ref={id:catalogId,dataset_version:version}
      const matches=list.filter(e=>e.kind===entry.kind&&e.original_name.toLowerCase()===entry.original_name.toLowerCase())
      if(existingId){const old=matches.find(e=>e.id===existingId);if(!old||old.catalog_ref)throw Error('INVALID_RESOURCE_LINK');const updated=entitySchema.parse({...old,catalog_ref:ref});await this.entities.put(updated);return updated}
      if(matches.length)throw Error('EXISTING_RESOURCE_LINK_REQUIRED')
      const created=entitySchema.parse({id:uuid(),profile_id:pid,original_name:entry.original_name,kind:entry.kind,created_at:now(),status:'user_provided',catalog_ref:ref})
      await this.entities.add(created);return created
    })
  }
  async setupManualResources(pid:string,rows:{name:string;kind:ResourceKind}[]){
    const entries=z.array(z.object({name,kind}).strict()).min(1).max(100).parse(rows)
    return this.transaction('rw',this.profiles,this.entities,this.balances,this.ledger,async()=>{
      const existing=await this.entities.where('profile_id').equals(pid).toArray()
      const norm=(s:string)=>s.trim().normalize('NFKC').toLowerCase()
      const keys=new Set(existing.map(e=>norm(e.original_name)))
      for(const row of entries){const key=norm(row.name);if(keys.has(key))throw Error('DUPLICATE_RESOURCE');keys.add(key)}
      return this.recordBatch(pid,{existing:[],created:entries.map(row=>({...row,quantity:null,pinned:false}))})
    })
  }
  async setupCatalogResources(pid:string,version:string,rows:{catalogId:string;name:string;kind:ResourceKind;existingId?:string}[]){
    const list=z.array(z.object({catalogId:z.string().min(1).max(120),name:z.string().min(1).max(160),kind,existingId:id.optional()}).strict()).min(1).max(100).parse(rows)
    if(new Set(list.map(r=>r.catalogId)).size!==list.length)throw Error('DUPLICATE_RESOURCE')
    return this.transaction('rw',this.profiles,this.catalog,this.entities,async()=>{
      if(!await this.profiles.get(pid))throw Error('PROFILE_NOT_FOUND')
      const data=(await this.catalog.get('active'))?.data
      if(data?.dataset_version!==version)throw Error('STALE_CATALOG')
      let created=0,linked=0
      for(const row of list){
        const entry=data.entities.find(e=>e.id===row.catalogId)
        if(!entry||entry.original_name!==row.name||entry.kind!==row.kind||['deprecated','conflicting'].includes(entry.verification_status))throw Error('STALE_CATALOG')
        const all=await this.entities.where('profile_id').equals(pid).toArray(),norm=(s:string)=>s.trim().normalize('NFKC').toLowerCase()
        const matches=all.filter(e=>norm(e.original_name)===norm(row.name))
        if(all.some(e=>e.catalog_ref?.id===row.catalogId))throw Error('ALREADY_LINKED')
        if(row.existingId){
          const e=matches.length===1?matches[0]:undefined
          if(!e||e.id!==row.existingId||e.kind!==row.kind||e.catalog_ref)throw Error('RESOURCE_CONFLICT')
          await this.entities.put(entitySchema.parse({...e,catalog_ref:{id:row.catalogId,dataset_version:version}}));linked++
        }else{
          if(matches.length||all.length>=10000)throw Error('RESOURCE_CONFLICT')
          await this.entities.add(entitySchema.parse({id:uuid(),profile_id:pid,original_name:row.name,kind:row.kind,created_at:now(),status:'user_provided',catalog_ref:{id:row.catalogId,dataset_version:version}}));created++
        }
      }
      return {created,linked}
    })
  }
  async setupCatalogOwned(pid:string,revision:number,expected:Catalog,ids:string[]){
    const chosen=z.array(z.string().min(1).max(120)).min(1).max(100).parse(ids)
    if(new Set(chosen).size!==chosen.length)throw Error('DUPLICATE_CATALOG_SELECTION')
    return this.transaction('rw',this.profiles,this.catalog,this.hunter,async()=>{
      if(!await this.profiles.get(pid))throw Error('PROFILE_NOT_FOUND')
      const data=(await this.catalog.get('active'))?.data
      if(!data||!sameCatalog(data,expected))throw Error('STALE_CATALOG')
      const old=await this.hunter.get(pid)??blankHunter(pid)
      if(old.revision!==revision)throw Error('STALE_HUNTER')
      const rows=new Map(collectionCatalogRows(data,old.owned).map(row=>[row.id,row]))
      const selected=chosen.map(key=>rows.get(key))
      if(selected.some(row=>!row||!['create','link'].includes(row.state)))throw Error('COLLECTION_CONFLICT')
      const owned=[...old.owned];let created=0,linked=0
      for(const row of selected){
        if(!row)throw Error('COLLECTION_CONFLICT')
        const ref={id:row.id,dataset_version:data.dataset_version}
        if(row.state==='link'){
          const i=owned.findIndex(o=>o.id===row.existingId)
          if(i<0||owned[i].catalog_ref)throw Error('COLLECTION_CONFLICT')
          owned[i]=ownedSchema.parse({...owned[i],catalog_ref:ref});linked++
        }else{
          owned.push(ownedSchema.parse({id:uuid(),kind:row.kind,name:row.name,element:'',type:'',level:null,rarity:null,power:null,stage:null,catalog_ref:ref,character_id:null,status:'active',notes:'',created_at:now()}));created++
        }
      }
      await this.hunter.put(hunterSchema.parse({...old,owned,revision:old.revision+1}))
      return {created,linked}
    })
  }
  async addCatalogOwned(pid:string,catalogId:string,version:string){
    return this.transaction('rw',this.profiles,this.catalog,this.hunter,async()=>{
      if(!await this.profiles.get(pid))throw Error('PROFILE_NOT_FOUND')
      const data=(await this.catalog.get('active'))?.data,entry=data?.entities.find(e=>e.id===catalogId)
      if(data?.dataset_version!==version||!entry||!ownedKinds.some(k=>k===entry.kind)||['conflicting','deprecated'].includes(entry.verification_status)||data.sources.some(s=>s.id===entry.source_id&&['conflicting','deprecated'].includes(s.verification_status)))throw Error('STALE_CATALOG')
      const old=await this.hunter.get(pid)??blankHunter(pid)
      const item=ownedSchema.parse({id:uuid(),kind:entry.kind,name:entry.original_name,element:'',type:'',level:null,rarity:null,power:null,stage:null,catalog_ref:{id:catalogId,dataset_version:version},character_id:null,status:'active',notes:'',created_at:now()})
      await this.hunter.put(hunterSchema.parse({...old,owned:[...old.owned,item],revision:old.revision+1}));return item
    })
  }
  async catalogHistory(){
    const rows=await this.catalog.bulkGet([...historyIds])
    return rows.filter((r):r is CatalogHistoryRow=>!!r)
  }
  async importCatalog(input:string,expected?:Catalog|null){
    const data=parseCatalog(input)
    return this.transaction('rw',[this.catalog,this.entities,this.hunter],async()=>{
      const current=await this.catalog.get('active'),old=current?.data??null
      if(expected!==undefined&&!sameCatalog(old,expected))throw Error('STALE_CATALOG')
      if(sameCatalog(old,data))return
      const history=await this.catalogHistory()
      // Stable IDs cannot be reassigned across retained revisions or linked player records.
      if([old,...history.map(h=>h.data)].some(v=>catalogDiff(v,data).kindChanges.length))throw Error('CATALOG_KIND_CHANGED')
      const kinds=new Map(data.entities.map(e=>[e.id,e.kind]))
      const hunters=await this.hunter.toArray()
      const linked=[...(await this.entities.toArray()),...hunters.flatMap(h=>h.owned),...hunters.flatMap(h=>h.builds.flatMap(b=>[
        ...b.slots.flatMap(s=>s.reference.mode==='planned'?[{kind:s.kind,catalog_ref:s.reference.catalog_ref}]:[]),
        ...(b.skills??[]).map(s=>({kind:'skill',catalog_ref:s.catalog_ref}))
      ]))]
      if(linked.some(e=>e.catalog_ref&&kinds.has(e.catalog_ref.id)&&kinds.get(e.catalog_ref.id)!==e.kind))throw Error('CATALOG_KIND_CHANGED')
      const saved=[...(current?[current]:[]),...history].filter(h=>!sameCatalog(h.data,data)).slice(0,historyIds.length)
      await this.catalog.bulkDelete([...historyIds])
      await this.catalog.bulkPut(saved.map((h,i)=>({...h,id:historyIds[i]})))
      await this.catalog.put({id:'active',data,installed_at:now()})
    })
  }
  async saveHunter(pid:string,proposed:Hunter,expectedRevision:number){
    const data=hunterSchema.parse(proposed)
    if(data.profile_id!==pid||data.revision!==expectedRevision)throw Error('PROFILE_MISMATCH')
    return this.transaction('rw',this.profiles,this.hunter,this.catalog,async()=>{
      if(!await this.profiles.get(pid))throw Error('PROFILE_NOT_FOUND')
      const old=await this.hunter.get(pid)??blankHunter(pid)
      if(old.revision!==expectedRevision)throw Error('STALE_HUNTER')
      // A catalog may change while a draft is open. Keep historical/missing links,
      // but never save a planned link that now points at a different entity kind.
      const catalog=(await this.catalog.get('active'))?.data
      if(catalog){
        const kinds=new Map(catalog.entities.map(e=>[e.id,e.kind]))
        const incompatible=(kind:string,ref?:{id:string})=>!!ref&&kinds.has(ref.id)&&kinds.get(ref.id)!==kind
        if(data.builds.some(b=>b.slots.some(s=>s.reference.mode==='planned'&&incompatible(s.kind,s.reference.catalog_ref))||(b.skills??[]).some(s=>incompatible('skill',s.catalog_ref))))throw Error('CATALOG_KIND_CHANGED')
      }
      if(old.stats.some((s,i)=>JSON.stringify(s)!==JSON.stringify(data.stats[i])))throw Error('STATS_HISTORY_IMMUTABLE')
      if(old.owned.some(o=>!data.owned.some(n=>n.id===o.id&&n.kind===o.kind))||old.builds.some(b=>!data.builds.some(n=>n.id===b.id)))throw Error('ARCHIVE_NOT_DELETE')
      const updated=hunterSchema.parse({...data,revision:old.revision+1})
      await this.hunter.put(updated)
      return updated
    })
  }
  async saveActivity(pid:string,proposed:Activity,revision:number){
    const data=activitySchema.parse(proposed)
    if(data.profile_id!==pid||data.revision!==revision)throw Error('PROFILE_MISMATCH')
    return this.transaction('rw',this.profiles,this.entities,this.activity,async()=>{
      if(!await this.profiles.get(pid))throw Error('PROFILE_NOT_FOUND')
      const old=await this.activity.get(pid)??blankActivity(pid)
      if(old.revision!==revision)throw Error('STALE_ACTIVITY')
      for(const t of old.tasks){const next=data.tasks.find(n=>n.id===t.id);if(!next)throw Error('DISABLE_NOT_DELETE');if(old.completions.some(c=>c.task_id===t.id)&&(next.frequency!==t.frequency||JSON.stringify(next.reset)!==JSON.stringify(t.reset)))throw Error('RESET_HISTORY_LOCKED')}
      for(const [i,c] of old.completions.entries()){const n=data.completions[i];if(!n||n.task_id!==c.task_id||n.period!==c.period||n.completed_at!==c.completed_at||(c.undone_at!==null&&n.undone_at!==c.undone_at))throw Error('COMPLETION_HISTORY_IMMUTABLE')}
      for(const f of data.farming){if((await this.entities.get(f.resource_id))?.profile_id!==pid)throw Error('PROFILE_MISMATCH')}
      for(const o of data.offers){const e=await this.entities.get(o.currency_id);if(e?.profile_id!==pid||e.kind!=='currency')throw Error('PROFILE_MISMATCH')}
      const updated=activitySchema.parse({...data,revision:revision+1})
      await this.activity.put(updated);return updated
    })
  }
  // Create only current, non-covered queue goals explicitly requested by the player.
  async createQueueGoals(pid:string,resourceIds:string[]){
    id.parse(pid);z.array(id).min(1).max(200).parse(resourceIds)
    if(new Set(resourceIds).size!==resourceIds.length)throw Error('DUPLICATE_RESOURCE')
    return this.transaction('rw',[this.profiles,this.entities,this.targets,this.balances,this.activity],async()=>{
      if(!await this.profiles.get(pid))throw Error('PROFILE_NOT_FOUND')
      const entities=await this.entities.where('profile_id').equals(pid).toArray(),byId=new Map(entities.map(e=>[e.id,e]))
      if(resourceIds.some(eid=>!byId.has(eid)))throw Error('PROFILE_MISMATCH')
      const targets=await this.targets.where('profile_id').equals(pid).toArray(),balances=await this.balances.where('profile_id').equals(pid).toArray()
      const need=new Set(summarizeQueue(allocateTargets(targets,balances)).filter(r=>r.unknown||r.deficit===null||r.deficit>0).map(r=>r.entity_id))
      const old=await this.activity.get(pid)??blankActivity(pid),active=new Set(old.farming.filter(f=>f.status==='active'&&f.goal_mode==='upgrade_queue').map(f=>f.resource_id))
      const additions=resourceIds.filter(eid=>need.has(eid)&&!active.has(eid)).map(eid=>({id:uuid(),name:('Farming '+byId.get(eid)!.original_name).slice(0,100),resource_id:eid,desired:0,goal_mode:'upgrade_queue' as const,rate:null,notes:'',status:'active' as const}))
      if(additions.length)await this.activity.put(activitySchema.parse({...old,farming:[...old.farming,...additions],revision:old.revision+1}))
      return {created:additions.length,skipped:resourceIds.length-additions.length}
    })
  }
  async getSnapshot(pid:string){
    id.parse(pid)
    return this.transaction('r',[this.profiles,this.entities,this.balances,this.ledger,this.targets,this.hunter,this.activity],async()=>{
      const profile=await this.profiles.get(pid)
      if(!profile)throw new Error('PROFILE_NOT_FOUND')
      const entities=await this.entities.where('profile_id').equals(pid).toArray()
      const balances=await this.balances.where('profile_id').equals(pid).toArray()
      const transactions=await this.ledger.where('profile_id').equals(pid).toArray()
      const targets=await this.targets.where('profile_id').equals(pid).toArray()
      const hunter=await this.hunter.get(pid)??blankHunter(pid)
      const activity=await this.activity.get(pid)??blankActivity(pid)
      return {profile,entities,balances,targets,hunter,activity,transactions:transactions.sort((a,b)=>a.sequence-b.sequence)}
    })
  }
  async exportProfile(pid:string){
    const snapshot=await this.getSnapshot(pid)
    return JSON.stringify(backupV5.parse({app:'avenor-mho-companion',backup_schema_version:5,created_at:now(),catalog_version:null,...snapshot}),null,2)
  }
  async createRecovery(pid:string){
    // Snapshot is consistent as read by exportProfile; validate before persisting.
    const payload=await this.exportProfile(pid),backup=parseBackup(payload)
    const row:RecoveryRow={id:uuid(),profile_id:pid,nickname:backup.profile.nickname,created_at:now(),bytes:new Blob([payload]).size,payload}
    await this.transaction('rw',this.recovery,async()=>{
      if(await this.recovery.count()>=3)throw Error('RECOVERY_LIMIT')
      await this.recovery.add(row)
    })
    return row.id
  }
  async restoreRecovery(rid:string){
    id.parse(rid);const row=await this.recovery.get(rid)
    if(!row)throw Error('RECOVERY_NOT_FOUND')
    // Always use validated clone restore; never overwrite existing profiles.
    return this.importProfile(row.payload)
  }
  async deleteRecovery(rid:string){
    id.parse(rid);await this.recovery.delete(rid)
  }
  async exportWorkspace(includeCatalog=true){
    return this.transaction('r',[this.profiles,this.entities,this.balances,this.ledger,this.targets,this.hunter,this.activity,this.catalog],async()=>{
      const profiles=await this.profiles.toArray(),backups:Backup[]=[]
      if(profiles.length>50)throw Error('PROFILE_BACKUP_LIMIT')
      for(const p of profiles)backups.push(parseBackup(await this.exportProfile(p.id)))
      const raw=JSON.stringify({app:'avenor-mho-companion',workspace_backup_version:1,created_at:now(),profiles:backups,catalog:includeCatalog?((await this.catalog.get('active'))?.data??null):null},null,2)
      parseWorkspaceBackup(raw)
      return raw
    })
  }
  async importWorkspace(input:string,restoreCatalog:boolean){
    const data=parseWorkspaceBackup(input)
    z.boolean().parse(restoreCatalog)
    return this.transaction('rw',[this.profiles,this.entities,this.balances,this.ledger,this.preferences,this.targets,this.hunter,this.activity,this.catalog],async()=>{
      const existing=await this.profiles.count(),prefs=await this.preferences.get('device')??defaults
      if(existing+data.profiles.length>50)throw Error('PROFILE_BACKUP_LIMIT')
      const catalogExists=!!(await this.catalog.get('active'))
      const ids:string[]=[]
      for(const backup of data.profiles){const p=await this.importProfile(JSON.stringify(backup));ids.push(p.id)}
      if(ids.length){
        const active=prefs.active_profile_id&&await this.profiles.get(prefs.active_profile_id)?prefs.active_profile_id:ids[0]
        await this.preferences.put({...prefs,active_profile_id:active})
      }
      const catalogRestored=!!(restoreCatalog&&data.catalog&&!catalogExists)
      if(catalogRestored)await this.catalog.put({id:'active',data:data.catalog!,installed_at:now()})
      return {profiles:ids.length,catalogRestored,catalogSkipped:!!data.catalog&&!catalogRestored}
    })
  }
  // Restore only as a NEW independent profile. No replace/delete in foundation.
  async importProfile(input:string,nickname?:string){
    const b=parseBackup(input), pid=uuid(), date=now(), mapping=new Map(b.entities.map(e=>[e.id,uuid()]))
    const profile=profileSchema.parse({...b.profile,id:pid,nickname:nickname??b.profile.nickname,created_at:date,updated_at:date})
    const remapped=remapHunter(b.hunter,pid),builds=new Map(b.hunter.builds.map((v,i)=>[v.id,remapped.builds[i]])),owned=new Map(b.hunter.owned.map((v,i)=>[v.id,remapped.owned[i].id]))
    const remapOrigin=(origin:Target['build_origin'])=>{if(!origin)return undefined;const oldBuild=b.hunter.builds.find(x=>x.id===origin.build_id),newBuild=origin.build_id?builds.get(origin.build_id):undefined,slotIndex=oldBuild?.slots.findIndex(x=>x.id===origin.slot_id)??-1;return {...origin,build_id:newBuild?.id??null,slot_id:newBuild?.slots[slotIndex]?.id??null,owned_id:origin.owned_id?owned.get(origin.owned_id)??null:null}}

    await this.transaction('rw',[this.profiles,this.entities,this.balances,this.ledger,this.preferences,this.targets,this.hunter,this.activity],async()=>{
      await this.profiles.add(profile)
      await this.entities.bulkAdd(b.entities.map(e=>({...e,id:mapping.get(e.id)!,profile_id:pid})))
      await this.balances.bulkAdd(b.balances.map(x=>({...x,profile_id:pid,entity_id:mapping.get(x.entity_id)!})))
      await this.ledger.bulkAdd(b.transactions.map(t=>({...t,id:uuid(),profile_id:pid,entity_id:mapping.get(t.entity_id)!})))
      await this.targets.bulkAdd(b.targets.map(t=>({...t,id:uuid(),profile_id:pid,build_origin:remapOrigin(t.build_origin),costs:t.costs.map(c=>({...c,entity_id:mapping.get(c.entity_id)!})),manual_reservations:t.manual_reservations?.map(r=>({...r,entity_id:mapping.get(r.entity_id)!}))})))
      await this.hunter.add(remapped)
      await this.activity.add(remapActivity(b.activity,pid,mapping))
      await this.preferences.put({...await this.preferences.get('device')??defaults,active_profile_id:pid})
    })
    return profile
  }
}

export const db=new AvenorDB()
