import 'fake-indexeddb/auto'
import {expect,test} from 'vitest'
import {AvenorDB} from './storage'
import {aggregate,gearPlan,planComplete} from './wikiEngine'
import {compareGearRecipe} from './recipeReview'
import {visageFeedBudget,regularGearGates} from './calculatorReferences'
import {engravingPaths,namedEngravingPlans} from './engravingPlanner'
import type {WikiGear} from './wikiDataset'
const gear:WikiGear={id:'fixture-gear',name:'Fixture blade',type:'weapon',weapon_type:'Long Sword',attribute:'Fire',slot:null,set:null,initial_rarity:14,max_rarity:17,source:'https://example.com/fixture',patch:'Season 1',verification:'candidate',set_effect:null,skills:[],stages:[{label:'Craft R14',rarity:14,type:'craft',complete:true,costs:[{name:'Fixture ore',quantity:4,kind:'material',sources:[]}]}]}
test('recipe review detects stage cost changes and historical season without mutating backup, stock or target',async()=>{
 const db=new AvenorDB('batch14-final-'+crypto.randomUUID())
 try{
  const p=await db.createProfile('Fixture'),[t]=await db.saveWikiPlans(p.id,[gearPlan(gear,0,14,'S1')])
  const snapshot=await db.getSnapshot(p.id)
  expect(t.wiki_ref?.gear_ref).toEqual({id:gear.id,from:0,to:14,type:'weapon'})
  expect(compareGearRecipe(t,snapshot.entities,[gear])).toEqual({state:'same',changes:[]})
  const newer={...gear,stages:[{...gear.stages[0],costs:[{...gear.stages[0].costs[0],quantity:7}]}]}
  expect(compareGearRecipe(t,snapshot.entities,[newer])).toEqual({state:'changed',changes:[{stage:1,name:'Fixture ore',before:4,after:7}]})
  expect(compareGearRecipe(t,snapshot.entities,[]).state).toBe('missing')
  expect(compareGearRecipe({...t,wiki_ref:{...t.wiki_ref!,season:'S0'}},snapshot.entities,[gear]).state).toBe('historical')
  expect((await db.getSnapshot(p.id)).targets[0]).toEqual(t)
  expect(snapshot.balances).toEqual([])
  const clone=await db.importProfile(await db.exportProfile(p.id))
  const restored=await db.getSnapshot(clone.id)
  expect(compareGearRecipe(restored.targets[0],restored.entities,[gear]).state).toBe('same')
 }finally{await db.delete()}
})
test('S1 gear explicitly includes unknown Zenny; missing steps are not zero',()=>{
 const p=gearPlan(gear,0,17,'S1')
 expect(aggregate([p]).find(r=>r.name==='Zenny')).toMatchObject({known:0,quantity:null,unknown:true})
 expect(planComplete(p)).toBe(false)
 expect(regularGearGates.map(r=>[r.rarity,r.temperingStage,r.tasks])).toEqual([[15,null,null],[16,4,13],[17,6,23]])
})
test('feed helper uses sourced base and max XP, not Album EXP; validates input',()=>{
 expect(visageFeedBudget('Rare',1,1)).toBe(25)
 expect(visageFeedBudget('Epic',10,1)).toBe(25700)
 expect(visageFeedBudget('Superior',10,1)).toBe(64250)
 expect(visageFeedBudget('Superior',10,15)).toBe(963750)
 expect(()=>visageFeedBudget('Rare',11,1)).toThrow()
 expect(()=>visageFeedBudget('Rare',1,16)).toThrow()
})
test('Yumia has Dragon core material, owner cap preserved and specific reference linked',()=>{
 const p=engravingPaths('Yumia','Primal Engraved Gem')
 expect(p[6].nodes).toHaveLength(4)
 expect(p[6].nodes[0].costs.some(c=>c.name==='Dragoncursed Engraved Gem')).toBe(true)
 const plans=namedEngravingPlans('Yumia',p,[0,0,0,0,0,0,0],[0,0,0,0,0,0,1],80)
 expect(plans[0].steps[0].source).toContain('/yumia/kit/')
})
