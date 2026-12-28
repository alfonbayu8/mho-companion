import {useEffect,useMemo,useRef,useState} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {useLiveQuery} from 'dexie-react-hooks'
import {db} from './storage'
import {calendarModel,calendarReminders,reminderItems,scheduleDeadline,type CalendarRow,type ScheduleState} from './eventCatalog'
import type {Catalog} from './catalog'
import type {DashboardSnapshot,Lang} from './dashboard'
import {deadlineText} from './dailyPresentation'
import {useLiveClock,LiveCountdown,countdownParts} from './AgendaUI'
import {officialNotices,officialNewsUrl,noticeReviewed,noticeState,noticeDeadline,noticeKindLabel,nextMaintenance,type Notice} from './officialNotices'
import {publicCalendar,hasEventSchedules,isPublicCalendar} from './eventBulletin'

// Keep the full reference (monster, weapon and armor database) out of the
// dashboard's initial dependency graph. Load only the reviewed slot after
// first render; the default bulletin is immediately available.
let calendarRelease:Promise<Catalog|null>|undefined
function useReleasedCalendar(){
 const [released,setReleased]=useState<Catalog|null>(null)
 useEffect(()=>{let active=true
  calendarRelease??=import('./adminCalendarRelease').then(m=>m.readReleasedCalendar()).catch(()=>null)
  void calendarRelease.then(c=>{if(active)setReleased(c)})
  return ()=>{active=false}
 },[])
 return released
}
const labels=(s:ScheduleState,L:Lang)=>s==='active'?L('Aktif (jadwal)','Active (schedule)'):s==='upcoming'?L('Mendatang','Upcoming'):s==='ended'?L('Berakhir','Ended'):L('Jadwal belum pasti','Schedule uncertain')
const types=(s:string,L:Lang)=>s==='season'?L('Season','Season'):s==='maintenance'?L('Maintenance','Maintenance'):s==='shop'?L('Shop','Shop'):s==='banner'?L('Banner','Banner'):s==='event'?L('Event','Event'):L('Lainnya','Other')
const fmtDate=(s:string|null,L:Lang)=>s?new Intl.DateTimeFormat(L('id-ID','en-US'),{dateStyle:'medium',timeStyle:'short'}).format(new Date(s)):'—'
const fmt=(n:number|null|undefined,L:Lang)=>n==null?'—':new Intl.NumberFormat(L('id-ID','en-US')).format(n)
const eventArt=(s:CalendarRow['schedule'])=>s.type==='maintenance'?'journal':s.type==='shop'?'market-cover':s.type==='season'?'expedition':s.id.includes('material')?'material':s.id.includes('camp')?'supply-cover':s.id.includes('trial')?'armory-cover':s.id.includes('ember')?'forge-cover':s.id.includes('heart')||s.id.includes('crimson')?'collection-cover':'agenda-cover'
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
 <div className="catalog-event-art"><img src={'/art/'+eventArt(s)+'.webp'} alt="" loading="lazy"/><div><small>{types(s.type,L)} · {s.region??L('Region belum diketahui','Region unknown')}</small><h3>{entity.original_name}</h3></div></div>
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
const compactTimer=(iso:string|null,at:Date,L:Lang)=>{
 const p=countdownParts(iso,at)
 return !p?L('Waktu belum pasti','Time uncertain'):p.ended?L('Waktu tercatat lewat','Recorded time passed'):(p.days?p.days+L('h ','d '):'')+String(p.hours).padStart(2,'0')+':'+String(p.minutes).padStart(2,'0')+':'+String(p.seconds).padStart(2,'0')
}
export function eventGroups(rows:readonly CalendarRow[]){
 return (['active','upcoming','unknown','ended'] as const).map(state=>({state,rows:rows.filter(r=>r.state===state)}))
}
function groupTitle(state:ScheduleState,L:Lang){
 return state==='active'?L('Sedang berlangsung','Ongoing events'):state==='upcoming'?L('Event mendatang','Upcoming events'):state==='ended'?L('Arsip event','Event archive'):L('Jadwal belum pasti','Schedule to confirm')
}
function Tile({title,art,meta,timer,active,onClick,state}:{title:string;art:string;meta:string;timer?:string;active:boolean;onClick:()=>void;state?:string}){
 return <button type="button" className={'event-index-tile '+(active?'selected ':'')+(state?'tile-'+state:'')} aria-pressed={active} onClick={onClick}><img src={'/art/'+art+'.webp'} alt="" loading="lazy"/><span className="event-index-copy"><small>{meta}</small><strong>{title}</strong>{timer&&<span className="event-mini-timer">{timer}</span>}</span><span className="event-tile-arrow" aria-hidden="true">›</span></button>
}
export function OfficialNoticeDetail({notice,at,L}:{notice:Notice;at:Date;L:Lang}){
 const state=noticeState(notice,at),deadline=noticeDeadline(notice,at),maintenance=notice.kind==='maintenance'
 return <article className={'catalog-event-card event-'+state}>
  <div className="catalog-event-art"><img src={'/art/'+notice.art+'.webp'} alt=""/><div><small>{noticeKindLabel(notice,L)} · {L('Website resmi MHO','Official MHO website')}</small><h3>{notice.title}</h3></div></div>
  <div className="catalog-event-body"><div className="spread"><span className={'daily-status '+(state==='active'?'daily-attention':state==='upcoming'?'daily-good':'daily-neutral')}>{maintenance?state==='upcoming'?L('Maintenance mendatang','Upcoming maintenance'):state==='active'?L('Jendela maintenance','Maintenance window'):L('Jadwal telah lewat','Scheduled window passed'):L('Dipublikasikan','Published')}</span><small>{notice.published}</small></div>
  <section className="agenda-event-explanation"><h4>{L('Ringkasan','Summary')}</h4><p>{L(...notice.summary)}</p>{notice.details?.map((d,i)=><p key={i}>{L(...d)}</p>)}</section>
  {maintenance&&<><LiveCountdown iso={deadline??notice.end??null} at={at} L={L} uncertain label={state==='upcoming'?L('Maintenance dimulai dalam','Maintenance starts in'):L('Menuju estimasi akhir','Until estimated end')}/><div className="event-dates"><div><small>{L('Mulai','Starts')}</small><strong>{fmtDate(notice.start??null,L)}</strong><small>{notice.start}</small></div><div><small>{L('Estimasi selesai','Estimated end')}</small><strong>{fmtDate(notice.end??null,L)}</strong><small>{notice.end}</small></div></div><small>{L('Waktu perangkat · UTC tercantum di bawah tanggal. Semua server menurut pengumuman yang dilaporkan.','Device time · UTC listed beneath. All servers according to the reported announcement.')}</small></>}
  {notice.corroboration&&<div className="agenda-source-note"><strong>{L('Jadwal terlapor · perlu konfirmasi','Reported schedule · confirm')}</strong><p>{L('Judul dan tanggal publikasi berasal dari website resmi. Isi jadwal dibaca melalui salinan posting akun resmi; halaman detail resmi tidak menampilkan isi saat ditinjau.','Title and publication date are from the official website. Schedule details are from a mirror of the official account’s post; the official detail body was unavailable during review.')}</p><a href={notice.corroboration} target="_blank" rel="noopener noreferrer">{L('Rujukan jadwal','Schedule reference')} ↗</a></div>}
  <div className="event-source"><small>{L('Publikasi','Published')}: {notice.published} · {L('Ditinjau','Reviewed')}: {noticeReviewed}</small><a href={notice.url} target="_blank" rel="noopener noreferrer">{L('Baca pengumuman resmi','Read official notice')} ↗</a></div>
  </div></article>
}
export function CatalogEventPanel({snapshot,L}:{snapshot?:DashboardSnapshot;L:Lang}){
 const local=useLiveQuery(()=>db.catalog.get('active').then(r=>r?.data??null),[],undefined),at=useLiveClock()
 const [params,setParams]=useSearchParams(),focus=params.get('event')??'',noticeFocus=params.get('notice')??'',requested=params.get('source')
 const tab=params.get('tab')==='notice'||noticeFocus?'notice':'event'
 const [region,setRegion]=useState('all'),[query,setQuery]=useState(''),[mobileDetail,setMobileDetail]=useState(!!(focus||noticeFocus))
 const detailRef=useRef<HTMLElement>(null),listRef=useRef<HTMLElement>(null)
 const released=useReleasedCalendar(),bulletin=useMemo(()=>publicCalendar(L,released),[L,released]),hasLocal=hasEventSchedules(local)
 const publicMode=isPublicCalendar(local,requested)
 const catalog=publicMode?bulletin:local
 const all=useMemo(()=>calendarModel(catalog,at),[catalog,at])
 const selected=region==='all'||region==='__unknown__'||all.regions.includes(region)?region:'all'
 const model=useMemo(()=>calendarModel(catalog,at,selected),[catalog,at,selected])
 const q=query.trim().toLowerCase()
 const rows=model.rows.filter(r=>[r.entity.original_name,r.entity.description??'',r.schedule.type,r.schedule.region??''].some(s=>s.toLowerCase().includes(q)))
 const chosen=rows.find(r=>r.schedule.id===focus)??rows[0]
 const notices=officialNotices.filter(n=>[n.title,n.kind,L(...n.summary)].some(s=>s.toLowerCase().includes(q)))
 const maintenance=notices.filter(n=>n.kind==='maintenance'&&['upcoming','active'].includes(noticeState(n,at)))
 const published=notices.filter(n=>!maintenance.includes(n))
 const chosenNotice=notices.find(n=>n.id===noticeFocus)??maintenance[0]??published[0]
 function selectTab(value:'event'|'notice'){const p=new URLSearchParams(params);p.set('tab',value);p.delete('event');p.delete('notice');setParams(p,{replace:true});setQuery('');setMobileDetail(false)}
 function changeSource(mode:'local'|'public'){const p=new URLSearchParams(params);p.set('source',mode);p.delete('event');setParams(p,{replace:true});setRegion('all');setQuery('');setMobileDetail(false)}
 function open(id:string){const p=new URLSearchParams(params);p.set(tab==='event'?'event':'notice',id);if(tab==='event')p.set('source',publicMode?'public':'local');setParams(p,{replace:true});setMobileDetail(true);requestAnimationFrame(()=>{if(detailRef.current?.offsetParent!==null&&window.matchMedia('(max-width: 900px)').matches)detailRef.current?.focus({preventScroll:false})})}
 function back(){setMobileDetail(false);requestAnimationFrame(()=>{const selected=listRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]');(selected??listRef.current)?.focus({preventScroll:false})})}
 const groups=eventGroups(rows)
 const isDetail=mobileDetail&&!!(tab==='event'?chosen:chosenNotice)
 return <section className={'panel event-center agenda-event-center'+(isDetail?' mobile-event-detail':'')}><div className="spread"><div><h2>{L('Event & Notice','Event & Notice')}</h2><small>{L('Jadwal permainan dan pengumuman pengembang.','Game schedules and developer announcements.')}</small></div><a href={officialNewsUrl} target="_blank" rel="noopener noreferrer">{L('Website resmi','Official website')} ↗</a></div>
 <div className="event-desk-tabs" role="group" aria-label={L('Bagian Event Center','Event Center section')}><button type="button" aria-pressed={tab==='event'} className={tab==='event'?'selected':''} onClick={()=>selectTab('event')}>Event</button><button type="button" aria-pressed={tab==='notice'} className={tab==='notice'?'selected':''} onClick={()=>selectTab('notice')}>Notice{nextMaintenance(at)&&<span className="event-tab-dot" aria-label={L('Maintenance terjadwal','Scheduled maintenance')}/>}</button></div>
 {tab==='event'?<><div className="event-desk-toolbar"><div className="agenda-event-source-switch" role="group" aria-label={L('Sumber kalender','Calendar source')}><button type="button" className={publicMode?'selected':''} aria-pressed={publicMode} onClick={()=>changeSource('public')}>{L('Referensi publik','Public reference')}</button><button type="button" disabled={!hasLocal} className={!publicMode?'selected':''} aria-pressed={!publicMode} onClick={()=>changeSource('local')}>{L('Katalog lokal','Local catalog')}</button></div><Link to="/database">{L('Kelola katalog','Manage catalog')} →</Link></div>
  {local===undefined&&<small>{L('Memuat katalog lokal…','Loading local catalog…')}</small>}
  <div className="agenda-source-note"><strong>{L('Versi dataset','Dataset version')+': '+model.version}</strong><p>{publicMode?L('Jadwal kandidat; region dan jam server SEA belum dikonfirmasi untuk seluruh event. Cek timer di game.','Candidate schedules; SEA region and server time are not confirmed for all events. Check in-game timers.'):L('Jadwal dapat berubah; status verifikasi berasal dari dataset.','Schedules may change; verification comes from the dataset.')}</p></div></>:<div className="agenda-source-note"><strong>{L('Rangkuman pengumuman resmi','Official announcement summaries')}</strong><p>{L('Ditinjau 21 Des 2026. Ini snapshot editorial, belum tersinkron otomatis. Isi lengkap dan perubahan jadwal ada di situs resmi.','Reviewed Dec 21, 2026. Editorial snapshot, not automatically synced. Full details and schedule changes are on the official site.')}</p></div>}
 <div className="event-desk-filters"><label>{tab==='event'?L('Cari event','Search events'):L('Cari notice','Search notices')}<input type="search" value={query} onChange={e=>{setQuery(e.target.value);setMobileDetail(false)}} placeholder={tab==='event'?L('Nama atau aktivitas…','Name or activity…'):L('Judul atau kategori…','Title or category…')}/></label>{tab==='event'&&<label>Region<select value={selected} onChange={e=>{setRegion(e.target.value);setMobileDetail(false)}}><option value="all">{L('Seluruh region','All regions')}</option>{all.regions.map(r=><option key={r}>{r}</option>)}<option value="__unknown__">{L('Region belum diketahui','Region unknown')}</option></select></label>}</div>
 <div className={'event-desk '+(isDetail?'event-desk-detail-open':'')}>
  <nav className="event-desk-index" tabIndex={-1} ref={listRef} aria-label={tab==='event'?L('Daftar event','Event list'):L('Daftar notice','Notice list')}>
   {tab==='event'?groups.map(group=>{const tiles=group.rows.map(row=>{const d=scheduleDeadline(row);return <Tile key={row.schedule.id} title={row.entity.original_name} art={eventArt(row.schedule)} meta={types(row.schedule.type,L)+' · '+(row.schedule.region??L('Region ?','Region ?'))} state={row.state} timer={row.state==='ended'?undefined:(d.kind==='start'?L('Mulai ','Starts '):d.kind==='end'?L('Akhir ','Ends '):'')+compactTimer(d.iso,at,L)} active={chosen?.schedule.id===row.schedule.id} onClick={()=>open(row.schedule.id)}/>});return group.state==='ended'?<details key={group.state} className="event-index-archive" open={group.rows.some(r=>r.schedule.id===focus)||undefined}><summary>{groupTitle(group.state,L)} <span>{group.rows.length}</span></summary>{tiles}</details>:<section key={group.state} className="event-index-group"><h3>{groupTitle(group.state,L)} <span>{group.rows.length}</span></h3>{tiles.length?tiles:<p className="muted">{L('Tidak ada','None')}</p>}</section>}):<>
   {maintenance.length>0&&<section className="event-index-group"><h3>{L('Jadwal maintenance','Maintenance schedule')} <span>{maintenance.length}</span></h3>{maintenance.map(n=><Tile key={n.id} title={n.title} art={n.art} meta={noticeKindLabel(n,L)} state={noticeState(n,at)} timer={(noticeState(n,at)==='upcoming'?L('Mulai ','Starts '):L('Estimasi akhir ','Est. end '))+compactTimer(noticeDeadline(n,at),at,L)} active={chosenNotice?.id===n.id} onClick={()=>open(n.id)}/>)}</section>}<section className="event-index-group"><h3>{L('Pengumuman terbaru','Latest notices')} <span>{published.length}</span></h3>{published.map(n=><Tile key={n.id} title={n.title} art={n.art} meta={noticeKindLabel(n,L)+' · '+n.published} active={chosenNotice?.id===n.id} onClick={()=>open(n.id)}/>)}{!published.length&&<p className="muted">{L('Tidak ada notice yang cocok.','No matching notices.')}</p>}</section></>}
  </nav>
  <section className="event-desk-detail" tabIndex={-1} ref={detailRef} aria-label={L('Detail pilihan','Selected details')}><button className="event-desk-back" type="button" onClick={back}>‹ {tab==='event'?L('Daftar event','Event list'):L('Daftar notice','Notice list')}</button>{tab==='event'?(chosen&&catalog?<EventCatalogCard key={chosen.schedule.id} row={chosen} catalog={catalog} snapshot={snapshot} at={at} L={L}/>:<div className="event-desk-empty">{L('Tidak ada event yang cocok.','No matching events.')}</div>):chosenNotice?<OfficialNoticeDetail key={chosenNotice.id} notice={chosenNotice} at={at} L={L}/>:<div className="event-desk-empty">{L('Tidak ada notice yang cocok.','No matching notices.')}</div>}</section>
 </div>
 </section>
}
export function CatalogEventBrief({L,at}:{L:Lang;at:Date}){
 const local=useLiveQuery(()=>db.catalog.get('active').then(r=>r?.data??null),[],undefined),released=useReleasedCalendar(),bulletin=useMemo(()=>publicCalendar(L,released),[L,released]),catalog=hasEventSchedules(local)?local:bulletin,model=calendarModel(catalog,at)
 const row=model.rows.find(r=>r.state==='active'||r.state==='upcoming')??model.rows.find(r=>r.state==='unknown'&&scheduleDeadline(r).iso!==null)
 const maintenance=nextMaintenance(at)
 const alert=maintenance?<Link className="focus-event calendar-brief maintenance-brief" to={'/planner/events?tab=notice&notice='+encodeURIComponent(maintenance.id)}><img className="art" src="/art/forge-cover.webp" alt="" loading="lazy"/><div><small>Maintenance · {L('Jadwal terlapor','Reported schedule')}</small><h3>{noticeState(maintenance,at)==='upcoming'?L('Maintenance mendatang','Upcoming maintenance'):L('Jendela maintenance','Maintenance window')}</h3><small>{compactTimer(noticeDeadline(maintenance,at),at,L)} · {L('Semua server','All servers')}</small></div><span className="arrow" aria-hidden="true">›</span></Link>:null
 if(!row)return alert
 const s=row.schedule,deadline=scheduleDeadline(row)
 return <>{alert}<Link className="focus-event calendar-brief" to={'/planner/events?event='+encodeURIComponent(s.id)+(hasEventSchedules(local)?'&source=local':'&source=public')}><img className="art" src="/art/agenda-cover.webp" alt="" loading="lazy"/><div><small>{L('KALENDER GAME','GAME CALENDAR')} · {labels(row.state,L)}</small><h3>{row.entity.original_name}</h3><small>{s.region??L('Region belum diketahui','Region unknown')} · {deadlineText(deadline.iso,at,L)}{!row.verified?' · '+L('Kandidat','Candidate'):''}</small></div><span className="arrow" aria-hidden="true">›</span></Link></>
}
