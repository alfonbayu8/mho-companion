import type {Catalog} from './catalog'
import type {Entity,ResourceKind} from './storage'
import {resourceNameKey} from './storage'

// User-confirmed name suggestions only. No quantities, drop rates, prices or game account data.
export const starterResources:{name:string;kind:ResourceKind}[]=[
  {name:'Zenny',kind:'currency'},{name:'Rutacoin',kind:'currency'},{name:'Crimson Crest Coin',kind:'currency'},{name:'Radiant Coin',kind:'currency'},
  {name:'Primal Engraved Gem',kind:'material'},
  {name:'Energy',kind:'item'},{name:'Stored Energy',kind:'item'},{name:'Item Replenishment',kind:'item'},
  {name:'Featured Contract',kind:'item'},{name:'Standard Contract',kind:'item'}
]
export type SetupRow={id:string;name:string;kind:ResourceKind;state:'create'|'link'|'existing'|'conflict';existingId?:string;verification?:string}
const kinds=['currency','material','item']
const norm=(s:string)=>s.trim().normalize('NFKC').toLowerCase()
export function starterRows(entities:readonly Entity[]):SetupRow[]{
  return starterResources.map(r=>{
    const matching=entities.filter(e=>norm(e.original_name)===norm(r.name))
    return {id:resourceNameKey(r.name,r.kind),...r,state:matching.some(e=>e.kind===r.kind)?'existing':matching.length?'conflict':'create'}
  })
}
export function catalogRows(catalog:Catalog,entities:readonly Entity[]):SetupRow[]{
  return catalog.entities.filter(e=>kinds.includes(e.kind)).map(e=>{
    const kind=e.kind as ResourceKind,name=e.original_name
    const linked=entities.find(r=>r.catalog_ref?.id===e.id)
    const matches=entities.filter(r=>norm(r.original_name)===norm(name))
    const one=matches.length===1&&matches[0].kind===kind&&!matches[0].catalog_ref?matches[0]:undefined
    const state=linked?'existing':e.original_name.length>100||e.verification_status==='deprecated'||e.verification_status==='conflicting'?'conflict':one?'link':matches.length?'conflict':'create'
    return {id:e.id,name,kind,state,existingId:one?.id,verification:e.verification_status}
  })
}

// Limit setup to an explicit template snapshot. Ambiguous catalog names cannot
// be bulk-linked, even when the player has no matching local resource yet.
export type CatalogSetupScope={version:string;ids:readonly string[]}
export function scopedCatalogRows(catalog:Catalog,entities:readonly Entity[],scope:CatalogSetupScope):SetupRow[]{
  if(catalog.dataset_version!==scope.version)return []
  const ids=new Set(scope.ids),rows=catalogRows(catalog,entities).filter(r=>ids.has(r.id))
  const counts=new Map<string,number>()
  for(const r of rows){const key=norm(r.name);counts.set(key,(counts.get(key)??0)+1)}
  return rows.map(r=>r.state!=='existing'&&(counts.get(norm(r.name))??0)>1?{...r,state:'conflict'}:r)
}
