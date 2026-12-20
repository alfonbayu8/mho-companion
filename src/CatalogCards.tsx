import type {Catalog} from './catalog'
import type {Art} from './modules'
import {catalogCounts,catalogKindLabel,verificationLabel,type CatalogKind,type Lang} from './collectionPresentation'
export const artFor=(kind:string):Art=>kind==='monster'||kind==='buddy'||kind==='visage'?'monster':kind==='weapon'||kind==='equipment'?'weapon':kind==='character'?'hunter':kind==='material'||kind==='currency'||kind==='item'?'material':kind==='location'||kind==='farming'?'forest':'journal'
export function CatalogCategoryStrip({catalog,kind,L,onSelect}:{catalog:Catalog;kind:CatalogKind|'all';L:Lang;onSelect:(k:CatalogKind|'all')=>void}){
 const counts=catalogCounts(catalog)
 const preferred:CatalogKind[]=['monster','character','weapon','material']
 const quick=[...preferred.filter(k=>counts.has(k)),...[...counts.keys()].filter(k=>!preferred.includes(k))].slice(0,4)
 return <div className="catalog-categories" role="group" aria-label={L('Kategori cepat','Quick categories')}>
   <button type="button" className={'catalog-category all-category '+(kind==='all'?'selected':'')} aria-pressed={kind==='all'} onClick={()=>onSelect('all')}><img src="/art/journal.webp" alt="" loading="lazy"/><span><strong>{catalog.entities.length}</strong><small>{L('Semua','All')}</small></span></button>
   {quick.map(k=><button type="button" key={k} className={'catalog-category '+(kind===k?'selected':'')} aria-pressed={kind===k} onClick={()=>onSelect(k)}><img src={'/art/'+artFor(k)+'.webp'} alt="" loading="lazy"/><span><strong>{counts.get(k)}</strong><small>{catalogKindLabel(k,L)}</small></span></button>)}
 </div>
}
export function CatalogResultCard({entity,source,L,selected,onOpen}:{entity:Catalog['entities'][number];source?:Catalog['sources'][number];L:Lang;selected:boolean;onOpen:()=>void}){
 return <button type="button" className={'catalog-result-card '+(selected?'selected':'')} aria-pressed={selected} onClick={onOpen}>
   <img src={'/art/'+artFor(entity.kind)+'.webp'} alt="" loading="lazy" decoding="async"/>
   <div className="catalog-result-copy"><small>{catalogKindLabel(entity.kind,L)}</small><h3>{entity.original_name}</h3><span className={'verification-tag status-'+entity.verification_status}>{verificationLabel(entity.verification_status,L)}</span>{source&&<small className="catalog-source">{source.title}</small>}</div><span className="arrow" aria-hidden="true">›</span>
 </button>
}
