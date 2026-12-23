import {useState} from 'react'
import {Link} from 'react-router-dom'
import {LocalModal} from './LocalUI'
import {buddyReference,buddyTiers,buddyCoreAt,filterBuddies,type BuddyReference} from './buddyReference'
import type {Lang} from './collectionPresentation'

function BuddyDetail({entry,L,close}:{entry:BuddyReference;L:Lang;close:()=>void}){
 return <LocalModal title={entry.name} L={L} close={close} className="visage-dialog">
  <div className="character-detail-head"><div><span className="character-rarity" data-rarity={entry.rarity}>{entry.rarity}</span><h3>{entry.role}</h3><small>{L('Referensi dari workbook pemain','Player workbook reference')}</small></div></div>
  <h3>Core Passive</h3>
  <div className="character-skills">{buddyTiers.map(tier=>{
   const effect=buddyCoreAt(entry,tier)
   return <section key={tier} className="character-skill-card"><small>Tier {tier} · {effect?L('Teramati','Observed'):L('Belum terverifikasi','Unverified')}</small><p>{effect??L('Nilai efek pada tier ini belum tersedia.','Effect at this tier is not yet available.')}</p></section>
  })}<section className="character-skill-card"><small>Ultimate Effect</small><p>{entry.ultimate}</p></section></div>
  <p className="muted">{L('Tier awal 0; maksimal 2. Duplikat meningkatkan Core Passive. Jumlah duplikat per tier belum diketahui. Level dan tier yang tercatat bukan progres akunmu.','Starts at Tier 0; maximum Tier 2. Duplicates upgrade Core Passive. Duplicate counts per tier are unknown. Recorded tiers do not represent your account progress.')}</p>
  <Link className="button primary" onClick={close} to={'/database/wiki/buddy?view=calculator&buddy='+encodeURIComponent(entry.name)}>{L('Hitung kebutuhan level & Ascension','Calculate level & Ascension costs')} →</Link>
 </LocalModal>
}
export function BuddyGallery({L}:{L:Lang}){
 const [query,setQuery]=useState(''),[rarity,setRarity]=useState('all'),[role,setRole]=useState('all'),[selected,setSelected]=useState('')
 const results=filterBuddies(query,rarity,role),entry=buddyReference.find(b=>b.id===selected)
 const field=(label:string,value:string,set:(s:string)=>void,options:string[])=><label>{label}<select value={value} onChange={e=>set(e.target.value)}>{['all',...options].map(s=><option key={s} value={s}>{s==='all'?L('Semua','All'):s}</option>)}</select></label>
 return <section className="panel wiki-guide"><div className="wiki-section-head"><h2>Buddy Atlas</h2><span className="muted">{results.length} / {buddyReference.length}</span></div>
 <p>{L('Cari Buddy berdasarkan class, rarity atau efeknya. Detail Core Passive dipisahkan per tier.','Find buddies by class, rarity or effect. Core Passive details are separated by tier.')}</p>
 <div className="wiki-fields"><label>{L('Cari Buddy atau efek','Search buddy or effect')}<input value={query} onChange={e=>setQuery(e.target.value)} placeholder={L('Nama, affinity, suppression…','Name, affinity, suppression…')}/></label>{field('Rarity',rarity,setRarity,['SSR','SR','R'])}{field('Class',role,setRole,['Assault','Disruptor','Support'])}</div>
 <div className="character-gallery">{results.map(b=><button type="button" className="character-card" key={b.id} onClick={()=>setSelected(b.id)} aria-label={L('Lihat Buddy ','View Buddy ')+b.name}><div className="character-card-info"><span className="character-rarity" data-rarity={b.rarity}>{b.rarity}</span><strong>{b.name}</strong><span>{b.role}</span><small>{L('Core Passive: tier teramati','Core Passive: observed tier')} {Object.keys(b.coreByTier).join(', ')}</small></div></button>)}</div>
 {!results.length&&<p>{L('Tidak ada Buddy yang sesuai filter.','No buddies match these filters.')}</p>}
 {entry&&<BuddyDetail key={entry.id} entry={entry} L={L} close={()=>setSelected('')}/>}
 </section>
}
