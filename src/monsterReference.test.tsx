import {expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {monsterReference,monsterStudies,monsterDataCoverage,findMonster,studiesFor,monsterDropRows} from './monsterReference'
import {MonsterAtlas} from './MonsterAtlas'
import {referenceCatalog,referenceGear,referenceId} from './referenceCatalog'
import {acquisitionRows} from './catalogAcquisition'
import {engravingPlans,aggregate} from './wikiEngine'
import {coreAttributeFor,visageMaterialXp} from './wikiData'
test('monster and material references remain rank scoped, with no invented quantity',()=>{
 expect(monsterDataCoverage).toEqual({monsters:76,dropRows:879,materials:797,exactStudyRows:150,communityStudyRows:671})
 expect(new Set(monsterReference.map(m=>m.name)).size).toBe(76)
 expect(monsterReference.flatMap(m=>m.drops).filter(d=>d.workbookCell)).toHaveLength(128)
 expect(monsterReference.flatMap(m=>m.drops).every(d=>!('quantity' in d))).toBe(true)
 expect(findMonster('Great Jagras')?.drops.length).toBe(24)
 expect(monsterDropRows('Great Jagras Scale I').map(r=>r.monster.name)).toContain('Great Jagras')
 expect(acquisitionRows(referenceCatalog,referenceId('material','Great Jagras Scale I')).some(r=>r.entry.original_name==='Great Jagras'&&r.relation.relation_type==='drops')).toBe(true)
 expect(referenceGear.flatMap(g=>g.stages).flatMap(s=>s.costs).some(c=>c.name==='Great Jagras Scale I'&&c.sources?.includes('Great Jagras'))).toBe(true)
})
test('five workbook studies are exact; community definitions have unknown rewards and difficulty',()=>{
 const full=monsterStudies.filter(m=>m.coverage==='player_workbook')
 expect(full).toHaveLength(5)
 for(const m of full){expect(m.objectives).toHaveLength(30);expect(m.objectives.every(o=>o.reward&&o.workbook)).toBe(true);expect(m.objectives.filter(o=>o.difficulty!==null)).toHaveLength(18)}
 expect(monsterStudies.filter(m=>m.coverage!=='player_workbook').flatMap(m=>m.objectives).every(o=>o.reward===null&&o.difficulty===null)).toBe(true)
 expect(studiesFor('Great Jagras')?.objectives.at(-1)?.reward).toEqual({quantity:5,name:'Aesoland Style Crate'})
})
test('atlas search and source-aware detail render on a deep link',()=>{
 const html=renderToStaticMarkup(<MemoryRouter initialEntries={['/database/wiki/monster?monster=Great%20Jagras']}><MonsterAtlas L={(_,en)=>en}/></MemoryRouter>)
 expect(html).toContain('76 / 76');expect(html).toContain('Great Jagras');expect(html).toContain('Investigation Notes');expect(html).toContain('Material Drops')
})
test('core attribute gem is separated from other engraving branches, and duplicate EXP is scoped',()=>{
 expect(coreAttributeFor('Keres')?.gem).toBe('Primal Engraved Gem')
 expect(coreAttributeFor('Ryuunosuke')?.gem).toBe('Primal Engraved Gem')
 const plans=engravingPlans('Freya',[0,0,0,0,0],'Primal Engraved Gem',80)
 expect(aggregate(plans.filter(p=>p.name.endsWith('Core Attribute')))).toEqual(expect.arrayContaining([expect.objectContaining({name:'Blazing Engraved Gem',quantity:16000})]))
 expect(visageMaterialXp).toHaveLength(10);expect(visageMaterialXp[9]*10).toBe(64250)
})
test('Season 1 source leads preserve unknown methods and distinguish scheduled monsters',()=>{
 expect(findMonster('Radiant Barnos')).toMatchObject({size:'Small Monster',rank:'★9',patch:'Season 1',drops:[{material:'Wingdrake Hide',rank:'★9',carve:null,capture:null,quest:null}]})
 expect(findMonster('Radiant Gastodon')?.drops[0]).toMatchObject({material:'Gastodon Carapace',rank:'★9'})
 expect(findMonster('Uragaan')?.drops.every(d=>d.rank===null&&!d.methodDetails)).toBe(true)
 expect(findMonster('Azure Rathalos')?.drops.find(d=>d.material==='Azure Rathalos Tail VI')).toMatchObject({part:null,relatedPart:'Tail',carve:null})
 for(const name of ['Radiant Dodogama','Radiant Lavasioth','Radiant Azure Rathalos','Umbral Ruger Aidal']){
  const m=findMonster(name)!
  expect(m.availabilityNote).toBe('scheduled')
  expect(m.drops.length).toBeGreaterThan(0)
 }
 for(const name of ['Dodogama','Lavasioth','Zinogre'])expect(findMonster(name)?.drops.every(d=>d.rank==='★16')).toBe(true)
 const rows=acquisitionRows(referenceCatalog,referenceId('material','Azure Rathalos Tail VI'))
 expect(rows.some(r=>r.entry.original_name==='Azure Rathalos'&&!r.verified&&r.source.patch==='Season 1')).toBe(true)
 const html=renderToStaticMarkup(<MemoryRouter initialEntries={['/database/wiki/monster?monster=Radiant%20Azure%20Rathalos']}><MonsterAtlas L={(_,en)=>en}/></MemoryRouter>)
 expect(html).toContain('Current availability is not confirmed')
 expect(html).toContain('Related part (break not guaranteed)')
})
