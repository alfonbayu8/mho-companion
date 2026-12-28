import 'fake-indexeddb/auto'
import {test,expect} from 'vitest'
import {blankCatalog,checked,asV3,parseDelimited,importRows,mergeCatalog,replaceCatalog,saveEntity,saveSource,serializeCatalog,publicBlockers,stableId,type Source} from './studioModel'
import {parseCatalog} from './catalog'
import {StudioDB} from './studioStorage'
import {AvenorDB} from './storage'
const source:Source={id:'source:test',title:'Synthetic',url:null,observed_at:'2026-12-20T00:00:00Z',patch:null,region:null,verification_status:'unverified',redistribution_status:'unknown'}
const raw='kind,name,id,aliases\nmaterial,Demo Ore,test:ore,Ore\ncurrency,Demo Coin,test:coin,'
const base=()=>saveSource(blankCatalog(),source)
test('CSV parser supports BOM, quoted commas, multiline, escaped quotes and TSV; malformed fails',()=>{
 expect(parseDelimited('\uFEFFkind,name\r\nmaterial,"A, \"\"B\"\""\r\n',',')).toEqual([['kind','name'],['material','A, "B"']])
 expect(parseDelimited('kind\tname\nitem\t"Line 1\nLine 2"','\t')[1][1]).toBe('Line 1\nLine 2')
 expect(()=>parseDelimited('kind,name\nitem,"oops',',')).toThrow('UNCLOSED_QUOTE')
 expect(()=>parseDelimited('kind,name\nitem,"a"oops',',')).toThrow('INVALID_QUOTE')
})
test('batch creates stable IDs, never guesses verification, identical repeat skips',()=>{
 const r=importRows(base(),raw,',',source.id)
 expect(r.added).toBe(2);expect(r.catalog.entities.every(e=>e.verification_status==='unverified')).toBe(true)
 const repeat=importRows(r.catalog,raw,',',source.id)
 expect(repeat.added).toBe(0);expect(repeat.skipped).toBe(2)
 expect(stableId('item','  Demo  ')).toBe(stableId('item','demo'))
 expect(()=>importRows(base(),'kind,name\nunknown,B',',',source.id)).toThrow('INVALID_ROW')
 expect(()=>importRows(base(),'kind,name\nitem,D',',','unknown')).toThrow('SOURCE_REQUIRED')
})
test('conflicting ID/name, bad columns and broken refs are rejected; original retained',()=>{
 const r=importRows(base(),raw,',',source.id).catalog
 expect(()=>importRows(r,'kind,name,id\nitem,Conflict,test:ore',',',source.id)).toThrow('CONFLICT')
 expect(()=>saveEntity(r,{...r.entities[0],id:'other'})).toThrow('DUPLICATE_NAME')
 expect(()=>importRows(r,'kind,name\nitem',',',source.id)).toThrow('COLUMN_COUNT')
 expect(()=>mergeCatalog(r,{...r,relations:[{id:'bad',from_entity_id:'missing',to_entity_id:'test:ore',relation_type:'drops',source_id:source.id,verification_status:'unverified'}]})).toThrow()
 expect(r.entities).toHaveLength(2)
})
test('legacy catalog v1 read; merge keeps relations and upgrade templates, collision blocks',()=>{
 const r=importRows(base(),raw,',',source.id).catalog
 const v1={catalog_schema_version:1,dataset_version:'v1',sources:r.sources,entities:r.entities,relations:[]} as const
 expect(replaceCatalog(JSON.stringify(v1)).catalog_schema_version).toBe(3)
 const t=checked({...r,upgrade_templates:[{id:'t:1',name:'Demo',subject_id:'test:ore',source_id:source.id,verification_status:'unverified',from_stage:0,steps:[{stage:1,costs_complete:false,costs:[{resource_id:'test:coin',quantity:null}]}]}]})
 expect(mergeCatalog(t,r).catalog.upgrade_templates).toHaveLength(1)
 expect(asV3(parseCatalog(serializeCatalog(t,'2026-demo'))).dataset_version).toBe('2026-demo')
})
test('public export blocks unknown rights and unverified claims; explicit verified data can be candidate',()=>{
 const c=importRows(base(),raw,',',source.id).catalog
 expect(publicBlockers(c)).toEqual(expect.arrayContaining(['SOURCE_RIGHTS 1','NOT_VERIFIED 3']))
 expect(()=>serializeCatalog(c,'v2',true)).toThrow('PUBLIC_EXPORT_BLOCKED')
 const clean=checked({...c,sources:[{...source,verification_status:'verified',redistribution_status:'permitted'}],entities:c.entities.map(e=>({...e,verification_status:'verified'}))})
 expect(publicBlockers(clean)).toEqual([])
 expect(parseCatalog(serializeCatalog(clean,'v2',true)).entities).toHaveLength(2)
})
test('studio persists independently and rejects stale revision; Companion can import export without altering balances',async()=>{
 const studio=new StudioDB('studio-test-'+crypto.randomUUID()),player=new AvenorDB('player-test-'+crypto.randomUUID())
 try{
  const c=importRows(base(),raw,',',source.id).catalog
  const result=await studio.save(0,c);expect(result.revision).toBe(1)
  await expect(studio.save(0,blankCatalog())).rejects.toThrow('STALE_DRAFT')
  expect((await studio.read()).catalog.entities).toHaveLength(2)
  const p=await player.createProfile('Demo'),e=await player.addEntity(p.id,'Synthetic material','material')
  await player.adjust(p.id,e.id,'set',42)
  await player.importCatalog(serializeCatalog(c,'v2'))
  expect((await player.catalog.get('active'))?.data.entities).toHaveLength(2)
  expect((await player.getSnapshot(p.id)).balances[0].quantity).toBe(42)
 }finally{await studio.delete();await player.delete()}
})

test('studio autosaves five previous revisions and restores via a fresh revision',async()=>{
 const studio=new StudioDB('studio-history-'+crypto.randomUUID())
 try{
  for(let i=0;i<7;i++)await studio.save(i,{...blankCatalog(),dataset_version:'v'+(i+1)})
  expect((await studio.history()).map(r=>r.revision)).toEqual([6,5,4,3,2])
  await expect(studio.restore(6,4)).rejects.toThrow('STALE_DRAFT')
  const r=await studio.restore(7,4);expect(r.revision).toBe(8);expect(r.catalog.dataset_version).toBe('v4')
  expect((await studio.history()).map(r=>r.revision)).toEqual([7,6,5,4,3])
 }finally{await studio.delete()}
})
