import 'fake-indexeddb/auto'
import {test,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {blankCatalog,saveSource,importRows,importStructuredRows,checked,type Source} from './studioModel'
import {createRelease,parseCatalogFile} from './catalogRelease'
import {catalogReview,reviewCsv} from './studioReview'
import {acquisitionRows} from './catalogAcquisition'
import {AcquisitionPanel} from './AcquisitionPanel'
import {AvenorDB} from './storage'
const s:Source={id:'source:synthetic',title:'Synthetic evidence',url:'https://example.invalid/source',observed_at:'2026-12-20T00:00:00Z',patch:null,region:null,redistribution_status:'unknown',verification_status:'unverified'}
const base=()=>importRows(saveSource(blankCatalog(),s),'kind,name,id,aliases\nmaterial,Demo Ore,material:ore,Ore\ncurrency,Demo Coin,currency:coin,\nfarming,Demo Hunt,farming:hunt,\nshop,Demo Exchange,shop:exchange,',',',s.id).catalog
const version=(name:string)=>({...base(),dataset_version:name})
test('release has deterministic payload hash and accepts legacy plain catalog',async()=>{
 const c=base(),text=await createRelease(c,'2026-12-20T00:00:00Z')
 const result=await parseCatalogFile(text);expect(result.catalog).toEqual(c);expect(result.release?.integrity.digest).toMatch(/^[a-f0-9]{64}$/)
 expect((await parseCatalogFile(JSON.stringify(c))).release).toBeNull()
 const payload=JSON.parse(text);payload.catalog.entities[0].original_name='Modified'
 await expect(parseCatalogFile(JSON.stringify(payload))).rejects.toThrow('RELEASE_CHECKSUM_MISMATCH')
 payload.catalog=c;payload.dataset_version='fake'
 await expect(parseCatalogFile(JSON.stringify(payload))).rejects.toThrow('RELEASE_CHECKSUM_MISMATCH')
})
test('checksum does not change with JSON property order but detects byte-length tampering',async()=>{
 const text=await createRelease(base()),x=JSON.parse(text)
 x.catalog=Object.fromEntries(Object.entries(x.catalog).reverse())
 expect((await parseCatalogFile(JSON.stringify(x))).release).not.toBeNull()
 x.integrity.bytes++
 await expect(parseCatalogFile(JSON.stringify(x))).rejects.toThrow('RELEASE_CHECKSUM_MISMATCH')
})
test('catalog history retains three previous versions, rollback via guarded import, preserves player balances',async()=>{
 const db=new AvenorDB('phase84-history-'+crypto.randomUUID())
 try{
  const p=await db.createProfile('Demo'),e=await db.addEntity(p.id,'Ore','material');await db.adjust(p.id,e.id,'set',12)
  for(const v of ['A','B','C','D','E'])await db.importCatalog(JSON.stringify(version(v)))
  expect((await db.catalogHistory()).map(h=>h.data.dataset_version)).toEqual(['D','C','B'])
  await db.importCatalog(JSON.stringify(version('E')))
  expect((await db.catalogHistory()).map(h=>h.data.dataset_version)).toEqual(['D','C','B'])
  await expect(db.importCatalog(JSON.stringify(version('C')),version('B'))).rejects.toThrow('STALE_CATALOG')
  const old=(await db.catalogHistory())[1]
  await db.importCatalog(JSON.stringify(old.data),version('E'))
  expect((await db.catalog.get('active'))?.data.dataset_version).toBe('C')
  expect((await db.catalogHistory()).map(h=>h.data.dataset_version)).toEqual(['E','D','B'])
  expect((await db.getSnapshot(p.id)).balances[0].quantity).toBe(12)
 }finally{await db.delete()}
})
test('removed ID cannot be reused for a different kind when linked to player even after history rotates',async()=>{
 const db=new AvenorDB('phase84-identity-'+crypto.randomUUID())
 try{
  const p=await db.createProfile('Demo');await db.importCatalog(JSON.stringify(version('a')))
  await db.addCatalogResource(p.id,'material:ore','a')
  for(let i=0;i<5;i++)await db.importCatalog(JSON.stringify({...blankCatalog(),dataset_version:'empty'+i}))
  const altered={...base(),dataset_version:'reused',entities:base().entities.map(e=>e.id==='material:ore'?{...e,kind:'currency'}:e)}
  await expect(db.importCatalog(JSON.stringify(altered))).rejects.toThrow('CATALOG_KIND_CHANGED')
  expect((await db.catalog.get('active'))?.data.dataset_version).toBe('empty4')
 }finally{await db.delete()}
})
test('typed batch references create explicitly requested missing records and reuse exact aliases atomically',()=>{
 const csv='from_id,to_id,type\nnew:monster:Demo Beast,name:material:Ore,drops'
 const first=importStructuredRows(base(),csv,',',s.id,'relations')
 expect(first.added).toBe(2);expect(first.catalog.entities.find(e=>e.kind==='monster')?.verification_status).toBe('unverified')
 expect(importStructuredRows(first.catalog,csv,',',s.id,'relations').added).toBe(0)
 expect(()=>importStructuredRows(base(),'event_id,type\nnew:material:Wrong,event',',',s.id,'events')).toThrow('WRONG_REFERENCE_KIND')
 expect(()=>importStructuredRows(base(),'from_id,to_id,type\nnew:monster:New,name:material:Missing,drops',',',s.id,'relations')).toThrow('REFERENCE_NOT_FOUND')
 const ambiguous=importRows(base(),'kind,name,id,aliases\nmaterial,Another Ore,material:other,Ore',',',s.id).catalog
 expect(()=>importStructuredRows(ambiguous,csv,',',s.id,'relations')).toThrow('AMBIGUOUS_REFERENCE')
 expect(base().entities).toHaveLength(4)
})
test('new typed names work for upgrade and event references, blank cost remains unknown',()=>{
 const data=importStructuredRows(base(),'template_id,template_name,subject_id,from_stage,stage,resource_id,quantity,costs_complete\nt:1,Demo,new:upgrade:New Upgrade,0,1,name:material:Ore,,false',',',s.id,'costs').catalog
 expect(data.upgrade_templates[0].steps[0].costs[0].quantity).toBeNull()
 expect(data.entities.some(e=>e.original_name==='New Upgrade')).toBe(true)
 const events=importStructuredRows(data,'event_id,type,region,starts_at,ends_at\nnew:event:Demo Event,event,,2026-12-25T00:00:00Z,',',',s.id,'events').catalog
 expect(events.event_schedules[0].ends_at).toBeNull()
 expect(events.entities.some(e=>e.original_name==='Demo Event')).toBe(true)
})
test('review queue surfaces missing times and rights, exports safely without changing verification',()=>{
 const c=importStructuredRows(base(),'event_id,type\nnew:event:=FORMULA,event',',',s.id,'events').catalog
 const issues=catalogReview(c)
 expect(issues.some(i=>i.reason==='RIGHTS_unknown'&&i.priority==='high')).toBe(true)
 expect(issues.some(i=>i.reason==='END_UNKNOWN')).toBe(true)
 expect(reviewCsv(issues)).toContain("'=FORMULA")
 expect(c.event_schedules[0].verification_status).toBe('unverified')
})
test('acquisition excludes currency used by shop and reverse cost relations; source provenance and candidate shown',()=>{
 let data=importStructuredRows(base(),'from_id,to_id,type\nfarming:hunt,currency:coin,possible income source\nshop:exchange,currency:coin,shop currency\nshop:exchange,currency:coin,sells',',',s.id,'relations').catalog
 const rows=acquisitionRows(data,'currency:coin')
 expect(rows).toHaveLength(2);expect(rows.every(r=>!r.verified)).toBe(true)
 const html=renderToStaticMarkup(<MemoryRouter><AcquisitionPanel catalog={data} entryId="currency:coin" L={id=>id}/></MemoryRouter>)
 expect(html).toContain('Kandidat');expect(html).toContain('Demo Hunt');expect(html).toContain('https://example.invalid/source');expect(html).not.toContain('shop currency')
 data=checked({...data,relations:data.relations.map(r=>r.relation_type==='sells'?{...r,verification_status:'conflicting'}:r)})
 expect(acquisitionRows(data,'currency:coin').at(-1)?.unusable).toBe(true)
})
