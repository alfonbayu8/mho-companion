import 'fake-indexeddb/auto'
import {afterEach,beforeEach,expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {AvenorDB,parseWorkspaceBackup,parseBackup} from './storage'
import {catalogRows,starterRows,scopedCatalogRows} from './resourceSetup'
import {ResourceSetup} from './ResourceSetup'
import {FarmingScreen} from './ActivityScreens'
import {WorkspaceBackup} from './DeviceArchive'
import {estimateQueueFarm} from './activities'
import {allocateTargets} from './planner'
import {parseCatalog} from './catalog'
let db:AvenorDB
beforeEach(()=>{db=new AvenorDB('phase73-'+crypto.randomUUID())})
afterEach(async()=>{await db.delete()})
const L=(id:string)=>id,time='2026-12-20T10:00:00Z'
const catalog=parseCatalog(JSON.stringify({catalog_schema_version:1,dataset_version:'synthetic review',sources:[{id:'source:test',title:'Synthetic only',url:null,observed_at:time,patch:null,region:null,redistribution_status:'unknown',verification_status:'unverified'}],entities:[{id:'c:coin',kind:'currency',original_name:'Synthetic coin',aliases:[],description:null,source_id:'source:test',verification_status:'unverified'},{id:'m:gem',kind:'material',original_name:'Synthetic gem',aliases:[],description:null,source_id:'source:test',verification_status:'unverified'},{id:'m:blocked',kind:'material',original_name:'Synthetic blocked',aliases:[],description:null,source_id:'source:test',verification_status:'conflicting'}],relations:[]}))
test('starter rows are opt-in names only, reject cross-category duplicates and retain unknown balances',async()=>{
  const p=await db.createProfile('Synthetic'),existing=await db.addEntity(p.id,'Zenny','material')
  const rows=starterRows([existing])
  expect(rows.find(r=>r.name==='Zenny')?.state).toBe('conflict')
  expect(rows.find(r=>r.name==='Primal Engraved Gem')?.state).toBe('create')
  await expect(db.setupManualResources(p.id,[{name:'New',kind:'item'},{name:'Ｚｅｎｎｙ',kind:'currency'}])).rejects.toThrow('DUPLICATE_RESOURCE')
  expect((await db.getSnapshot(p.id)).entities).toHaveLength(1)
  await db.setupManualResources(p.id,[{name:'Primal Engraved Gem',kind:'material'},{name:'Energy',kind:'item'}])
  const s=await db.getSnapshot(p.id)
  expect(s.entities).toHaveLength(3);expect(s.balances).toEqual([]);expect(s.transactions).toEqual([])
})
test('catalog setup atomically creates and links selected rows without duplicate balance or claims',async()=>{
  const p=await db.createProfile('Synthetic'),coin=await db.addEntity(p.id,'Synthetic coin','currency')
  await db.adjust(p.id,coin.id,'set',3);await db.importCatalog(JSON.stringify(catalog))
  const rows=catalogRows(catalog,(await db.getSnapshot(p.id)).entities)
  expect(rows.map(r=>r.state)).toEqual(['link','create','conflict'])
  const payload=(row:typeof rows[number])=>({catalogId:row.id,name:row.name,kind:row.kind,existingId:row.existingId})
  await expect(db.setupCatalogResources(p.id,catalog.dataset_version,[payload(rows[0]),payload(rows[2])])).rejects.toThrow()
  expect((await db.entities.get(coin.id))?.catalog_ref).toBeUndefined()
  const res=await db.setupCatalogResources(p.id,catalog.dataset_version,rows.slice(0,2).map(payload))
  expect(res).toEqual({created:1,linked:1})
  const s=await db.getSnapshot(p.id)
  expect(s.balances).toHaveLength(1);expect(s.balances[0].quantity).toBe(3);expect(s.transactions).toHaveLength(1)
  expect(s.entities.find(e=>e.id===coin.id)?.catalog_ref?.id).toBe('c:coin')
  await expect(db.setupCatalogResources(p.id,catalog.dataset_version,[payload(rows[1])])).rejects.toThrow()
})
test('queue batch uses current deficits, skips covered and existing, creates no ledger entries, follows later stock',async()=>{
  const p=await db.createProfile('A'),a=await db.addEntity(p.id,'Gem','material'),b=await db.addEntity(p.id,'Coin','currency')
  await db.adjust(p.id,a.id,'set',1);await db.adjust(p.id,b.id,'set',20)
  await db.saveTarget(p.id,{name:'Upgrade',from_stage:0,to_stage:1,multiplier:1,priority:1,status:'active',costs_complete:true,costs:[{stage:1,entity_id:a.id,quantity:5},{stage:1,entity_id:b.id,quantity:20}],notes:''})
  const r=await db.createQueueGoals(p.id,[a.id,b.id]);expect(r).toEqual({created:1,skipped:1})
  expect(await db.createQueueGoals(p.id,[a.id])).toEqual({created:0,skipped:1})
  let s=await db.getSnapshot(p.id);expect(s.transactions).toHaveLength(2);expect(s.activity.farming[0]).toMatchObject({resource_id:a.id,goal_mode:'upgrade_queue',rate:null})
  const html=renderToStaticMarkup(<MemoryRouter initialEntries={['/planner/farming?resource='+b.id]}><FarmingScreen snapshot={s} L={L}/></MemoryRouter>)
  expect(html).toContain('focused-requirement')
  await db.adjust(p.id,a.id,'add',4);s=await db.getSnapshot(p.id)
  expect(estimateQueueFarm(a.id,allocateTargets(s.targets,s.balances),5,null).deficit).toBe(0)
  const other=await db.createProfile('B')
  await expect(db.createQueueGoals(other.id,[a.id])).rejects.toThrow('PROFILE_MISMATCH')
})
test('workspace backup roundtrip restores all profiles as new, preserves old active profile and catalog',async()=>{
  const p=await db.createProfile('A'),a=await db.addEntity(p.id,'Gem','material')
  await db.adjust(p.id,a.id,'set',9)
  const q=await db.createProfile('B'),b=await db.addEntity(q.id,'Coin','currency');await db.adjust(q.id,b.id,'set',0)
  await db.importCatalog(JSON.stringify(catalog))
  const payload=await db.exportWorkspace(),parsed=parseWorkspaceBackup(payload)
  expect(parsed.profiles).toHaveLength(2);expect(parsed.catalog?.dataset_version).toBe(catalog.dataset_version)
  const result=await db.importWorkspace(payload,true);expect(result).toEqual({profiles:2,catalogRestored:false,catalogSkipped:true})
  expect(await db.profiles.count()).toBe(4)
  expect((await db.preferences.get('device'))?.active_profile_id).toBe(q.id)
  expect((await db.getSnapshot(p.id)).balances[0].quantity).toBe(9)
  for(const profile of await db.profiles.toArray())expect(parseBackup(await db.exportProfile(profile.id)).profile.nickname).toBe(profile.nickname)
  const fresh=new AvenorDB('phase73-fresh-'+crypto.randomUUID())
  try{expect(await fresh.importWorkspace(payload,true)).toEqual({profiles:2,catalogRestored:true,catalogSkipped:false});expect(await fresh.profiles.count()).toBe(2);expect((await fresh.catalog.get('active'))?.data.dataset_version).toBe(catalog.dataset_version);expect((await fresh.preferences.get('device'))?.active_profile_id).not.toBe(q.id)}finally{await fresh.delete()}
})
test('malformed workspace and duplicate profile are rejected without partial import; optional catalog is not overwritten',async()=>{
  const p=await db.createProfile('A'),raw=JSON.parse(await db.exportWorkspace())
  for(const malformed of [{...raw,profiles:[...raw.profiles,...raw.profiles]},{...raw,profiles:[...raw.profiles,{profile:{nickname:'Invalid'}}]},{...raw,catalog:{bad:true}}]){
    await expect(db.importWorkspace(JSON.stringify(malformed),true)).rejects.toThrow()
    expect(await db.profiles.count()).toBe(1);expect(await db.profiles.get(p.id)).toBeDefined()
  }
  const payload=JSON.stringify({...raw,catalog})
  expect(await db.importWorkspace(payload,false)).toEqual({profiles:1,catalogRestored:false,catalogSkipped:true})
  expect(await db.catalog.get('active')).toBeUndefined()
})
test('setup and full backup interfaces are clearly manual and private',async()=>{
  const p=await db.createProfile('A')
  const html=renderToStaticMarkup(<MemoryRouter><ResourceSetup profileId={p.id} entities={[]} inventory={false} initialKind="all" L={L} close={()=>{}} onSaved={()=>{}}/></MemoryRouter>)
  expect(html).toContain('Zenny');expect(html).toContain('Primal Engraved Gem');expect(html).toContain('saldo belum diketahui');expect(html).toContain('0 dipilih')
  const backup=renderToStaticMarkup(<WorkspaceBackup L={L}/>)
  expect(backup).toContain('Backup seluruh data game');expect(backup).toContain('screenshot wallpaper')
})

test('scoped setup includes only selected catalog requirements and blocks ambiguous names or stale catalogs',async()=>{
  const p=await db.createProfile('Synthetic'),coin=await db.addEntity(p.id,'Synthetic coin','currency')
  const scope={version:catalog.dataset_version,ids:['c:coin','m:gem']}
  const rows=scopedCatalogRows(catalog,[coin],scope)
  expect(rows.map(r=>[r.id,r.state])).toEqual([['c:coin','link'],['m:gem','create']])
  expect(scopedCatalogRows(catalog,[coin],{...scope,version:'stale'})).toEqual([])
  const duplicate=parseCatalog(JSON.stringify({...catalog,entities:[...catalog.entities,{...catalog.entities[1],id:'m:duplicate'}]}))
  expect(scopedCatalogRows(duplicate,[],{...scope,ids:['m:gem','m:duplicate']}).map(r=>r.state)).toEqual(['conflict','conflict'])
})
test('scoped bulk setup does not create unrelated resources or overwrite existing balances',async()=>{
  const p=await db.createProfile('Synthetic'),coin=await db.addEntity(p.id,'Synthetic coin','currency')
  await db.adjust(p.id,coin.id,'set',42);await db.importCatalog(JSON.stringify(catalog))
  const rows=scopedCatalogRows(catalog,[coin],{version:catalog.dataset_version,ids:['c:coin','m:gem']})
  const payload=rows.map(r=>({catalogId:r.id,name:r.name,kind:r.kind,existingId:r.existingId}))
  expect(await db.setupCatalogResources(p.id,catalog.dataset_version,payload)).toEqual({created:1,linked:1})
  const s=await db.getSnapshot(p.id)
  expect(s.entities.map(e=>e.catalog_ref?.id).sort()).toEqual(['c:coin','m:gem'])
  expect(s.balances).toHaveLength(1);expect(s.balances[0].quantity).toBe(42)
  expect(s.transactions).toHaveLength(1);expect(s.targets).toEqual([])
  expect(scopedCatalogRows(catalog,s.entities,{version:catalog.dataset_version,ids:['c:coin','m:gem']}).every(r=>r.state==='existing')).toBe(true)
})
test('scoped setup has a requirement-only selection instead of starter suggestions',()=>{
  const html=renderToStaticMarkup(<MemoryRouter><ResourceSetup profileId="example" entities={[]} inventory={false} initialKind="all" scope={{version:catalog.dataset_version,ids:['m:gem']}} L={L} close={()=>{}} onSaved={()=>{}}/></MemoryRouter>)
  expect(html).toContain('Siapkan resource upgrade');expect(html).toContain('Pilih semua yang tersedia')
  expect(html).not.toContain('Primal Engraved Gem');expect(html).not.toContain('Daftar awal')
})
