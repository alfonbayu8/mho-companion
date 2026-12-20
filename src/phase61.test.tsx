import 'fake-indexeddb/auto'
import {expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {AvenorDB} from './storage'
import {blankActivity,toggleTask,type Task} from './activities'
import {dashboardModel,findModules,targetCoverage} from './dashboard'
import {DashboardScreen} from './DashboardScreen'
import {modules} from './modules'
const L=(id:string)=>id, fmt=(n:number)=>n.toString()
const now=new Date('2026-12-20T10:00:00Z')

test('module search includes every route by ID/EN title; default curated list has unique links',()=>{
 expect(findModules('')).toHaveLength(6)
 expect(new Set(findModules('').map(m=>m.path)).size).toBe(6)
 for(const m of modules){
   expect(findModules(m.label)).toContain(m)
   expect(findModules(m.en)).toContain(m)
 }
 expect(findModules(' WEAPONS ').map(m=>m.id)).toContain('M06')
 expect(findModules('not a module')).toEqual([])
})

test('dashboard model uses current profile stock, unknown stays unknown; exact per-resource coverage only',async()=>{
 const db=new AvenorDB('phase61-'+crypto.randomUUID())
 try {
   const p=await db.createProfile('Synthetic'),a=await db.addEntity(p.id,'Currency','currency'),b=await db.addEntity(p.id,'Gem','material')
   await db.setResourcePinned(p.id,b.id,true)
   await db.adjust(p.id,a.id,'set',0)
   const input={name:'Two resource target',from_stage:0,to_stage:1,multiplier:1,priority:1,status:'active' as const,costs_complete:true,costs:[{stage:1,entity_id:a.id,quantity:30},{stage:1,entity_id:b.id,quantity:2}],notes:''}
   await db.saveTarget(p.id,input)
   let model=dashboardModel(await db.getSnapshot(p.id),now)
   expect(model.resources.map(r=>[r.entity.id,r.quantity])).toEqual([[b.id,null],[a.id,0]])
   expect(model.focus?.state).toBe('missing')
   expect(targetCoverage(model.focus!)).toBeNull()
   await db.adjust(p.id,b.id,'set',2)
   model=dashboardModel(await db.getSnapshot(p.id),now)
   expect(targetCoverage(model.focus!)).toEqual({total:2,covered:1})
   await db.adjust(p.id,a.id,'set',30)
   const snapshot=await db.getSnapshot(p.id)
   model=dashboardModel(snapshot,now)
   expect(targetCoverage(model.focus!)).toEqual({total:2,covered:2})
   const html=renderToStaticMarkup(<MemoryRouter><DashboardScreen snapshot={snapshot} L={L} fmt={fmt}/></MemoryRouter>)
   expect(html).toContain('Two resource target')
   expect(html).toContain('/resources?item='+b.id)
   expect(html).toContain('/art/expedition.webp')
   expect(html).toContain('Jenis resource terpenuhi')
 }finally{await db.delete()}
})
test('dashboard task periods update and active unclaimed events are sorted by deadline',async()=>{
 const db=new AvenorDB('phase61-'+crypto.randomUUID())
 try{
  const p=await db.createProfile('Synthetic')
  const task:Task={id:crypto.randomUUID(),name:'Daily',frequency:'daily',reset:{timezone:'UTC',clock:'12:00',week_start:1},enabled:true,notes:''}
  const event=(name:string,end:string,claimed=false)=>({id:crypto.randomUUID(),name,starts_at:'2026-12-20T00:00:00Z',ends_at:end,claimed,notes:''})
  const state=toggleTask({...blankActivity(p.id),tasks:[task,{...task,id:crypto.randomUUID(),enabled:false}],events:[event('Later','2026-12-22T00:00:00Z'),event('Earlier','2026-12-21T00:00:00Z'),event('Claimed','2026-12-20T11:00:00Z',true),event('Ended','2026-12-20T05:00:00Z')]},task,now)
  await db.saveActivity(p.id,state,0)
  const snapshot=await db.getSnapshot(p.id)
  const model=dashboardModel(snapshot,now)
  expect([model.tasks,model.completed]).toEqual([1,1])
  expect(model.events.map(e=>e.name)).toEqual(['Earlier','Later'])
  expect(dashboardModel(snapshot,new Date('2026-12-20T12:00:00Z')).completed).toBe(0)
 }finally{await db.delete()}
})
test('guest dashboard provides profile CTA without fabricated personal data',()=>{
 const html=renderToStaticMarkup(<MemoryRouter><DashboardScreen L={L} fmt={fmt}/></MemoryRouter>)
 expect(html).toContain('Buat profil')
 expect(html).toContain('Jurnalmu masih kosong')
 expect(html).not.toContain('Adventure Rank')
 expect(html).not.toContain('Saldo tercatat')
})
