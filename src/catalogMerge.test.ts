import 'fake-indexeddb/auto'
import {test,expect} from 'vitest'
import {parseCatalog} from './catalog'
import {prepareCatalogMerge,catalogMergeIssue} from './catalogMerge'
import {catalogDiff} from './catalogUpdate'
import {AvenorDB} from './storage'
const date='2026-12-20T00:00:00Z'
const source={id:'source:synthetic',title:'Synthetic',url:null,observed_at:date,patch:null,region:null,verification_status:'unverified',redistribution_status:'unknown'}
const entity=(id:string,kind:string,original_name:string)=>({id,kind,original_name,aliases:[],description:null,source_id:source.id,verification_status:'unverified'})
const base=parseCatalog(JSON.stringify({catalog_schema_version:1,dataset_version:'base',sources:[source],entities:[entity('currency:coin','currency','Synthetic coin')],relations:[]}))
const incoming=parseCatalog(JSON.stringify({catalog_schema_version:3,dataset_version:'supplement',sources:[source],entities:[...base.entities,entity('material:ore','material','Synthetic ore'),entity('weapon:test','weapon','Synthetic weapon')],relations:[{id:'rel:test',from_entity_id:'weapon:test',to_entity_id:'material:ore',relation_type:'requires',source_id:source.id,verification_status:'unverified'}],upgrade_templates:[{id:'template:test',name:'Synthetic upgrade',subject_id:'weapon:test',source_id:source.id,verification_status:'unverified',from_stage:0,steps:[{stage:1,costs_complete:false,costs:[{resource_id:'material:ore',quantity:null}]}]}],event_schedules:[]}))
test('merge adds only new records, skips identical ones, promotes schema and uniquely identifies merged content',async()=>{
 const result=await prepareCatalogMerge(base,incoming)
 expect(result.added).toBe(4);expect(result.skipped).toBe(2)
 expect(result.catalog.dataset_version).toMatch(/^local-merge-[a-f0-9]{24}$/)
 expect(result.catalog.entities[0]).toEqual(base.entities[0])
 expect(result.catalog.catalog_schema_version).toBe(3)
 if(result.catalog.catalog_schema_version===3)expect(result.catalog.upgrade_templates[0].steps[0].costs[0].quantity).toBeNull()
 expect(catalogDiff(base,result.catalog).entities).toEqual({added:2,removed:0,changed:0})
 expect((await prepareCatalogMerge(base,incoming)).catalog.dataset_version).toBe(result.catalog.dataset_version)
 expect(await prepareCatalogMerge(result.catalog,incoming)).toEqual({catalog:result.catalog,added:0,skipped:6})
 expect((await prepareCatalogMerge(base,base)).catalog).toBe(base)
})
test('different content at same id, duplicate names and source claims produce conflicts, no partial merge',async()=>{
 const changed=parseCatalog(JSON.stringify({...incoming,entities:incoming.entities.map(e=>e.id==='currency:coin'?{...e,description:'Changed assertion'}:e)}))
 await expect(prepareCatalogMerge(base,changed)).rejects.toThrow('CONFLICT entity')
 const duplicated=parseCatalog(JSON.stringify({...incoming,entities:[...incoming.entities,entity('currency:other','currency','Synthetic coin')]}))
 await expect(prepareCatalogMerge(base,duplicated)).rejects.toThrow('DUPLICATE_NAME')
 const changedSource=parseCatalog(JSON.stringify({...incoming,sources:[{...source,redistribution_status:'permitted'}]}))
 await expect(prepareCatalogMerge(base,changedSource)).rejects.toThrow('CONFLICT source')
 expect(catalogMergeIssue(Error('CONFLICT entity: test'))).toBe('changed-id')
 expect(catalogMergeIssue(Error('DUPLICATE_NAME'))).toBe('duplicate')
 expect(base.entities).toHaveLength(1)
})
test('merged catalog imports with guarded previous version, preserves linked balances, and keeps rollback',async()=>{
 const db=new AvenorDB('merge-'+crypto.randomUUID())
 try{
  const p=await db.createProfile('Synthetic');await db.importCatalog(JSON.stringify(base))
  const e=await db.addCatalogResource(p.id,'currency:coin',base.dataset_version);await db.adjust(p.id,e.id,'set',33)
  const result=await prepareCatalogMerge(base,incoming)
  await db.importCatalog(JSON.stringify(result.catalog),base)
  expect((await db.catalog.get('active'))?.data).toEqual(result.catalog)
  expect((await db.catalogHistory())[0].data).toEqual(base)
  const s=await db.getSnapshot(p.id)
  expect(s.entities[0].catalog_ref?.id).toBe('currency:coin')
  expect(s.balances[0].quantity).toBe(33)
  await expect(db.importCatalog(JSON.stringify(incoming),base)).rejects.toThrow('STALE_CATALOG')
 }finally{await db.delete()}
})
