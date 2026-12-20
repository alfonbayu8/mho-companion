import {resourceNameKey,type BatchRecord,type Balance,type Entity,type ResourceKind} from './storage'

export type NewResourceDraft={key:string;name:string;kind:ResourceKind;amount:string;pinned:boolean}
export type ExistingDraft={entity:Entity;balance?:Balance;amount:string}
export type CaptureIssue='invalid'|'duplicate'|'stale'|'limit'
export type CapturePreview={label:string;kind:ResourceKind;id:string;before:number|null;after:number|null;isNew:boolean;pinned:boolean}
export const MAX_BATCH=100
export function parseTotal(text:string):number|null|undefined{
  const input=text.trim()
  if(input==='')return null
  if(!/^\d+$/.test(input)||input.length>16)return undefined
  const n=Number(input)
  return Number.isSafeInteger(n)&&n>=0?n:undefined
}
export function buildCapture(drafts:readonly ExistingDraft[],created:readonly NewResourceDraft[],allEntities:readonly Entity[],currentBalances:readonly Balance[]){
  const issues=new Map<string,CaptureIssue>(),preview:CapturePreview[]=[]
  const payload:BatchRecord={existing:[],created:[]}
  const liveEntities=new Map(allEntities.map(e=>[e.id,e])),liveBalances=new Map(currentBalances.map(b=>[b.entity_id,b]))
  const keys=new Set(allEntities.map(e=>resourceNameKey(e.original_name,e.kind)))
  for(const {entity,balance,amount} of drafts){
    const total=parseTotal(amount)
    if(total===null)continue
    if(total===undefined){issues.set(entity.id,'invalid');continue}
    // No change, no ledger entry.
    if(balance?.quantity===total)continue
    const live=liveBalances.get(entity.id)
    if(liveEntities.get(entity.id)?.kind!==entity.kind||live?.quantity!==balance?.quantity||live?.updated_at!==balance?.updated_at){issues.set(entity.id,'stale');continue}
    payload.existing.push({entity_id:entity.id,quantity:total,expected:balance?{quantity:balance.quantity,updated_at:balance.updated_at}:null})
    preview.push({label:entity.original_name,kind:entity.kind,id:entity.id,before:balance?.quantity??null,after:total,isNew:false,pinned:!!entity.pinned})
  }
  for(const row of created){
    const name=row.name.trim(),total=parseTotal(row.amount),key=resourceNameKey(name,row.kind)
    if(!name||name.length>100||total===undefined){issues.set(row.key,'invalid');continue}
    if(keys.has(key)){issues.set(row.key,'duplicate');continue}
    keys.add(key)
    payload.created.push({name,kind:row.kind,quantity:total,pinned:row.pinned})
    preview.push({label:name,kind:row.kind,id:row.key,before:null,after:total,isNew:true,pinned:row.pinned})
  }
  if(preview.length>MAX_BATCH)issues.set('batch','limit')
  return {issues,preview,payload}
}
