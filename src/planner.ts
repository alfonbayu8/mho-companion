import { z } from 'zod'
const quantity=z.number().int().min(0).max(100_000_000)
const stage=z.number().int().min(0).max(100)
export const targetInputSchema=z.object({
  name:z.string().trim().min(1).max(100),
  from_stage:stage,to_stage:stage,
  multiplier:z.number().int().min(1).max(100),
  priority:z.number().int().min(1).max(10000),
  status:z.enum(['active','done']),
  costs_complete:z.boolean(),
  costs:z.array(z.object({stage,entity_id:z.string().uuid(),quantity:quantity.nullable()}).strict()).max(100),
  notes:z.string().max(300)
}).strict().superRefine((t,ctx)=>{
  if(t.from_stage>=t.to_stage||t.costs.some(c=>c.stage<=t.from_stage||c.stage>t.to_stage))ctx.addIssue({code:'custom',message:'INVALID_STAGE'})
  if(t.costs_complete&&t.costs.some(c=>c.quantity===null))ctx.addIssue({code:'custom',message:'UNKNOWN_COST'})
})
export type TargetInput=z.infer<typeof targetInputSchema>
export const targetSchema=z.object({
  id:z.string().uuid(),profile_id:z.string().uuid(),created_at:z.string().datetime(),
  ...targetInputSchema.shape
}).strict().superRefine((t,ctx)=>{
  if(!targetInputSchema.safeParse(Object.fromEntries(Object.keys(targetInputSchema.shape).map(k=>[k,t[k as keyof typeof t]]))).success)
    ctx.addIssue({code:'custom',message:'INVALID_TARGET'})
})
export type Target=z.infer<typeof targetSchema>
export function allocateTargets(targets:Target[],balances:{entity_id:string;quantity:number}[]){
  const remaining=new Map(balances.map(b=>[b.entity_id,b.quantity]))
  let priorIncomplete=false
  return targets.filter(t=>t.status==='active').sort((a,b)=>a.priority-b.priority||a.created_at.localeCompare(b.created_at)||a.id.localeCompare(b.id)).map(t=>{
    const totals=new Map<string,{needed:number;unknown:boolean}>()
    for(const c of t.costs){
      const row=totals.get(c.entity_id)??{needed:0,unknown:false}
      row.needed+=(c.quantity??0)*t.multiplier
      row.unknown ||= c.quantity===null
      totals.set(c.entity_id,row)
    }
    const rows=[...totals].map(([entity_id,r])=>{
      const available=remaining.get(entity_id)
      const allocated=available===undefined?null:Math.min(available,r.needed)
      if(available!==undefined)remaining.set(entity_id,available-(allocated??0))
      return {entity_id,...r,available:available??null,allocated,deficit:available===undefined?null:r.needed-(allocated??0)}
    })
    const uncertain=priorIncomplete||!t.costs_complete||rows.some(r=>r.unknown||r.available===null)
    priorIncomplete ||= !t.costs_complete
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
