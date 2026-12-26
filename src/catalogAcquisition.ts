import type {Catalog} from './catalog'
const sourceKinds=new Set(['monster','farming','shop','event','location'])
const acquisitionTypes=new Set(['drops','drop','provides','reward','rewards','sells','gathered at','possible material source','possible task reward','possible income source','reported season offer; check availability'])
// Build a single index per directory/recipe pass rather than scanning the entire
// catalogue once per material. No persistent cache of mutable local records.
export function createAcquisitionLookup(catalog:Catalog|null|undefined){
 const entities=new Map(catalog?.entities.map(e=>[e.id,e])),sources=new Map(catalog?.sources.map(s=>[s.id,s]))
 const inbound=new Map<string,Catalog['relations']>()
 for(const r of catalog?.relations??[])if(acquisitionTypes.has(r.relation_type.trim().toLowerCase())||/^reported reward ×\d+$/.test(r.relation_type)){
  const list=inbound.get(r.to_entity_id)??[];list.push(r);inbound.set(r.to_entity_id,list)
 }
 return (id:string)=>{
  const target=entities.get(id)
  if(!target||!['material','item','currency'].includes(target.kind))return []
  return (inbound.get(id)??[]).flatMap(r=>{
   const entry=entities.get(r.from_entity_id),source=sources.get(r.source_id)
   if(!entry||!source||!sourceKinds.has(entry.kind))return []
   const statuses=[r.verification_status,entry.verification_status,target.verification_status,source.verification_status]
   return [{relation:r,entry,source,verified:statuses.every(v=>v==='verified'),unusable:statuses.some(v=>v==='conflicting'||v==='deprecated')}]
  }).sort((a,b)=>Number(a.unusable)-Number(b.unusable)||Number(b.verified)-Number(a.verified)||a.entry.original_name.localeCompare(b.entry.original_name))
 }
}
export function acquisitionRows(catalog:Catalog|null|undefined,id:string){return createAcquisitionLookup(catalog)(id)}
