import 'fake-indexeddb/auto'
import {test,expect} from 'vitest'
import {MemoryRouter} from 'react-router-dom'
import {renderToStaticMarkup} from 'react-dom/server'
import {buildSchema,blankHunter,type Build,type BuildSkill} from './hunter'
import {basicLoadoutSlots,skillState,skillSummary,selectableEntries,compareSkillRows} from './buildPlanning'
import {describeBuild} from './collectionPresentation'
import {globalSearch} from './globalSearch'
import {BuildScreen} from './HunterScreens'
import {BuildCard} from './CollectionCards'
import {BuildSlotEditor,BuildSkillsEditor} from './BuildEditors'
import {AvenorDB,parseBackup} from './storage'
import {parseCatalog} from './catalog'
const id=()=>crypto.randomUUID(),date='2026-12-20T00:00:00Z',L=(i:string)=>i
const skill=(name:string,current_level:number|null,target_level:number|null):BuildSkill=>({id:id(),name,current_level,target_level})
const build=():Build=>({id:id(),name:'Test loadout',notes:'',status:'active',created_at:date,slots:basicLoadoutSlots(L),skills:[skill('Synthetic skill',null,3),skill('Second skill',0,0)]})
const source={id:'source:test',title:'Synthetic',url:null,observed_at:date,patch:null,region:null,verification_status:'unverified',redistribution_status:'unknown'}
const entry=(id:string,kind:string,original_name:string,verification_status='unverified',source_id=source.id)=>({id,kind,original_name,verification_status,source_id,aliases:[],description:null})
const catalog=parseCatalog(JSON.stringify({catalog_schema_version:1,dataset_version:'test',sources:[source,{...source,id:'source:bad',verification_status:'deprecated'}],entities:[entry('weapon:one','weapon','Example bow'),entry('skill:one','skill','Example skill'),entry('skill:bad','skill','Old skill','deprecated'),entry('skill:sourcebad','skill','Bad source','unverified','source:bad')],relations:[]}))
test('basic slots stay empty, optional, uniquely identified; skill zeros are distinct from unknown',()=>{
 const b=build(),model=describeBuild(b,[])
 expect(model.empty).toBe(9);expect(model.owned).toBe(0);expect(model.planned).toBe(0)
 expect(new Set(b.slots.map(s=>s.id)).size).toBe(9)
 expect(b.slots.filter(s=>s.kind==='equipment')).toHaveLength(5)
 expect(buildSchema.parse(b)).toEqual(b)
 expect(skillState(skill('A',0,1))).toBe('missing')
 expect(skillState(skill('A',null,0))).toBe('unknown')
 expect(skillState(skill('A',1,null))).toBe('no_target')
 expect(skillSummary(b.skills!)).toEqual({total:2,targeted:2,met:1,unknown:1})
})
test('skill catalogue picker excludes kinds, conflicting or outdated sources, and duplicates; validation rejects duplicate identities',()=>{
 expect(selectableEntries(catalog,'skill').map(e=>e.id)).toEqual(['skill:one'])
 expect(selectableEntries(catalog,'weapon').map(e=>e.id)).toEqual(['weapon:one'])
 expect(selectableEntries(catalog,'skill',[skill('ＥXAMPLE SKILL',null,null)])).toEqual([])
 const b=build(),a=skill('Same',0,1)
 expect(buildSchema.safeParse({...b,skills:[a,{...a,id:id(),name:' ＳAME '}]}).success).toBe(false)
 const ref={id:'skill:one',dataset_version:'test'}
 expect(buildSchema.safeParse({...b,skills:[{...a,catalog_ref:ref},{...a,id:id(),name:'Different',catalog_ref:ref}]}).success).toBe(false)
 expect(buildSchema.safeParse({...b,skills:[skill('Negative',-1,2)]}).success).toBe(false)
})
test('loadout cards and editable fields present empty slots, planned links and manual skill goals',()=>{
 const b=build()
 b.slots[1].reference={mode:'planned',name:'Example bow',catalog_ref:{id:'weapon:one',dataset_version:'test'}}
 const html=renderToStaticMarkup(<MemoryRouter><BuildCard build={b} owned={[]} L={L} onEdit={()=>{}} onCopy={()=>{}}/></MemoryRouter>)
 expect(html).toContain('8 kosong');expect(html).toContain('Example bow');expect(html).toContain('/database?entry=weapon%3Aone');expect(html).toContain('Aktual belum dicatat');expect(html).toContain('1/2')
 const editor=renderToStaticMarkup(<form><BuildSlotEditor slot={b.slots[1]} owned={[]} catalog={catalog} L={L} onChange={()=>{}} onRemove={()=>{}}/><BuildSkillsEditor skills={b.skills!} catalog={catalog} L={L} onChange={()=>{}}/></form>)
 expect(editor).toContain('Lepas tautan');expect(editor).toContain('Example skill');expect(editor).not.toContain('Old skill');expect(editor).toContain('Level aktual');expect(editor.match(/<form/g)).toHaveLength(1)
})
test('v5 backup remaps skill and slot IDs, preserves catalog refs and older v4 works; kind changes blocked',async()=>{
 const db=new AvenorDB('build-test-'+id())
 try{
 const p=await db.createProfile('Synthetic'),b=build()
 b.slots[1].reference={mode:'planned',name:'Example bow',catalog_ref:{id:'weapon:one',dataset_version:'test'}}
 b.skills![0].catalog_ref={id:'skill:one',dataset_version:'test'}
 await db.importCatalog(JSON.stringify(catalog))
 await db.saveHunter(p.id,{...blankHunter(p.id),builds:[b]},0)
 const raw=await db.exportProfile(p.id);expect(parseBackup(raw).backup_schema_version).toBe(5)
 const copy=await db.importProfile(raw),restored=(await db.getSnapshot(copy.id)).hunter.builds[0]
 expect(restored.slots[0].reference).toEqual({mode:'empty'})
 expect(restored.slots[1].reference).toEqual(b.slots[1].reference)
 expect(restored.slots[0].id).not.toBe(b.slots[0].id)
 expect(restored.skills![0]).toMatchObject({name:b.skills![0].name,catalog_ref:b.skills![0].catalog_ref,current_level:null,target_level:3})
 expect(restored.skills![0].id).not.toBe(b.skills![0].id)
 const old=JSON.parse(raw);old.backup_schema_version=4;old.hunter.builds[0].slots=[{...b.slots[1],reference:{mode:'planned',name:'Old target'}}];delete old.hunter.builds[0].skills
 expect(parseBackup(JSON.stringify(old)).hunter.builds[0].skills).toBeUndefined()
 for(const entityId of ['skill:one','weapon:one']){
  const changed={...catalog,entities:catalog.entities.map(e=>e.id===entityId?{...e,kind:'material'}:e)}
  await expect(db.importCatalog(JSON.stringify(changed))).rejects.toThrow('CATALOG_KIND_CHANGED')
 }
 expect((await db.catalog.get('active'))?.data).toEqual(catalog)
 const fresh=await db.createProfile('Other')
 const wrong=build();wrong.skills![0].catalog_ref={id:'weapon:one',dataset_version:'test'}
 await expect(db.saveHunter(fresh.id,{...blankHunter(fresh.id),builds:[wrong]},0)).rejects.toThrow('CATALOG_KIND_CHANGED')
 expect((await db.getSnapshot(fresh.id)).hunter.builds).toEqual([])
 }finally{await db.delete()}
})

test('build search links target a single personal build, including its manual skill name and archived builds',async()=>{
 const db=new AvenorDB('build-search-'+id())
 try{
  const p=await db.createProfile('Synthetic'),b=build(),other={...build(),name:'Another build',skills:[]}
  b.status='archived'
  await db.saveHunter(p.id,{...blankHunter(p.id),builds:[b,other]},0)
  const snapshot=await db.getSnapshot(p.id),results=globalSearch('Synthetic skill',snapshot,catalog,L,String).find(g=>g.id==='builds')
  expect(results?.results[0].to).toBe('/hunter/builds?build='+b.id)
  expect(results?.total).toBe(1)
  const html=renderToStaticMarkup(<MemoryRouter initialEntries={['/hunter/builds?build='+b.id]}><BuildScreen state={snapshot.hunter} L={L}/></MemoryRouter>)
  expect(html).toContain('Test loadout');expect(html).not.toContain('Another build');expect(html).toContain('Lihat semua build')
 }finally{await db.delete()}
})

test('comparison matches stable catalog identity and manual names only, without treating missing skills as zero',()=>{
 const ref={id:'skill:one',dataset_version:'test'}
 const a=[{...skill('Old label',1,2),catalog_ref:ref},skill('Other skill',null,2),skill('Same label',0,1)]
 const b=[{...skill('New label',2,2),catalog_ref:{...ref,dataset_version:'test2'}},skill('OTHER SKILL',0,1),{...skill('Same label',1,1),catalog_ref:{id:'skill:two',dataset_version:'test2'}}]
 const rows=compareSkillRows(a,b)
 expect(rows).toHaveLength(4)
 expect(rows.find(r=>r.id==='catalog:skill:one')).toMatchObject({first:{name:'Old label',current_level:1},second:{name:'New label',current_level:2}})
 expect(rows.find(r=>r.id==='manual:other skill')).toMatchObject({first:{current_level:null},second:{current_level:0}})
 expect(rows.find(r=>r.id==='manual:same label')?.second).toBeUndefined()
 expect(rows.find(r=>r.id==='catalog:skill:two')?.first).toBeUndefined()
})
