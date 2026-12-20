import {catalogKinds,parseCatalog,type Catalog} from './catalog'

export type CatalogV2=Extract<Catalog,{catalog_schema_version:2}>
export type Source=Catalog['sources'][number]
export type CatalogEntity=Catalog['entities'][number]
const MAX_BYTES=5*1024*1024
export const blankCatalog=():CatalogV2=>({catalog_schema_version:2,dataset_version:'draft-1',sources:[],entities:[],relations:[],upgrade_templates:[]})
export function asV2(c:Catalog):CatalogV2{return c.catalog_schema_version===2?c:{...c,catalog_schema_version:2,upgrade_templates:[]}}
export function checked(c:CatalogV2):CatalogV2{return asV2(parseCatalog(JSON.stringify(c)))}
const normalized=(s:string)=>s.trim().normalize('NFKC').toLocaleLowerCase('en-US').replace(/\s+/g,' ')
const nameKey=(e:CatalogEntity)=>e.kind+':'+normalized(e.original_name)
const duplicateNames=(c:CatalogV2)=>{const seen=new Map<string,string>();return c.entities.flatMap(e=>{const k=nameKey(e),old=seen.get(k);seen.set(k,e.id);return old&&old!==e.id?[k]:[]})}
export function assertNames(c:CatalogV2){if(duplicateNames(c).length)throw Error('DUPLICATE_NAME');return c}
const canonical=(value:unknown):string=>Array.isArray(value)?'['+value.map(canonical).join(',')+']':value!==null&&typeof value==='object'?'{'+Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>JSON.stringify(k)+':'+canonical(v)).join(',')+'}':JSON.stringify(value)
function combine<T extends {id:string}>(base:T[],incoming:T[],label:string){
 const map=new Map(base.map(x=>[x.id,x]));let added=0,skipped=0
 for(const entry of incoming){const old=map.get(entry.id);if(old){if(canonical(old)!==canonical(entry))throw Error('CONFLICT '+label+': '+entry.id);skipped++}else{map.set(entry.id,entry);added++}}
 return {items:[...map.values()],added,skipped}
}
// Merge never silently changes an ID, source assertion, relation, or upgrade cost.
export function mergeCatalog(base:CatalogV2,incoming:Catalog){
 const data=asV2(incoming),sources=combine(base.sources,data.sources,'source'),entities=combine(base.entities,data.entities,'entity'),relations=combine(base.relations,data.relations,'relation'),templates=combine(base.upgrade_templates,data.upgrade_templates,'template')
 const catalog=assertNames(checked({...base,sources:sources.items,entities:entities.items,relations:relations.items,upgrade_templates:templates.items}))
 return {catalog,added:[sources,entities,relations,templates].reduce((n,r)=>n+r.added,0),skipped:[sources,entities,relations,templates].reduce((n,r)=>n+r.skipped,0)}
}
export function replaceCatalog(raw:string){return assertNames(asV2(parseCatalog(raw)))}
export function saveSource(c:CatalogV2,source:Source){
 const exists=c.sources.some(s=>s.id===source.id)
 return checked({...c,sources:exists?c.sources.map(s=>s.id===source.id?source:s):[...c.sources,source]})
}
export function saveEntity(c:CatalogV2,entity:CatalogEntity){
 const exists=c.entities.some(e=>e.id===entity.id)
 const old=c.entities.find(e=>e.id===entity.id)
 if(old&&old.kind!==entity.kind)throw Error('KIND_LOCKED')
 return assertNames(checked({...c,entities:exists?c.entities.map(e=>e.id===entity.id?entity:e):[...c.entities,entity]}))
}
// RFC-style field handling with CRLF, BOM, newlines within quoted cells and escaped quotes.
export function parseDelimited(raw:string,delimiter:','|'\t'){
 if(new Blob([raw]).size>MAX_BYTES)throw Error('INPUT_TOO_LARGE')
 const text=raw.replace(/^\uFEFF/,''),rows:string[][]=[];let row:string[]=[],field='',quoted=false,closed=false
 const endField=()=>{row.push(field);field='';closed=false}
 const endRow=()=>{endField();if(row.some(s=>s.trim()))rows.push(row);row=[];if(rows.length>10001)throw Error('TOO_MANY_ROWS')}
 for(let i=0;i<text.length;i++){
  const c=text[i]
  if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else{quoted=false;closed=true}}else field+=c;continue}
  if(c===delimiter){endField();continue}
  if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;endRow();continue}
  if(closed)throw Error('INVALID_QUOTE')
  if(c==='"'){if(field)throw Error('INVALID_QUOTE');quoted=true;continue}
  field+=c
 }
 if(quoted)throw Error('UNCLOSED_QUOTE')
 if(field||row.length||closed)endRow()
 return rows
}
export function stableId(kind:string,name:string){
 const n=normalized(name)
 const slug=n.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90)
 // Stable across imports (not across a rename). Preserve old IDs when editing.
 let hash=2166136261;for(const c of n){hash=Math.imul(hash^c.codePointAt(0)!,16777619)>>>0}
 return kind+':'+(slug||'entry')+'-'+hash.toString(16).padStart(8,'0')
}
export function importRows(base:CatalogV2,raw:string,delimiter:','|'\t',sourceId:string){
 if(!base.sources.some(s=>s.id===sourceId))throw Error('SOURCE_REQUIRED')
 const [header,...rows]=parseDelimited(raw,delimiter)
 if(!header||!rows.length)throw Error('NO_ROWS')
 const heads=header.map(v=>v.trim().toLowerCase())
 if(new Set(heads).size!==heads.length||!heads.includes('kind')||!heads.includes('name')||heads.some(h=>!['kind','name','id','aliases'].includes(h)))throw Error('INVALID_HEADER')
 const at=(r:string[],key:string)=>r[heads.indexOf(key)]?.trim()??''
 const entities:CatalogEntity[]=rows.map((r,i)=>{
   if(r.length!==header.length)throw Error('COLUMN_COUNT row '+(i+2))
   const kind=at(r,'kind'),name=at(r,'name')
   if(!catalogKinds.includes(kind as CatalogEntity['kind'])||!name)throw Error('INVALID_ROW '+(i+2))
   const existing=base.entities.find(e=>e.kind===kind&&normalized(e.original_name)===normalized(name))
   // Repeated imports may reference an existing stable ID, but must not relabel it.
   const id=at(r,'id')||existing?.id||stableId(kind,name)
   const aliases=at(r,'aliases').split('|').map(s=>s.trim()).filter(Boolean)
   return {id,kind:kind as CatalogEntity['kind'],original_name:name,aliases,description:null,source_id:sourceId,verification_status:'unverified'}
 })
 const distinct=combine([],entities,'batch entity')
 const result=mergeCatalog(base,checked({...blankCatalog(),sources:base.sources,entities:distinct.items}))
 return {...result,skipped:result.skipped-base.sources.length+distinct.skipped}
}
export function publicBlockers(c:CatalogV2){
 const blockers:string[]=[]
 if(!c.entities.length)blockers.push('EMPTY')
 if(duplicateNames(c).length)blockers.push('DUPLICATE_NAME')
 const permission=c.sources.filter(s=>s.redistribution_status!=='permitted').length
 if(permission)blockers.push('SOURCE_RIGHTS '+permission)
 const assertions=[...c.sources,...c.entities,...c.relations,...c.upgrade_templates]
 const unverified=assertions.filter(a=>a.verification_status!=='verified').length
 if(unverified)blockers.push('NOT_VERIFIED '+unverified)
 if(c.upgrade_templates.some(t=>t.steps.some(s=>!s.costs_complete||s.costs.some(k=>k.quantity===null))))blockers.push('INCOMPLETE_UPGRADE_COSTS')
 return blockers
}
export function serializeCatalog(c:CatalogV2,version:string,publicCandidate=false){
 const output=assertNames(checked({...c,dataset_version:version}))
 if(publicCandidate&&publicBlockers(output).length)throw Error('PUBLIC_EXPORT_BLOCKED')
 const text=JSON.stringify(output,null,2)
 if(new Blob([text]).size>MAX_BYTES)throw Error('CATALOG_TOO_LARGE')
 return text
}
export function coverage(c:CatalogV2){return catalogKinds.map(kind=>({kind,total:c.entities.filter(e=>e.kind===kind).length,verified:c.entities.filter(e=>e.kind===kind&&e.verification_status==='verified').length}))}
