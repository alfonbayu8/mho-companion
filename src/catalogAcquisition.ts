import type {Catalog} from './catalog'
const sourceKinds=new Set(['monster','farming','shop','event','location'])
const acquisitionTypes=new Set(['drops','drop','provides','reward','rewards','sells','gathered at','possible material source','possible task reward','possible income source','reported season offer; check availability'])
export function acquisitionRows(catalog:Catalog|null|undefined,id:string){
 if(!catalog)return []
 const entities=new Map(catalog.entities.map(e=>[e.id,e])),sources=new Map(catalog.sources.map(s=>[s.id,s])),target=entities.get(id)
 if(!target||!['material','item','currency'].includes(target.kind))return []
 return catalog.relations.flatMap(r=>{
  if(r.to_entity_id!==id||!acquisitionTypes.has(r.relation_type.trim().toLowerCase()))return []
  const entry=entities.get(r.from_entity_id),source=sources.get(r.source_id)
  if(!entry||!source||!sourceKinds.has(entry.kind))return []
  const statuses=[r.verification_status,entry.verification_status,target.verification_status,source.verification_status]
  return [{relation:r,entry,source,verified:statuses.every(v=>v==='verified'),unusable:statuses.some(v=>v==='conflicting'||v==='deprecated')}]
 }).sort((a,b)=>Number(a.unusable)-Number(b.unusable)||Number(b.verified)-Number(a.verified)||a.entry.original_name.localeCompare(b.entry.original_name))
}
