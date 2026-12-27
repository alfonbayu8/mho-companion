import {gearPlan,resourceKey,type Plan,type GearSeason} from './wikiEngine'
import type {Target} from './planner'
import type {Entity} from './storage'
import type {WikiGear} from './wikiDataset'
export const currentGearSeason:GearSeason='S1'
export type CostChange={stage:number;name:string;before:number|null|undefined;after:number|null|undefined}
export function compareGearRecipe(target:Target,entities:readonly Entity[],gear:readonly WikiGear[]):{state:'untracked'|'historical'|'missing'|'changed'|'same';changes:CostChange[]}{
 const ref=target.wiki_ref
 if(!ref)return {state:'untracked',changes:[]}
 if(ref.season&&ref.season!==currentGearSeason)return {state:'historical',changes:[]}
 if(!ref.gear_ref||!ref.season)return {state:'untracked',changes:[]}
 const row=gear.find(g=>g.id===ref.gear_ref?.id&&g.type===ref.gear_ref?.type)
 if(!row)return {state:'missing',changes:[]}
 let plan:Plan
 try{plan=gearPlan(row,ref.gear_ref.from,ref.gear_ref.to,ref.season)}catch{return {state:'missing',changes:[]}}
 const byId=new Map(entities.map(e=>[e.id,e]))
 type Entry={stage:number;name:string;quantity:number|null}
 const before=new Map<string,Entry>(),after=new Map<string,Entry>()
 const add=(map:Map<string,Entry>,stage:number,name:string,kind:Entity['kind'],quantity:number|null)=>{
  const key=stage+'|'+resourceKey({name,kind}),prior=map.get(key)
  map.set(key,{stage,name,quantity:prior?.quantity===null||quantity===null?null:(prior?.quantity??0)+quantity})
 }
 for(const row of target.costs){const e=byId.get(row.entity_id);if(!e)return {state:'missing',changes:[]};add(before,row.stage,e.original_name,e.kind,row.quantity)}
 plan.steps.forEach((s,i)=>s.costs.forEach(c=>add(after,i+1,c.name,c.kind,c.quantity)))
 const changes:CostChange[]=[]
 for(const key of new Set([...before.keys(),...after.keys()])){
  const a=before.get(key),b=after.get(key)
  if(a?.quantity!==b?.quantity)changes.push({stage:(a??b)!.stage,name:(a??b)!.name,before:a?.quantity,after:b?.quantity})
 }
 const metadataChanged=ref.stages.length!==plan.steps.length||ref.stages.some((s,i)=>s.label!==plan.steps[i]?.label||s.complete!==plan.steps[i]?.complete||s.evidence!==plan.steps[i]?.evidence||s.source!==plan.steps[i]?.source)
 return {state:changes.length||metadataChanged||target.from_stage!==0||target.to_stage!==plan.steps.length?'changed':'same',changes}
}
