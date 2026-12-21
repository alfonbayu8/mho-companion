import 'fake-indexeddb/auto'
import {test,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {collectionCatalogRows,collectionPickPath} from './collectionCatalog'
import {CollectionSetup} from './CollectionSetup'
import {AvenorDB} from './storage'
import {blankHunter,type Owned} from './hunter'
import {parseCatalog} from './catalog'
const date='2026-12-20T00:00:00Z',L=(id:string)=>id
const source={id:'source:synthetic',title:'Synthetic evidence',url:null,observed_at:date,patch:null,region:null,verification_status:'unverified',redistribution_status:'unknown'}
const entity=(id:string,kind:string,original_name:string,verification_status='unverified')=>({id,kind,original_name,aliases:[],description:null,source_id:source.id,verification_status})
const catalog=parseCatalog(JSON.stringify({catalog_schema_version:1,dataset_version:'synthetic',sources:[source],entities:[entity('weapon:one','weapon','Example blade'),entity('weapon:two','weapon','Example bow'),entity('weapon:blocked','weapon','Inactive weapon','deprecated'),entity('visage:one','visage','Example visage'),entity('currency:one','currency','Example coin')],relations:[]}))
const own=(name:string,kind:Owned['kind']='weapon'):Owned=>({id:crypto.randomUUID(),kind,name,element:'Fire',type:'Manual',level:10,rarity:3,power:42,stage:1,character_id:null,status:'active',notes:'Personal note',created_at:date})
test('catalog collection rows use only owned kinds, exact normalized unique names and source status',()=>{
 const blade=own('Ｅxample blade')
 const rows=collectionCatalogRows(catalog,[blade],['weapon'])
 expect(rows.map(r=>[r.id,r.state])).toEqual([['weapon:one','link'],['weapon:two','create'],['weapon:blocked','conflict']])
 expect(rows[0].existingId).toBe(blade.id)
 expect(collectionCatalogRows(catalog,[blade,own('Example blade')],['weapon'])[0].state).toBe('conflict')
 expect(collectionCatalogRows(catalog,[{...blade,status:'archived'}],['weapon'])[0].state).toBe('conflict')
 const linked={...blade,catalog_ref:{id:'weapon:one',dataset_version:'old'}}
 expect(collectionCatalogRows(catalog,[linked,{...linked,id:crypto.randomUUID(),status:'archived'}],['weapon'])[0]).toMatchObject({state:'recorded',active:1,archived:1})
 const conflict=parseCatalog(JSON.stringify({...catalog,sources:[{...source,verification_status:'conflicting'}]}))
 expect(collectionCatalogRows(conflict,[],['weapon']).every(r=>r.state==='conflict')).toBe(true)
})
test('same normalized catalog name cannot be batch-matched when more than one identity exists',()=>{
 const c=parseCatalog(JSON.stringify({...catalog,entities:[...catalog.entities,entity('weapon:duplicate','weapon','EXAMPLE BLADE')]}))
 const rows=collectionCatalogRows(c,[],['weapon'])
 expect(rows.find(r=>r.id==='weapon:one')?.state).toBe('conflict')
 expect(rows.find(r=>r.id==='weapon:duplicate')?.state).toBe('conflict')
})
test('bulk links existing instance without changing its ID, fields or loadout; adds unknown new instance atomically',async()=>{
 const db=new AvenorDB('collection-setup-'+crypto.randomUUID())
 try{
  const p=await db.createProfile('Synthetic'),q=await db.createProfile('Other'),blade=own('Example blade'),build={id:crypto.randomUUID(),name:'Synthetic build',notes:'',status:'active' as const,created_at:date,slots:[{id:crypto.randomUUID(),kind:'weapon' as const,label:'',reference:{mode:'owned' as const,owned_id:blade.id}}]}
  const before=await db.saveHunter(p.id,{...blankHunter(p.id),owned:[blade],builds:[build]},0)
  await db.importCatalog(JSON.stringify(catalog))
  await expect(db.setupCatalogOwned(p.id,before.revision,catalog,['weapon:one','weapon:blocked'])).rejects.toThrow('COLLECTION_CONFLICT')
  expect((await db.getSnapshot(p.id)).hunter).toEqual(before)
  const result=await db.setupCatalogOwned(p.id,before.revision,catalog,['weapon:one','weapon:two','visage:one'])
  expect(result).toEqual({created:2,linked:1})
  const after=await db.getSnapshot(p.id)
  expect(after.hunter.owned[0]).toEqual({...blade,catalog_ref:{id:'weapon:one',dataset_version:'synthetic'}})
  expect(after.hunter.owned[1]).toMatchObject({kind:'weapon',level:null,power:null,rarity:null,stage:null,element:'',catalog_ref:{id:'weapon:two',dataset_version:'synthetic'}})
  expect(after.hunter.builds).toEqual([build]);expect(after.balances).toEqual([]);expect(after.transactions).toEqual([])
  expect((await db.getSnapshot(q.id)).hunter.owned).toEqual([])
  await expect(db.setupCatalogOwned(p.id,before.revision,catalog,['weapon:two'])).rejects.toThrow('STALE_HUNTER')
  await expect(db.setupCatalogOwned(p.id,after.hunter.revision,catalog,['weapon:two'])).rejects.toThrow('COLLECTION_CONFLICT')
  await expect(db.setupCatalogOwned(q.id,0,catalog,['weapon:one','weapon:one'])).rejects.toThrow('DUPLICATE_CATALOG_SELECTION')
  const modified=parseCatalog(JSON.stringify({...catalog,entities:catalog.entities.map(e=>e.id==='weapon:one'?{...e,description:'Changed'}:e)}))
  await db.importCatalog(JSON.stringify(modified))
  await expect(db.setupCatalogOwned(q.id,0,catalog,['weapon:one'])).rejects.toThrow('STALE_CATALOG')
  expect((await db.getSnapshot(q.id)).hunter.owned).toEqual([])
 }finally{await db.delete()}
})
test('picker path selects correct collection module and encodes IDs; ownership copy is explicit',()=>{
 expect(collectionPickPath('buddy','buddy:one')).toBe('/hunter/visage?catalogPick=buddy%3Aone')
 expect(collectionPickPath('weapon','weapon:a')).toBe('/hunter/weapons?catalogPick=weapon%3Aa')
 const html=renderToStaticMarkup(<MemoryRouter><CollectionSetup state={blankHunter(crypto.randomUUID())} kinds={['weapon']} L={L} close={()=>{}} onSaved={()=>{}}/></MemoryRouter>)
 expect(html).toContain('Isi koleksi dari database')
 expect(html).toContain('benar-benar kamu miliki')
 expect(html).toContain('Memuat katalog')
})
