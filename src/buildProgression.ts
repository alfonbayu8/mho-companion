import type {Build,Hunter} from './hunter'
import type {Target} from './planner'
import {slotItem,progressionKey,type ProgressionKind} from './buildProgressionIdentity'
import {apexCandidates} from './referenceGearAudit'
import {s1ApexCandidates} from './season1Reference'
import {apexPlan,exactProgressionPlan,visagePlans,type GearSeason,type ProgressEndpoint} from './wikiEngine'
import type {Quality} from './wikiData'
const normalized=(s:string)=>s.trim().normalize('NFKC').toLowerCase()
export function progressionRows(build:Build,hunter:Hunter,targets:Target[]){
 return build.slots.flatMap(slot=>{
  const item=slotItem(slot,hunter);if(!item)return []
  const apex0=slot.kind==='weapon'&&apexCandidates.find(a=>normalized(a.name)===normalized(item.name))
  const apex1=slot.kind==='weapon'&&s1ApexCandidates.find(a=>normalized(a.name)===normalized(item.name))
  const kind:ProgressionKind|undefined=apex0||apex1?'apex':slot.kind==='character'||slot.kind==='buddy'||slot.kind==='visage'?slot.kind:undefined
  if(!kind)return []
  const name=apex0?apex0.name:apex1?apex1.name:item.name,key=progressionKey(kind,item.name)
  const blocked=targets.find(t=>['active','paused'].includes(t.status)&&t.build_origin&&(t.build_origin.build_id===build.id&&t.build_origin.slot_id===slot.id||item.owned&&t.build_origin.owned_id===item.owned.id||!item.owned&&t.build_origin.owned_id===null&&t.build_origin.gear_id===key))
  return [{slot,item,kind,name,key,season:(apex1?'S1':apex0?'S0':undefined) as GearSeason|undefined,blocked}]
 })
}
export type ProgressionRow=ReturnType<typeof progressionRows>[number]
export type ProgressionInput=
 |{kind:'character'|'buddy';from:ProgressEndpoint;to:ProgressEndpoint}
 |{kind:'visage';quality:Quality;level:number;target:number;xp:number;sketched:number;sketchTarget:number}
 |{kind:'apex';current:number;target:number;awakened:number;desiredAwakening:number}
export function progressionDraft(row:ProgressionRow,input:ProgressionInput){
 if(row.kind!==input.kind||row.blocked)throw Error('INVALID_BUILD_SLOT')
 const actual=input.kind==='apex'?row.item.owned?.rarity:row.item.owned?.level
 const from=input.kind==='apex'?input.current:input.kind==='visage'?input.level:input.from.level
 if(actual!=null&&actual!==from)throw Error('ACTUAL_PROGRESS_MISMATCH')
 const plan=input.kind==='apex'?apexPlan(row.name,input.current,input.target,input.awakened,input.desiredAwakening,0,0,row.season):
 input.kind==='visage'?visagePlans([{name:row.name,quality:input.quality,level:input.level,target:input.target,xp:input.xp,sketched:input.sketched,sketch:true,sketchTarget:input.sketchTarget,reshuffle:0}],'Rough Pigment',{})[0]:
 exactProgressionPlan(row.name,input.kind,input.from,input.to,'Dewberry')
 if(!plan?.steps.length)throw Error('EMPTY_PLAN')
 return {...plan,name:plan.name.slice(0,100)}
}
