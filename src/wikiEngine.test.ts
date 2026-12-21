import 'fake-indexeddb/auto'
import {expect,test} from 'vitest'
import {AvenorDB} from './storage'
import {aggregate,apexPlan,armorSkills,buddyPlan,characterPlan,cost,engravingPlans,gearPlan,planComplete,replenish,resourceKey,visageLoadout,visagePlans,xpCosts} from './wikiEngine'
import {emptyWiki,parseWiki,type WikiGear,type WikiVisage} from './wikiDataset'
import {qualities,visageSets} from './wikiData'
const qty=(ps:Parameters<typeof aggregate>[0],n:string)=>aggregate(ps).find(r=>r.name===n)
const prov={source:'Synthetic fixture',verification:'observed' as const,patch:null}
const gear:WikiGear={...prov,id:'test-gear',name:'Synthetic armor',type:'armor',weapon_type:null,attribute:null,slot:'Head',set:'Synthetic set',initial_rarity:11,max_rarity:14,stages:[{label:'Craft',rarity:11,type:'craft',costs:[{name:'Synthetic ore',quantity:10,kind:'material',sources:['Synthetic hunt']}],complete:true},{label:'R12',rarity:12,type:'upgrade',costs:[{name:'Synthetic ore',quantity:2,kind:'material',sources:['Synthetic hunt']}],complete:true},{label:'R13',rarity:13,type:'upgrade',costs:[{name:'Synthetic ore',quantity:3,kind:'material',sources:[]}],complete:true},{label:'R14',rarity:14,type:'upgrade',costs:[{name:'Synthetic ore',quantity:4,kind:'material',sources:[]}],complete:true}],skills:[{rarity:14,skills:[{name:'Test Skill',level:4,max:7}]}],set_effect:'Test effect'}
test('gear craft vs already crafted and missing stages',()=>{
 expect(qty([gearPlan(gear,0,14)],'Synthetic ore')?.known).toBe(19)
 expect(qty([gearPlan(gear,11,14)],'Synthetic ore')?.known).toBe(9)
 const incomplete=gearPlan({...gear,stages:gear.stages.slice(0,2)},11,14)
 expect(planComplete(incomplete)).toBe(false);expect(incomplete.steps).toHaveLength(3)
 expect(qty([incomplete],'Synthetic ore')?.known).toBe(2)
})
test('Apex forge R9 has no Zenny, upgrades and awakening cost Zenny',()=>{
 const p=apexPlan('Synthetic Apex',0,14,0,0,0,0)
 expect(qty([p],'Radiant Crystal')?.known).toBe(77)
 expect(qty([p],'Radiant Gem')?.known).toBe(1)
 expect(qty([p],'Zenny')).toMatchObject({known:650000,quantity:650000,unknown:false})
 expect(planComplete(p)).toBe(true)
 expect(qty([apexPlan('Apex',0,9,0,0,0,0)],'Zenny')).toBeUndefined()
 expect(qty([apexPlan('Apex',0,14,0,5,0,0)],'Zenny')?.known).toBe(1100000)
 const crafted=apexPlan('Synthetic Apex',9,14,0,5,0,0)
 expect(qty([crafted],'Radiant Crystal')?.known).toBe(65)
 expect(qty([crafted],'Lucent Crystallite')?.known).toBe(90)
 expect(qty([crafted],'Radiant Gem')).toBeUndefined()
})
test('Character progression has 13 stages and flags disputed Dew',()=>{
 const p=characterPlan('Synthetic',0,13)
 expect(p.steps).toHaveLength(13);expect(planComplete(p)).toBe(false)
 expect(qty([p],'Mystic Dew')).toMatchObject({known:100,unknown:true})
 expect(qty([p],'Zenny')?.known).toBe(3517000)
 expect(characterPlan('Synthetic',11,13).steps).toHaveLength(2)
})
test('Buddy high-level observations are independent of the candidate early rows',()=>{
 const p=buddyPlan('Synthetic',10,13,'Dewberry',{})
 expect(qty([p],'Dewberry')?.known).toBe(2240)
 expect(qty([p],'Zenny')?.known).toBe(2564000)
 expect(p.steps[0].evidence).toBe('observed');expect(p.steps[2].evidence).toBe('observed')
})
test('Engraving 5 branches have 28 nodes; Fated reference final attribute costs',()=>{
 const ps=engravingPlans('Synthetic',[0,0,0,0,0],'Primal Engraved Gem',80)
 expect(ps.map(p=>p.steps.length)).toEqual([7,6,6,4,5])
 expect(qty(ps.filter(p=>p.name.endsWith('Core Attribute')),'Primal Engraved Gem')?.known).toBe(16000)
 expect(qty(ps.filter(p=>p.name.endsWith('Core Attribute')),'Zenny')?.known).toBe(3800000)
 expect(engravingPlans('Synthetic',[7,6,6,4,5],'Primal Engraved Gem',80)).toEqual([])
 expect(()=>engravingPlans('Synthetic',[7,0,0,0,0],'Primal Engraved Gem',50)).toThrow()
})
test('Visage different quality, partial level, five sketches and observed reshuffle',()=>{
 const ps=visagePlans(qualities.map(quality=>({name:quality,quality,level:1,target:10,xp:0,sketched:0,sketch:true,reshuffle:1})),'Rough Pigment',{})
 expect(ps.map(p=>p.steps.length)).toEqual([7,7,7]);expect(qty(ps,'Rough Pigment')?.known).toBe(1200)
 for(const n of ['Pure Brush','Unusual Brush','Radiant Brush'])expect(qty(ps,n)?.known).toBe(20)
 const partial=visagePlans([{name:'Synthetic',quality:'Rare',level:8,target:10,xp:500,sketched:4,sketch:true,reshuffle:0}],'Rough Pigment',{})
 expect(qty(partial,'Rough Pigment')?.known).toBe(35)
 expect(qty(partial,'Pure Brush')?.known).toBe(2)
})
test('Auto EXP allocates known inventory once across stages',()=>{
 const stock={[resourceKey(cost('Luminous Pigment',0))]:1}
 const items=[['Rough Pigment',100],['Luminous Pigment',5000]] as const
 expect(xpCosts(5000,items,'auto',stock)).toEqual([cost('Luminous Pigment',1)])
 expect(xpCosts(5000,items,'auto',stock)).toEqual([cost('Rough Pigment',50)])
})
test('Replenish reserves direct demand and never assumes unknown stock',()=>{
 const s=Object.fromEntries([['Clear Amber',30],['Gleam Amber',3],['Shimmer Amber',0]].map(([n,q])=>[resourceKey(cost(String(n),0)),q]))
 expect(replenish([cost('Clear Amber',3),cost('Gleam Amber',4),cost('Shimmer Amber',2)],s as Record<string,number>)).toEqual([{from:'Clear Amber',to:'Gleam Amber',consume:3,receive:1},{from:'Clear Amber',to:'Gleam Amber',consume:18,receive:6},{from:'Gleam Amber',to:'Shimmer Amber',consume:6,receive:2}])
 expect(replenish([cost('Shimmer Amber',2)],{})).toEqual([])
 expect(replenish([cost('Clear Amber',null),cost('Shimmer Amber',2)],s as Record<string,number>)).toEqual([])
})
test('Visage core counts for cumulative normal and special set thresholds; cost validated',()=>{
 const row=(id:string,set:WikiVisage['set'],cost:WikiVisage['cost']):WikiVisage=>({...prov,id,name:id,set,cost,quality:'Rare',core_effect:id==='1'?'Core test':null,sources:[],sketch_stats:[]})
 const data=emptyWiki(),basic=[1,2,3,4].map(i=>row(String(i),visageSets[0],3))
 expect(visageLoadout(basic,data)).toMatchObject({total:12,valid:true,core:'Core test',sets:[{pieces:2},{pieces:4}]})
 expect(visageLoadout([...basic,row('5',visageSets[11],1)],data).valid).toBe(false)
 const special=[row('1',visageSets[11],1),row('2',visageSets[11],4)]
 expect(visageLoadout(special,data).sets.map(s=>s.pieces)).toEqual([1,2])
 expect(visageLoadout([special[0],special[0]],data).valid).toBe(false)
})
test('Armor rarity skill sums are capped; only recorded two-piece set effects',()=>{
 const r=armorSkills([{g:gear,rarity:14},{g:{...gear,id:'second',slot:'Chest'},rarity:14}])
 expect(r.skills[0]).toMatchObject({level:8,effective:7,max:7});expect(r.sets[0][1].count).toBe(2)
 expect(armorSkills([{g:gear,rarity:11}]).incomplete).toBe(true)
})
test('dataset rejects missing complete costs, duplicate slots or invalid set thresholds',()=>{
 expect(parseWiki(JSON.stringify({...emptyWiki(),gear:[gear]})).gear).toHaveLength(1)
 expect(()=>parseWiki(JSON.stringify({...emptyWiki(),gear:[{...gear,stages:[{...gear.stages[0],costs:[]}]}]}))).toThrow()
 expect(()=>parseWiki(JSON.stringify({...emptyWiki(),set_effects:[{...prov,set:visageSets[0],pieces:1,effect:'Invalid threshold'}]}))).toThrow()
})
test('save plans atomically preserves balances, creates unknown resources and respects active profiles',async()=>{
 const d=new AvenorDB('wiki-test-'+crypto.randomUUID())
 try{
  const p=await d.createProfile('Synthetic'),e=await d.addEntity(p.id,'Zenny','currency')
  await d.adjust(p.id,e.id,'set',100)
  const plans=engravingPlans('Synthetic',[6,6,6,4,4],'Primal Engraved Gem',80)
  const targets=await d.saveWikiPlans(p.id,plans);expect(targets).toHaveLength(2);expect(targets.every(t=>!t.costs_complete)).toBe(true)
  expect((await d.getSnapshot(p.id)).balances[0].quantity).toBe(100)
  const gearTargets=await d.saveWikiPlans(p.id,[gearPlan(gear,11,14)])
  const s=await d.getSnapshot(p.id);expect(gearTargets[0].costs.map(c=>c.stage)).toEqual([1,2,3]);expect(s.entities.some(e=>e.original_name==='Synthetic ore')).toBe(true);expect(s.balances).toHaveLength(1)
  await d.createProfile('Other');await expect(d.saveWikiPlans(p.id,plans)).rejects.toThrow('PROFILE_MISMATCH')
 }finally{await d.delete()}
})
test('ambiguous resource rolls back all creations; Wiki import is isolated and rejects stale replacements',async()=>{
 const d=new AvenorDB('wiki-test-'+crypto.randomUUID())
 try{
  const p=await d.createProfile('Synthetic');await d.addEntity(p.id,'Synthetic ore','material');await d.addEntity(p.id,'synthetic ore','material')
  await expect(d.saveWikiPlans(p.id,[characterPlan('Synthetic',0,1),gearPlan(gear,11,14)])).rejects.toThrow('AMBIGUOUS_RESOURCE')
  const s=await d.getSnapshot(p.id);expect(s.entities).toHaveLength(2);expect(s.targets).toEqual([])
  const data={...emptyWiki(),dataset_version:'review-1',gear:[gear]};await d.installWiki(data,null)
  await expect(d.installWiki({...data,dataset_version:'review-2'},null)).rejects.toThrow('STALE_WIKI')
  expect((await d.wikiCatalog.get('active'))?.data.dataset_version).toBe('review-1')
  expect(await d.catalog.get('active')).toBeUndefined()
 }finally{await d.delete()}
})
