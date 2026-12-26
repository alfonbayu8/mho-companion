import 'fake-indexeddb/auto'
import {expect,test} from 'vitest'
import {gameModes,energyBudget,evaluateHunts,suggestHunts,activityPoints,seedGameTasks,radiantFirstClear} from './gameModes'
import {blankActivity,toggleTask} from './activities'
import {AvenorDB} from './storage'
import {allocateTargets,targetProgress} from './planner'
import {queueReplenish} from './queueReplenish'
test('all reward tables loaded directly and no invented upper-tier drops',()=>{
 expect(gameModes.hunt.modes.reduce((n,m)=>n+m.difficulties.length,0)).toBe(35)
 expect(gameModes.marathon.difficulties.flatMap(m=>m.chests)).toHaveLength(15)
 expect(gameModes.radiantShop.listings).toHaveLength(17)
 expect(evaluateHunts(120,[{mode:'Buddy Ascension Materials',difficulty:5,runs:2}])).toMatchObject({runs:2,remaining:80,adventureRankExp:400,rewards:{'Supreme Felyne Food':2,'Tasty Felyne Food':18}})
 expect(evaluateHunts(120,[{mode:'Buddy Ascension Materials',difficulty:5,runs:2}]).rewards).not.toHaveProperty('Gourmet Felyne Food')
 expect(radiantFirstClear(3,true)).toBe(9600)
 expect(gameModes.radiantShop.listings.reduce((n,r)=>n+r.price*(r.weeklyLimit??0),0)).toBe(12200)
})
test('energy must be explicitly converted to regular, 20/run, no overbudget or unknown rates',()=>{
 expect(energyBudget(80,100,40)).toEqual({regular:120,stored:60,maxRuns:6})
 expect(()=>energyBudget(80,100,41)).toThrow()
 expect(()=>evaluateHunts(100,[{mode:'Zenny',difficulty:5,runs:6}])).toThrow()
 expect(suggestHunts(120,5,[{name:'Zenny',kind:'currency',deficit:80000}], 'smart')).toEqual([{mode:'Zenny',difficulty:5,runs:1}])
 expect(suggestHunts(120,5,[{name:'Zenny',kind:'currency',deficit:null}], 'smart')).toEqual([])
})
test('AP caps, reset Monday at 04 WIB, no duplicated game tasks',()=>{
 let a=seedGameTasks(blankActivity(crypto.randomUUID()))
 expect(a.tasks).toHaveLength(13);expect(seedGameTasks(a).tasks).toHaveLength(13)
 for(let day=21;day<=25;day++){
  const at=new Date('2026-12-'+day+'T03:00:00Z')
  for(const t of a.tasks)a=toggleTask(a,t,at)
 }
 expect(activityPoints(a,new Date('2026-12-25T04:00:00Z'))).toMatchObject({today:120,weekly:500})
 expect(activityPoints(a,new Date('2026-12-27T20:59:00Z')).weekly).toBe(500)
 expect(activityPoints(a,new Date('2026-12-27T21:00:00Z')).weekly).toBe(0)
})
test('progress and real ledger deduction are atomic, release completed requirements, reject repeated click',async()=>{
 const d=new AvenorDB('batch15-'+crypto.randomUUID())
 try{
  const p=await d.createProfile('Test'),e=await d.addEntity(p.id,'Zenny','currency')
  await d.adjust(p.id,e.id,'set',100)
  const t=await d.saveTarget(p.id,{name:'Plan',from_stage:0,to_stage:2,multiplier:1,priority:1,status:'active',costs_complete:true,costs:[{stage:1,entity_id:e.id,quantity:20},{stage:2,entity_id:e.id,quantity:40}],notes:''})
  const updated=await d.advanceTarget(p.id,t.id,0,1,false,[{entity_id:e.id,quantity:15,expected:100}],t)
  expect(targetProgress(updated)).toBe(1)
  await expect(d.advanceTarget(p.id,t.id,0,1,false,[{entity_id:e.id,quantity:15,expected:100}],t)).rejects.toThrow('STALE_TARGET')
  let s=await d.getSnapshot(p.id)
  expect(s.balances[0].quantity).toBe(85);expect(allocateTargets(s.targets,s.balances)[0].rows[0].needed).toBe(40)
  await d.advanceTarget(p.id,t.id,1,2,true,[],updated)
  s=await d.getSnapshot(p.id)
  expect(s.targets[0].status).toBe('done');expect(s.balances[0].quantity).toBe(85)
  expect(allocateTargets(s.targets,s.balances)).toEqual([])
 }finally{await d.delete()}
})
test('verified Replenish commits both ledger legs once; stale repeat rejected',async()=>{
 const d=new AvenorDB('batch15-'+crypto.randomUUID())
 try{
  const p=await d.createProfile('Test'),a=await d.addEntity(p.id,'Primal Engraved Gem','material'),b=await d.addEntity(p.id,'Blazing Engraved Gem','material')
  await d.adjust(p.id,a.id,'set',10);await d.adjust(p.id,b.id,'set',0)
  await d.saveTarget(p.id,{name:'Plan',from_stage:0,to_stage:1,multiplier:1,priority:1,status:'active',costs_complete:true,costs:[{stage:1,entity_id:a.id,quantity:3},{stage:1,entity_id:b.id,quantity:9}],notes:''})
  const before=await d.getSnapshot(p.id),plan=queueReplenish(before.targets,before.entities,before.balances)
  expect(plan.suggestions).toEqual([{from:'Primal Engraved Gem',to:'Blazing Engraved Gem',consume:7,receive:7}])
  await d.confirmQueueConversions(p.id,plan.suggestions,plan.stock)
  await expect(d.confirmQueueConversions(p.id,plan.suggestions,plan.stock)).rejects.toThrow('STALE_CONVERSION')
  const after=await d.getSnapshot(p.id)
  expect(after.balances.find(x=>x.entity_id===a.id)?.quantity).toBe(3)
  expect(after.balances.find(x=>x.entity_id===b.id)?.quantity).toBe(7)
  expect(after.transactions).toHaveLength(4)
 }finally{await d.delete()}
})

import {auditStudyCoverage} from './monsterReference'
test('Investigation audit distinguishes known objective coverage from game-wide total',()=>{
 expect(auditStudyCoverage()).toEqual({sourceLists:50,nonEmptyLists:38,recorded:821,unique:821,duplicateIds:0,exact:150,community:671})
})
test('study progress persists per account, no inferred completion or stock updates',async()=>{
 const d=new AvenorDB('study-'+crypto.randomUUID())
 try{
  const p=await d.createProfile('Test'),s=await d.getSnapshot(p.id)
  await d.saveActivity(p.id,{...s.activity,study_progress:[{objective_id:'anjanath-01',count:1,done:false}]},s.activity.revision)
  const updated=await d.getSnapshot(p.id)
  expect(updated.activity.study_progress).toEqual([{objective_id:'anjanath-01',count:1,done:false}])
  expect(updated.balances).toEqual([])
  const other=await d.createProfile('Other')
  expect((await d.getSnapshot(other.id)).activity.study_progress).toBeUndefined()
 }finally{await d.delete()}
})
