import {Fragment,useEffect,useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {groupFor,modules,tabs} from './modules'
import {ModulePicker,groupLabel} from './ModulePicker'
import type {Lang} from './collectionPresentation'

export function Brand({mobile=false}:{mobile?:boolean}){
 return <Link to="/" className={'brand app-brand'+(mobile?' mobile-brand':'')} aria-label="MHO Companion"><img src="/icon192.png" alt="" width={36} height={36}/><span>MHO Companion</span></Link>
}
export function PrimaryNavigation({pathname,L,mobile=false}:{pathname:string;L:Lang;mobile?:boolean}){
 const group=groupFor(pathname)
 return <nav className={mobile?'bottomnav':'primary-navigation'} aria-label={mobile?L('Navigasi utama seluler','Mobile main navigation'):L('Navigasi utama','Main navigation')}>
  {tabs.map(t=><Fragment key={t.group}><Link to={t.path} data-group={t.group} className={'nav-item '+(t.group===group?'active':'')} aria-current={pathname===t.path?'page':t.group===group?'location':undefined}><span className="nav-symbol nav-glyph" data-icon={t.group} aria-hidden="true"/><span>{t.group==='home'?L('Beranda','Home'):t.group==='settings'?L('Pengaturan','Settings'):t.label}</span></Link>{!mobile&&t.group==='hunter'&&<Link to="/planner/tasks" className={'nav-item agenda-link '+(pathname==='/planner/tasks'?'active':'')} aria-current={pathname==='/planner/tasks'?'page':undefined}><img className="agenda-nav-art" src="/art/agenda-cover.webp" alt=""/><span>{L('Agenda','Agenda')}</span></Link>}</Fragment>)}
 </nav>
}
export function ModuleNavigation({pathname,L,mobile=false}:{pathname:string;L:Lang;mobile?:boolean}){
 const group=groupFor(pathname),list=modules.filter(m=>m.group===group)
 const ref=useRef<HTMLElement>(null),[picker,setPicker]=useState(false)
 useEffect(()=>{
   if(!mobile)return
   const el=ref.current,active=el?.querySelector<HTMLElement>('[aria-current="page"]')
   if(!el||!el.clientWidth)return
   if(!active){el.scrollLeft=0;return}
   const bounds=el.getBoundingClientRect(),item=active.getBoundingClientRect()
   if(item.left<bounds.left||item.right>bounds.right)el.scrollLeft+=item.left-bounds.left-(el.clientWidth-active.clientWidth)/2
 },[pathname,mobile])
 const parent=tabs.find(t=>t.group===group)!
 return <div className={mobile?'module-nav-mobile-wrap':'module-nav-desktop-wrap'}>
  <button type="button" className="module-picker-launch" aria-haspopup="dialog" aria-label={L('Pilih modul','Choose a module')} onClick={()=>setPicker(true)}><span aria-hidden="true" className="module-picker-icon"/><span>{L('Modul','Modules')}</span></button>
  {picker&&<ModulePicker pathname={pathname} L={L} close={()=>setPicker(false)}/>}
  <nav ref={ref} className={mobile?'context-nav-mobile':'context-nav-desktop'} aria-label={L('Modul ','Modules: ')+parent.label}>
  {!mobile&&<span className="context-nav-heading">{groupLabel(group,L)}</span>}
  {(group==='database'||group==='planner')&&<Link to="/database/wiki" className={'context-link '+(pathname.startsWith('/database/wiki')?'active':'')} aria-current={pathname.startsWith('/database/wiki')?'page':undefined}>{!mobile&&<img src="/art/archive-cover.webp" alt="" width={29} height={29} loading="lazy"/>}<span>{L('Wiki & Kalkulator','Wiki & Calculators')}</span></Link>}
  {list.map(m=><Link key={m.id} to={m.path} data-group={m.group} aria-current={pathname===m.path?'page':undefined} className={'context-link '+(pathname===m.path?'active':'')}>
   {!mobile&&<img src={'/art/'+m.art+'.webp'} alt="" width={29} height={29} loading="lazy"/>}<span>{L(m.label,m.en)}</span>{!mobile&&pathname===m.path&&<span className="context-current" aria-hidden="true"/>}
  </Link>)}
 </nav></div>
}
export function CurrentLocation({pathname,L}:{pathname:string;L:Lang}){
 const group=groupFor(pathname),parent=tabs.find(t=>t.group===group)!,module=modules.find(m=>m.path===pathname)
 if(pathname.startsWith('/database/wiki'))return <nav className="route-context" aria-label={L('Lokasi halaman','Page location')}><Link to="/database">Database</Link><span aria-hidden="true">/</span><span aria-current="page">Wiki</span></nav>
 const nested=module&&parent.path!==pathname
 return <nav className="route-context" aria-label={L('Lokasi halaman','Page location')}>
  {nested?<><Link to={parent.path}>{parent.label}</Link><span aria-hidden="true">/</span><span aria-current="page">{L(module.label,module.en)}</span></>:<span aria-current="page">{module?L(module.label,module.en):parent.label}</span>}
 </nav>
}
