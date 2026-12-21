import 'fake-indexeddb/auto'
import {expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {AvenorDB,type Entity,type Balance} from './storage'
import {allocateTargets,type Target} from './planner'
import {blankActivity,toggleTask,type Task,type Event,type Offer} from './activities'
import {resourceScope,resourceMatches,resourceHistory,queuePresentation,activityPresentation,deadlineInfo,deadlineText,utcPickerValue,parseUtcPicker} from './dailyPresentation'
import {ResourceScreen,ResourceTile} from './ResourceScreen'
import {UpgradeCard,Deadline} from './DailyCards'
import {TasksScreen,EventsScreen,ShopsScreen} from './ActivityScreens'
const L=(id:string)=>id,fmt=(n:number)=>String(n),uid=()=>crypto.randomUUID(),time='2026-12-20T00:00:00Z',at=new Date('2026-12-20T10:00:00Z')
const pid=uid()
const entity=(patch:Partial<Entity>={}):Entity=>({id:uid(),profile_id:pid,kind:'material',original_name:'Synthetic material',status:'user_provided',created_at:time,...patch})
const balance=(e:Entity,qty:number):Balance=>({profile_id:e.profile_id,entity_id:e.id,quantity:qty,updated_at:time})
test('resource filters distinguish known zero/unknown, favorites and inventory scope; history uses same entity scope',async()=>{
 const db=new AvenorDB('phase63-'+uid())
 try{
  const p=await db.createProfile('Synthetic'),c=await db.addEntity(p.id,'Synthetic coins','currency'),m=await db.addEntity(p.id,'Synthetic gems','material'),i=await db.addEntity(p.id,'Synthetic unknown','item')
  await db.setResourcePinned(p.id,m.id,true)
  await db.adjust(p.id,c.id,'set',100)
  await db.adjust(p.id,m.id,'set',0)
  const s=await db.getSnapshot(p.id),full=resourceScope(s.entities,s.balances,false),inventory=resourceScope(s.entities,s.balances,true)
  expect([full.known,full.unknown,full.favorites]).toEqual([2,1,1])
  expect([inventory.known,inventory.unknown,inventory.favorites]).toEqual([1,1,1])
  const f={kind:'all' as const,query:'',favorites:false,stock:'all' as const}
  expect(resourceMatches(full,f)[0].id).toBe(m.id)
  expect(resourceMatches(inventory,{...f,stock:'known'}).map(e=>e.id)).toEqual([m.id])
  expect(resourceMatches(full,{...f,stock:'unknown'}).map(e=>e.id)).toEqual([i.id])
  expect(resourceHistory(s.transactions,inventory,'').map(t=>t.entity_id)).toEqual([m.id])
  expect(resourceHistory(s.transactions,full,c.id)).toHaveLength(1)
  const html=renderToStaticMarkup(<MemoryRouter initialEntries={['/inventory?item='+m.id]}><ResourceScreen snapshot={s} inventory L={L} fmt={fmt}/></MemoryRouter>)
  expect(html).not.toContain('Synthetic coins')
  expect(html).toContain('Synthetic gems')
  expect(html).toContain('Saldo sekarang: ')
  expect(html).toContain('Belum diketahui')
  expect(html).toContain('Δ')
 }finally{await db.delete()}
})
test('resource card displays zero as known rather than missing',()=>{
 const e=entity(),known=renderToStaticMarkup(<ResourceTile entity={e} balance={balance(e,0)} L={L} fmt={fmt} onOpen={()=>{}}/>)
 const unknown=renderToStaticMarkup(<ResourceTile entity={e} L={L} fmt={fmt} onOpen={()=>{}}/>)
 expect(known).toContain('<strong>0</strong>')
 expect(known).toContain('Tercatat')
 expect(unknown).toContain('Belum diketahui')
 expect(unknown).toContain('<strong>—</strong>')
})
test('queue filtering does not allocate stock again; uncertain costs suppress determinate meter',()=>{
 const e=entity(),target=(priority:number,complete:boolean):Target=>({id:uid(),profile_id:pid,created_at:time,name:'Synthetic '+priority,from_stage:0,to_stage:1,multiplier:1,priority,status:'active',costs_complete:complete,costs:[{stage:1,entity_id:e.id,quantity:10}],notes:''})
 const a=target(1,true),b=target(2,true),q=allocateTargets([b,a],[balance(e,15)])
 const visible=queuePresentation(q,'missing')
 expect([visible.ready,visible.missing,visible.unknown]).toEqual([1,1,0])
 expect(visible.visible[0].target.id).toBe(b.id)
 expect(visible.visible[0].rows[0].deficit).toBe(5)
 const known=renderToStaticMarkup(<MemoryRouter><UpgradeCard entry={q[1]} entities={new Map([[e.id,e]])} L={L} fmt={fmt} onEdit={()=>{}}/></MemoryRouter>)
 expect(known).toContain('<progress');expect(known).toContain('/resources?item='+e.id)
 const uncertain=allocateTargets([target(1,false)],[balance(e,5)])[0]
 const uncertainHtml=renderToStaticMarkup(<MemoryRouter><UpgradeCard entry={uncertain} entities={new Map([[e.id,e]])} L={L} fmt={fmt} onEdit={()=>{}}/></MemoryRouter>)
 expect(uncertainHtml).not.toContain('<progress')
 expect(uncertainHtml).toContain('kebutuhan minimum')
})
test('task status excludes disabled tasks, follows each reset, and event ordering prioritizes earliest actual unclaimed deadline',()=>{
 const task:Task={id:uid(),name:'Daily',frequency:'daily',reset:{timezone:'UTC',clock:'12:00',week_start:1},enabled:true,notes:''}
 const disabled:Task={...task,id:uid(),enabled:false}
 const event=(name:string,end:string|null,claimed=false,start:string|null=time):Event=>({id:uid(),name,starts_at:start,ends_at:end,claimed,notes:''})
 const later=event('Later','2026-12-22T00:00:00Z'),earlier=event('Earlier','2026-12-20T11:00:00Z'),claimed=event('Claimed','2026-12-20T10:15:00Z',true),uncertain=event('Unknown',null),upcoming=event('Upcoming','2026-12-24T00:00:00Z',false,'2026-12-21T00:00:00Z')
 const state=toggleTask({...blankActivity(pid),tasks:[task,disabled],events:[later,earlier,claimed,uncertain,upcoming]},task,at)
 const tasks=activityPresentation(state,'tasks',[],at)
 expect(tasks.states.get(task.id)).toBe('done');expect(tasks.states.get(disabled.id)).toBe('disabled')
 expect(activityPresentation(state,'tasks',[],new Date('2026-12-20T12:00:00Z')).states.get(task.id)).toBe('pending')
 const events=activityPresentation(state,'events',[],at)
 expect(events.items.map(e=>e.id)).toEqual([earlier.id,later.id,upcoming.id,uncertain.id,claimed.id])
 expect(events.states.get(uncertain.id)).toBe('unknown')
})
test('shop status computed full queue before presentation filter and exposes uncertainty; never changes balance',()=>{
 const c=entity({kind:'currency'}),offer=(price:number|null):Offer=>({id:uid(),name:'Synthetic offer',currency_id:c.id,price,pack:1,limit:2,count:2,expires_at:'2026-12-21T00:00:00Z',notes:'',status:'planned'})
 const a=offer(20),b=offer(20),q=balance(c,50)
 const state={...blankActivity(pid),offers:[a,b]}
 const model=activityPresentation(state,'offers',[q],at)
 expect(model.states.get(a.id)).toBe('ready')
 expect(model.states.get(b.id)).toBe('missing')
 expect(model.offers.get(b.id)).toMatchObject({deficit:30,position:2,uncertain:false})
 expect(q.quantity).toBe(50)
 const unknown=activityPresentation({...state,offers:[offer(null),b]},'offers',[balance(c,20)],at)
 expect(unknown.offers.get(b.id)).toMatchObject({state:'missing',uncertain:true,deficit:20})
})
test('native input conversion and countdown use explicit UTC/recorded date without fabricating reset',()=>{
 expect(parseUtcPicker('2026-12-20T15:30')).toBe('2026-12-20T15:30:00.000Z')
 expect(parseUtcPicker('2026-02-30T15:30')).toBeNull()
 expect(parseUtcPicker('')).toBeNull()
 expect(utcPickerValue('2026-12-20T15:30:12.345Z')).toBe('2026-12-20T15:30:12.345')
 expect(deadlineInfo('2026-12-21T12:04:12Z',at)).toEqual({expired:false,days:1,hours:2,minutes:5})
 expect(deadlineInfo(null,at)).toBeNull()
 expect(deadlineText('2026-12-20T10:00:00Z',at,L)).toContain('telah lewat')
 const unknown=renderToStaticMarkup(<Deadline iso={null} at={at} L={L} label="Deadline"/>)
 expect(unknown).toContain('Waktu belum diketahui')
 expect(unknown).toContain('deadline-unknown')
})
test('activity module server markup has distinct covers and honest empty states',async()=>{
 const db=new AvenorDB('phase63-ssr-'+uid())
 try{
  const p=await db.createProfile('Synthetic'),snapshot=await db.getSnapshot(p.id)
  const html=renderToStaticMarkup(<MemoryRouter><TasksScreen snapshot={snapshot} L={L}/><EventsScreen snapshot={snapshot} L={L}/><ShopsScreen snapshot={snapshot} L={L}/></MemoryRouter>)
  expect(html).toContain('/art/agenda-cover.webp')
  expect(html).toContain('/art/market-cover.webp')
  expect(html).toContain('Belum ada catatan')
  expect(html).not.toContain('<progress')
 }finally{await db.delete()}
})
