import 'fake-indexeddb/auto'
import {afterEach,beforeEach,expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {AvenorDB,parseBackup} from './storage'
import {blankActivity,type Offer} from './activities'
import {dashboardModel} from './dashboard'
import {DashboardScreen} from './DashboardScreen'
import {ResourceScreen} from './ResourceScreen'
import {QuickCapture} from './QuickCapture'
import {groupResources,parseResourceFilter,kindLabel} from './resourceKinds'
import {allocateTargets} from './planner'
import {buildCapture} from './quickCapture'
let db:AvenorDB
beforeEach(()=>{db=new AvenorDB('category-test-'+crypto.randomUUID())})
afterEach(async()=>{await db.delete()})
const L=(id:string)=>id,fmt=(n:number)=>String(n),time='2026-12-20T10:00:00Z'
test('independent currency, material and item groups with correct links, no unknown-to-zero conversion',async()=>{
  const p=await db.createProfile('Synthetic'),coins=await db.addEntity(p.id,'Synthetic coins','currency'),gem=await db.addEntity(p.id,'Synthetic gem','material'),ticket=await db.addEntity(p.id,'Synthetic pass','item')
  await db.adjust(p.id,coins.id,'set',0);await db.setResourcePinned(p.id,coins.id,true)
  for(let i=0;i<6;i++)await db.addEntity(p.id,'Another currency '+i,'currency')
  const s=await db.getSnapshot(p.id),model=dashboardModel(s,new Date(time))
  expect(model.resourceGroups.map(r=>[r.kind,r.total,r.rows.length])).toEqual([['currency',7,4],['material',1,1],['item',1,1]])
  expect(model.resourceGroups[0].rows.find(row=>row.entity.id===coins.id)?.quantity).toBe(0)
  expect(model.resourceGroups[1].rows[0]).toMatchObject({entity:{id:gem.id},quantity:null})
  expect(model.resourceGroups[2].rows[0].entity.id).toBe(ticket.id)
  const html=renderToStaticMarkup(<MemoryRouter><DashboardScreen snapshot={s} L={L} fmt={fmt}/></MemoryRouter>)
  for(const k of ['currency','material','item'])expect(html).toContain('/resources?kind='+k)
  expect(html).toContain('Synthetic gem')
  expect(html).toContain('Synthetic pass')
})
test('category deep link scopes resource list and history while Inventory excludes currency',async()=>{
  const p=await db.createProfile('Synthetic'),c=await db.addEntity(p.id,'Synthetic coin','currency'),m=await db.addEntity(p.id,'Synthetic ore','material'),i=await db.addEntity(p.id,'Synthetic ticket','item')
  for(const e of [c,m,i])await db.adjust(p.id,e.id,'set',1)
  const s=await db.getSnapshot(p.id)
  const html=renderToStaticMarkup(<MemoryRouter initialEntries={['/resources?kind=currency']}><ResourceScreen snapshot={s} L={L} fmt={fmt}/></MemoryRouter>)
  expect(html).toContain('Synthetic coin');expect(html).not.toContain('Synthetic ore');expect(html).not.toContain('Synthetic ticket')
  const all=renderToStaticMarkup(<MemoryRouter initialEntries={['/resources']}><ResourceScreen snapshot={s} L={L} fmt={fmt}/></MemoryRouter>)
  expect(all).toContain('aria-label="Mata uang"');expect(all).toContain('aria-label="Material"');expect(all).toContain('aria-label="Item &amp; lainnya"')
  const inv=renderToStaticMarkup(<MemoryRouter initialEntries={['/inventory?kind=currency']}><ResourceScreen snapshot={s} L={L} fmt={fmt} inventory/></MemoryRouter>)
  expect(inv).not.toContain('Synthetic coin');expect(inv).toContain('Synthetic ore');expect(inv).toContain('Synthetic ticket')
  const capture=renderToStaticMarkup(<QuickCapture snapshot={s} initialKind="material" inventory={false} L={L} fmt={fmt} close={()=>{}} onSaved={()=>{}}/>)
  expect(capture).toContain('Synthetic ore');expect(capture).not.toContain('Synthetic coin');expect(capture).not.toContain('Synthetic ticket')
  const groups=groupResources(s.entities,e=>e.kind)
  expect(groups.map(g=>[g.kind,g.rows.length])).toEqual([['currency',1],['material',1],['item',1]])
  expect(parseResourceFilter('currency',true)).toBe('all');expect(parseResourceFilter('unknown')).toBe('all')
  expect(kindLabel('currency',(_,en)=>en)).toBe('Currencies')
})
test('reclassification preserves ID, balance, ledger, pin, upgrade target, backup and farming reference',async()=>{
  const p=await db.createProfile('Synthetic'),e=await db.addEntity(p.id,'Misfiled currency','material')
  await db.adjust(p.id,e.id,'set',42);await db.setResourcePinned(p.id,e.id,true)
  await db.saveTarget(p.id,{name:'Upgrade',from_stage:0,to_stage:1,multiplier:1,priority:1,status:'active',costs_complete:true,costs:[{stage:1,quantity:42,entity_id:e.id}],notes:''})
  const farm={id:crypto.randomUUID(),name:'Synthetic farm',resource_id:e.id,desired:42,rate:null,notes:'',status:'active' as const}
  await db.saveActivity(p.id,{...blankActivity(p.id),farming:[farm]},0)
  const before=await db.getSnapshot(p.id)
  await db.setResourceKind(p.id,e.id,'currency','material')
  const after=await db.getSnapshot(p.id)
  expect(after.entities[0]).toEqual({...before.entities[0],kind:'currency'})
  expect(after.balances).toEqual(before.balances);expect(after.transactions).toEqual(before.transactions);expect(after.targets).toEqual(before.targets);expect(after.activity).toEqual(before.activity)
  expect(allocateTargets(after.targets,after.balances)[0].state).toBe('ready')
  expect(parseBackup(await db.exportProfile(p.id)).entities[0].kind).toBe('currency')
  expect(buildCapture([{entity:before.entities[0],balance:before.balances[0],amount:'50'}],[],after.entities,after.balances).issues.get(e.id)).toBe('stale')
  db.close();await db.open();expect((await db.entities.get(e.id))?.kind).toBe('currency')
})
test('block other profiles, stale categories, duplicate names and currencies referenced by shop offers',async()=>{
  const p=await db.createProfile('A'),q=await db.createProfile('B'),c=await db.addEntity(p.id,'Coin','currency'),m=await db.addEntity(p.id,'Coin','material')
  await expect(db.setResourceKind(q.id,c.id,'item','currency')).rejects.toThrow('PROFILE_MISMATCH')
  await expect(db.setResourceKind(p.id,c.id,'item','material')).rejects.toThrow('STALE_CATEGORY')
  await expect(db.setResourceKind(p.id,c.id,'material','currency')).rejects.toThrow('DUPLICATE_RESOURCE')
  const offer:Offer={id:crypto.randomUUID(),name:'Synthetic offer',currency_id:c.id,price:1,pack:1,limit:1,count:1,expires_at:null,notes:'',status:'planned'}
  await db.saveActivity(p.id,{...blankActivity(p.id),offers:[offer]},0)
  await expect(db.setResourceKind(p.id,c.id,'item','currency')).rejects.toThrow('SHOP_CURRENCY_IN_USE')
  expect((await db.entities.get(c.id))?.kind).toBe('currency')
  expect((await db.entities.get(m.id))?.kind).toBe('material')
  expect(parseBackup(await db.exportProfile(p.id)).activity.offers[0].currency_id).toBe(c.id)
})
test('catalog-linked resource keeps its known catalog category, with no destructive unlink',async()=>{
  const p=await db.createProfile('A')
  const catalog={catalog_schema_version:1,dataset_version:'synthetic',sources:[{id:'source:test',title:'Synthetic',url:null,observed_at:time,patch:null,region:null,redistribution_status:'unknown',verification_status:'unverified'}],entities:[{id:'material:test',kind:'material',original_name:'Synthetic gem',aliases:[],description:null,source_id:'source:test',verification_status:'unverified'}],relations:[]}
  await db.importCatalog(JSON.stringify(catalog))
  const e=await db.addCatalogResource(p.id,'material:test','synthetic')
  await expect(db.setResourceKind(p.id,e.id,'currency','material')).rejects.toThrow('CATALOG_CATEGORY_LOCKED')
  expect((await db.entities.get(e.id))?.catalog_ref?.id).toBe('material:test')
})
