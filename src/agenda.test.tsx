import 'fake-indexeddb/auto'
import {expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {countdownParts,LiveCountdown,TaskBoard,shopCurrencyRows,resourceTrend,AnalyticsDesk,BuildDesk} from './AgendaUI'
import {publicEventBulletin,hasEventSchedules} from './eventBulletin'
import {calendarModel,scheduleDeadline} from './eventCatalog'
import {EventCatalogCard,CatalogEventPanel} from './CatalogEvents'
import {AvenorDB} from './storage'
import {blankActivity,toggleTask,type Task} from './activities'
const L=(id:string)=>id,at=new Date('2026-12-21T07:00:00Z')
const render=(node:React.ReactNode)=>renderToStaticMarkup(<MemoryRouter>{node}</MemoryRouter>)
test('countdown uses live absolute instants, clamps after expiry and preserves unknowns',()=>{
 expect(countdownParts('2026-12-22T09:03:04Z',at)).toEqual({ended:false,days:1,hours:2,minutes:3,seconds:4})
 expect(countdownParts('2026-12-22T09:03:04Z',new Date(at.getTime()+1000))?.seconds).toBe(3)
 expect(countdownParts('2026-12-21T07:00:00Z',at)).toEqual({ended:true,days:0,hours:0,minutes:0,seconds:0})
 expect(countdownParts(null,at)).toBeNull();expect(countdownParts('invalid',at)).toBeNull()
 expect(render(<LiveCountdown iso="2026-12-22T09:03:04Z" at={at} L={L} label="Berakhir" uncertain/>)).toContain('1 Hari, 2 Jam, 3 Menit, 4 Detik')
 expect(render(<LiveCountdown iso={null} at={at} L={L} label="Berakhir"/>)).toContain('Waktu belum diketahui')
})
test('public bulletin is independent, region-uncertain, sourced and only has countdown when UTC is known',()=>{
 const c=publicEventBulletin(L);expect(hasEventSchedules(c)).toBe(true)
 expect(c.catalog_schema_version).toBe(3)
 const m=calendarModel(c,at),double=m.rows.find(r=>r.schedule.id.endsWith('double-material'))!,s1=m.rows.find(r=>r.schedule.id.endsWith('season-one'))!,radiant=m.rows.find(r=>r.schedule.id.endsWith('radiant-tobi-exchange'))!
 expect(m.rows).toHaveLength(8);expect(m.rows.every(r=>!r.verified&&r.schedule.region===null)).toBe(true)
 expect(double.state).toBe('unknown');expect(scheduleDeadline(double)).toEqual({iso:'2026-12-24T19:59:00Z',kind:'end'})
 expect(scheduleDeadline(s1).iso).toBeNull();expect(scheduleDeadline(radiant).iso).toBeNull()
 expect(scheduleDeadline({...double,source:{...double.source,verification_status:'conflicting'}}).iso).toBeNull()
 expect(render(<EventCatalogCard row={double} catalog={c} at={at} L={L}/>)).toContain('Gandakan hasil material')
 const html=render(<EventCatalogCard row={s1} catalog={c} at={at} L={L}/>)
 expect(html).toContain('25 Desember 2026');expect(html).toContain('Waktu belum diketahui');expect(html).toContain('youtube.com/watch?v=a5AlDtzseWc')
 const panel=render(<CatalogEventPanel L={L}/>);expect(panel).toContain('Referensi publik');expect(panel).toContain('jam server SEA belum dikonfirmasi')
})
test('task group counts use current reset period and exclude disabled tasks',()=>{
 const base=blankActivity(crypto.randomUUID()),task:Task={id:crypto.randomUUID(),name:'daily synthetic',enabled:true,frequency:'daily',reset:{timezone:'Asia/Jakarta',clock:'05:00',week_start:1},notes:''}
 const a={...base,tasks:[task,{...task,id:crypto.randomUUID(),enabled:false}]},done=toggleTask(a,task,at)
 const html=render(<TaskBoard activity={done} at={at} L={L} frequency="daily" onFrequency={()=>{}}/>)
 expect(html).toContain('1/1');expect(html).toContain('aria-pressed="true"');expect(html).toContain('Mingguan')
})
test('shop desk totals each currency independently and ignores blocked purchases',async()=>{
 const db=new AvenorDB('agenda-shop-'+crypto.randomUUID())
 try{
 const p=await db.createProfile('Synthetic'),a=await db.addEntity(p.id,'Coin X','currency'),b=await db.addEntity(p.id,'Coin Y','currency')
 await db.adjust(p.id,a.id,'set',100)
 const s=await db.getSnapshot(p.id)
 const item={id:crypto.randomUUID(),name:'Offer',currency_id:a.id,price:60,pack:1,limit:2,count:1,expires_at:'2027-01-01T00:00:00Z',notes:'',status:'planned' as const}
 const rows=shopCurrencyRows([item,{...item,id:crypto.randomUUID()},{...item,id:crypto.randomUUID(),price:999,expires_at:'2026-12-20T00:00:00Z'},{...item,id:crypto.randomUUID(),currency_id:b.id,price:null}],s.balances,at)
 expect(rows.find(r=>r.id===a.id)).toMatchObject({cost:120,deficit:20,blocked:1,uncertain:false})
 expect(rows.find(r=>r.id===b.id)).toMatchObject({cost:0,deficit:null,uncertain:true})
 }finally{await db.delete()}
})
test('analytics reconstructs balances from all transactions before limiting, no mixed units, build shortcuts work',async()=>{
 const db=new AvenorDB('agenda-trend-'+crypto.randomUUID())
 try{
 const p=await db.createProfile('Synthetic'),a=await db.addEntity(p.id,'Coin X','currency'),b=await db.addEntity(p.id,'Ore Y','material')
 await db.adjust(p.id,a.id,'set',100);await db.adjust(p.id,b.id,'set',900);await db.adjust(p.id,a.id,'add',50);await db.adjust(p.id,a.id,'subtract',150)
 const s=await db.getSnapshot(p.id)
 expect(resourceTrend(s.transactions,a.id,2).map(p=>p.value)).toEqual([150,0])
 expect(resourceTrend(s.transactions,b.id,7).map(p=>p.value)).toEqual([900])
 expect(render(<AnalyticsDesk snapshot={s} L={L}/>)).toContain('Saldo tercatat sekarang')
 expect(render(<BuildDesk L={L} onNew={()=>{}}/>)).toContain('/database/wiki/visage?view=planner')
 }finally{await db.delete()}
})

test('nearest deadline ignores elapsed, missing and conflicting schedules and honors recorded time rather than state ordering',async()=>{
 const {nextCalendarDeadline}=await import('./CatalogEvents')
 const model=calendarModel(publicEventBulletin(L),at),next=nextCalendarDeadline(model.rows,at)
 expect(next?.deadline.iso).toBe('2026-12-24T19:59:00Z')
 expect(nextCalendarDeadline(model.rows,new Date('2027-02-01T00:00:00Z'))).toBeNull()
 const bad=model.rows.map(row=>({...row,source:{...row.source,verification_status:'conflicting' as const}}))
 expect(nextCalendarDeadline(bad,at)).toBeNull()
})
