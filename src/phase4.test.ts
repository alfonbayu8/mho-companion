import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import {afterEach,beforeEach,expect,test} from 'vitest'
import {AvenorDB,parseBackup} from './storage'
import {allocateTargets,summarizeQueue,type TargetInput} from './planner'
import {parseCatalog} from './catalog'
let db:AvenorDB
beforeEach(()=>{db=new AvenorDB('phase4-'+crypto.randomUUID())})
afterEach(async()=>{await db.delete()})
const input=(entity_id:string,quantity:number|null,priority=1):TargetInput=>({name:'Synthetic target',from_stage:0,to_stage:2,multiplier:1,priority,status:'active',costs_complete:quantity!==null,costs:[{stage:1,entity_id,quantity},{stage:2,entity_id,quantity}],notes:'synthetic fixture'})
test('aggregate multiple stage costs, multiply, allocate only once; ledger unchanged',async()=>{
  const p=await db.createProfile('A'),e=await db.addEntity(p.id,'Synthetic gem','material')
  await db.adjust(p.id,e.id,'set',200)
  await db.saveTarget(p.id,{...input(e.id,40),multiplier:2})
  await db.saveTarget(p.id,input(e.id,50,2))
  const s=await db.getSnapshot(p.id),q=allocateTargets(s.targets,s.balances)
  expect(q.map(t=>[t.state,t.rows[0].needed,t.rows[0].allocated,t.rows[0].deficit])).toEqual([['ready',160,160,0],['missing',100,40,60]])
  expect(summarizeQueue(q)[0]).toMatchObject({needed:260,allocated:200,deficit:60})
  expect(s.balances[0].quantity).toBe(200);expect(s.transactions).toHaveLength(1)
})
test('unknown cost/balance cannot be ready; incomplete earlier target propagates uncertainty',async()=>{
  const p=await db.createProfile('A'),e=await db.addEntity(p.id,'Synthetic','material')
  const a=await db.saveTarget(p.id,input(e.id,null)),b=await db.saveTarget(p.id,input(e.id,2,2))
  expect(allocateTargets([a,b],[]).map(x=>x.state)).toEqual(['unknown','unknown'])
  await db.adjust(p.id,e.id,'set',200)
  const s=await db.getSnapshot(p.id)
  expect(allocateTargets(s.targets,s.balances).map(x=>x.state)).toEqual(['unknown','unknown'])
  await expect(db.saveTarget(p.id,{...input(e.id,null),costs_complete:true})).rejects.toThrow()
  await expect(db.saveTarget(p.id,{...input(e.id,2),from_stage:1})).rejects.toThrow()
})
test('target profile isolation, done excluded and update keeps identity',async()=>{
  const a=await db.createProfile('A'),b=await db.createProfile('B'),e=await db.addEntity(a.id,'Synthetic','currency')
  const t=await db.saveTarget(a.id,input(e.id,7))
  await expect(db.saveTarget(b.id,input(e.id,7))).rejects.toThrow('PROFILE_MISMATCH')
  await expect(db.saveTarget(b.id,input(e.id,7),t.id)).rejects.toThrow('PROFILE_MISMATCH')
  const done=await db.saveTarget(a.id,{...input(e.id,7),status:'done'},t.id)
  expect(done.id).toBe(t.id)
  expect(allocateTargets([done],[])).toEqual([])
  expect((await db.getSnapshot(b.id)).targets).toEqual([])
})
test('backup v2 remaps target costs, v1 still imports, invalid references rejected',async()=>{
  const p=await db.createProfile('A'),e=await db.addEntity(p.id,'Synthetic','material')
  await db.saveTarget(p.id,input(e.id,10));const raw=await db.exportProfile(p.id)
  const copy=await db.importProfile(raw),s=await db.getSnapshot(copy.id)
  expect(s.targets[0].costs[0].entity_id).toBe(s.entities[0].id)
  expect(s.targets[0].profile_id).toBe(copy.id)
  const legacy=JSON.parse(raw);delete legacy.targets;delete legacy.hunter;delete legacy.activity;legacy.backup_schema_version=1
  expect(parseBackup(JSON.stringify(legacy)).targets).toEqual([])
  const bad=JSON.parse(raw);bad.targets[0].costs[0].entity_id=crypto.randomUUID()
  await expect(db.importProfile(JSON.stringify(bad))).rejects.toThrow('INVALID_TARGET_REFERENCE')
})
test('migration from real v1 schema preserves profile balance and adds empty planner',async()=>{
  const old=new Dexie(db.name)
  old.version(1).stores({profiles:'id,created_at',entities:'id,profile_id,[profile_id+kind]',balances:'[profile_id+entity_id],profile_id',ledger:'id,profile_id,&[profile_id+sequence],[profile_id+entity_id]',preferences:'id'})
  const pid=crypto.randomUUID(),eid=crypto.randomUUID(),date=new Date().toISOString()
  await old.table('profiles').add({id:pid,nickname:'Old',created_at:date,updated_at:date,next_sequence:2})
  await old.table('entities').add({id:eid,profile_id:pid,original_name:'Synthetic',kind:'item',created_at:date,status:'user_provided'})
  await old.table('balances').add({profile_id:pid,entity_id:eid,quantity:42,updated_at:date})
  await old.table('ledger').add({id:crypto.randomUUID(),profile_id:pid,entity_id:eid,sequence:1,delta:42,mode:'set',occurred_at:date,reason:''})
  old.close()
  const s=await db.getSnapshot(pid)
  expect(s.balances[0].quantity).toBe(42);expect(s.targets).toEqual([])
})
const catalog={catalog_schema_version:1,dataset_version:'synthetic test',sources:[{id:'source:test',title:'Synthetic fixture',url:null,observed_at:'2026-12-20T00:00:00Z',patch:null,region:null,redistribution_status:'unknown',verification_status:'unverified'}],entities:[{id:'item:test',kind:'material',original_name:'Synthetic stone',aliases:['Test'],description:null,source_id:'source:test',verification_status:'unverified'}],relations:[]}
test('catalog import validates duplicate and dangling IDs, source URLs, atomic replacement and personal isolation',async()=>{
  const p=await db.createProfile('A'),e=await db.addEntity(p.id,'Synthetic','material')
  await db.adjust(p.id,e.id,'set',5)
  await db.importCatalog(JSON.stringify(catalog))
  for(const bad of [
    {...catalog,entities:[...catalog.entities,...catalog.entities]},
    {...catalog,relations:[{id:'relation:bad',from_entity_id:'item:test',to_entity_id:'missing',relation_type:'drop',source_id:'source:test',verification_status:'unverified'}]},
    {...catalog,sources:[{...catalog.sources[0],url:'javascript:alert(1)'}]},
  ])await expect(db.importCatalog(JSON.stringify(bad))).rejects.toThrow()
  expect((await db.catalog.get('active'))?.data.dataset_version).toBe('synthetic test')
  expect((await db.getSnapshot(p.id)).balances[0].quantity).toBe(5)
  expect(parseCatalog(JSON.stringify(catalog)).entities).toHaveLength(1)
})
