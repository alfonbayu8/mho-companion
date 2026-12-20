import type {Catalog} from './catalog'
// Stable comparison: parsed JSON key order should not cause false edits.
export function canonicalCatalog(value:unknown):string{
 if(Array.isArray(value))return '['+value.map(canonicalCatalog).join(',')+']'
 if(value!==null&&typeof value==='object')return '{'+Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>JSON.stringify(k)+':'+canonicalCatalog(v)).join(',')+'}'
 return JSON.stringify(value)
}
export const sameCatalog=(a:Catalog|null,b:Catalog|null)=>canonicalCatalog(a)===canonicalCatalog(b)
const templates=(c:Catalog|null)=>c&&c.catalog_schema_version!==1?c.upgrade_templates:[]
const schedules=(c:Catalog|null)=>c?.catalog_schema_version===3?c.event_schedules:[]
function changes<T extends {id:string}>(a:T[],b:T[]){
 const before=new Map(a.map(v=>[v.id,v])),after=new Map(b.map(v=>[v.id,v]))
 return {added:b.filter(v=>!before.has(v.id)).length,removed:a.filter(v=>!after.has(v.id)).length,changed:b.filter(v=>before.has(v.id)&&canonicalCatalog(before.get(v.id))!==canonicalCatalog(v)).length}
}
export function catalogDiff(before:Catalog|null,after:Catalog){
 const a=new Map((before?.entities??[]).map(e=>[e.id,e.kind])),b=new Set(after.entities.map(e=>e.id))
 const kindChanges=after.entities.filter(e=>a.has(e.id)&&a.get(e.id)!==e.kind).map(e=>e.id)
 const removedIds=[...a.keys()].filter(id=>!b.has(id))
 return {entities:changes(before?.entities??[],after.entities),sources:changes(before?.sources??[],after.sources),relations:changes(before?.relations??[],after.relations),templates:changes(templates(before),templates(after)),events:changes(schedules(before),schedules(after)),kindChanges,removedIds}
}
