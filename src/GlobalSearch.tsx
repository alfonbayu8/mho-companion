import {useEffect,useMemo,useRef,useState} from 'react'
import {useLiveQuery} from 'dexie-react-hooks'
import {Link,useNavigate} from 'react-router-dom'
import {db} from './storage'
import {LocalModal} from './LocalUI'
import {globalSearch,type SearchGroup,type SearchSnapshot} from './globalSearch'
import {isPlainEnter} from './uxAccessibility'
import type {Lang} from './collectionPresentation'

export function SearchResults({groups,L,close}:{groups:SearchGroup[];L:Lang;close:()=>void}){
 return <div className="global-search-results">{groups.map(group=><section key={group.id} aria-label={group.label}><div className="spread"><h3>{group.label}</h3><small>{group.results.length}{group.total>group.results.length?'/'+group.total:''}</small></div><div className="global-search-group">{group.results.map(r=><Link key={r.key} to={r.to} className="global-search-row" onClick={close}><img src={'/art/'+r.art+'.webp'} alt="" loading="lazy" width={48} height={48}/><div><strong>{r.title}</strong><small>{r.detail}</small></div><span aria-hidden="true">›</span></Link>)}</div>{group.total>group.results.length&&<small className="muted">{L('Persempit kata pencarian untuk melihat hasil lainnya.','Refine your query to see other matches.')}</small>}</section>)}</div>
}
export function GlobalSearch({snapshot,L,fmt,close}:{snapshot?:SearchSnapshot;L:Lang;fmt:(n:number)=>string;close:()=>void}){
 const [query,setQuery]=useState(''),input=useRef<HTMLInputElement>(null),navigate=useNavigate()
 const catalog=useLiveQuery(()=>db.catalog.get('active').then(r=>r?.data??null),[],undefined)
 const groups=useMemo(()=>globalSearch(query,snapshot,catalog,L,fmt),[query,snapshot,catalog,L,fmt])
 const total=groups.reduce((sum,g)=>sum+g.total,0)
 // Dialog's showModal effect runs on mount. Focus the actual search control.
 useEffect(()=>{const id=requestAnimationFrame(()=>input.current?.focus());return()=>cancelAnimationFrame(id)},[])
 return <LocalModal title={L('Cari di MHO Companion','Search MHO Companion')} L={L} close={close} className="global-search-dialog">
  <label className="global-search-input">{L('Cari modul, resource, koleksi, build, atau database','Search modules, resources, collections, builds or database')}<input ref={input} type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={L('Contoh: Zenny, senjata, upgrade…','e.g. Zenny, weapon, upgrade…')} onKeyDown={e=>{if(isPlainEnter(e.nativeEvent)&&query.trim()&&catalog!==undefined&&total===1&&groups[0]?.results[0]){e.preventDefault();navigate(groups[0].results[0].to);close()}}}/></label>
  <div className="spread"><small className="muted">{snapshot?L('Profil aktif: ','Active profile: ')+snapshot.profile.nickname:L('Tanpa profil aktif','No active profile')}</small>{query.trim()&&<small role="status" aria-atomic="true">{catalog===undefined?L('Memuat hasil pencarian…','Loading search results…'):L('Ditemukan '+total+' hasil pencarian',total+' search results found')}</small>}</div>
  {query.trim()&&catalog===undefined&&<p className="muted">{L('Memuat Game Database…','Loading Game Database…')}</p>}
  {query.trim()&&!catalog&&catalog!==undefined&&<p className="muted">{L('Katalog lokal belum diimpor. Referensi publik tetap dapat dicari.','Local catalogue not imported. Public reference remains searchable.')} <Link to="/database" onClick={close}>{L('Buka database','Open database')} →</Link></p>}
  <SearchResults groups={groups} L={L} close={close}/>
  {query.trim()&&total===0&&catalog!==undefined&&<div className="field-empty"><p>{L('Tidak ditemukan. Coba nama atau alias lain.','No matches. Try another name or alias.')}</p></div>}
 </LocalModal>
}
