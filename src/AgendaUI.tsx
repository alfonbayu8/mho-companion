import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import type {Task,Activity} from './activities'
import {isComplete} from './activities'
import type {Lang} from './collectionPresentation'
import './agenda.css'

export function useLiveClock(interval=1000){
 const [at,setAt]=useState(()=>new Date())
 useEffect(()=>{const tick=()=>setAt(new Date()),timer=setInterval(tick,interval);document.addEventListener('visibilitychange',tick);return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',tick)}},[interval])
 return at
}
export function countdownParts(iso:string|null,at:Date){
 if(!iso)return null
 const ms=Date.parse(iso)-at.getTime()
 if(!Number.isFinite(ms))return null
 const seconds=Math.max(0,Math.ceil(ms/1000))
 return {ended:ms<=0,days:Math.floor(seconds/86400),hours:Math.floor(seconds%86400/3600),minutes:Math.floor(seconds%3600/60),seconds:seconds%60}
}
export function LiveCountdown({iso,at,L,label,uncertain=false}:{iso:string|null;at:Date;L:Lang;label:string;uncertain?:boolean}){
 const p=countdownParts(iso,at)
 const cells=p?[[p.days,L('Hari','Days')],[p.hours,L('Jam','Hours')],[p.minutes,L('Menit','Minutes')],[p.seconds,L('Detik','Seconds')]] as const:[]
 return <div className={'agenda-timer '+(p&&!p.ended&&p.days===0?'agenda-timer-urgent':'')}><div className="spread"><small>{label}</small>{uncertain&&<small className="warning">{L('Jadwal kandidat','Candidate schedule')}</small>}</div>{!p?<strong className="agenda-timer-unset">{L('Waktu belum diketahui','Time unknown')}</strong>:p.ended?<strong className="agenda-timer-unset">{L('Waktu tercatat telah lewat','Recorded time has passed')}</strong>:<div className="agenda-timer-digits" role="timer" aria-live="off" aria-label={cells.map(([n,s])=>n+' '+s).join(', ')}>{cells.map(([n,s])=><div key={s}><strong>{String(n).padStart(2,'0')}</strong><small>{s}</small></div>)}</div>}</div>
}
export function TaskBoard({activity,at,L,onFrequency,frequency}:{activity:Activity;at:Date;L:Lang;onFrequency:(v:Task['frequency']|'all')=>void;frequency:Task['frequency']|'all'}){
 const active=activity.tasks.filter(t=>t.enabled)
 const groups=([{id:'daily',title:L('Harian','Daily'),art:'journal'},{id:'weekly',title:L('Mingguan','Weekly'),art:'agenda-cover'},{id:'once',title:L('Sekali','One-time'),art:'expedition'}] as const)
 return <div className="agenda-task-board">{groups.map(g=>{const tasks=active.filter(t=>t.frequency===g.id),done=tasks.filter(t=>isComplete(activity,t,at)).length
 return <button type="button" key={g.id} aria-pressed={frequency===g.id} className={'agenda-task-tile '+(frequency===g.id?'selected':'')} onClick={()=>onFrequency(frequency===g.id?'all':g.id)}><img src={'/art/'+g.art+'.webp'} alt=""/><div><h3>{g.title}</h3><strong>{done}/{tasks.length}</strong>{tasks.length>0?<progress max={tasks.length} value={done} aria-label={g.title}/>:<small>{L('Belum ada tugas aktif','No active tasks')}</small>}</div></button>})}</div>
}
export function BuildDesk({L,onNew,disabled=false}:{L:Lang;onNew:()=>void;disabled?:boolean}){
 return <section className="agenda-build-desk"><div className="agenda-build-create"><img src="/art/armory-cover.webp" alt=""/><div><h2>{L('Susun loadout','Configure loadout')}</h2><p>{L('Mulai dengan slot dasar, lalu pilih koleksi atau target pribadi.','Start with basic slots and select owned or planned gear.')}</p><button type="button" className="primary" disabled={disabled} onClick={onNew}>{L('Buat build dengan slot dasar','Create build with basic slots')} →</button></div></div><nav className="agenda-build-links" aria-label={L('Panduan build','Build guides')}><Link to="/database/wiki/build"><img src="/art/journal.webp" alt=""/><span>{L('Skill & Build Library','Skill & Build Library')}</span> →</Link><Link to="/database/wiki/visage?view=planner"><img src="/art/monster.webp" alt=""/><span>Visage Set Planner</span> →</Link><Link to="/database/wiki/armor?view=calculator"><img src="/art/forge-cover.webp" alt=""/><span>{L('Kalkulator armor','Armor calculator')}</span> →</Link></nav></section>
}

import {shopQueue,type Offer} from './activities'
import type {Entity,Balance,LedgerEntry,db} from './storage'
import {kindArt,groupResources,kindLabel} from './resourceKinds'
import {latestStats} from './hunter'
type Snapshot=Awaited<ReturnType<typeof db.getSnapshot>>
const number=(n:number|null|undefined,L:Lang)=>n==null?'—':new Intl.NumberFormat(L('id-ID','en-US')).format(n)
export function shopCurrencyRows(offers:Offer[],balances:Balance[],at:Date){
 const queue=shopQueue(offers,balances,at),byBalance=new Map(balances.map(b=>[b.entity_id,b.quantity]))
 const rows=new Map<string,{id:string;balance:number|null;cost:number;uncertain:boolean;blocked:number;count:number}>()
 for(const q of queue){const id=q.offer.currency_id,r=rows.get(id)??{id,balance:byBalance.get(id)??null,cost:0,uncertain:false,blocked:0,count:0};r.count++
 if(q.state==='expired'||q.state==='over_limit')r.blocked++
 else {r.cost+=q.cost??0;r.uncertain ||= q.uncertain||q.cost===null}
 rows.set(id,r)}
 return [...rows.values()].map(r=>({...r,deficit:r.balance===null?null:Math.max(0,r.cost-r.balance)}))
}
export function ShopDesk({offers,entities,balances,at,L}:{offers:Offer[];entities:Entity[];balances:Balance[];at:Date;L:Lang}){
 const rows=shopCurrencyRows(offers,balances,at),names=new Map(entities.map(e=>[e.id,e]))
 return <section className="panel agenda-shop-desk"><div className="spread"><div><h2>{L('Anggaran penukaran','Exchange budget')}</h2><small>{L('Simulasi toko, terpisah dari Upgrade Planner. Tidak mengurangi saldo.','Shop simulation, separate from Upgrade Planner. Balances are not deducted.')}</small></div><Link className="button" to="/planner/events">{L('Cek event & tenggat','View events & deadlines')} →</Link></div>{rows.length?<div className="agenda-shop-grid">{rows.map(r=><article className="agenda-shop-currency" key={r.id}><div className="spread"><div className="agenda-shop-name"><img src={'/art/'+kindArt[names.get(r.id)?.kind??'currency']+'.webp'} alt=""/><strong>{names.get(r.id)?.original_name??'—'}</strong></div><Link to={'/resources?item='+encodeURIComponent(r.id)}>{L('Saldo','Balance')} →</Link></div><div className="agenda-metrics"><div><small>{L('Stok','Stock')}</small><strong>{number(r.balance,L)}</strong></div><div><small>{L('Biaya min.','Min. cost')}</small><strong>{number(r.cost,L)}{r.uncertain?' + ?':''}</strong></div><div><small>{L('Kurang min.','Min. deficit')}</small><strong className={r.deficit!==null&&r.deficit>0?'warning':''}>{number(r.deficit,L)}{r.uncertain?' + ?':''}</strong></div></div>{r.blocked>0&&<small className="warning">{r.blocked} {L('rencana lewat tenggat / melebihi limit tidak ikut alokasi.','expired or over-limit plans excluded from allocation.')}</small>}{r.uncertain&&<small>{L('Harga, saldo, limit atau jadwal belum lengkap.','Price, balance, limit or schedule is incomplete.')}</small>}</article>)}</div>:<div className="agenda-inline-empty"><img src="/art/market-cover.webp" alt=""/><div><strong>{L('Belum ada rencana belanja','No purchase plans yet')}</strong><p>{L('Tambahkan barang, mata uang, harga, limit dan tenggat dari toko.','Add an item, currency, price, limit and shop deadline.')}</p></div><Link className="field-link" to="/resources">{L('Kelola saldo','Manage balances')} →</Link></div>}</section>
}
export function resourceTrend(transactions:LedgerEntry[],resourceId:string,limit:number){
 let total=0
 return transactions.filter(t=>t.entity_id===resourceId).sort((a,b)=>a.sequence-b.sequence).map(t=>({id:t.id,value:total+=t.delta,when:t.occurred_at,delta:t.delta})).slice(-limit)
}
export function AnalyticsDesk({snapshot,L}:{snapshot:Snapshot;L:Lang}){
 const [resource,setResource]=useState(''),[limit,setLimit]=useState(20)
 const eid=snapshot.entities.some(e=>e.id===resource)?resource:snapshot.entities[0]?.id??'',entity=snapshot.entities.find(e=>e.id===eid),points=resourceTrend(snapshot.transactions,eid,limit),max=Math.max(1,...points.map(p=>p.value)),last=latestStats(snapshot.hunter),stats=[...snapshot.hunter.stats].sort((a,b)=>b.observed_at.localeCompare(a.observed_at)).slice(0,10)
 const balance=snapshot.balances.find(b=>b.entity_id===eid)?.quantity
 return <><section className="panel agenda-analytics-activity"><div className="spread"><h2>{L('Aktivitas tercatat','Recorded activity')}</h2><Link className="field-link" to="/hunter/account">{L('Progres Hunter','Hunter progress')} →</Link></div><div className="agenda-analytics-grid">{[{label:L('Upgrade selesai','Completed upgrades'),value:snapshot.targets.filter(t=>t.status==='done').length,path:'/planner/upgrades',art:'forge-cover'},{label:L('Checklist selesai','Completed checklists'),value:snapshot.activity.completions.filter(c=>c.undone_at===null).length,path:'/planner/tasks',art:'agenda-cover'},{label:L('Transaksi','Transactions'),value:snapshot.transactions.length,path:'/resources',art:'supply-cover'}].map(s=><Link className="agenda-analytics-metric" to={s.path} key={s.path}><img src={'/art/'+s.art+'.webp'} alt=""/><div><strong>{number(s.value,L)}</strong><small>{s.label}</small></div><span>›</span></Link>)}</div></section>
 <div className="agenda-analytics-split"><section className="panel agenda-trend"><div className="spread"><h2>{L('Tren resource','Resource trend')}</h2>{entity&&<Link className="field-link" to={'/resources?item='+encodeURIComponent(eid)}>{L('Catat saldo','Record balance')} →</Link>}</div><div className="collection-filters"><label>{L('Resource','Resource')}<select value={eid} onChange={e=>setResource(e.target.value)}>{!snapshot.entities.length&&<option value="">{L('Belum ada resource','No resources')}</option>}{groupResources(snapshot.entities,e=>e.kind).filter(g=>g.rows.length).map(g=><optgroup key={g.kind} label={kindLabel(g.kind,L)}>{g.rows.map(e=><option key={e.id} value={e.id}>{e.original_name}</option>)}</optgroup>)}</select></label><label>{L('Transaksi terakhir','Recent transactions')}<select value={limit} onChange={e=>setLimit(Number(e.target.value))}>{[7,20,50].map(n=><option key={n}>{n}</option>)}</select></label></div>
 <div className="agenda-balance"><small>{L('Saldo tercatat sekarang','Current recorded balance')}</small><strong>{number(balance,L)}</strong></div>
 {points.length?<><div className="agenda-bars" role="img" aria-label={L('Saldo setelah setiap transaksi dalam urutan catat','Balance after each transaction in recording order')}><div className="agenda-chart-axis"><small>{number(max,L)}</small><small>0</small></div><div className="agenda-chart-scroll"><div className="agenda-chart-columns" style={{minWidth:Math.max(100,points.length*25)}}>{points.map(p=><div className="agenda-chart-point" key={p.id} title={new Date(p.when).toLocaleString(L('id-ID','en-US'))+' · '+number(p.value,L)}><div className="agenda-chart-track"><i style={{height:(p.value/max*100)+'%'}}/></div><small>{new Date(p.when).getDate()}/{new Date(p.when).getMonth()+1}</small></div>)}</div></div></div><small>{L('Satu resource; urutan catat, bukan interval waktu merata. Koreksi saldo ikut tercatat.','One resource; recording order, not evenly spaced time. Balance corrections are included.')}</small><details><summary>{L('Lihat angka transaksi','View transaction values')}</summary>{points.slice().reverse().map(p=><div className="spread" key={p.id}><small>{new Date(p.when).toLocaleString(L('id-ID','en-US'))}</small><strong>{number(p.value,L)}</strong></div>)}</details></>:<div className="agenda-inline-empty"><img src="/art/material.webp" alt=""/><div><strong>{L('Belum ada riwayat','No history yet')}</strong><p>{L('Catat saldo awal untuk mulai melihat tren.','Record the opening balance to see a trend.')}</p></div></div>}</section>
 <section className="panel agenda-rank-history"><div className="spread"><h2>{L('Rank Hunter','Hunter ranks')}</h2><Link className="field-link" to="/hunter/account">{L('Edit progres','Edit progress')} →</Link></div><div className="agenda-metrics">{[['AR',last?.adventure_rank],['ER',last?.ecological_rank],['Research',last?.research_level]].map(([label,v])=><div key={label}><small>{label}</small><strong>{v??'—'}</strong></div>)}</div>{stats.length?<div className="agenda-rank-timeline">{stats.map(s=><div key={s.id}><small>{new Date(s.observed_at).toLocaleString(L('id-ID','en-US'))}</small><strong>AR {number(s.adventure_rank,L)} · ER {number(s.ecological_rank,L)} · Research {number(s.research_level,L)}</strong></div>)}</div>:<div className="agenda-inline-empty"><img src="/art/hunter.webp" alt=""/><div><strong>{L('Rank belum dicatat','Ranks not recorded')}</strong><p>{L('Isi profil Hunter untuk menyimpan snapshot perkembangan.','Fill the Hunter profile to record progression snapshots.')}</p></div></div>}</section></div></>
}
