import type {Owned,OwnedKind,Build,BuildSlot} from './hunter'
import {catalogKinds,type Catalog} from './catalog'

export type Lang=(id:string,en:string)=>string
export type CollectionSort='recent'|'name'|'level'|'power'|'rarity'
export type CollectionFilters={kinds:readonly OwnedKind[];kind:OwnedKind|'all';query:string;element:string;showArchived:boolean;sort:CollectionSort}
export const normalized=(value:string)=>value.trim().toLocaleLowerCase()
export const ownedKindName=(k:OwnedKind,L:Lang)=>k==='character'?L('Karakter','Character'):k==='weapon'?L('Senjata','Weapon'):k==='equipment'?L('Equipment','Equipment'):k==='visage'?'Visage':'Buddy'
export function collectionCounts(owned:readonly Owned[],kinds:readonly OwnedKind[]){
 const scope=owned.filter(o=>kinds.includes(o.kind))
 return {active:scope.filter(o=>o.status==='active').length,archived:scope.filter(o=>o.status==='archived').length}
}
export function availableElements(owned:readonly Owned[],kinds:readonly OwnedKind[],kind:OwnedKind|'all',showArchived:boolean){
 const entries=new Map<string,string>()
 for(const o of owned){
   const key=normalized(o.element)
   if(key&&kinds.includes(o.kind)&&(kind==='all'||kind===o.kind)&&(showArchived||o.status==='active')&&!entries.has(key))entries.set(key,o.element.trim())
 }
 return [...entries].sort(([,a],[,b])=>a.localeCompare(b))
}
export function filterCollection(owned:readonly Owned[],f:CollectionFilters){
 const q=normalized(f.query)
 return owned.filter(o=>f.kinds.includes(o.kind)&&(f.kind==='all'||o.kind===f.kind)&&(f.showArchived||o.status==='active')
   &&(f.element==='*'||(f.element==='?'?!normalized(o.element):'value:'+normalized(o.element)===f.element))
   &&[o.name,o.type,o.element,o.notes].some(s=>normalized(s).includes(q)))
   .sort((a,b)=>{
     const stable=a.name.localeCompare(b.name)||a.id.localeCompare(b.id)
     if(f.sort==='name')return stable
     if(f.sort==='recent')return b.created_at.localeCompare(a.created_at)||stable
     const x=a[f.sort],y=b[f.sort]
     return x===null?(y===null?stable:1):y===null?-1:y-x||stable
   })
}
export function elementTone(value:string){
 switch(normalized(value)){
  case 'fire':case 'api':return 'fire'
  case 'water':return 'water'
  case 'ice':case 'es':return 'ice'
  case 'thunder':case 'petir':case 'lightning':return 'thunder'
  case 'dragon':case 'naga':return 'dragon'
  default:return 'neutral'
 }
}
export type SlotView={slot:BuildSlot;name:string;state:'owned'|'planned'|'archived'|'missing'|'empty';item?:Owned}
export function describeBuild(build:Build,owned:readonly Owned[]){
 const byId=new Map(owned.map(o=>[o.id,o]))
 const slots:SlotView[]=build.slots.map(slot=>{
   if(slot.reference.mode==='empty')return {slot,name:'—',state:'empty'}
   if(slot.reference.mode==='planned')return {slot,name:slot.reference.name,state:'planned'}
   const item=byId.get(slot.reference.owned_id)
   if(!item||item.kind!==slot.kind)return {slot,name:'—',state:'missing'}
   return {slot,name:item.name,state:item.status==='archived'?'archived':'owned',item}
 })
 return {slots,total:slots.length,owned:slots.filter(s=>s.state==='owned').length,planned:slots.filter(s=>s.state==='planned').length,empty:slots.filter(s=>s.state==='empty').length,archived:slots.filter(s=>s.state==='archived').length,missing:slots.filter(s=>s.state==='missing').length}
}
export type CatalogKind=typeof catalogKinds[number]
export type Verification=Catalog['entities'][number]['verification_status']
export const verificationKinds:Verification[]=['verified','unverified','conflicting','deprecated','user_provided']
export const verificationLabel=(v:Verification,L:Lang)=>v==='verified'?L('Terverifikasi*','Verified*'):v==='unverified'?L('Belum terverifikasi','Unverified'):v==='conflicting'?L('Bertentangan','Conflicting'):v==='deprecated'?L('Usang','Deprecated'):L('Input pengguna','User-provided')
export function catalogKindLabel(k:CatalogKind,L:Lang){
 const id:Record<CatalogKind,string>={monster:'Monster',character:'Karakter',weapon:'Senjata',equipment:'Equipment',material:'Material',currency:'Mata uang',item:'Item',visage:'Visage',buddy:'Buddy',skill:'Skill',location:'Lokasi',upgrade:'Upgrade',farming:'Farming',event:'Event',shop:'Shop'}
 return L(id[k],k.charAt(0).toUpperCase()+k.slice(1))
}
export function catalogCounts(catalog:Catalog){
 const counts=new Map<CatalogKind,number>()
 for(const e of catalog.entities)counts.set(e.kind,(counts.get(e.kind)??0)+1)
 return counts
}
export function filterCatalog(catalog:Catalog,query:string,kind:CatalogKind|'all',verification:Verification|'all'){
 const q=normalized(query)
 return catalog.entities.filter(e=>(kind==='all'||kind===e.kind)&&(verification==='all'||verification===e.verification_status)&&[e.original_name,...e.aliases].some(s=>normalized(s).includes(q)))
}
