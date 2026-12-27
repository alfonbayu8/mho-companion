import {useState} from 'react'
import {Link} from 'react-router-dom'
import {LocalModal} from './LocalUI'
import {characterReference,filterCharacters,yumiaReportedFullLevelCost,type CharacterReference} from './characterReference'
import photos from './characterReferencePhotos.json'
import type {Lang} from './collectionPresentation'

const portraits:Record<string,string>=photos
function Portrait({entry}:{entry:CharacterReference}){
 return <img className="character-portrait" src={(entry.row===null?undefined:portraits[entry.row])??'/art/collection-cover.webp'} alt={entry.name} loading="lazy" decoding="async"/>
}
function CharacterDetail({entry,L,close}:{entry:CharacterReference;L:Lang;close:()=>void}){
 const [role,setRole]=useState(entry.roles[0].role),current=entry.roles.find(r=>r.role===role)??entry.roles[0]
 return <LocalModal title={entry.name} L={L} close={close} className="visage-dialog">
  <div className="character-detail-head"><Portrait entry={entry}/><div><span className="character-rarity" data-rarity={entry.rarity}>{entry.rarity}</span><h3>{entry.type}</h3><p>{entry.element} · {entry.weapon}</p><p>{entry.roles.map(r=>r.role).join(' / ')}</p><small>{entry.source?L('Referensi komunitas Season 1','Season 1 community reference'):L('Referensi Season 0 · observasi pemain','Season 0 reference · player observation')}</small></div></div>
  {entry.roles.length>1&&<div className="wiki-segment" aria-label="Class">{entry.roles.map(r=><button type="button" key={r.role} aria-pressed={r.role===role} onClick={()=>setRole(r.role)}>{r.role}</button>)}</div>}
  <div className="character-skills">{[['Squadmate Skill',current.squadmate],['Ultimate',current.ultimate],['Exclusive Trait',entry.exclusive],['Survival Trait',entry.survival]].map(([label,s])=>{
   const v=s as typeof current.squadmate
   return <section key={String(label)} className="character-skill-card"><small>{String(label)}</small><h3>{v.name}</h3><p>{v.effect}</p></section>
  })}</div>
   {entry.id==='yumia'&&<details><summary>{L('Total Lv1–80 yang dilaporkan','Reported Lv1–80 total')}</summary><p>{Object.entries(yumiaReportedFullLevelCost).map(([n,q])=>q.toLocaleString()+' '+n).join(' · ')}</p><small>{L('Referensi total kandidat Yumia; tidak menyelesaikan konflik material Lv60–70 atau membuktikan biaya tiap level.','Yumia candidate aggregate; does not resolve the Lv60–70 material dispute or prove per-level costs.')}</small></details>}{entry.source&&<a href={entry.source} target="_blank" rel="noreferrer">Source ↗</a>}
  <p className="muted">{L('Ringkasan efek, bukan angka dasar skill. Nilai per level, Engraving, stat dasar dan cara memperoleh belum diverifikasi.','Effect summaries, not base skill values. Per-level values, Engraving, base stats and acquisition have not been verified.')}</p>
  <Link className="button primary" onClick={close} to={'/database/wiki/character?view=calculator&character='+encodeURIComponent(entry.name)}>{L('Hitung kebutuhan upgrade','Calculate upgrade requirements')} →</Link>
 </LocalModal>
}
export function CharacterGallery({L}:{L:Lang}){
 const [query,setQuery]=useState(''),[rarity,setRarity]=useState('all'),[element,setElement]=useState('all'),[role,setRole]=useState('all'),[selected,setSelected]=useState('')
 const results=filterCharacters(query,rarity,element,role),entry=characterReference.find(c=>c.id===selected)
 const field=(label:string,value:string,set:(s:string)=>void,options:string[])=><label>{label}<select value={value} onChange={e=>set(e.target.value)}>{['all',...options].map(s=><option key={s} value={s}>{s==='all'?L('Semua','All'):s}</option>)}</select></label>
 return <section className="panel wiki-guide"><div className="wiki-section-head"><h2>{L('Character Atlas','Character Atlas')}</h2><span className="muted">{results.length} / {characterReference.length}</span></div>
 <div className="wiki-fields"><label>{L('Cari karakter atau skill','Search character or skill')}<input value={query} onChange={e=>setQuery(e.target.value)} placeholder={L('Nama, senjata, skill…','Name, weapon, skill…')}/></label>{field('Rarity',rarity,setRarity,['SSR','SR'])}{field(L('Elemen','Element'),element,setElement,['Fire','Water','Thunder','Ice','Dragon'])}{field('Class',role,setRole,['Assault','Disruptor','Support'])}</div>
 <div className="character-gallery">{results.map(c=><button type="button" className="character-card" key={c.id} onClick={()=>setSelected(c.id)} aria-label={L('Lihat karakter ','View character ')+c.name}><Portrait entry={c}/><div className="character-card-info"><span className="character-rarity" data-rarity={c.rarity}>{c.rarity}</span><strong>{c.name}</strong><span>{c.element} · {c.weapon}</span><small>{c.type==='Fated'?L('3 class','3 classes'):c.roles[0].role}</small></div></button>)}</div>
 {!results.length&&<p>{L('Tidak ada karakter yang sesuai filter.','No characters match these filters.')}</p>}
 {entry&&<CharacterDetail key={entry.id} entry={entry} L={L} close={()=>setSelected('')}/>}
 </section>
}
