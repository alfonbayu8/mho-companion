import {expect,test} from 'vitest'
import {referenceCatalog, referenceGear, referenceId, withReferenceGear} from './referenceCatalog'
import {parseCatalog} from './catalog'
import {replaceCatalog} from './studioModel'
import {acquisitionRows} from './catalogAcquisition'
import {emptyWiki,wikiDatasetSchema} from './wikiDataset'
import {aggregate,armorSkills,gearPlan,planComplete} from './wikiEngine'
import {globalSearch} from './globalSearch'
const L=(i:string)=>i
test('bundled reference is importable and independently sourced, with no personal data or false verified status',()=>{
 expect(referenceCatalog.entities.length).toBeGreaterThan(150)
 expect(referenceCatalog.relations.length).toBeGreaterThan(120)
 expect(parseCatalog(JSON.stringify(referenceCatalog))).toEqual(referenceCatalog)
 expect(replaceCatalog(JSON.stringify(referenceCatalog)).entities.length).toBe(referenceCatalog.entities.length)
 expect(referenceCatalog.entities.every(e=>e.verification_status==='unverified')).toBe(true)
 expect(referenceCatalog.sources.every(e=>e.url?.startsWith('https://'))).toBe(true)
 expect(referenceCatalog.entities.find(e=>e.id===referenceId('material','Tastycorn'))?.aliases).toContain('Tasty Acorn')
 expect(referenceCatalog.entities.find(e=>e.original_name==='Zenny')?.kind).toBe('currency')
 expect(referenceCatalog.entities.find(e=>e.original_name==='Radiant Crystal')?.kind).toBe('material')
})
test('documented weapon ingredients exclude craft when current rarity is 11 and do not assume Zenny',()=>{
 const w=referenceGear.find(g=>g.type==='weapon')!
 const first=gearPlan(w,0,14),later=gearPlan(w,11,14)
 const counts=(p:typeof first)=>Object.fromEntries(aggregate([p]).map(c=>[c.name,c.quantity]))
 expect(first.steps.length).toBe(4);expect(later.steps.length).toBe(3)
 expect(counts(first)).toMatchObject({"Hunter's Jade V":8,"Hunter's Jade VI":8,'Radiant Legiana Hide V':12,'Radiant Legiana Claw V':12,'Radiant Legiana Hide VI':4,'Radiant Legiana Claw VI':4,'Radiant Crystal':47,Zenny:null})
 expect(counts(later)).toMatchObject({"Hunter's Jade V":4,'Radiant Legiana Hide V':8,'Radiant Legiana Claw V':8,'Radiant Crystal':47,Zenny:null})
 expect(planComplete(first)).toBe(false)
 expect(acquisitionRows(referenceCatalog,referenceId('material',"Hunter's Jade V")).map(r=>r.entry.original_name)).toContain('Free Hunt: Difficulty V')
 expect(acquisitionRows(referenceCatalog,referenceId('material','Radiant Legiana Hide VI')).some(r=>r.entry.original_name==='Radiant Legiana'&&!r.verified)).toBe(true)
})
test('five independent armor slots aggregate, skill caps retained and local imports win',()=>{
 const armor=referenceGear.filter(g=>g.set==='Radiant Legiana')
 expect(new Set(armor.map(g=>g.slot)).size).toBe(5)
 const counts=Object.fromEntries(aggregate(armor.map(g=>gearPlan(g,0,14))).map(c=>[c.name,c.quantity]))
 expect(counts).toMatchObject({"Hunter's Jade V":40,"Hunter's Jade VI":40,'Radiant Legiana Scale V':48,'Radiant Legiana Hide V':36,'Radiant Legiana Claw V':36,Zenny:null})
 const skill=armorSkills(armor.map(g=>({g,rarity:14})))
 expect(skill.incomplete).toBe(false)
 expect(skill.skills.find(s=>s.name==='Ice Damage Up')).toMatchObject({level:4,max:7})
 expect(skill.sets[0]?.[1]).toMatchObject({count:5,effect:expect.stringContaining('+1 Blessing')})
 const local={...emptyWiki(),gear:[{...armor[0],id:'local-helm',name:'Radiant Legiana Helm V'}]}
 expect(wikiDatasetSchema.parse(withReferenceGear(local)).gear).toHaveLength(referenceGear.length)
 expect(withReferenceGear(local).gear.find(g=>g.slot==='Head')?.id).toBe('local-helm')
 expect(local.gear).toHaveLength(1)
})
test('guest search resolves reference entries with explicit source routing',()=>{
 const r=globalSearch('Radiant Shattercryst',undefined,null,L,String).find(g=>g.id==='database')?.results[0]
 expect(r?.to).toContain('source=public')
 expect(r?.title).toBe('Radiant Shattercryst+ VI')
})

test('all eight weapon types are represented and each family has a continuous rarity path',()=>{
 const weapons=referenceGear.filter(g=>g.type==='weapon')
 expect(new Set(weapons.map(g=>g.weapon_type)).size).toBe(8)
 expect(referenceGear).toHaveLength(24)
 expect(wikiDatasetSchema.parse(withReferenceGear(emptyWiki())).gear).toHaveLength(24)
 for(const g of referenceGear){
  expect(g.stages.map(s=>s.rarity)).toEqual(Array.from({length:g.max_rarity-g.initial_rarity+1},(_,i)=>i+g.initial_rarity))
  expect(g.stages.filter(s=>s.type==='craft')).toHaveLength(1)
  for(const s of g.stages)for(const c of s.costs)expect(referenceCatalog.entities.some(e=>e.id===referenceId(c.kind,c.name))).toBe(true)
 }
})
test('R1 starter, name-changing R8 and R5 gear, and direct R14 craft count only selected stages',()=>{
 const counts=(name:string,from=0)=>{const g=referenceGear.find(g=>g.name===name)!;return Object.fromEntries(aggregate([gearPlan(g,from,14)]).map(c=>[c.name,c.quantity]))}
 expect(counts('Guild Crimson Crest Heavy Bowgun (Water) VI')).toMatchObject({"Hunter's Jade I":4,"Hunter's Jade II":2,"Hunter's Jade III":4,"Hunter's Jade IV":4,"Hunter's Jade V":8,"Hunter's Jade VI":8,'Iron Ore':36,'Radiant Crystal':47,Zenny:null})
 expect(counts('Shattercryst+ VI')).toMatchObject({'Legiana Hide III':6,'Legiana Hide IV':7,'Legiana Hide V':8,'Legiana Hide VI':4,'Radiant Crystal':47,Zenny:null})
 expect(counts('Radiant Anja Striker VI')).toMatchObject({'Radiant Anjanath Pelt II':7,'Radiant Anjanath Pelt III':6,'Radiant Anjanath Pelt IV':7,'Radiant Anjanath Pelt V':8,'Radiant Anjanath Pelt VI':4,'Radiant Crystal':47})
 expect(counts('Radiant Anja Striker VI',7)).not.toHaveProperty('Radiant Anjanath Pelt II')
 expect(counts('Radiant Griffon Blazooka VI')).toMatchObject({"Hunter's Jade VI":4,'Radiant Black Diablos Carapace VI':4,'Radiant Diablos Fang VI':4,'Radiant Crystal':20,Zenny:null})
 expect(counts('Radiant Griffon Blazooka VI',14)).toEqual({})
})
test('five Rath Heart pieces begin at R12, report exact ingredient totals and cap base skills separately from set effects',()=>{
 const pieces=referenceGear.filter(g=>g.set==='Radiant Pink Rathian')
 expect(pieces).toHaveLength(5)
 const totals=Object.fromEntries(aggregate(pieces.map(g=>gearPlan(g,0,14))).map(c=>[c.name,c.quantity]))
 expect(totals).toMatchObject({"Hunter's Jade V":20,"Hunter's Jade VI":40,'Radiant Pink Rathian Scale+ V':24,'Radiant Pink Rathian Scale+ VI':12,'Radiant Pink Rathian Carapace V':8,'Radiant Pink Rathian Carapace VI':4,'Radiant Rathian Plate V':8,'Radiant Rathian Plate VI':4,'Radiant Rathian Shell V':24,'Radiant Rathian Shell VI':12,'Radiant Rathian Webbing V':8,'Radiant Rathian Webbing VI':4,'Radiant Rathian Spike V':8,'Radiant Rathian Spike VI':4,Zenny:null})
 const mixed=armorSkills(pieces.map(g=>({g,rarity:14})))
 expect(mixed.skills.find(s=>s.name==='Unshaken Resolve')).toMatchObject({level:4,max:3,effective:3})
 expect(mixed.skills.find(s=>s.name==='Capacity Boost')).toMatchObject({level:3,max:7,effective:3})
 expect(mixed.sets).toEqual([['Radiant Pink Rathian',{count:5,effect:expect.stringContaining('Radiant Frenzy')} ]])
 expect(armorSkills([{g:pieces[0],rarity:12}]).sets).toEqual([])
 expect(acquisitionRows(referenceCatalog,referenceId('material','Radiant Diablos Fang VI')).map(r=>r.entry.original_name)).toEqual(expect.arrayContaining(['Radiant Diablos','Radiant Black Diablos']))
})
