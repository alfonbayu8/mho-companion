import 'fake-indexeddb/auto'
import {afterEach,beforeEach,expect,test} from 'vitest'
import {AvenorDB,parseBackup} from './storage'
import {parseCatalog} from './catalog'
import starter from '../data/private-reference/catalog-2026-12-20.json'
let db:AvenorDB
const raw=JSON.stringify(starter),version=starter.dataset_version
beforeEach(()=>{db=new AvenorDB('phase5-'+crypto.randomUUID())})
afterEach(async()=>{await db.delete()})
test('private starter has verified official names and no claimed community verification or redistribution permission',()=>{
 const data=parseCatalog(raw)
 expect(data.entities).toHaveLength(41);expect(data.relations).toHaveLength(16)
 expect(data.sources).toHaveLength(5)
 expect(data.sources.every(s=>s.redistribution_status==='unknown')).toBe(true)
 expect(data.entities.find(e=>e.id==='weapon:heavy-bowgun')?.verification_status).toBe('verified')
 expect(data.entities.find(e=>e.id==='currency:zenny')?.verification_status).toBe('unverified')
})
test('catalog resource linking preserves balance, blocks duplicate, new reference has unknown stock',async()=>{
 const p=await db.createProfile('A'),q=await db.createProfile('B'),manual=await db.addEntity(p.id,'Zenny','currency')
 await db.adjust(p.id,manual.id,'set',55)
 await db.importCatalog(raw)
 await expect(db.addCatalogResource(p.id,'currency:zenny',version)).rejects.toThrow('EXISTING_RESOURCE_LINK_REQUIRED')
 await expect(db.addCatalogResource(q.id,'currency:zenny',version,manual.id)).rejects.toThrow('INVALID_RESOURCE_LINK')
 const linked=await db.addCatalogResource(p.id,'currency:zenny',version,manual.id)
 expect(linked.id).toBe(manual.id)
 expect((await db.getSnapshot(p.id)).balances[0].quantity).toBe(55)
 await expect(db.addCatalogResource(p.id,'currency:zenny',version)).rejects.toThrow('CATALOG_ALREADY_LINKED')
 const newResource=await db.addCatalogResource(q.id,'currency:zenny',version)
 expect(newResource.catalog_ref?.id).toBe('currency:zenny')
 expect((await db.getSnapshot(q.id)).balances).toEqual([])
 await expect(db.addCatalogResource(q.id,'currency:radiant-coin','outdated')).rejects.toThrow('STALE_CATALOG')
})
test('catalog-owned instances are independent, no guessed stats; backup roundtrip retains refs even if catalog removed',async()=>{
 const p=await db.createProfile('A');await db.importCatalog(raw)
 const a=await db.addCatalogOwned(p.id,'weapon:heavy-bowgun',version),b=await db.addCatalogOwned(p.id,'weapon:heavy-bowgun',version)
 expect(a.id).not.toBe(b.id);expect(a.level).toBeNull();expect(a.rarity).toBeNull()
 await db.addCatalogResource(p.id,'currency:radiant-coin',version)
 const exported=await db.exportProfile(p.id)
 expect(parseBackup(exported).hunter.owned[0].catalog_ref?.id).toBe('weapon:heavy-bowgun')
 await db.catalog.delete('active');const copy=await db.importProfile(exported)
 const s=await db.getSnapshot(copy.id)
 expect(s.hunter.owned).toHaveLength(2);expect(s.hunter.owned[0].catalog_ref?.dataset_version).toBe(version)
 expect(s.entities[0].catalog_ref?.id).toBe('currency:radiant-coin')
 expect(s.balances).toEqual([])
})
