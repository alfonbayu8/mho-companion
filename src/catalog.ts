import { z } from 'zod'
const key=z.string().min(1).max(120).regex(/^[a-zA-Z0-9][a-zA-Z0-9:._-]*$/)
const label=z.string().trim().min(1).max(160)
const nullableLabel=label.nullable()
export const catalogReferenceSchema=z.object({id:key,dataset_version:label}).strict()
const verification=z.enum(['verified','unverified','conflicting','deprecated','user_provided'])
export const catalogKinds=['monster','character','weapon','equipment','material','currency','item','visage','buddy','skill','location','upgrade','farming','event','shop'] as const
const source=z.object({id:key,title:label,url:z.string().url().refine(s=>/^https:\/\//i.test(s)).nullable(),observed_at:z.string().datetime(),patch:nullableLabel,region:nullableLabel,redistribution_status:z.enum(['permitted','unknown','restricted']),verification_status:verification}).strict()
const entity=z.object({id:key,kind:z.enum(catalogKinds),original_name:label,aliases:z.array(label).max(20),description:z.string().max(2000).nullable(),source_id:key,verification_status:verification}).strict()
const relation=z.object({id:key,from_entity_id:key,to_entity_id:key,relation_type:label,source_id:key,verification_status:verification}).strict()
const templateCost=z.object({resource_id:key,quantity:z.number().int().min(0).max(100_000_000).nullable()}).strict()
const templateStage=z.object({stage:z.number().int().min(1).max(100),costs_complete:z.boolean(),costs:z.array(templateCost).max(100)}).strict()
export const templateSchema=z.object({id:key,name:label,subject_id:key,source_id:key,verification_status:verification,from_stage:z.number().int().min(0).max(99),steps:z.array(templateStage).min(1).max(100)}).strict().superRefine((t,ctx)=>{
  if(t.steps.some((s,i)=>s.stage!==t.from_stage+i+1||s.costs_complete&&s.costs.some(c=>c.quantity===null)||new Set(s.costs.map(c=>c.resource_id)).size!==s.costs.length)||t.steps.reduce((n,s)=>n+s.costs.length,0)>100)ctx.addIssue({code:'custom',message:'INVALID_TEMPLATE_STAGES'})
})
export type UpgradeTemplate=z.infer<typeof templateSchema>
const base=z.object({catalog_schema_version:z.literal(1),dataset_version:label,sources:z.array(source).max(1000),entities:z.array(entity).max(10000),relations:z.array(relation).max(30000)}).strict()
export const eventTypes=['season','event','banner','shop','maintenance','other'] as const
const instant=z.string().datetime().refine(s=>Number.isFinite(Date.parse(s))).nullable()
const eventReward=z.object({resource_id:key,quantity:z.number().int().min(0).max(100_000_000).nullable()}).strict()
const deadline=z.object({currency_id:key,expires_at:instant}).strict()
export const catalogEventSchema=z.object({id:key,event_id:key,type:z.enum(eventTypes),region:nullableLabel,starts_at:instant,ends_at:instant,source_id:key,verification_status:verification,notes:z.string().max(1000),rewards:z.array(eventReward).max(100),currency_deadlines:z.array(deadline).max(100)}).strict().superRefine((v,ctx)=>{
 if(v.starts_at&&v.ends_at&&Date.parse(v.starts_at)>=Date.parse(v.ends_at)||new Set(v.rewards.map(r=>r.resource_id)).size!==v.rewards.length||new Set(v.currency_deadlines.map(r=>r.currency_id)).size!==v.currency_deadlines.length)ctx.addIssue({code:'custom',message:'INVALID_EVENT_RANGE_OR_DUPLICATE'})
})
export type CatalogEvent=z.infer<typeof catalogEventSchema>
const v2=base.extend({catalog_schema_version:z.literal(2),upgrade_templates:z.array(templateSchema).max(1000)})
const v3=v2.extend({catalog_schema_version:z.literal(3),event_schedules:z.array(catalogEventSchema).max(3000)})
export const catalogSchema=z.discriminatedUnion('catalog_schema_version',[base,v2,v3]).superRefine((c,ctx)=>{
  const ids=(xs:{id:string}[])=>new Set(xs.map(x=>x.id))
  const s=ids(c.sources),e=ids(c.entities),r=ids(c.relations),map=new Map(c.entities.map(x=>[x.id,x.kind]))
  const invalidTemplates=c.catalog_schema_version!==1&&(ids(c.upgrade_templates).size!==c.upgrade_templates.length||c.upgrade_templates.some(t=>!e.has(t.subject_id)||!s.has(t.source_id)||t.steps.some(st=>st.costs.some(cost=>!['currency','material','item'].includes(map.get(cost.resource_id)??'')))))
  const invalidEvents=c.catalog_schema_version===3&&(ids(c.event_schedules).size!==c.event_schedules.length||c.event_schedules.some(v=>map.get(v.event_id)!=='event'||!s.has(v.source_id)||v.rewards.some(r=>!['currency','material','item'].includes(map.get(r.resource_id)??''))||v.currency_deadlines.some(r=>map.get(r.currency_id)!=='currency')))
  if(invalidEvents||invalidTemplates||s.size!==c.sources.length||e.size!==c.entities.length||r.size!==c.relations.length||c.entities.some(x=>!s.has(x.source_id))||c.relations.some(x=>!s.has(x.source_id)||!e.has(x.from_entity_id)||!e.has(x.to_entity_id)))ctx.addIssue({code:'custom',message:'INVALID_CATALOG_REFERENCE'})
})
export type Catalog=z.infer<typeof catalogSchema>
export function parseCatalog(input:string):Catalog{
  if(new Blob([input]).size>5*1024*1024)throw Error('CATALOG_TOO_LARGE')
  return catalogSchema.parse(JSON.parse(input))
}
