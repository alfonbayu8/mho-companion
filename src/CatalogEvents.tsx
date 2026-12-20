import {useEffect,useMemo,useState} from 'react'
import {Link} from 'react-router-dom'
import {useLiveQuery} from 'dexie-react-hooks'
import {db} from './storage'
import {calendarModel,calendarReminders,reminderItems,type CalendarRow,type ScheduleState} from './eventCatalog'
import type {Catalog} from './catalog'
import type {DashboardSnapshot,Lang} from './dashboard'
import {deadlineText} from './dailyPresentation'
const labels=(s:ScheduleState,L:Lang)=>s==='active'?L('Aktif (jadwal)','Active (schedule)'):s==='upcoming'?L('Mendatang','Upcoming'):s==='ended'?L('Berakhir','Ended'):L('Jadwal belum pasti','Schedule uncertain')
const types=(s:string,L:Lang)=>s==='season'?L('Season','Season'):s==='maintenance'?L('Maintenance','Maintenance'):s==='shop'?L('Shop','Shop'):s==='banner'?L('Banner','Banner'):s==='event'?L('Event','Event'):L('Lainnya','Other')
const fmtDate=(s:string|null,L:Lang)=>s?new Intl.DateTimeFormat(L('id-ID','en-US'),{dateStyle:'medium',timeStyle:'short'}).format(new Date(s)):'—'
const fmt=(n:number|null|undefined,L:Lang)=>n==null?'—':new Intl.NumberFormat(L('id-ID','en-US')).format(n)
function useClock(){const [at,setAt]=useState(()=>new Date());useEffect(()=>{const timer=setInterval(()=>setAt(new Date()),15000);return()=>clearInterval(timer)},[]);return at}
function linkedCurrency(snapshot:DashboardSnapshot|undefined,id:string){
 const matches=snapshot?.entities.filter(e=>e.kind==='currency'&&e.catalog_ref?.id===id)??[]
 if(matches.length!==1)return null
 const entity=matches[0]
 return {id:entity.id,quantity:snapshot?.balances.find(b=>b.entity_id===entity.id)?.quantity??null}
}
export function EventCatalogCard({row,catalog,snapshot,at,L}:{row:CalendarRow;catalog:Catalog;snapshot?:DashboardSnapshot;at:Date;L:Lang}){
 const {schedule:s,entity,source,state,verified}=row
 const deadline=state==='upcoming'?s.starts_at:state==='active'?s.ends_at:null
 const names=new Map(catalog.entities.map(e=>[e.id,e.original_name]))
 const reminders=reminderItems(row,catalog,at)
 const [downloadStatus,setDownloadStatus]=useState('')
 function downloadReminder(){try{const text=calendarReminders(row,catalog,new Date()),url=URL.createObjectURL(new Blob([text],{type:'text/calendar;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='mho-event-'+s.id.replace(/[^a-zA-Z0-9._-]/g,'-')+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setDownloadStatus(L('File dibuat. Impor ke kalender perangkat; jadwal tidak diperbarui otomatis.','File created. Import to your device calendar; schedules do not auto-update.'))}catch{setDownloadStatus(L('Tidak ada pengingat mendatang yang dapat diekspor.','No future reminder to export.'))}}
 return <article className={'catalog-event-card event-'+state}>
 <div className="catalog-event-art"><img src={'/art/'+(s.type==='maintenance'?'journal':s.type==='shop'?'market-cover':'agenda-cover')+'.webp'} alt="" loading="lazy"/><div><small>{types(s.type,L)} · {s.region??L('Region belum diketahui','Region unknown')}</small><h3>{entity.original_name}</h3></div></div>
 <div className="catalog-event-body"><div className="spread"><span className={'daily-status '+(state==='active'?'daily-good':state==='upcoming'?'daily-attention':'daily-neutral')}>{labels(state,L)}</span><small className={verified?'positive':'warning'}>{verified?L('Ditandai terverifikasi','Marked verified'):L('Kandidat · periksa sumber','Candidate · check source')}</small></div>
 <div className="event-dates"><div><small>{L('Mulai','Starts')}</small><strong>{fmtDate(s.starts_at,L)}</strong>{s.starts_at&&<small>{s.starts_at}</small>}</div><div><small>{L('Berakhir','Ends')}</small><strong>{fmtDate(s.ends_at,L)}</strong>{s.ends_at&&<small>{s.ends_at}</small>}</div></div>
 <small>{L('Waktu perangkat · UTC tercantum di bawah tanggal','Device time · UTC listed beneath')}</small>
 {deadline&&<div className="event-countdown"><small>{state==='upcoming'?L('Menuju jadwal mulai','Until scheduled start'):L('Menuju jadwal selesai','Until scheduled end')}</small><strong>{deadlineText(deadline,at,L)}</strong></div>}
 {s.notes&&<p className="muted">{s.notes}</p>}
 {s.rewards.length>0&&<section className="event-linked"><h4>{L('Reward tercatat','Recorded rewards')}</h4>{s.rewards.map(r=><div className="spread" key={r.resource_id}><span>{names.get(r.resource_id)??r.resource_id}</span><strong>{fmt(r.quantity,L)}</strong></div>)}<small>{L('Bukan reward yang otomatis diklaim.','Not automatically claimed rewards.')}</small></section>}
 {s.currency_deadlines.length>0&&<section className="event-linked"><h4>{L('Kedaluwarsa mata uang','Currency expiry')}</h4>{s.currency_deadlines.map(r=>{const linked=linkedCurrency(snapshot,r.currency_id),expired=r.expires_at!==null&&Date.parse(r.expires_at)<=at.getTime();return <div className="currency-expiry" key={r.currency_id}><div className="spread"><strong>{names.get(r.currency_id)??r.currency_id}</strong><small className="warning">{r.expires_at?deadlineText(r.expires_at,at,L):L('Waktu belum diketahui','Time unknown')}</small></div><small>{fmtDate(r.expires_at,L)}{r.expires_at?' · '+r.expires_at:''}</small>{linked?<div className="spread"><small>{L('Saldo tercatat','Recorded balance')}: {fmt(linked.quantity,L)}</small><Link to={'/resources?item='+encodeURIComponent(linked.id)}>{L('Lihat saldo','View balance')}</Link></div>:<small>{L('Saldo belum terhubung','Balance not linked')}</small>}{expired&&<small className="warning">{L('Waktu tercatat lewat; konfirmasi aturan game.','Recorded deadline passed; confirm game rules.')}</small>}</div>})}</section>}
 {reminders.length>0&&<div className="event-reminders"><button type="button" onClick={downloadReminder}>{L('Ekspor pengingat kalender (.ics)','Export calendar reminders (.ics)')}</button><small>{L('Pengingat 1 jam sebelum jadwal tercatat; aplikasi kalender harus mendukungnya.','One-hour reminder before the recorded time; calendar app support required.')}</small>{downloadStatus&&<small role="status">{downloadStatus}</small>}</div>}
 <div className="event-source"><small>{source.title} · {source.patch??L('Patch belum diketahui','Patch unknown')}</small>{source.url&&<a href={source.url} target="_blank" rel="noreferrer noopener">{L('Buka sumber','Open source')} ↗</a>}</div></div>
 </article>
}
export function CatalogEventPanel({snapshot,L}:{snapshot?:DashboardSnapshot;L:Lang}){
 const catalog=useLiveQuery(()=>db.catalog.get('active').then(r=>r?.data??null),[],undefined),at=useClock()
 const [region,setRegion]=useState('all'),[filter,setFilter]=useState<'all'|ScheduleState>('all'),[query,setQuery]=useState(''),[limit,setLimit]=useState(12)
 const all=useMemo(()=>calendarModel(catalog,at),[catalog,at])
 const selected=region==='all'||region==='__unknown__'||all.regions.includes(region)?region:'all'
 const model=useMemo(()=>calendarModel(catalog,at,selected),[catalog,at,selected])
 const rows=model.rows.filter(r=>(filter==='all'||r.state===filter)&&[r.entity.original_name,r.schedule.type,r.schedule.region??''].some(s=>s.toLowerCase().includes(query.trim().toLowerCase())))
 return <section className="panel event-center"><div className="spread"><div><h2>{L('Kalender game','Game calendar')}</h2><small>{L('Jadwal dari Game Database · terpisah dari checklist pribadimu','Schedule from Game Database · separate from your personal checklist')}</small></div><Link className="button" to="/database">{L('Kelola katalog','Manage catalog')}</Link></div>
 {catalog===undefined?<p className="muted">{L('Memuat katalog…','Loading catalog…')}</p>:!all.rows.length?<div className="field-empty"><img className="art" src="/art/agenda-cover.webp" alt=""/><div><strong>{L('Belum ada jadwal game di katalog','No game calendar in catalog')}</strong><p>{L('Impor dataset v3 dari Database Studio. Tidak ada event yang diasumsikan.','Import a v3 dataset from Database Studio. No events are assumed.')}</p></div></div>:<>
 <div className="calendar-summary">{(['active','upcoming','unknown','ended'] as const).map(state=><button type="button" className={filter===state?'selected':''} key={state} aria-pressed={filter===state} onClick={()=>{setFilter(filter===state?'all':state);setLimit(12)}}><strong>{model.rows.filter(r=>r.state===state).length}</strong><small>{labels(state,L)}</small></button>)}</div>
 <div className="collection-filters"><label>{L('Cari event','Search events')}<input type="search" value={query} onChange={e=>{setQuery(e.target.value);setLimit(12)}}/></label><label>Region<select value={selected} onChange={e=>{setRegion(e.target.value);setLimit(12)}}><option value="all">{L('Seluruh region (bukan semua server)','All regions (not all servers)')}</option>{all.regions.map(r=><option key={r}>{r}</option>)}<option value="__unknown__">{L('Region belum diketahui','Region unknown')}</option></select></label></div>
 <small>{L('Versi dataset','Dataset version')}: {model.version} · {L('Jadwal dapat berubah; status verifikasi berasal dari dataset.','Schedules may change; verification status is supplied by the dataset.')}</small>
 <div className="calendar-grid">{rows.slice(0,limit).map(row=><EventCatalogCard key={row.schedule.id} row={row} catalog={catalog!} snapshot={snapshot} at={at} L={L}/>)}</div>
 {!rows.length&&<p className="muted">{L('Tidak ada event yang cocok.','No matching events.')}</p>}{rows.length>limit&&<button onClick={()=>setLimit(n=>n+12)}>{L('Tampilkan lebih banyak','Show more')}</button>}
 </>}</section>
}
export function CatalogEventBrief({L,at}:{L:Lang;at:Date}){
 const catalog=useLiveQuery(()=>db.catalog.get('active').then(r=>r?.data??null),[],undefined),model=calendarModel(catalog,at)
 const row=model.rows.find(r=>r.state==='active'||r.state==='upcoming')
 if(!row)return null
 const s=row.schedule,deadline=row.state==='upcoming'?s.starts_at:s.ends_at
 return <Link className="focus-event calendar-brief" to="/planner/events"><img className="art" src="/art/agenda-cover.webp" alt="" loading="lazy"/><div><small>{L('KALENDER GAME','GAME CALENDAR')} · {labels(row.state,L)}</small><h3>{row.entity.original_name}</h3><small>{s.region??L('Region belum diketahui','Region unknown')} · {deadlineText(deadline,at,L)}{!row.verified?' · '+L('Kandidat','Candidate'):''}</small></div><span className="arrow" aria-hidden="true">›</span></Link>
}
