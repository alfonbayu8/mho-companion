import {catalogKinds,parseCatalog,type Catalog,type CatalogEvent,type UpgradeTemplate} from './catalog'

export type CatalogV3=Extract<Catalog,{catalog_schema_version:3}>
export type Source=Catalog['sources'][number]
export type CatalogEntity=Catalog['entities'][number]
const MAX_BYTES=5*1024*1024
export const blankCatalog=():CatalogV3=>({catalog_schema_version:3,dataset_version:'draft-1',sources:[],entities:[],relations:[],upgrade_templates:[],event_schedules:[]})
export function asV3(c:Catalog):CatalogV3{return c.catalog_schema_version===3?c:c.catalog_schema_version===2?{...c,catalog_schema_version:3,event_schedules:[]}:{...c,catalog_schema_version:3,upgrade_templates:[],event_schedules:[]}}
export function checked(c:CatalogV3):CatalogV3{return asV3(parseCatalog(JSON.stringify(c)))}
const normalized=(s:string)=>s.trim().normalize('NFKC').toLocaleLowerCase('en-US').replace(/\s+/g,' ')
const nameKey=(e:CatalogEntity)=>e.kind+':'+normalized(e.original_name)
const duplicateNames=(c:CatalogV3)=>{const seen=new Map<string,string>();return c.entities.flatMap(e=>{const k=nameKey(e),old=seen.get(k);seen.set(k,e.id);return old&&old!==e.id?[k]:[]})}
function semanticDuplicates(c:CatalogV3){
 const relations=c.relations.map(r=>JSON.stringify([r.from_entity_id,r.to_entity_id,normalized(r.relation_type),r.source_id]))
 const events=c.event_schedules.map(s=>JSON.stringify([s.event_id,normalized(s.region??''),s.starts_at,s.ends_at]))
 return [...(new Set(relations).size!==relations.length?['DUPLICATE_RELATION']:[]),...(new Set(events).size!==events.length?['DUPLICATE_EVENT_WINDOW']:[])]
}
export function assertNames(c:CatalogV3){if(duplicateNames(c).length)throw Error('DUPLICATE_NAME');const duplicates=semanticDuplicates(c);if(duplicates.length)throw Error(duplicates.join(', '));return c}
const canonical=(value:unknown):string=>Array.isArray(value)?'['+value.map(canonical).join(',')+']':value!==null&&typeof value==='object'?'{'+Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>JSON.stringify(k)+':'+canonical(v)).join(',')+'}':JSON.stringify(value)
function combine<T extends {id:string}>(base:T[],incoming:T[],label:string){
 const map=new Map(base.map(x=>[x.id,x]));let added=0,skipped=0
 for(const entry of incoming){const old=map.get(entry.id);if(old){if(canonical(old)!==canonical(entry))throw Error('CONFLICT '+label+': '+entry.id);skipped++}else{map.set(entry.id,entry);added++}}
 return {items:[...map.values()],added,skipped}
}
// Merge never silently changes an ID, source assertion, relation, or upgrade cost.
export function mergeCatalog(base:CatalogV3,incoming:Catalog){
 const data=asV3(incoming),sources=combine(base.sources,data.sources,'source'),entities=combine(base.entities,data.entities,'entity'),relations=combine(base.relations,data.relations,'relation'),templates=combine(base.upgrade_templates,data.upgrade_templates,'template'),events=combine(base.event_schedules,data.event_schedules,'event schedule')
 const catalog=assertNames(checked({...base,sources:sources.items,entities:entities.items,relations:relations.items,upgrade_templates:templates.items,event_schedules:events.items}))
 return {catalog,added:[sources,entities,relations,templates,events].reduce((n,r)=>n+r.added,0),skipped:[sources,entities,relations,templates,events].reduce((n,r)=>n+r.skipped,0)}
}
export function replaceCatalog(raw:string){return assertNames(asV3(parseCatalog(raw)))}
export function saveSource(c:CatalogV3,source:Source){
 const exists=c.sources.some(s=>s.id===source.id)
 return checked({...c,sources:exists?c.sources.map(s=>s.id===source.id?source:s):[...c.sources,source]})
}
export function saveEntity(c:CatalogV3,entity:CatalogEntity){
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
export function importRows(base:CatalogV3,raw:string,delimiter:','|'\t',sourceId:string){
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
export function publicBlockers(c:CatalogV3){
 const blockers:string[]=[]
 if(!c.entities.length)blockers.push('EMPTY')
 if(duplicateNames(c).length)blockers.push('DUPLICATE_NAME')
 blockers.push(...semanticDuplicates(c))
 const permission=c.sources.filter(s=>s.redistribution_status!=='permitted').length
 if(permission)blockers.push('SOURCE_RIGHTS '+permission)
 const assertions=[...c.sources,...c.entities,...c.relations,...c.upgrade_templates,...c.event_schedules]
 const unverified=assertions.filter(a=>a.verification_status!=='verified').length
 if(unverified)blockers.push('NOT_VERIFIED '+unverified)
 if(c.event_schedules.some(v=>v.currency_deadlines.some(d=>d.expires_at===null)||v.rewards.some(r=>r.quantity===null)))blockers.push('INCOMPLETE_EVENT_VALUES')
 if(c.event_schedules.some(v=>v.starts_at===null&&v.ends_at===null))blockers.push('MISSING_EVENT_TIME')
 if(c.upgrade_templates.some(t=>t.steps.some(s=>!s.costs_complete||s.costs.some(k=>k.quantity===null))))blockers.push('INCOMPLETE_UPGRADE_COSTS')
 return blockers
}
export function serializeCatalog(c:CatalogV3,version:string,publicCandidate=false){
 const output=assertNames(checked({...c,dataset_version:version}))
 if(publicCandidate&&publicBlockers(output).length)throw Error('PUBLIC_EXPORT_BLOCKED')
 const text=JSON.stringify(output,null,2)
 if(new Blob([text]).size>MAX_BYTES)throw Error('CATALOG_TOO_LARGE')
 return text
}
export function coverage(c:CatalogV3){return catalogKinds.map(kind=>({kind,total:c.entities.filter(e=>e.kind===kind).length,verified:c.entities.filter(e=>e.kind===kind&&e.verification_status==='verified').length}))}

export type CatalogRelation=Catalog['relations'][number]
export function saveRelation(c:CatalogV3,relation:CatalogRelation){
 const old=c.relations.find(r=>r.id===relation.id)
 if(old&&(old.from_entity_id!==relation.from_entity_id||old.to_entity_id!==relation.to_entity_id))throw Error('RELATION_ENDPOINT_LOCKED')
 if(c.relations.some(r=>r.id!==relation.id&&r.from_entity_id===relation.from_entity_id&&r.to_entity_id===relation.to_entity_id&&normalized(r.relation_type)===normalized(relation.relation_type)&&r.source_id===relation.source_id))throw Error('DUPLICATE_RELATION')
 return checked({...c,relations:old?c.relations.map(r=>r.id===relation.id?relation:r):[...c.relations,relation]})
}
export function saveTemplate(c:CatalogV3,template:UpgradeTemplate){
 const old=c.upgrade_templates.find(t=>t.id===template.id)
 if(old&&old.subject_id!==template.subject_id)throw Error('TEMPLATE_SUBJECT_LOCKED')
 return checked({...c,upgrade_templates:old?c.upgrade_templates.map(t=>t.id===template.id?template:t):[...c.upgrade_templates,template]})
}
export function saveSchedule(c:CatalogV3,schedule:CatalogEvent){
 const old=c.event_schedules.find(e=>e.id===schedule.id)
 if(old&&old.event_id!==schedule.event_id)throw Error('EVENT_SUBJECT_LOCKED')
 if(c.event_schedules.some(e=>e.id!==schedule.id&&e.event_id===schedule.event_id&&normalized(e.region??'')===normalized(schedule.region??'')&&e.starts_at===schedule.starts_at&&e.ends_at===schedule.ends_at))throw Error('DUPLICATE_EVENT_WINDOW')
 return checked({...c,event_schedules:old?c.event_schedules.map(e=>e.id===schedule.id?schedule:e):[...c.event_schedules,schedule]})
}

export type StructuredBatch='entities'|'relations'|'costs'|'events'
export function batchExample(type:StructuredBatch,delimiter:','|'\t'=','){
 const rows:Record<StructuredBatch,string[][]>={
  entities:[['kind','name','id','aliases'],['material','Synthetic Ore','test:ore','Demo Ore'],['currency','Synthetic Coin','test:coin','']],
  relations:[['from_id','to_id','type','id'],['test:weapon','test:ore','requires','test:relation']],
  costs:[['template_id','template_name','subject_id','from_stage','stage','resource_id','quantity','costs_complete'],['test:template','Synthetic upgrade','test:weapon','0','1','test:ore','5','false']],
  events:[['event_id','type','region','starts_at','ends_at','id','notes'],['test:event','event','SEA','2026-12-24T20:00:00Z','','test:schedule','Synthetic only']]
 }
 return rows[type].map(row=>row.join(delimiter)).join('\n')+'\n'
}
export function importStructuredRows(base:CatalogV3,raw:string,delimiter:','|'\t',sourceId:string,type:StructuredBatch){
 if(type==='entities')return importRows(base,raw,delimiter,sourceId)
 if(!base.sources.some(s=>s.id===sourceId))throw Error('SOURCE_REQUIRED')
 const [header,...rows]=parseDelimited(raw,delimiter)
 if(!header||!rows.length)throw Error('NO_ROWS')
 const expected={
  relations:{required:['from_id','to_id','type'],optional:['id']},
  costs:{required:['template_id','template_name','subject_id','from_stage','stage','resource_id','quantity','costs_complete'],optional:[]},
  events:{required:['event_id','type'],optional:['region','starts_at','ends_at','id','notes']}
 }[type]
 const heads=header.map(v=>v.trim().toLowerCase())
 if(new Set(heads).size!==heads.length||expected.required.some(h=>!heads.includes(h))||heads.some(h=>![...expected.required,...expected.optional].includes(h)))throw Error('INVALID_HEADER')
 const fields=(r:string[],i:number)=>{if(r.length!==heads.length)throw Error('COLUMN_COUNT row '+(i+2));return (k:string)=>r[heads.indexOf(k)]?.trim()??''}
 const number=(s:string)=>{if(!/^\d+$/.test(s)||!Number.isSafeInteger(Number(s)))throw Error('INVALID_INTEGER');return Number(s)}
 const batch={...blankCatalog(),sources:base.sources,entities:[...base.entities]}
 // Typed names are explicit (name:kind:Name or new:kind:Name); plain strings remain IDs.
 // A new: reference can create an unverified entry in this very batch, never guess its kind.
 const byId=new Map(batch.entities.map(e=>[e.id,e]))
 const byName=new Map<string,Map<string,CatalogEntity>>()
 const index=(e:CatalogEntity)=>{for(const n of [e.original_name,...e.aliases]){const key=e.kind+':'+normalized(n),group=byName.get(key)??new Map<string,CatalogEntity>();group.set(e.id,e);byName.set(key,group)}}
 batch.entities.forEach(index)
 const resolve=(value:string,allowed?:CatalogEntity['kind'][])=>{
   // IDs already present take precedence over the explicit-name syntax.
   const id=byId.get(value)
   if(id){if(allowed&&!allowed.includes(id.kind))throw Error('WRONG_REFERENCE_KIND '+value);return value}
   const match=/^(name|new):([^:]+):(.+)$/.exec(value)
   if(!match)throw Error('REFERENCE_NOT_FOUND '+value)
   const [,mode,rawKind,rawName]=match,name=rawName.trim(),kind=rawKind as CatalogEntity['kind']
   if(!catalogKinds.includes(kind)||!name||allowed&&!allowed.includes(kind))throw Error('WRONG_REFERENCE_KIND '+value)
   const found=[...(byName.get(kind+':'+normalized(name))?.values()??[])]
   if(found.length>1)throw Error('AMBIGUOUS_REFERENCE '+value)
   if(found.length===1)return found[0].id
   if(mode!=='new')throw Error('REFERENCE_NOT_FOUND '+value)
   const entry:CatalogEntity={id:stableId(kind,name),kind,original_name:name,aliases:[],description:null,source_id:sourceId,verification_status:'unverified'}
   if(byId.has(entry.id))throw Error('ID_COLLISION '+entry.id)
   batch.entities.push(entry);byId.set(entry.id,entry);index(entry)
   return entry.id
 }
 // The batch contains referenced entities/sources only for structural validation. Exclude
 // their identical matches from the summary once merged. New content is always unverified.
 let repeated=0
 if(type==='relations'){
  const relations:CatalogRelation[]=rows.map((r,i)=>{const f=fields(r,i),from=resolve(f('from_id')),to=resolve(f('to_id')),kind=f('type');return {id:f('id')||stableId('relation',JSON.stringify([from,to,kind,sourceId])),from_entity_id:from,to_entity_id:to,relation_type:kind,source_id:sourceId,verification_status:'unverified'}})
  const distinct=combine([],relations,'batch relation');batch.relations=distinct.items;repeated+=distinct.skipped
 }else if(type==='events'){
  const events:CatalogEvent[]=rows.map((r,i)=>{const f=fields(r,i),event=resolve(f('event_id'),['event']),region=f('region')||null,start=f('starts_at')||null,end=f('ends_at')||null;return {id:f('id')||stableId('schedule',JSON.stringify([event,region,start,end])),event_id:event,type:f('type') as CatalogEvent['type'],region,starts_at:start,ends_at:end,notes:f('notes'),source_id:sourceId,verification_status:'unverified',rewards:[],currency_deadlines:[]}})
  const distinct=combine([],events,'batch schedule');batch.event_schedules=distinct.items;repeated+=distinct.skipped
 }else{
  const templates=new Map<string,UpgradeTemplate>(),emptyStages=new Set<string>()
  for(const [i,r] of rows.entries()){
   const f=fields(r,i),id=f('template_id'),name=f('template_name'),subject=resolve(f('subject_id')),from=number(f('from_stage')),stage=number(f('stage')),resource=f('resource_id')?resolve(f('resource_id'),['currency','material','item']):'',quantity=f('quantity'),complete=f('costs_complete').toLowerCase()
   if(!id||!name||!subject||!['true','false'].includes(complete)||!resource&&quantity)throw Error('INVALID_COST_ROW '+(i+2))
   let t=templates.get(id)
   if(!t){t={id,name,subject_id:subject,source_id:sourceId,verification_status:'unverified',from_stage:from,steps:[]};templates.set(id,t)}
   else if(t.name!==name||t.subject_id!==subject||t.from_stage!==from)throw Error('CONFLICT_TEMPLATE_HEADER '+id)
   let s=t.steps.find(x=>x.stage===stage)
   if(!s){s={stage,costs_complete:complete==='true',costs:[]};t.steps.push(s)}
   else if(s.costs_complete!==(complete==='true'))throw Error('CONFLICT_STAGE_COMPLETENESS '+id)
   const stageKey=JSON.stringify([id,stage])
   if(!resource){if(s.costs.length)throw Error('CONFLICT_EMPTY_STAGE '+id);if(emptyStages.has(stageKey))repeated++;emptyStages.add(stageKey);continue}
   if(emptyStages.has(stageKey))throw Error('CONFLICT_EMPTY_STAGE '+id)
   const q=quantity===''?null:number(quantity),old=s.costs.find(x=>x.resource_id===resource)
   if(old){if(old.quantity!==q)throw Error('CONFLICT_COST '+id);repeated++;continue}
   s.costs.push({resource_id:resource,quantity:q})
  }
  batch.upgrade_templates=[...templates.values()].map(t=>({...t,steps:t.steps.sort((a,b)=>a.stage-b.stage).map(s=>({...s,costs:s.costs.sort((a,b)=>a.resource_id.localeCompare(b.resource_id))}))}))
 }
 const result=mergeCatalog(base,checked(batch))
 return {...result,skipped:result.skipped-base.sources.length-base.entities.length+repeated}
}
