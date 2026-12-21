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
 const armor=referenceGear.filter(g=>g.type==='armor')
 expect(new Set(armor.map(g=>g.slot)).size).toBe(5)
 const counts=Object.fromEntries(aggregate(armor.map(g=>gearPlan(g,0,14))).map(c=>[c.name,c.quantity]))
 expect(counts).toMatchObject({"Hunter's Jade V":40,"Hunter's Jade VI":40,'Radiant Legiana Scale V':48,'Radiant Legiana Hide V':36,'Radiant Legiana Claw V':36,Zenny:null})
 const skill=armorSkills(armor.map(g=>({g,rarity:14})))
 expect(skill.incomplete).toBe(false)
 expect(skill.skills.find(s=>s.name==='Ice Damage Up')).toMatchObject({level:4,max:7})
 expect(skill.sets[0]?.[1]).toMatchObject({count:5,effect:expect.stringContaining('+1 Blessing')})
 const local={...emptyWiki(),gear:[{...armor[0],id:'local-helm',name:'Radiant Legiana Helm V'}]}
 expect(wikiDatasetSchema.parse(withReferenceGear(local)).gear).toHaveLength(6)
 expect(withReferenceGear(local).gear.find(g=>g.slot==='Head')?.id).toBe('local-helm')
 expect(local.gear).toHaveLength(1)
})
test('guest search resolves reference entries with explicit source routing',()=>{
 const r=globalSearch('Radiant Shattercryst',undefined,null,L,String).find(g=>g.id==='database')?.results[0]
 expect(r?.to).toContain('source=public')
 expect(r?.title).toBe('Radiant Shattercryst+ VI')
})
