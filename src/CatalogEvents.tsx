import {useMemo,useState} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {useLiveQuery} from 'dexie-react-hooks'
import {db} from './storage'
import {calendarModel,calendarReminders,reminderItems,scheduleDeadline,type CalendarRow,type ScheduleState} from './eventCatalog'
import type {Catalog} from './catalog'
import type {DashboardSnapshot,Lang} from './dashboard'
import {deadlineText} from './dailyPresentation'
import {useLiveClock,LiveCountdown} from './AgendaUI'
import {publicEventBulletin,hasEventSchedules} from './eventBulletin'
const labels=(s:ScheduleState,L:Lang)=>s==='active'?L('Aktif (jadwal)','Active (schedule)'):s==='upcoming'?L('Mendatang','Upcoming'):s==='ended'?L('Berakhir','Ended'):L('Jadwal belum pasti','Schedule uncertain')
const types=(s:string,L:Lang)=>s==='season'?L('Season','Season'):s==='maintenance'?L('Maintenance','Maintenance'):s==='shop'?L('Shop','Shop'):s==='banner'?L('Banner','Banner'):s==='event'?L('Event','Event'):L('Lainnya','Other')
const fmtDate=(s:string|null,L:Lang)=>s?new Intl.DateTimeFormat(L('id-ID','en-US'),{dateStyle:'medium',timeStyle:'short'}).format(new Date(s)):'—'
const fmt=(n:number|null|undefined,L:Lang)=>n==null?'—':new Intl.NumberFormat(L('id-ID','en-US')).format(n)
function linkedCurrency(snapshot:DashboardSnapshot|undefined,id:string){
 const matches=snapshot?.entities.filter(e=>e.kind==='currency'&&e.catalog_ref?.id===id)??[]
 if(matches.length!==1)return null
 const entity=matches[0]
 return {id:entity.id,quantity:snapshot?.balances.find(b=>b.entity_id===entity.id)?.quantity??null}
}
export function EventCatalogCard({row,catalog,snapshot,at,L}:{row:CalendarRow;catalog:Catalog;snapshot?:DashboardSnapshot;at:Date;L:Lang}){
 const {schedule:s,entity,source,state,verified}=row
 const deadline=scheduleDeadline(row)
 const names=new Map(catalog.entities.map(e=>[e.id,e.original_name]))
 const reminders=reminderItems(row,catalog,at),publicReference=s.id.startsWith('bulletin:schedule:')
 const [downloadStatus,setDownloadStatus]=useState('')
 function downloadReminder(){try{const text=calendarReminders(row,catalog,new Date()),url=URL.createObjectURL(new Blob([text],{type:'text/calendar;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='mho-event-'+s.id.replace(/[^a-zA-Z0-9._-]/g,'-')+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setDownloadStatus(L('File dibuat. Impor ke kalender perangkat; jadwal tidak diperbarui otomatis.','File created. Import to your device calendar; schedules do not auto-update.'))}catch{setDownloadStatus(L('Tidak ada pengingat mendatang yang dapat diekspor.','No future reminder to export.'))}}
 return <article className={'catalog-event-card event-'+state}>
 <div className="catalog-event-art"><img src={'/art/'+(s.type==='maintenance'?'journal':s.type==='shop'?'market-cover':s.type==='season'?'expedition':s.id.includes('material')?'material':s.id.includes('camp')?'supply-cover':s.id.includes('trial')?'armory-cover':s.id.includes('ember')?'forge-cover':s.id.includes('heart')||s.id.includes('crimson')?'collection-cover':'agenda-cover')+'.webp'} alt="" loading="lazy"/><div><small>{types(s.type,L)} · {s.region??L('Region belum diketahui','Region unknown')}</small><h3>{entity.original_name}</h3></div></div>
 <div className="catalog-event-body"><div className="spread"><span className={'daily-status '+(state==='active'?'daily-good':state==='upcoming'?'daily-attention':'daily-neutral')}>{labels(state,L)}</span><small className={verified?'positive':'warning'}>{verified?L('Ditandai terverifikasi','Marked verified'):L('Kandidat · periksa sumber','Candidate · check source')}</small></div>
 <section className="agenda-event-explanation"><h4>{L('Tentang event','About this event')}</h4><p>{entity.description||L('Penjelasan belum tersedia di sumber.','No explanation recorded in the source.')}</p>{s.notes&&<p className="muted">{s.notes}</p>}</section>
 <LiveCountdown iso={deadline.iso} at={at} L={L} uncertain={!verified} label={deadline.kind==='start'?L('Dimulai dalam','Starts in'):deadline.kind==='end'?L('Menuju akhir tercatat','Until recorded end'):L('Countdown','Countdown')}/>
 <div className="event-dates"><div><small>{L('Mulai','Starts')}</small><strong>{fmtDate(s.starts_at,L)}</strong>{s.starts_at&&<small>{s.starts_at}</small>}</div><div><small>{L('Berakhir','Ends')}</small><strong>{fmtDate(s.ends_at,L)}</strong>{s.ends_at&&<small>{s.ends_at}</small>}</div></div>
 <small>{L('Waktu perangkat · UTC tercantum di bawah tanggal','Device time · UTC listed beneath')}</small>
 {s.rewards.length===0&&<small>{L('Reward terstruktur belum tercatat.','Structured rewards not recorded.')}</small>}{s.rewards.length>0&&<section className="event-linked"><h4>{publicReference?L('Reward menurut sumber','Rewards from source'):L('Reward tercatat','Recorded rewards')}</h4>{s.rewards.map(r=><div className="spread" key={r.resource_id}><span>{names.get(r.resource_id)??r.resource_id}</span><strong>{r.quantity===null?L('Jumlah belum tercatat','Quantity unrecorded'):fmt(r.quantity,L)}</strong></div>)}<small>{L('Jumlah yang tercantum bukan jaminan hadiah pribadi atau klaim otomatis.','Listed quantities are not guaranteed personal rewards or automatic claims.')}</small></section>}
 {s.currency_deadlines.length>0&&<section className="event-linked"><h4>{L('Kedaluwarsa mata uang','Currency expiry')}</h4>{s.currency_deadlines.map(r=>{const linked=linkedCurrency(snapshot,r.currency_id),expired=r.expires_at!==null&&Date.parse(r.expires_at)<=at.getTime();return <div className="currency-expiry" key={r.currency_id}><div className="spread"><strong>{names.get(r.currency_id)??r.currency_id}</strong><small className="warning">{r.expires_at?deadlineText(r.expires_at,at,L):L('Waktu belum diketahui','Time unknown')}</small></div><small>{fmtDate(r.expires_at,L)}{r.expires_at?' · '+r.expires_at:''}</small>{linked?<div className="spread"><small>{L('Saldo tercatat','Recorded balance')}: {fmt(linked.quantity,L)}</small><Link to={'/resources?item='+encodeURIComponent(linked.id)}>{L('Lihat saldo','View balance')}</Link></div>:<small>{L('Saldo belum terhubung','Balance not linked')}</small>}{expired&&<small className="warning">{L('Waktu tercatat lewat; konfirmasi aturan game.','Recorded deadline passed; confirm game rules.')}</small>}</div>})}</section>}
 {reminders.length>0&&<div className="event-reminders"><button type="button" onClick={downloadReminder}>{L('Ekspor pengingat kalender (.ics)','Export calendar reminders (.ics)')}</button><small>{L('Pengingat 1 jam sebelum jadwal tercatat; aplikasi kalender harus mendukungnya.','One-hour reminder before the recorded time; calendar app support required.')}</small>{downloadStatus&&<small role="status">{downloadStatus}</small>}</div>}
 <div className="event-source"><small>{source.title} · {publicReference?L('Ditinjau 21 Des 2026','Reviewed Dec 21, 2026'):source.patch??L('Patch belum diketahui','Patch unknown')}</small>{source.url&&<a href={source.url} target="_blank" rel="noreferrer noopener">{L('Buka sumber','Open source')} ↗</a>}</div></div>
 </article>
}
export function nextCalendarDeadline(rows:readonly CalendarRow[],at:Date){
 return rows.flatMap(row=>{const deadline=scheduleDeadline(row);return deadline.iso&&Date.parse(deadline.iso)>at.getTime()?[{row,deadline}]:[]}).sort((a,b)=>Date.parse(a.deadline.iso!)-Date.parse(b.deadline.iso!))[0]??null
}
function DeadlineSpotlight({rows,at,L,publicMode}:{rows:readonly CalendarRow[];at:Date;L:Lang;publicMode:boolean}){
 const next=nextCalendarDeadline(rows,at)
 if(!next)return null
 const {row,deadline}=next
 return <section className="agenda-deadline-spotlight"><div className="agenda-deadline-title"><img src="/art/agenda-cover.webp" alt=""/><div><small>{L('Tenggat tercatat terdekat','Nearest recorded deadline')}</small><h3>{row.entity.original_name}</h3><small>{row.schedule.region??L('Region belum diketahui','Region unknown')}</small><Link to={'/planner/events?source='+(publicMode?'public':'local')+'&event='+encodeURIComponent(row.schedule.id)}>{L('Buka detail event','Open event details')} →</Link></div></div><LiveCountdown iso={deadline.iso} at={at} L={L} uncertain={!row.verified} label={deadline.kind==='start'?L('Dimulai dalam','Starts in'):L('Menuju akhir tercatat','Until recorded end')}/></section>
}
export function CatalogEventPanel({snapshot,L}:{snapshot?:DashboardSnapshot;L:Lang}){
 const local=useLiveQuery(()=>db.catalog.get('active').then(r=>r?.data??null),[],undefined),at=useLiveClock()
 const [params,setParams]=useSearchParams(),focus=params.get('event')??'',requested=params.get('source')
 const [region,setRegion]=useState('all'),[filter,setFilter]=useState<'all'|ScheduleState>('all'),[query,setQuery]=useState(''),[limit,setLimit]=useState(12)
 const bulletin=useMemo(()=>publicEventBulletin(L),[L]),hasLocal=hasEventSchedules(local)
 const publicMode=requested==='public'||focus.startsWith('bulletin:schedule:')||!hasLocal
 const catalog=publicMode?bulletin:local
 const all=useMemo(()=>calendarModel(catalog,at),[catalog,at])
 const selected=region==='all'||region==='__unknown__'||all.regions.includes(region)?region:'all'
 const model=useMemo(()=>calendarModel(catalog,at,selected),[catalog,at,selected])
 const focusRow=focus?all.rows.find(r=>r.schedule.id===focus):undefined
 const rows=focus?(focusRow?[focusRow]:[]):model.rows.filter(r=>(filter==='all'||r.state===filter)&&[r.entity.original_name,r.entity.description??'',r.schedule.type,r.schedule.region??''].some(s=>s.toLowerCase().includes(query.trim().toLowerCase())))
 const reset=()=>{setRegion('all');setFilter('all');setQuery('');setLimit(12)}
 function changeSource(mode:'local'|'public'){const p=new URLSearchParams(params);p.set('source',mode);p.delete('event');setParams(p,{replace:true});reset()}
 function clearFocus(){const p=new URLSearchParams(params);p.delete('event');setParams(p,{replace:true});reset()}
 return <section className="panel event-center agenda-event-center"><div className="spread"><div><h2>{L('Kalender event','Event calendar')}</h2><small>{L('Jadwal, cara ikut, reward dan countdown dari sumber tercatat.','Schedules, participation, rewards and countdowns from recorded sources.')}</small></div><Link className="button" to="/database">{L('Kelola katalog','Manage catalog')}</Link></div>
 <div className="agenda-event-source-switch" role="group" aria-label={L('Sumber kalender','Calendar source')}><button type="button" className={publicMode?'selected':''} aria-pressed={publicMode} onClick={()=>changeSource('public')}>{L('Referensi publik','Public reference')}</button><button type="button" disabled={!hasLocal} className={!publicMode?'selected':''} aria-pressed={!publicMode} onClick={()=>changeSource('local')}>{L('Katalog lokal','Local catalog')}</button></div>
 {local===undefined&&<small>{L('Memuat katalog lokal…','Loading local catalog…')}</small>}
 {!focus&&<DeadlineSpotlight rows={model.rows} at={at} L={L} publicMode={publicMode}/>} 
 {publicMode&&<div className="agenda-source-note"><strong>{L('Rujukan 21 Desember 2026','Reference · December 21, 2026')}</strong><p>{L('Jadwal kandidat dari pengumuman dan panduan publik. Region dan jam server SEA belum dikonfirmasi; cek timer di game. Tanggal UTC yang hanya mencantumkan menit menggunakan detik 00. Tidak otomatis memperbarui katalog lokal.','Candidate schedules from public announcements and guides. SEA region and server time are unconfirmed; check your in-game timer. UTC timestamps listed to the minute use second 00. This does not update your local catalog.')}</p></div>}
 {publicMode&&!focus&&<Link className="agenda-upcoming-feature" to="/planner/events?source=public&event=bulletin%3Aschedule%3Aseason-one"><img src="/art/expedition.webp" alt="" loading="lazy"/><div><small>{L('Update diumumkan','Announced update')}</small><h3>Season 1 · {L('25 Des 2026','Dec 25, 2026')}</h3><p>{L('Magma Lake dan Ruger Aidal. Jam rilis per server belum dipastikan.','Magma Lake and Ruger Aidal. Server-specific release time is unconfirmed.')}</p><span>{L('Detail update','Update details')} →</span></div></Link>}{focus?<div className="spread"><strong>{focusRow?focusRow.entity.original_name:L('Event tidak ditemukan','Event not found')}</strong><button type="button" onClick={clearFocus}>{L('Lihat semua event','Show all events')}</button></div>:<>
 <div className="calendar-summary">{(['active','upcoming','unknown','ended'] as const).map(state=><button type="button" className={filter===state?'selected':''} key={state} aria-pressed={filter===state} onClick={()=>{setFilter(filter===state?'all':state);setLimit(12)}}><strong>{model.rows.filter(r=>r.state===state).length}</strong><small>{labels(state,L)}</small></button>)}</div>
 <div className="collection-filters"><label>{L('Cari event','Search events')}<input type="search" value={query} onChange={e=>{setQuery(e.target.value);setLimit(12)}} placeholder={L('Nama atau aktivitas…','Name or activity…')}/></label><label>Region<select value={selected} onChange={e=>{setRegion(e.target.value);setLimit(12)}}><option value="all">{L('Seluruh region (bukan semua server)','All regions (not all servers)')}</option>{all.regions.map(r=><option key={r}>{r}</option>)}<option value="__unknown__">{L('Region belum diketahui','Region unknown')}</option></select></label></div>
 </>}
 {!publicMode&&<small>{L('Versi dataset','Dataset version')}: {model.version} · {L('Jadwal dapat berubah; status verifikasi berasal dari dataset.','Schedules may change; verification status is supplied by the dataset.')}</small>}
 <div className={'calendar-grid '+(focus?'calendar-focus':'')}>{rows.slice(0,limit).map(row=><EventCatalogCard key={row.schedule.id} row={row} catalog={catalog!} snapshot={snapshot} at={at} L={L}/>)}</div>
 {!rows.length&&<p className="muted">{L('Tidak ada event yang cocok.','No matching events.')}</p>}{rows.length>limit&&<button onClick={()=>setLimit(n=>n+12)}>{L('Tampilkan lebih banyak','Show more')}</button>}
 {(!hasLocal&&local!==undefined)&&<small>{L('Untuk jadwal server milikmu, impor dataset v3 melalui Database Studio / Game Database.','For your own server schedule, import a v3 dataset through Database Studio / Game Database.')}</small>}
 </section>
}
export function CatalogEventBrief({L,at}:{L:Lang;at:Date}){
 const local=useLiveQuery(()=>db.catalog.get('active').then(r=>r?.data??null),[],undefined),bulletin=useMemo(()=>publicEventBulletin(L),[L]),catalog=hasEventSchedules(local)?local:bulletin,model=calendarModel(catalog,at)
 const row=model.rows.find(r=>r.state==='active'||r.state==='upcoming')??model.rows.find(r=>r.state==='unknown'&&scheduleDeadline(r).iso!==null)
 if(!row)return null
 const s=row.schedule,deadline=scheduleDeadline(row)
 return <Link className="focus-event calendar-brief" to={'/planner/events?event='+encodeURIComponent(s.id)+(s.id.startsWith('bulletin:')?'&source=public':'&source=local')}><img className="art" src="/art/agenda-cover.webp" alt="" loading="lazy"/><div><small>{L('KALENDER GAME','GAME CALENDAR')} · {labels(row.state,L)}</small><h3>{row.entity.original_name}</h3><small>{s.region??L('Region belum diketahui','Region unknown')} · {deadlineText(deadline.iso,at,L)}{!row.verified?' · '+L('Kandidat','Candidate'):''}</small></div><span className="arrow" aria-hidden="true">›</span></Link>
}
