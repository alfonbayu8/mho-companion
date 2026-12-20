import type {Catalog,UpgradeTemplate} from './catalog'
import type {Entity} from './storage'
type ResourceRef=Pick<Entity,'id'|'kind'|'catalog_ref'>
export function templateRange(t:UpgradeTemplate,from:number,to:number){
 return Number.isInteger(from)&&Number.isInteger(to)&&from>=t.from_stage&&to<=t.steps.at(-1)!.stage&&to>from
}
export function templateRequirements(t:UpgradeTemplate,catalog:Catalog,resources:readonly ResourceRef[],from:number,to:number){
 if(!templateRange(t,from,to))return null
 const entries=new Map(catalog.entities.map(e=>[e.id,e])),linked=new Map(resources.filter(r=>r.catalog_ref).map(r=>[r.catalog_ref!.id,r]))
 const ids=[...new Set(t.steps.filter(s=>s.stage>from&&s.stage<=to).flatMap(s=>s.costs.map(c=>c.resource_id)))]
 return ids.map(id=>{const entry=entries.get(id)!,resource=linked.get(id);return {entry,linked:resource?.kind===entry.kind?resource:undefined}})
}
export function templatesForEntry(catalog:Catalog,id:string){
 if(catalog.catalog_schema_version===1)return []
 return catalog.upgrade_templates.flatMap(t=>{
  const subject=t.subject_id===id,stages=t.steps.filter(s=>s.costs.some(c=>c.resource_id===id)).map(s=>s.stage)
  return subject||stages.length?[{template:t,subject,stages}]:[]
 })
}
export function templatePath(id:string,from?:number,to?:number){
 const p=new URLSearchParams({template:id})
 if(Number.isInteger(from)&&Number.isInteger(to)){p.set('from',String(from));p.set('to',String(to))}
 return '/planner/upgrades?'+p.toString()
}
export function catalogResourcePath(id:string,template:string,from:number,to:number){
 return '/database?'+new URLSearchParams({entry:id,returnTemplate:template,from:String(from),to:String(to)}).toString()
}
export function templateRangeFromParams(t:UpgradeTemplate,params:URLSearchParams){
 const numeric=(v:string|null)=>v!==null&&/^\d+$/.test(v)?Number(v):NaN
 const from=numeric(params.get('from')),to=numeric(params.get('to'))
 return templateRange(t,from,to)?{from,to}:{from:t.from_stage,to:t.steps.at(-1)!.stage}
}
