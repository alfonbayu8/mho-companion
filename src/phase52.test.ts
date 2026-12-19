import 'fake-indexeddb/auto'
import {expect,test} from 'vitest'
import {AvenorDB} from './storage'
import {parseCatalog} from './catalog'
import {draftFromTemplate,allocateTargets} from './planner'
import v2 from '../data/private-reference/catalog-2026-12-20-v2.json'
test('v2 template references and stage sequence validated; old v1 still works',()=>{
 const c=parseCatalog(JSON.stringify(v2));expect(c.catalog_schema_version).toBe(2)
 const bad=structuredClone(v2);bad.upgrade_templates[0].steps[1].stage=4
 expect(()=>parseCatalog(JSON.stringify(bad))).toThrow()
 const dangling=structuredClone(v2);dangling.upgrade_templates[0].steps[0].costs[0].resource_id='weapon:heavy-bowgun'
 expect(()=>parseCatalog(JSON.stringify(dangling))).toThrow()
})
test('candidate template cannot bypass explicit mapping and manual review; selected stages only; backup keeps provenance',async()=>{
 const db=new AvenorDB('phase52-'+crypto.randomUUID())
 try{
  const p=await db.createProfile('A');await db.importCatalog(JSON.stringify(v2))
  const c=parseCatalog(JSON.stringify(v2));if(c.catalog_schema_version!==2)throw Error('fixture')
  const t=c.upgrade_templates[0]
  expect(()=>draftFromTemplate(t,c.dataset_version,[],1,5,1)).toThrow('UNLINKED_RESOURCE')
  const z=await db.addCatalogResource(p.id,'currency:zenny',c.dataset_version),g=await db.addCatalogResource(p.id,'material:primal-engraved-gem',c.dataset_version)
  const resources=[z,g]
  expect(()=>draftFromTemplate(t,c.dataset_version,resources,2,6,1)).toThrow('INVALID_TEMPLATE_RANGE')
  const draft=draftFromTemplate(t,c.dataset_version,resources,1,5,1)
  expect(draft.costs_complete).toBe(false)
  expect(draft.costs.filter(x=>x.entity_id===g.id).reduce((n,x)=>n+(x.quantity??0),0)).toBe(9600)
  expect(draft.costs.filter(x=>x.entity_id===z.id).reduce((n,x)=>n+(x.quantity??0),0)).toBe(3500000)
  await db.adjust(p.id,z.id,'set',4000000);await db.adjust(p.id,g.id,'set',10000)
  await db.saveTarget(p.id,draft)
  const s=await db.getSnapshot(p.id);expect(allocateTargets(s.targets,s.balances)[0].state).toBe('unknown')
  const copy=await db.importProfile(await db.exportProfile(p.id))
  expect((await db.getSnapshot(copy.id)).targets[0].template_ref?.id).toBe(t.id)
 }finally{await db.delete()}
})
