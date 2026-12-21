import {type CatalogV3} from './studioModel'
export type ReviewArea='source'|'entity'|'relation'|'template'|'event'
export type ReviewIssue={id:string;area:ReviewArea;record_id:string;label:string;source_id:string;reason:string;priority:'high'|'normal'}
export function catalogReview(c:CatalogV3){
 const issues:ReviewIssue[]=[]
 const entities=new Map(c.entities.map(e=>[e.id,e.original_name]))
 const name=(id:string)=>entities.get(id)??id
 const add=(area:ReviewArea,record_id:string,label:string,source_id:string,reason:string,priority:ReviewIssue['priority']='normal')=>issues.push({id:[area,record_id,reason].join('|'),area,record_id,label,source_id,reason,priority})
 for(const s of c.sources){
  if(s.redistribution_status!=='permitted')add('source',s.id,s.title,s.id,'RIGHTS_'+s.redistribution_status,'high')
  if(s.verification_status!=='verified')add('source',s.id,s.title,s.id,'STATUS_'+s.verification_status)
  if(!s.url)add('source',s.id,s.title,s.id,'NO_URL')
  if(!s.patch)add('source',s.id,s.title,s.id,'PATCH_UNKNOWN')
 }
 for(const e of c.entities)if(e.verification_status!=='verified')add('entity',e.id,e.original_name,e.source_id,'STATUS_'+e.verification_status,e.verification_status==='conflicting'?'high':'normal')
 for(const r of c.relations)if(r.verification_status!=='verified')add('relation',r.id,name(r.from_entity_id)+' → '+name(r.to_entity_id),r.source_id,'STATUS_'+r.verification_status,r.verification_status==='conflicting'?'high':'normal')
 for(const t of c.upgrade_templates){
  if(t.verification_status!=='verified')add('template',t.id,t.name,t.source_id,'STATUS_'+t.verification_status,'high')
  for(const step of t.steps)if(!step.costs_complete||step.costs.some(s=>s.quantity===null))add('template',t.id,t.name,t.source_id,'COST_STAGE_'+step.stage,'high')
 }
 for(const e of c.event_schedules){
  const label=name(e.event_id)
  if(e.verification_status!=='verified')add('event',e.id,label,e.source_id,'STATUS_'+e.verification_status,'high')
  if(!e.region)add('event',e.id,label,e.source_id,'REGION_UNKNOWN')
  if(!e.starts_at)add('event',e.id,label,e.source_id,'START_UNKNOWN','high')
  if(!e.ends_at)add('event',e.id,label,e.source_id,'END_UNKNOWN','high')
  for(const r of e.rewards)if(r.quantity===null)add('event',e.id,label,e.source_id,'REWARD_UNKNOWN:'+r.resource_id)
  for(const r of e.currency_deadlines)if(!r.expires_at)add('event',e.id,label,e.source_id,'EXPIRY_UNKNOWN:'+r.currency_id,'high')
 }
 return issues.sort((a,b)=>(a.priority==='high'?0:1)-(b.priority==='high'?0:1)||a.area.localeCompare(b.area)||a.label.localeCompare(b.label)||a.reason.localeCompare(b.reason))
}
// Spreadsheet export prevents formula execution on user/source-controlled cells.
const cell=(v:string)=>{const s=/^\s*[=+\-@\t\r]/.test(v)?"'"+v:v;return '"'+s.replace(/"/g,'""')+'"'}
export function reviewCsv(issues:ReviewIssue[]){return ['priority,area,record_id,label,source_id,reason',...issues.map(i=>[i.priority,i.area,i.record_id,i.label,i.source_id,i.reason].map(cell).join(','))].join('\r\n')+'\r\n'}
export const reviewReason=(reason:string)=>{
 if(reason.startsWith('COST_STAGE_'))return 'Biaya belum lengkap: stage '+reason.slice(11)
 if(reason.startsWith('STATUS_'))return 'Status: '+reason.slice(7)
 if(reason.startsWith('RIGHTS_'))return 'Hak distribusi: '+reason.slice(7)
 return ({NO_URL:'Tautan sumber belum tercatat',PATCH_UNKNOWN:'Patch belum diketahui',REGION_UNKNOWN:'Region belum diketahui',START_UNKNOWN:'Waktu mulai belum diketahui',END_UNKNOWN:'Waktu selesai belum diketahui'} as Record<string,string>)[reason]??reason
}
