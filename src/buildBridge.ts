import type {Build,Hunter} from './hunter'
import type {WikiGear} from './wikiDataset'
import {availabilityPending} from './weaponAvailability'
import type {Target} from './planner'
import {slotItem} from './buildProgressionIdentity'
const norm=(s:string)=>s.trim().normalize('NFKC').toLowerCase()
export function quickEquipPreview(build:Build,hunter:Hunter){
 const used=new Set(build.slots.flatMap(s=>s.reference.mode==='owned'?[s.reference.owned_id]:[]))
 return build.slots.flatMap(slot=>{
  if(slot.reference.mode!=='planned')return []
  const ref=slot.reference
  const possible=hunter.owned.filter(o=>o.kind===slot.kind&&o.status==='active'&&!used.has(o.id)&&(ref.catalog_ref?o.catalog_ref?.id===ref.catalog_ref.id:norm(o.name)===norm(ref.name)))
  if(possible.length!==1)return []
  used.add(possible[0].id);return [{slot_id:slot.id,owned:possible[0],label:slot.label}]
 })
}
export function gearSlots(build:Build,hunter:Hunter,gear:readonly WikiGear[],targets:Target[]){
 return build.slots.filter(s=>['weapon','equipment'].includes(s.kind)&&s.reference.mode!=='empty').map(slot=>{
  const ref=slot.reference,owned=slotItem(slot,hunter)?.owned??undefined
  const name=ref.mode==='planned'?ref.name:owned?.name??'',id=ref.mode==='planned'?ref.catalog_ref?.id:owned?.catalog_ref?.id
  const options=(ref.mode==='owned'&&!owned?[]:gear).filter(g=>g.type===(slot.kind==='weapon'?'weapon':'armor')&&!availabilityPending(g))
  const exact=id?options.filter(g=>g.id===id):[],matches=exact.length?exact:options.filter(g=>norm(g.name)===norm(name))
  const resolved=matches.length===1?matches[0]:undefined
  const blocked=targets.find(t=>['active','paused'].includes(t.status)&&t.build_origin&&(t.build_origin.build_id===build.id&&t.build_origin.slot_id===slot.id||owned&&t.build_origin.owned_id===owned.id||!owned&&t.build_origin.owned_id===null&&t.build_origin.gear_id===resolved?.id))
  return {slot,name,owned,gear:resolved,blocked}
 })
}
