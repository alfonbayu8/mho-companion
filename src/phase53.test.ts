import 'fake-indexeddb/auto'
import {expect,test} from 'vitest'
import {AvenorDB,parseBackup} from './storage'
import {allocateTargets} from './planner'
import {estimateQueueFarm,blankActivity,type Farm} from './activities'
test('linked farm goal follows queue stock and requirements, does not reserve twice, unknown remains explicit',async()=>{
 const db=new AvenorDB('phase53-'+crypto.randomUUID())
 try{
  const p=await db.createProfile('Synthetic'),e=await db.addEntity(p.id,'Synthetic gem','material')
  await db.adjust(p.id,e.id,'set',30)
  const input={name:'Synthetic',from_stage:0,to_stage:1,multiplier:1,priority:1,status:'active' as const,costs_complete:true,costs:[{stage:1,entity_id:e.id,quantity:100}],notes:''}
  const first=await db.saveTarget(p.id,input),second=await db.saveTarget(p.id,{...input,priority:2,multiplier:2})
  const snapshot=()=>db.getSnapshot(p.id)
  const goal=async()=>{const s=await snapshot();return estimateQueueFarm(e.id,allocateTargets(s.targets,s.balances),s.balances[0]?.quantity,20)}
  expect(await goal()).toEqual({desired:300,deficit:270,days:14,unknown:false})
  await db.adjust(p.id,e.id,'add',100)
  expect(await goal()).toEqual({desired:300,deficit:170,days:9,unknown:false})
  await db.saveTarget(p.id,{...input,status:'done'},first.id)
  expect(await goal()).toEqual({desired:200,deficit:70,days:4,unknown:false})
  await db.saveTarget(p.id,{...input,costs_complete:false,costs:[]},second.id)
  expect(await goal()).toMatchObject({desired:0,unknown:true})
  expect((await snapshot()).balances[0].quantity).toBe(130)
 }finally{await db.delete()}
})
test('favorites scoped to profile and restored; linked goals keep reference identity across backup',async()=>{
 const db=new AvenorDB('phase53-'+crypto.randomUUID())
 try{
  const p=await db.createProfile('A'),other=await db.createProfile('B'),r=await db.addEntity(p.id,'Synthetic','material')
  await expect(db.setResourcePinned(other.id,r.id,true)).rejects.toThrow('PROFILE_MISMATCH')
  await db.setResourcePinned(p.id,r.id,true)
  const farm:Farm={id:crypto.randomUUID(),name:'Synthetic goal',resource_id:r.id,desired:0,goal_mode:'upgrade_queue',rate:null,notes:'',status:'active'}
  const a=blankActivity(p.id);await db.saveActivity(p.id,{...a,farming:[farm]},0)
  await expect(db.saveActivity(p.id,{...a,revision:1,farming:[farm,{...farm,id:crypto.randomUUID()}]},1)).rejects.toThrow()
  const raw=await db.exportProfile(p.id),copy=await db.importProfile(raw),s=await db.getSnapshot(copy.id)
  expect(s.entities[0].pinned).toBe(true)
  expect(s.activity.farming[0].resource_id).toBe(s.entities[0].id)
  expect(s.activity.farming[0].goal_mode).toBe('upgrade_queue')
  expect(s.balances).toEqual([])
  const old=JSON.parse(raw);delete old.entities[0].pinned;delete old.activity.farming[0].goal_mode
  expect(parseBackup(JSON.stringify(old)).activity.farming[0].goal_mode).toBeUndefined()
 }finally{await db.delete()}
})
