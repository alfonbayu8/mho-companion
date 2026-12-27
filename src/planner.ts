import { z } from 'zod'
import {gearRecipeRefSchema,progressionRecipeRefSchema} from './recipeRef'
import type { UpgradeTemplate } from './catalog'
const quantity=z.number().int().min(0).max(100_000_000)
const stage=z.number().int().min(0).max(100)
export const targetUrgency=z.enum(['high','normal','low'])
const wikiRefSchema=z.object({recipe_version:z.string().max(160),season:z.enum(['S0','S1']).nullable(),gear_ref:gearRecipeRefSchema.optional(),progression_ref:progressionRecipeRefSchema.optional(),stages:z.array(z.object({label:z.string().max(160),complete:z.boolean(),evidence:z.enum(['observed','candidate','conflicting']),source:z.string().max(500).optional()})).min(1).max(100)}).strict()
const urgencyOrder={high:0,normal:1,low:2}
export const targetInputSchema=z.object({
  name:z.string().trim().min(1).max(100),
  from_stage:stage,to_stage:stage,
  multiplier:z.number().int().min(1).max(100),
  priority:z.number().int().min(1).max(10000),urgency:targetUrgency.optional(),wiki_ref:wikiRefSchema.optional(),
  status:z.enum(['active','paused','cancelled','done']),
  progress_stage:stage.optional(),
  costs_complete:z.boolean(),
  costs:z.array(z.object({stage,entity_id:z.string().uuid(),quantity:quantity.nullable()}).strict()).max(100),
  notes:z.string().max(300),
  template_ref:z.object({id:z.string().max(120),dataset_version:z.string().max(160),source_id:z.string().max(120)}).strict().optional()
}).strict().superRefine((t,ctx)=>{
  if(t.progress_stage!==undefined&&(t.progress_stage<t.from_stage||t.progress_stage>t.to_stage)||t.from_stage>=t.to_stage||t.costs.some(c=>c.stage<=t.from_stage||c.stage>t.to_stage))ctx.addIssue({code:'custom',message:'INVALID_STAGE'})
  if(t.costs_complete&&t.costs.some(c=>c.quantity===null))ctx.addIssue({code:'custom',message:'UNKNOWN_COST'})
})
export type TargetInput=z.infer<typeof targetInputSchema>
export const reservationSchema=z.object({entity_id:z.string().uuid(),quantity:z.number().int().min(1).max(1_000_000_000_000)}).strict()
export type Reservation=z.infer<typeof reservationSchema>
const progressEvent=z.object({at:z.string().datetime(),from:stage,to:stage,done:z.boolean(),consumption:z.array(z.object({name:z.string().max(100),quantity:quantity.positive()})).max(100)}).strict()
export const buildOriginSchema=z.object({build_id:z.string().uuid().nullable(),slot_id:z.string().uuid().nullable(),owned_id:z.string().uuid().nullable(),gear_id:z.string().max(160),build_name:z.string().max(100),slot_label:z.string().max(100)}).strict()
export const targetSchema=z.object({
  id:z.string().uuid(),profile_id:z.string().uuid(),created_at:z.string().datetime(),
  ...targetInputSchema.shape,build_origin:buildOriginSchema.optional(),manual_reservations:z.array(reservationSchema).max(100).optional(),progress_history:z.array(progressEvent).max(101).optional()
}).strict().superRefine((t,ctx)=>{
  if(!targetInputSchema.safeParse(Object.fromEntries(Object.keys(targetInputSchema.shape).map(k=>[k,t[k as keyof typeof t]]))).success)
    ctx.addIssue({code:'custom',message:'INVALID_TARGET'})
  const reservations=t.manual_reservations??[]
  if(new Set(reservations.map(r=>r.entity_id)).size!==reservations.length||reservations.some(r=>!t.costs.some(c=>c.entity_id===r.entity_id))||t.status!=='active'&&reservations.length||JSON.stringify(trimReservations(t)??[])!==JSON.stringify(reservations))ctx.addIssue({code:'custom',message:'INVALID_RESERVATION'})
})
export type Target=z.infer<typeof targetSchema>
export const targetProgress=(t:Target)=>t.progress_stage??(t.status==='done'?t.to_stage:t.from_stage)
export function remainingCosts(t:Target){return t.costs.filter(c=>c.stage>targetProgress(t))}
export function remainingTotals(t:Target){
 const totals=new Map<string,{needed:number;unknown:boolean}>()
 for(const c of remainingCosts(t)){
  const row=totals.get(c.entity_id)??{needed:0,unknown:false}
  row.needed+=(c.quantity??0)*t.multiplier;row.unknown ||= c.quantity===null
  totals.set(c.entity_id,row)
 }
 return totals
}
export function trimReservations(t:Target):Reservation[]|undefined{
 if(!t.manual_reservations)return undefined
 if(t.status!=='active')return []
 const totals=remainingTotals(t)
 return t.manual_reservations.flatMap(r=>{const need=totals.get(r.entity_id);return need&&!need.unknown&&need.needed>0?[{...r,quantity:Math.min(r.quantity,need.needed)}]:[]})
}
export function allocateTargets(targets:Target[],balances:{entity_id:string;quantity:number}[]){
  const remaining=new Map(balances.map(b=>[b.entity_id,b.quantity]))
  const active=targets.filter(t=>t.status==='active').sort((a,b)=>urgencyOrder[a.urgency??'normal']-urgencyOrder[b.urgency??'normal']||a.priority-b.priority||a.created_at.localeCompare(b.created_at)||a.id.localeCompare(b.id))
  const reserved=new Map<string,Map<string,{requested:number;quantity:number|null}>>()
  // Explicit reservations have first claim, then unreserved stock follows normal priority.
  // If stock has decreased, priority determines which reservations can still be honored.
  for(const t of active){
    const rows=new Map<string,{requested:number;quantity:number|null}>()
    for(const r of trimReservations(t)??[]){
      const stock=remaining.get(r.entity_id),quantity=stock===undefined?null:Math.min(stock,r.quantity)
      if(stock!==undefined)remaining.set(r.entity_id,stock-(quantity??0))
      rows.set(r.entity_id,{requested:r.quantity,quantity})
    }
    reserved.set(t.id,rows)
  }
  let priorIncomplete=false
  return active.map(t=>{
    const rows=[...remainingTotals(t)].map(([entity_id,r])=>{
      const free=remaining.get(entity_id),manual=reserved.get(t.id)?.get(entity_id),held=manual?.quantity??0
      const available=free===undefined?undefined:free+held
      const extra=free===undefined?null:Math.min(free,Math.max(0,r.needed-held)),allocated=extra===null?null:held+extra
      if(free!==undefined)remaining.set(entity_id,free-(extra??0))
      return {entity_id,...r,available:available??null,allocated,deficit:allocated===null?null:r.needed-allocated,...(manual?{manual_requested:manual.requested,manual_reserved:manual.quantity,manual_shortfall:manual.quantity===null||manual.quantity<manual.requested}:{})}
    })
    const finished=targetProgress(t)===t.to_stage
    const uncertain=!finished&&(priorIncomplete||!t.costs_complete||rows.some(r=>r.unknown||r.available===null))
    priorIncomplete ||= !finished&&!t.costs_complete
    const state=rows.some(r=>r.deficit!==null&&r.deficit>0)?'missing':uncertain?'unknown':'ready'
    return {target:t,rows,uncertain,state} as const
  })
}

// Bound: 100M × 100 units × 100 rows × 1000 targets <= 1e15.
export function summarizeQueue(queue:ReturnType<typeof allocateTargets>){
  const totals=new Map<string,{needed:number;allocated:number|null;deficit:number|null;unknown:boolean}>()
  for(const entry of queue)for(const r of entry.rows){
    const total=totals.get(r.entity_id)??{needed:0,allocated:0,deficit:0,unknown:false}
    total.needed+=r.needed
    total.allocated=total.allocated===null||r.allocated===null?null:total.allocated+r.allocated
    total.deficit=total.deficit===null||r.deficit===null?null:total.deficit+r.deficit
    total.unknown ||= entry.uncertain
    totals.set(r.entity_id,total)
  }
  return [...totals].map(([entity_id,total])=>({entity_id,...total}))
}

export const stateLabel=(state:string,L:(id:string,en:string)=>string)=>state==='ready'?L('Siap (biaya manual)','Ready (manual costs)'):state==='missing'?L('Kurang bahan','Missing resources'):L('Data belum lengkap','Incomplete data')

export function draftFromTemplate(t:UpgradeTemplate,version:string,resources:{id:string;catalog_ref?:{id:string}}[],from:number,to:number,priority:number):TargetInput{
  if(!Number.isInteger(from)||!Number.isInteger(to)||from<t.from_stage||to>t.steps.at(-1)!.stage||to<=from)throw Error('INVALID_TEMPLATE_RANGE')
  const lookup=new Map(resources.filter(r=>r.catalog_ref).map(r=>[r.catalog_ref!.id,r.id]))
  const costs=t.steps.filter(s=>s.stage>from&&s.stage<=to).flatMap(s=>s.costs.map(c=>{
    const entity_id=lookup.get(c.resource_id)
    if(!entity_id)throw Error('UNLINKED_RESOURCE:'+c.resource_id)
    return {stage:s.stage,entity_id,quantity:c.quantity}
  }))
  // A catalog's completeness or verification assertion never substitutes for personal review.
  return targetInputSchema.parse({name:t.name.slice(0,100),from_stage:from,to_stage:to,multiplier:1,priority,status:'active',costs_complete:false,costs,notes:'Template '+t.verification_status+'; verify stages and amounts in-game before marking complete.',template_ref:{id:t.id,dataset_version:version,source_id:t.source_id}})
}
