import {useEffect,useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {LocalModal} from './LocalUI'
import {groupFor,modules,tabs,type Group,type Module} from './modules'
import {useVisualQuality} from './VisualQuality'
import type {Lang} from './collectionPresentation'

const wiki:Module={id:'wiki',path:'/database/wiki',group:'database',label:'Wiki & Kalkulator',en:'Wiki & Calculators',desc:['Panduan dan hitung biaya upgrade','Guides and upgrade cost calculations'],art:'archive-cover',ready:true}
const fold=(s:string)=>s.normalize('NFKC').toLocaleLowerCase()
export function modulePickerGroups(query:string,pathname:string){
 const q=fold(query.trim()),current=groupFor(pathname)
 const sorted=[...tabs].sort((a,b)=>Number(b.group===current)-Number(a.group===current))
 return sorted.map(t=>({group:t.group,label:t.label,items:[...modules,wiki].filter(m=>m.group===t.group&&(!q||fold([m.label,m.en,...m.desc,t.label,m.path].join(' ')).includes(q)))})).filter(g=>g.items.length)
}
export function groupLabel(group:Group,L:Lang){
 return group==='home'?L('Beranda','Home'):group==='settings'?L('Pengaturan','Settings'):tabs.find(t=>t.group===group)!.label
}
export function moduleIsActive(path:string,pathname:string){
 return path==='/database/wiki'?pathname===path||pathname.startsWith(path+'/'):path===pathname
}
export function ModulePickerContent({query,pathname,L,close}:{query:string;pathname:string;L:Lang;close:()=>void}){
 const groups=modulePickerGroups(query,pathname),quality=useVisualQuality()
 return <div className="module-picker-groups">{groups.map(g=><section key={g.group} className="module-picker-group" aria-label={groupLabel(g.group,L)}><h3>{groupLabel(g.group,L)}</h3><div className="module-picker-grid">{g.items.map(m=><Link key={m.id} to={m.path} className="module-picker-item" aria-current={moduleIsActive(m.path,pathname)?'page':undefined} onClick={close} data-group={m.group}>
   {quality!=='data-saver'&&<img src={'/art/'+m.art+'.webp'} alt="" loading="lazy" width={46} height={46}/>}
   <span><strong>{L(m.label,m.en)}</strong><small>{L(...m.desc)}</small></span><span aria-hidden="true" className="picker-chevron">›</span>
 </Link>)}</div></section>)}{!groups.length&&<p className="empty">{L('Tidak ada modul yang cocok.','No matching modules.')}</p>}</div>
}
export function ModulePicker({pathname,L,close}:{pathname:string;L:Lang;close:()=>void}){
 const [query,setQuery]=useState(''),input=useRef<HTMLInputElement>(null)
 useEffect(()=>{const id=requestAnimationFrame(()=>input.current?.focus());return()=>cancelAnimationFrame(id)},[])
 return <LocalModal title={L('Pilih modul','Choose a module')} L={L} close={close} className="module-picker-dialog">
  <label className="module-picker-search">{L('Cari modul','Search modules')}<input ref={input} type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={L('Contoh: upgrade, event, resource…','e.g. upgrade, events, resources…')}/></label>
  <p className="muted picker-result-count" role="status" aria-atomic="true">{query.trim()?L('Ditemukan '+modulePickerGroups(query,pathname).reduce((n,g)=>n+g.items.length,0)+' modul',modulePickerGroups(query,pathname).reduce((n,g)=>n+g.items.length,0)+' modules found'):''}</p>
  <ModulePickerContent query={query} pathname={pathname} L={L} close={close}/>
 </LocalModal>
}
