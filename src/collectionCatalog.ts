import type {Catalog} from './catalog'
import type {Owned,OwnedKind} from './hunter'
import {ownedKinds} from './hunter'

export type CollectionCatalogRow={
 id:string;name:string;kind:OwnedKind;aliases:readonly string[];source:string
 verification:Catalog['entities'][number]['verification_status']
 state:'create'|'link'|'recorded'|'conflict';existingId?:string;active:number;archived:number
}
const nameKey=(kind:string,name:string)=>kind+':'+name.trim().normalize('NFKC').toLowerCase()
const blocked=(status:string|undefined)=>status==='conflicting'||status==='deprecated'||!status
export function collectionCatalogRows(catalog:Catalog,owned:readonly Owned[],kinds:readonly OwnedKind[]=ownedKinds):CollectionCatalogRow[]{
 const entries=catalog.entities.filter(e=>kinds.some(k=>k===e.kind))
 const sources=new Map(catalog.sources.map(s=>[s.id,s])),names=new Map<string,number>(),byName=new Map<string,Owned[]>(),byRef=new Map<string,Owned[]>()
 for(const e of entries){const key=nameKey(e.kind,e.original_name);names.set(key,(names.get(key)??0)+1)}
 for(const o of owned){
  const key=nameKey(o.kind,o.name);byName.set(key,[...(byName.get(key)??[]),o])
  if(o.catalog_ref)byRef.set(o.catalog_ref.id,[...(byRef.get(o.catalog_ref.id)??[]),o])
 }
 return entries.map(e=>{
  const kind=e.kind as OwnedKind,key=nameKey(kind,e.original_name),matches=byName.get(key)??[],linked=byRef.get(e.id)??[],source=sources.get(e.source_id)
  const one=matches.length===1&&matches[0].status==='active'&&!matches[0].catalog_ref?matches[0]:undefined
  const state=linked.length?'recorded':e.original_name.length>100||blocked(e.verification_status)||blocked(source?.verification_status)||(names.get(key)??0)>1?'conflict':one?'link':matches.length?'conflict':'create'
  return {id:e.id,name:e.original_name,kind,aliases:e.aliases,source:source?.title??'—',verification:e.verification_status,state,existingId:state==='link'?one?.id:undefined,active:linked.filter(o=>o.status==='active').length,archived:linked.filter(o=>o.status==='archived').length}
 })
}
export function collectionRoute(kind:OwnedKind){
 return kind==='character'?'/hunter/characters':kind==='weapon'?'/hunter/weapons':kind==='equipment'?'/hunter/equipment':'/hunter/visage'
}
export function collectionPickPath(kind:OwnedKind,id:string){
 return collectionRoute(kind)+'?'+new URLSearchParams({catalogPick:id}).toString()
}
