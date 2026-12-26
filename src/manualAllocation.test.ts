import 'fake-indexeddb/auto'
import {test,expect} from 'vitest'
import {AvenorDB,parseBackup} from './storage'
import {allocateTargets} from './planner'

test('reservation overrides priority for selected quantity, remaining stock allocates normally; no ledger deduction',async()=>{
 const d=new AvenorDB('manual-reserve-'+crypto.randomUUID())
 try{
  const p=await d.createProfile('QA'),e=await d.addEntity(p.id,'Gem','material')
  await d.adjust(p.id,e.id,'set',10)
  const input={from_stage:0,to_stage:1,multiplier:1,priority:1,status:'active' as const,costs_complete:true,costs:[{stage:1,entity_id:e.id,quantity:10}],notes:''}
  const h=await d.saveTarget(p.id,{...input,name:'High',urgency:'high'}),l=await d.saveTarget(p.id,{...input,name:'Low',urgency:'low'})
  const low=await d.setTargetReservations(p.id,l,[{entity_id:e.id,quantity:4}])
  let s=await d.getSnapshot(p.id),q=allocateTargets(s.targets,s.balances)
  expect(q.map(x=>x.rows[0].allocated)).toEqual([6,4])
  expect(q[1].rows[0]).toMatchObject({manual_requested:4,manual_reserved:4,manual_shortfall:false})
  expect(s.balances[0].quantity).toBe(10);expect(s.transactions).toHaveLength(1)
  await expect(d.setTargetReservations(p.id,h,[{entity_id:e.id,quantity:7}])).rejects.toThrow('INSUFFICIENT_FREE_STOCK')
  await expect(d.setTargetReservations(p.id,l,[])).rejects.toThrow('STALE_TARGET')
  await d.adjust(p.id,e.id,'set',2)
  s=await d.getSnapshot(p.id);q=allocateTargets(s.targets,s.balances)
  expect(q.map(x=>x.rows[0].allocated)).toEqual([0,2]);expect(q[1].rows[0].manual_shortfall).toBe(true)
  await d.setTargetReservations(p.id,low,[])
  s=await d.getSnapshot(p.id);expect(allocateTargets(s.targets,s.balances).map(x=>x.rows[0].allocated)).toEqual([2,0])
 }finally{await d.delete()}
})
test('reservations trim on stage progress, release on pause, restore remaps resource IDs',async()=>{
 const d=new AvenorDB('manual-reserve-'+crypto.randomUUID())
 try{
  const p=await d.createProfile('QA'),e=await d.addEntity(p.id,'Gem','material')
  await d.adjust(p.id,e.id,'set',20)
  const input={name:'Target',from_stage:0,to_stage:2,multiplier:1,priority:1,status:'active' as const,costs_complete:true,costs:[{stage:1,entity_id:e.id,quantity:10},{stage:2,entity_id:e.id,quantity:3}],notes:''}
  const t=await d.saveTarget(p.id,input),r=await d.setTargetReservations(p.id,t,[{entity_id:e.id,quantity:12}])
  const advanced=await d.advanceTarget(p.id,t.id,0,1,false,[],r)
  expect(advanced.manual_reservations).toEqual([{entity_id:e.id,quantity:3}])
  const raw=await d.exportProfile(p.id);expect(parseBackup(raw).targets[0].manual_reservations?.[0].quantity).toBe(3)
  const copy=await d.importProfile(raw),clone=await d.getSnapshot(copy.id)
  expect(clone.targets[0].manual_reservations?.[0].entity_id).toBe(clone.entities[0].id)
  await d.selectProfile(p.id)
  const paused=await d.saveTarget(p.id,{...input,status:'paused',progress_stage:1},t.id)
  expect(paused.manual_reservations).toEqual([])
  expect((await d.getSnapshot(p.id)).balances[0].quantity).toBe(20)
 }finally{await d.delete()}
})

import {farmingGroups} from './farmingGroups'
test('group farming by target and overlapping monster leads, never multiply required materials',async()=>{
 const d=new AvenorDB('farm-groups-'+crypto.randomUUID())
 try{
  const p=await d.createProfile('QA'),a=await d.addEntity(p.id,'Anjanath Scale I','material'),b=await d.addEntity(p.id,'Anjanath Pelt I','material'),c=await d.addEntity(p.id,'Raw Meat','material')
  await d.adjust(p.id,a.id,'set',1);await d.adjust(p.id,b.id,'set',0)
  const input={from_stage:0,to_stage:1,multiplier:1,priority:1,status:'active' as const,costs_complete:true,notes:''}
  await d.saveTarget(p.id,{...input,name:'First',costs:[{stage:1,entity_id:a.id,quantity:3},{stage:1,entity_id:b.id,quantity:2}]})
  await d.saveTarget(p.id,{...input,name:'Second',priority:2,costs:[{stage:1,entity_id:a.id,quantity:1},{stage:1,entity_id:c.id,quantity:5}]})
  const s=await d.getSnapshot(p.id),g=farmingGroups(s.targets,s.entities,s.balances)
  expect(g.targetGroups).toHaveLength(2)
  expect(g.monsterGroups.find(m=>m.name==='Anjanath')?.rows.find(r=>r.entity_id===a.id)?.deficit).toBe(3)
  expect(g.monsterGroups.filter(m=>m.rows.some(r=>r.entity_id===c.id)).length).toBeGreaterThan(1)
  expect(g.monsterGroups.find(m=>m.name==='Apceros')?.rows.find(r=>r.entity_id===c.id)?.deficit).toBeNull()
 }finally{await d.delete()}
})
