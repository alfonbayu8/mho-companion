import {useId,useState} from 'react'
import {catalogKinds,type Catalog} from './catalog'
import type {Art} from './modules'
import {catalogCounts,catalogKindLabel,verificationLabel,type CatalogKind,type Lang} from './collectionPresentation'
const catalogArt:Record<CatalogKind,Art>={monster:'monster',character:'collection-cover',weapon:'armory-cover',equipment:'weapon',material:'material',currency:'market-cover',item:'supply-cover',visage:'monster',buddy:'monster',skill:'loadout-cover',location:'forest',upgrade:'forge-cover',farming:'expedition',event:'agenda-cover',shop:'market-cover'}
export const artFor=(kind:CatalogKind):Art=>catalogArt[kind]
export const catalogResultId=(id:string)=>'catalog-result-'+encodeURIComponent(id)
export function orderedCategoryChoices(catalog:Catalog,kind:CatalogKind|'all',expanded:boolean){
 const counts=catalogCounts(catalog)
 const preferred:CatalogKind[]=['monster','character','weapon','material']
 const present=[...preferred,...catalogKinds.filter(k=>!preferred.includes(k))].filter(k=>counts.has(k))
 const quick=present.slice(0,4)
 // An active category should never disappear when the compact layout is shown.
 if(kind!=='all'&&counts.has(kind)&&!quick.includes(kind)&&quick.length)quick[quick.length-1]=kind
 return {counts,present,visible:expanded?present:quick}
}
export function CatalogCategoryStrip({catalog,kind,L,onSelect}:{catalog:Catalog;kind:CatalogKind|'all';L:Lang;onSelect:(k:CatalogKind|'all')=>void}){
 const [expanded,setExpanded]=useState(false),id=useId()
 const {counts,present,visible}=orderedCategoryChoices(catalog,kind,expanded)
 return <div className="catalog-category-browser">
   <div className="catalog-categories" id={id} role="group" aria-label={L('Kategori katalog','Catalog categories')}>
    <button type="button" className={'catalog-category all-category '+(kind==='all'?'selected':'')} aria-pressed={kind==='all'} onClick={()=>onSelect('all')}><img src="/art/archive-cover.webp" alt="" loading="lazy"/><span><strong>{catalog.entities.length}</strong><small>{L('Semua','All')}</small></span></button>
    {visible.map(k=><button type="button" key={k} data-kind={k} className={'catalog-category '+(kind===k?'selected':'')} aria-pressed={kind===k} onClick={()=>onSelect(k)}><img src={'/art/'+artFor(k)+'.webp'} alt="" loading="lazy"/><span><strong>{counts.get(k)}</strong><small>{catalogKindLabel(k,L)}</small></span></button>)}
   </div>
   {present.length>4&&<button type="button" className="category-expand" aria-expanded={expanded} aria-controls={id} onClick={()=>setExpanded(v=>!v)}>{expanded?L('Ringkas kategori','Fewer categories'):L('Lihat semua kategori','All categories')} ({present.length}) <span aria-hidden="true">{expanded?'▴':'▾'}</span></button>}
 </div>
}
export function CatalogResultCard({entity,source,L,selected,onOpen}:{entity:Catalog['entities'][number];source?:Catalog['sources'][number];L:Lang;selected:boolean;onOpen:()=>void}){
 return <button id={catalogResultId(entity.id)} data-kind={entity.kind} type="button" className={'catalog-result-card '+(selected?'selected':'')} aria-pressed={selected} onClick={onOpen}>
   <img src={'/art/'+artFor(entity.kind)+'.webp'} alt="" loading="lazy" decoding="async"/>
   <div className="catalog-result-copy"><small>{catalogKindLabel(entity.kind,L)}</small><h3>{entity.original_name}</h3><span className={'verification-tag status-'+entity.verification_status}>{verificationLabel(entity.verification_status,L)}</span>{source&&<small className="catalog-source">{source.title}</small>}</div><span className="arrow" aria-hidden="true">›</span>
 </button>
}
