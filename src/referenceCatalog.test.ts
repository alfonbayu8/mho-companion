import {expect,test} from 'vitest'
import {referenceCatalog, referenceGear, referenceId, withReferenceGear} from './referenceCatalog'
import {parseCatalog} from './catalog'
import {replaceCatalog} from './studioModel'
import {acquisitionRows} from './catalogAcquisition'
import {emptyWiki,wikiDatasetSchema} from './wikiDataset'
import {aggregate,armorSkills,gearPlan,planComplete,apexPlan} from './wikiEngine'
import {globalSearch} from './globalSearch'
import {apexCandidates} from './referenceGearAudit'
const L=(i:string)=>i
test('bundled reference is importable and independently sourced, with no personal data or false verified status',()=>{
 expect(referenceCatalog.entities.length).toBeGreaterThan(150)
 expect(referenceCatalog.relations.length).toBeGreaterThan(120)
 expect(parseCatalog(JSON.stringify(referenceCatalog))).toEqual(referenceCatalog)
 expect(replaceCatalog(JSON.stringify(referenceCatalog)).entities.length).toBe(referenceCatalog.entities.length)
 expect(referenceCatalog.entities.every(e=>e.verification_status==='unverified')).toBe(true)
 expect(referenceCatalog.sources.filter(e=>e.url===null).map(e=>e.id)).toEqual(['ref:source:character-workbook-season0','ref:source:buddy-workbook-2026-12-23','ref:source:player-hunt-request-season0'])
 expect(referenceCatalog.sources.filter(e=>e.url!==null).every(e=>e.url?.startsWith('https://'))).toBe(true)
 expect(referenceCatalog.entities.find(e=>e.id===referenceId('material','Tastycorn'))?.aliases).toContain('Tasty Acorn')
 expect(referenceCatalog.entities.find(e=>e.original_name==='Zenny')?.kind).toBe('currency')
 expect(referenceCatalog.entities.find(e=>e.original_name==='Radiant Crystal')?.kind).toBe('material')
})
test('documented weapon ingredients exclude craft when current rarity is 11 and require no Zenny',()=>{
 const w=referenceGear.find(g=>g.type==='weapon')!
 const first=gearPlan(w,0,14),later=gearPlan(w,11,14)
 const counts=(p:typeof first)=>Object.fromEntries(aggregate([p]).map(c=>[c.name,c.quantity]))
 expect(first.steps.length).toBe(4);expect(later.steps.length).toBe(3)
 expect(counts(first)).toMatchObject({"Hunter's Jade V":8,"Hunter's Jade VI":8,'Radiant Legiana Hide V':12,'Radiant Legiana Claw V':12,'Radiant Legiana Hide VI':4,'Radiant Legiana Claw VI':4,'Radiant Crystal':47})
 expect(counts(later)).toMatchObject({"Hunter's Jade V":4,'Radiant Legiana Hide V':8,'Radiant Legiana Claw V':8,'Radiant Crystal':47})
 expect(planComplete(first)).toBe(true)
 expect(first.zennyFree).toBe(true)
 expect(counts(first)).not.toHaveProperty('Zenny')
 expect(w.stages.every(s=>s.costs.find(c=>c.name==='Zenny')?.quantity===0)).toBe(true)
 expect(acquisitionRows(referenceCatalog,referenceId('material',"Hunter's Jade V")).map(r=>r.entry.original_name)).toContain('Free Hunt: Difficulty V')
 expect(acquisitionRows(referenceCatalog,referenceId('material','Radiant Legiana Hide VI')).some(r=>r.entry.original_name==='Radiant Legiana'&&!r.verified)).toBe(true)
})
test('five independent armor slots aggregate, skill caps retained and local imports win',()=>{
 const armor=referenceGear.filter(g=>g.set==='Radiant Legiana')
 expect(new Set(armor.map(g=>g.slot)).size).toBe(5)
 const counts=Object.fromEntries(aggregate(armor.map(g=>gearPlan(g,0,14))).map(c=>[c.name,c.quantity]))
 expect(counts).toMatchObject({"Hunter's Jade V":40,"Hunter's Jade VI":40,'Radiant Legiana Scale V':48,'Radiant Legiana Hide V':36,'Radiant Legiana Claw V':36})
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

test('all eight weapon types and 49 armor sets are represented; gaps remain explicitly incomplete',()=>{
 const weapons=referenceGear.filter(g=>g.type==='weapon')
 expect(new Set(weapons.map(g=>g.weapon_type)).size).toBe(8)
 expect(referenceGear).toHaveLength(488)
 expect(wikiDatasetSchema.parse(withReferenceGear(emptyWiki())).gear).toHaveLength(488)
 const entityNames=new Map(referenceCatalog.entities.map(e=>[e.id,e.original_name]))
 const mismatches:string[]=[]
 for(const g of referenceGear){
  const missing=Array.from({length:g.max_rarity-g.initial_rarity+1},(_,i)=>i+g.initial_rarity).filter(r=>!g.stages.some(s=>s.rarity===r))
  if(missing.length){const p=gearPlan(g,0,g.max_rarity);for(const r of missing)expect(p.steps[r-g.initial_rarity]).toMatchObject({complete:false,costs:[]});expect(planComplete(p)).toBe(false)}
  expect(g.stages.filter(s=>s.type==='craft')).toHaveLength(g.stages.some(s=>s.rarity===g.initial_rarity)?1:0)
  for(const s of g.stages)for(const c of s.costs)if(entityNames.get(referenceId(c.kind,c.name))!==c.name)mismatches.push(g.name+': '+c.name)
 }
 expect(mismatches).toEqual([])
})
test('R1 starter, name-changing R8 and R5 gear, and direct R14 craft count only selected stages',()=>{
 const counts=(name:string,from=0)=>{const g=referenceGear.find(g=>g.name===name)!;return Object.fromEntries(aggregate([gearPlan(g,from,14)]).map(c=>[c.name,c.quantity]))}
 expect(counts('Guild Crimson Crest Heavy Bowgun (Water) VI')).toMatchObject({"Hunter's Jade I":4,"Hunter's Jade II":2,"Hunter's Jade III":4,"Hunter's Jade IV":4,"Hunter's Jade V":8,"Hunter's Jade VI":8,'Iron Ore':36,'Radiant Crystal':47})
 expect(counts('Shattercryst+ VI')).toMatchObject({'Legiana Hide III':6,'Legiana Hide IV':7,'Legiana Hide V':8,'Legiana Hide VI':4,'Radiant Crystal':47})
 expect(counts('Radiant Anja Striker VI')).toMatchObject({'Radiant Anjanath Pelt II':7,'Radiant Anjanath Pelt III':6,'Radiant Anjanath Pelt IV':7,'Radiant Anjanath Pelt V':8,'Radiant Anjanath Pelt VI':4,'Radiant Crystal':47})
 expect(counts('Radiant Anja Striker VI',7)).not.toHaveProperty('Radiant Anjanath Pelt II')
 expect(counts('Radiant Griffon Blazooka VI')).toMatchObject({"Hunter's Jade VI":4,'Radiant Black Diablos Carapace VI':4,'Radiant Diablos Fang VI':4,'Radiant Crystal':20})
 expect(counts('Radiant Griffon Blazooka VI',14)).toEqual({})
})
test('five Rath Heart pieces begin at R12, report exact ingredient totals and cap base skills separately from set effects',()=>{
 const pieces=referenceGear.filter(g=>g.set==='Radiant Pink Rathian')
 expect(pieces).toHaveLength(5)
 const totals=Object.fromEntries(aggregate(pieces.map(g=>gearPlan(g,0,14))).map(c=>[c.name,c.quantity]))
 expect(totals).toMatchObject({"Hunter's Jade V":20,"Hunter's Jade VI":40,'Radiant Pink Rathian Scale+ V':24,'Radiant Pink Rathian Scale+ VI':12,'Radiant Pink Rathian Carapace V':8,'Radiant Pink Rathian Carapace VI':4,'Radiant Rathian Plate V':8,'Radiant Rathian Plate VI':4,'Radiant Rathian Shell V':24,'Radiant Rathian Shell VI':12,'Radiant Rathian Webbing V':8,'Radiant Rathian Webbing VI':4,'Radiant Rathian Spike V':8,'Radiant Rathian Spike VI':4})
 const mixed=armorSkills(pieces.map(g=>({g,rarity:14})))
 expect(mixed.skills.find(s=>s.name==='Unshaken Resolve')).toMatchObject({level:4,max:3,effective:3})
 expect(mixed.skills.find(s=>s.name==='Capacity Boost')).toMatchObject({level:3,max:7,effective:3})
 expect(mixed.sets).toEqual([['Radiant Pink Rathian',{count:5,pieces:2,effect:expect.stringContaining('Radiant Frenzy')} ]])
 expect(armorSkills([{g:pieces[0],rarity:12}]).sets).toEqual([])
 expect(acquisitionRows(referenceCatalog,referenceId('material','Radiant Diablos Fang VI')).map(r=>r.entry.original_name)).toEqual(expect.arrayContaining(['Radiant Diablos','Radiant Black Diablos']))
})

test('gear audit includes all 49 indexed sets with exactly five slots and preserves candidate provenance',()=>{
 const armor=referenceGear.filter(g=>g.type==='armor'),weapons=referenceGear.filter(g=>g.type==='weapon')
 expect(armor).toHaveLength(245);expect(armor.every(g=>planComplete(gearPlan(g,0,g.max_rarity)))).toBe(true);expect(weapons).toHaveLength(243)
 const sets=new Set(armor.map(g=>g.set));expect(sets.size).toBe(49)
 for(const set of sets)expect(new Set(armor.filter(g=>g.set===set).map(g=>g.slot)).size).toBe(5)
 expect(referenceGear.every(g=>g.verification==='candidate')).toBe(true)
 expect(referenceGear.reduce((s,g)=>s+g.stages.length,0)).toBe(4606)
 expect(armor.reduce((s,g)=>s+g.skills.length,0)).toBe(2240)
})
test('armor unlocks new skills at actual rarity and candidate three-piece effects never activate at two',()=>{
 const head=referenceGear.find(g=>g.name==="Hunter's Headgear VI")!
 expect(armorSkills([{g:head,rarity:2}]).skills.map(s=>s.name)).toEqual(['Insight'])
 expect(armorSkills([{g:head,rarity:14}]).skills.map(s=>s.name)).toEqual(['Insight','Geo Expert','Health Recovery'])
 const parts=referenceGear.filter(g=>g.set==='Radiant Diablos')
 expect(armorSkills(parts.slice(0,2).map(g=>({g,rarity:14}))).sets).toEqual([])
 expect(armorSkills(parts.slice(0,3).map(g=>({g,rarity:14}))).sets).toEqual([['Radiant Diablos',{count:3,pieces:3,effect:expect.stringContaining('Battle Spirit +1')}]])
 expect(armorSkills([{g:parts[0],rarity:14},{g:{...parts[1],set_effect_pieces:2},rarity:14},{g:parts[2],rarity:14}]).sets).toEqual([])
 const guild=referenceGear.find(g=>g.name==='Guild Helm')!
 expect(armorSkills([{g:guild,rarity:11}]).incomplete).toBe(false)
})
test('direct R14 armor material totals and renamed weapon path do not double-charge craft',()=>{
 const black=referenceGear.filter(g=>g.set==='Radiant Black Diablos')
 expect(Object.fromEntries(aggregate(black.map(g=>gearPlan(g,0,14))).map(c=>[c.name,c.quantity]))).toMatchObject({"Hunter's Jade VI":20,'Radiant Black Diablos Carapace VI':12,'Radiant Diablos Fang VI':12})
 const w=referenceGear.find(g=>g.name==='Radiant Flammenkanone VI')!
 expect(w.initial_rarity).toBe(5);expect(w.stages.filter(s=>s.type==='craft')).toHaveLength(1)
 expect(gearPlan(w,7,14).steps).toHaveLength(7)
 expect(gearPlan(w,7,14).steps[0].label).toBe('R7 → R8')
 const gap=referenceGear.find(g=>g.name==='Radiant Jagras Cannon VI')!
 expect(gearPlan(gap,9,10).steps[0]).toMatchObject({complete:true,source:'https://mhobuilds.com/weapons/radiant-jagras-cannon/'})
})

test('cross-index audit registers 243 standard paths and 48 separate named Apex variants',()=>{
 const weapons=referenceGear.filter(g=>g.type==='weapon')
 expect(weapons.filter(g=>g.stages.length===g.max_rarity-g.initial_rarity+1)).toHaveLength(231)
 expect(weapons.filter(g=>g.stages.length===0)).toHaveLength(9)
 expect(apexCandidates).toHaveLength(48)
 expect(new Set(apexCandidates.map(a=>a.name)).size).toBe(48)
 for(const a of apexCandidates){
  expect(weapons.some(g=>g.name===a.name)).toBe(false)
  expect(referenceCatalog.entities.some(e=>e.id===referenceId('weapon',a.name))).toBe(true)
 }
 expect(apexCandidates.filter(a=>a.weaponType==='Heavy Bowgun')).toHaveLength(6)
 const blood=weapons.find(g=>g.name==='Blood-drinker Chainblade VI')!
 expect(blood.initial_rarity).toBe(7)
 expect(gearPlan(blood,0,14).steps[0].costs).toEqual(expect.arrayContaining([expect.objectContaining({name:'Odogaron Sinew III',quantity:3})]))
 expect(planComplete(gearPlan(blood,7,14))).toBe(true)
 const identity=weapons.find(g=>g.name==='Radiant Water Shot VI')!
 expect(identity.stages.map(s=>s.rarity)).toEqual([6,7,8,9,10,11,12,13,14])
 expect(planComplete(gearPlan(identity,7,14))).toBe(true)
})
test('independent R11 skill and recipe repairs preserve item-level source',()=>{
 const affected=referenceGear.filter(g=>g.skills.some(s=>s.source?.startsWith('https://mhobuilds.com/')))
 expect(affected).toHaveLength(20)
 for(const g of affected){
  expect(g.skills.find(s=>s.rarity===11)?.source).toContain('https://mhobuilds.com/armor/')
  expect(armorSkills([{g,rarity:11}]).incomplete).toBe(false)
  expect(gearPlan(g,10,11).steps[0]).toMatchObject({complete:true,source:g.skills.find(s=>s.rarity===11)?.source})
 }
 expect(armorSkills([{g:affected.find(g=>g.name==='Kadachi Helm VI')!,rarity:11}]).skills).toEqual(expect.arrayContaining([expect.objectContaining({name:'Thunder Damage Up',level:3})]))
})

test('ordinary reference equipment requires no Zenny including incomplete gear, Apex still requires Zenny',()=>{
 expect(referenceGear.every(g=>g.zenny_free===true&&g.stages.every(s=>s.costs.find(c=>c.name==='Zenny')?.quantity===0))).toBe(true)
 const incomplete=referenceGear.find(g=>g.name==='Radiant Buon Fiore VI')!
 const p=gearPlan(incomplete,9,11)
 expect(p.zennyFree).toBe(true);expect(planComplete(p)).toBe(false)
 expect(aggregate([p]).some(c=>c.name==='Zenny')).toBe(false)
 const apex=apexPlan('Scintillant Bayard',9,14,0,0,0,0)
 expect(aggregate([apex]).find(c=>c.name==='Zenny')?.quantity).toBe(650000)
 expect(apex.zennyFree).toBeUndefined()
})

test('Batch 6 recipe repairs allow the actual full Guild set without double charging craft',()=>{
 const guild=referenceGear.filter(g=>g.set==="Adventurers' Guild")
 expect(guild).toHaveLength(5)
 const totals=(from:number)=>Object.fromEntries(aggregate(guild.map(g=>gearPlan(g,from,11))).map(c=>[c.name,c.quantity]))
 expect(totals(0)).toEqual({"Hunter's Jade I":20,"Hunter's Jade II":10,"Hunter's Jade III":20,"Hunter's Jade IV":20,"Hunter's Jade V":20,'Iron Ore':120})
 expect(totals(10)).toEqual({"Hunter's Jade V":20,'Iron Ore':20})
 const skills=armorSkills(guild.map(g=>({g,rarity:11})))
 expect(skills.incomplete).toBe(false)
 expect(skills.skills.filter(s=>s.name.startsWith("Guild Might - "))).toHaveLength(5)
 expect(skills.skills.filter(s=>s.name.startsWith("Guild Might - ")).every(s=>s.max===11&&s.level===11)).toBe(true)
 expect(skills.skills.find(s=>s.name==='Recovery Booster')?.level).toBe(3)
 expect(skills.sets[0]?.[1]).toMatchObject({pieces:2,count:5})
})
test('Batch 6 full weapon path totals reproduce the independently inspected cumulative totals',()=>{
 const totals=(n:string,from=0)=>Object.fromEntries(aggregate([gearPlan(referenceGear.find(g=>g.name===n)!,from,14)]).map(c=>[c.name,c.quantity]))
 expect(totals('Cera Coilbender VI')).toEqual({"Hunter's Jade VI":8,'Black Diablos Carapace VI':8,'Diablos Fang VI':8,'Radiant Crystal':35})
 expect(totals('Cera Coilbender VI',13)).toEqual({"Hunter's Jade VI":4,'Black Diablos Carapace VI':4,'Diablos Fang VI':4,'Radiant Crystal':20})
 expect(totals('Alloy Bow VI')).toMatchObject({'Iron Ore':36,'Radiant Crystal':47})
 expect(totals('Blood-drinker Chainblade VI',7)).toMatchObject({'Odogaron Scale III':6,'Odogaron Sinew III':6,'Odogaron Scale IV':7,'Odogaron Sinew IV':7,'Radiant Crystal':47})
 const armor=referenceGear.find(g=>g.name==='Kadachi Helm VI')!
 expect(gearPlan(armor,10,11).steps[0].costs.find(c=>c.name==='Tobi-Kadachi Electrode V')?.sources).toContain('Tobi-Kadachi')
 const gaps=referenceGear.filter(g=>g.stages.length!==g.max_rarity-g.initial_rarity+1)
 expect(gaps).toHaveLength(12)
 expect(gaps.every(g=>g.type==='weapon')).toBe(true)
 expect(gaps.reduce((count,g)=>count+g.max_rarity-g.initial_rarity+1-g.stages.length,0)).toBe(52)
})

test('Season 1 roster and reported materials stay separate from historical complete recipes',()=>{
 const w=referenceGear.find(g=>g.name==='Shattercryst+ VI')!
 expect(aggregate([gearPlan(w,0,14,'S0')]).find(c=>c.name==='Radiant Crystal')?.known).toBe(47)
 const p=gearPlan(w,0,17,'S1')
 expect(planComplete(p)).toBe(false)
 expect(p.zennyFree).toBe(false)
 expect(p.steps.slice(-3).every(s=>!s.complete)).toBe(true)
 expect(aggregate([p]).some(c=>c.name==='Radiant Crystal')).toBe(false)
 for(const name of ['Zinogre','Deviljho','Radiant Dodogama','Radiant Lavasioth','Radiant Azure Rathalos'])expect(referenceCatalog.entities.some(e=>e.id===referenceId('monster',name))).toBe(true)
 for(const name of ['Wild Edge','Wild Radiance','Radiant Blaze Crystal'])expect(referenceCatalog.entities.some(e=>e.id===referenceId('material',name))).toBe(true)
 expect(acquisitionRows(referenceCatalog,referenceId('material','Wild Radiance')).map(r=>r.entry.original_name)).toContain('Marathon Hunt: Difficulty VI')
})
