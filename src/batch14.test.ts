import 'fake-indexeddb/auto'
import {expect,test} from 'vitest'
import {aggregate,afterReplenish,apexPlan,cost,exactProgressionPlan,planComplete,replenish,resourceKey,stockFromEntities,visagePlans} from './wikiEngine'
import {engravingPaths,namedEngravingPlans} from './engravingPlanner'
import {AvenorDB} from './storage'
import {allocateTargets} from './planner'
const p=(level:number,ascended=false)=>({level,ascended})
test('exact progression distinguishes ascension at same level; no backwards path',()=>{
 const plan=exactProgressionPlan('Fated','character',p(20),p(20,true))
 expect(plan.steps).toHaveLength(1)
 expect(aggregate([plan]).find(r=>r.name==='Clear Amber')?.known).toBe(3)
 expect(exactProgressionPlan('Fated','character',p(20,true),p(30)).steps.map(s=>s.label)).toEqual(['Lv. 20 → 30'])
 expect(()=>exactProgressionPlan('Fated','character',p(20,true),p(20))).toThrow('RANGE')
 expect(()=>exactProgressionPlan('Fated','character',p(21,true),p(30))).toThrow('RANGE')
})
test('partial level not prorated, full cap ascension preserved and no imaginary costs',()=>{
 const plan=exactProgressionPlan('Fated','character',p(18),p(23))
 expect(plan.steps.map(s=>s.label)).toEqual(['Lv. 18 → 20','Ascension I (Lv. 20)','Lv. 20 → 23'])
 expect(planComplete(plan)).toBe(false)
 expect(aggregate([plan]).find(r=>r.name==='Zenny')).toMatchObject({known:9000,unknown:true,quantity:null})
 expect(aggregate([plan]).find(r=>r.name==='Verdant Dew')).toMatchObject({known:0,unknown:true})
})
test('Buddy exact progress does not include duplicate/tier requirements and preserves player-reported high range',()=>{
 const plan=exactProgressionPlan('Buddy','buddy',p(60,true),p(80),'Dewberry')
 expect(aggregate([plan]).find(r=>r.name==='Dewberry')?.known).toBe(2240)
 expect(aggregate([plan]).find(r=>r.name==='Supreme Felyne Food')?.known).toBe(12)
 expect(exactProgressionPlan('Buddy','buddy',p(64),p(69),'Dewberry').steps[0].costs.every(r=>r.quantity===null)).toBe(true)
})
test('season candidate R17 never marks absent recipes as zero or historical recipes verified',()=>{
 const plan=apexPlan('Apex',14,17,5,5,0,0,'S1')
 expect(plan.steps).toHaveLength(3)
 expect(aggregate([plan]).find(r=>r.name==='Zenny')).toMatchObject({known:0,unknown:true})
 expect(planComplete(apexPlan('Apex',9,14,0,0,0,0,'S1'))).toBe(false)
})
test('shared primal budget and shard conversion reserve direct costs and never double spend',()=>{
 const names:Record<string,number>={'Primal Engraved Gem':10,'Blazing Engraved Gem':0,'Torrent Engraved Gem':0,'Resonance Shard':25,'Resonance Crystal':0}
 const stock=Object.fromEntries(Object.entries(names).map(([name,n])=>[resourceKey(cost(name,0)),n]))
 const req=[cost('Primal Engraved Gem',3),cost('Blazing Engraved Gem',5),cost('Torrent Engraved Gem',5),cost('Resonance Shard',5),cost('Resonance Crystal',3)]
 const c=replenish(req,stock)
 expect(c).toEqual([{from:'Primal Engraved Gem',to:'Blazing Engraved Gem',consume:5,receive:5},{from:'Primal Engraved Gem',to:'Torrent Engraved Gem',consume:2,receive:2},{from:'Resonance Shard',to:'Resonance Crystal',consume:20,receive:2}])
 const after=afterReplenish(stock,c)
 expect(after[resourceKey(cost('Primal Engraved Gem',0))]).toBe(3)
 expect(stock[resourceKey(cost('Primal Engraved Gem',0))]).toBe(10)
 expect(replenish([cost('Primal Engraved Gem',null),cost('Blazing Engraved Gem',5)],stock)).toEqual([])
})
test('named engravings follow separate level 80 paths and owner IV cap',()=>{
 const paths=engravingPaths('Fated','Primal Engraved Gem','Support')
 expect(paths[3].title).toBe('Explosive Shot: Heal')
 expect(paths[6].nodes).toHaveLength(4)
 const done=[3,0,1,0,0,0,0],target=[3,1,3,0,0,0,0]
 expect(namedEngravingPlans('Fated',paths,done,target,80).map(p=>p.steps.length)).toEqual([1,2])
 expect(()=>namedEngravingPlans('Fated',paths,[0,1,0,0,0,0,0],target,80)).toThrow('PREREQUISITE')
 expect(()=>namedEngravingPlans('Fated',paths,done,target,70)).toThrow('RANGE')
})
test('Visage independent sketch target and known duplicate XP',()=>{
 const base={name:'Visage',quality:'Superior' as const,level:6,target:6,xp:0,sketched:1,sketch:true,reshuffle:0}
 expect(visagePlans([{...base,sketchTarget:2}],'Rough Pigment',{})[0].steps).toHaveLength(1)
 const rows=visagePlans([{...base,level:1,target:2,sketched:0,sketch:false,duplicateXp:500}],'Rough Pigment',{})
 expect(aggregate(rows).find(r=>r.name==='Rough Pigment')?.known).toBe(15)
})
test('legacy food names are resolved without creating duplicate stock; target snapshot and priority persist',async()=>{
 const d=new AvenorDB('batch14-'+crypto.randomUUID())
 try{
  const profile=await d.createProfile('Test'),entity=await d.addEntity(profile.id,'Tastycorn','material')
  await d.adjust(profile.id,entity.id,'set',3)
  const plan=exactProgressionPlan('Buddy','buddy',p(20),p(20,true))
  const normal=await d.saveWikiPlans(profile.id,[plan])
  const high=await d.saveWikiPlans(profile.id,[plan],{name:'Ascend',urgency:'high'})
  const s=await d.getSnapshot(profile.id)
  expect(s.entities.filter(e=>e.kind==='material')).toHaveLength(1)
  expect(stockFromEntities(s.entities,s.balances)[resourceKey(cost('Tasty Felyne Food',0))]).toBe(3)
  expect(high[0]).toMatchObject({name:'Ascend',urgency:'high',wiki_ref:{stages:[{label:'Ascension I (Lv. 20)'}]}})
  expect(allocateTargets([...normal,...high],s.balances)[0].target.id).toBe(high[0].id)
  expect(s.balances[0].quantity).toBe(3)
 }finally{await d.delete()}
})
