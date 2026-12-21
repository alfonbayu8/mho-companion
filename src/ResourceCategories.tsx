import {availableKinds,kindLabel,kindDescription,kindArt,type ResourceFilter} from './resourceKinds'
import type {ResourceKind,Entity} from './storage'
import type {Lang} from './collectionPresentation'

export function ResourceCategoryNav({entities,inventory,selected,onSelect,L,compact=false}:{entities:readonly Entity[];inventory:boolean;selected:ResourceFilter;onSelect:(kind:ResourceFilter)=>void;L:Lang;compact?:boolean}){
  const kinds=availableKinds(inventory)
  return <div className={'resource-categories '+(compact?'compact':'')} role="group" aria-label={L('Kelompok resource','Resource categories')}>
    <button type="button" className={'category-all '+(selected==='all'?'selected':'')} aria-pressed={selected==='all'} onClick={()=>onSelect('all')}><span>{L('Semua','All')}</span><strong>{entities.filter(e=>kinds.includes(e.kind)).length}</strong></button>
    {kinds.map(kind=><button type="button" key={kind} className={'category-select '+(selected===kind?'selected':'')} data-kind={kind} aria-pressed={selected===kind} onClick={()=>onSelect(kind)}>
      <img className="art" src={'/art/'+kindArt[kind]+'.webp'} alt="" decoding="async" loading="lazy"/>
      <span><strong>{kindLabel(kind,L)}</strong><small>{entities.filter(e=>e.kind===kind).length} {L('jenis','types')}</small></span>
    </button>)}
  </div>
}
export function ResourceKindSelect({value,onChange,L,inventory=false,disabled=false}:{value:ResourceKind;onChange:(kind:ResourceKind)=>void;L:Lang;inventory?:boolean;disabled?:boolean}){
  return <><label>{L('Kategori resource','Resource category')}<select value={value} disabled={disabled} onChange={e=>onChange(e.target.value as ResourceKind)}>{availableKinds(inventory).map(k=><option key={k} value={k}>{kindLabel(k,L)}</option>)}</select></label><p className="muted category-hint">{kindDescription(value,L)}</p></>
}
