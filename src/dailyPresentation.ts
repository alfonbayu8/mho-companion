import type {Activity,Event,Task} from './activities'
import {eventStatus,isComplete,shopQueue} from './activities'
import type {Balance,Entity,LedgerEntry,ResourceKind} from './storage'
import type {allocateTargets} from './planner'
import type {Lang} from './collectionPresentation'
export type StockFilter='all'|'known'|'unknown'|'owned'
export type ResourceFilters={kind:ResourceKind|'all';query:string;favorites:boolean;stock:StockFilter}
export function resourceScope(entities:readonly Entity[],balances:readonly Balance[],inventory:boolean){
 const visible=entities.filter(e=>!inventory||e.kind!=='currency')
 const byId=new Map(visible.map(e=>[e.id,e]))
 const quantities=new Map(balances.filter(b=>byId.has(b.entity_id)).map(b=>[b.entity_id,b]))
 const known=visible.filter(e=>quantities.has(e.id)).length
 return {entities:visible,byId,quantities,known,unknown:visible.length-known,favorites:visible.filter(e=>e.pinned).length}
}
export function resourceMatches(scope:ReturnType<typeof resourceScope>,f:ResourceFilters){
 const q=f.query.trim().toLocaleLowerCase()
 return scope.entities.filter(e=>(f.kind==='all'||e.kind===f.kind)&&(!f.favorites||e.pinned)&&(f.stock==='all'||(f.stock==='owned'?(scope.quantities.get(e.id)?.quantity??0)>0:scope.quantities.has(e.id)===(f.stock==='known')))&&e.original_name.toLocaleLowerCase().includes(q))
   .sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||a.original_name.localeCompare(b.original_name)||a.id.localeCompare(b.id))
}
export function resourceHistory(entries:readonly LedgerEntry[],scope:ReturnType<typeof resourceScope>,entityId:string){
 return entries.filter(t=>scope.byId.has(t.entity_id)&&(!entityId||t.entity_id===entityId)).sort((a,b)=>b.sequence-a.sequence)
}
export type QueueEntry=ReturnType<typeof allocateTargets>[number]
export type QueueFilter='all'|QueueEntry['state']
export function queuePresentation(queue:readonly QueueEntry[],filter:QueueFilter){
 return {ready:queue.filter(x=>x.state==='ready').length,missing:queue.filter(x=>x.state==='missing').length,unknown:queue.filter(x=>x.state==='unknown').length,visible:queue.filter(x=>filter==='all'||x.state===filter)}
}
export type RecordSection='farming'|'tasks'|'events'|'offers'|'locations'
export type ActivityEntry=Activity[RecordSection][number]
export type ActivityStatus='active'|'done'|'pending'|'disabled'|'upcoming'|'ended'|'unknown'|'claimed'|'cancelled'|'ready'|'missing'|'expired'|'over_limit'|'recorded'
const statusGroups:Record<RecordSection,ActivityStatus[]>={
 farming:['active','done'],tasks:['pending','done','disabled'],events:['active','upcoming','unknown','ended','claimed'],offers:['ready','missing','unknown','expired','over_limit','claimed','cancelled'],locations:['recorded']
}
export function activityStatusLabel(s:ActivityStatus,L:Lang){
 switch(s){
 case 'active':return L('Aktif','Active')
 case 'done':return L('Selesai','Done')
 case 'pending':return L('Belum selesai','Pending')
 case 'disabled':return L('Nonaktif','Disabled')
 case 'upcoming':return L('Akan datang','Upcoming')
 case 'ended':return L('Berakhir','Ended')
 case 'claimed':return L('Diklaim','Claimed')
 case 'cancelled':return L('Batal','Cancelled')
 case 'ready':return L('Siap (simulasi)','Ready (simulation)')
 case 'missing':return L('Kurang saldo','Insufficient balance')
 case 'expired':return L('Kedaluwarsa','Expired')
 case 'over_limit':return L('Melebihi limit','Over limit')
 case 'unknown':return L('Belum pasti','Uncertain')
 default:return L('Tercatat','Recorded')
 }
}
export function activityPresentation(activity:Activity,section:RecordSection,balances:readonly Balance[],at:Date){
 const offerQueue=section==='offers'?shopQueue(activity.offers,[...balances],at):[]
 const offers=new Map(offerQueue.map((x,i)=>[x.offer.id,{...x,position:i+1}]))
 const states=new Map<string,ActivityStatus>(),order=statusGroups[section],items=activity[section] as ActivityEntry[]
 switch(section){
 case 'farming':for(const f of activity.farming)states.set(f.id,f.status);break
 case 'tasks':for(const t of activity.tasks)states.set(t.id,!t.enabled?'disabled':isComplete(activity,t,at)?'done':'pending');break
 case 'events':for(const e of activity.events)states.set(e.id,e.claimed?'claimed':eventStatus(e,at));break
 case 'offers':for(const o of activity.offers)states.set(o.id,offers.get(o.id)?.state??(o.status==='claimed'?'claimed':o.status==='cancelled'?'cancelled':'unknown'));break
 case 'locations':for(const l of activity.locations)states.set(l.id,'recorded');break
 }
 const counts=order.map(status=>({status,count:[...states.values()].filter(s=>s===status).length}))
 // Sorting is presentation only. Keep the purchase allocation in original addition order.
 const sorted=section==='offers'||section==='locations'?[...items]:[...items].sort((a,b)=>{
   const sa=states.get(a.id)!,sb=states.get(b.id)!,orderDiff=order.indexOf(sa)-order.indexOf(sb)
   if(orderDiff)return orderDiff
   if(section==='events'){
     const x=a as Event,y=b as Event
     const dx=Date.parse((sa==='upcoming'?x.starts_at:x.ends_at)??''),dy=Date.parse((sa==='upcoming'?y.starts_at:y.ends_at)??'')
     return (Number.isFinite(dx)?dx:Infinity)-(Number.isFinite(dy)?dy:Infinity)||a.name.localeCompare(b.name)
   }
   if(section==='tasks'){
     const f=['daily','weekly','once'],d=f.indexOf((a as Task).frequency)-f.indexOf((b as Task).frequency)
     if(d)return d
   }
   return a.name.localeCompare(b.name)
 })
 return {states,counts,items:sorted,offers}
}
export function deadlineInfo(iso:string|null,at:Date){
 if(!iso)return null
 const end=Date.parse(iso);if(!Number.isFinite(end))return null
 const ms=end-at.getTime()
 if(ms<=0)return {expired:true,days:0,hours:0,minutes:0}
 const mins=Math.ceil(ms/60000)
 return {expired:false,days:Math.floor(mins/1440),hours:Math.floor(mins%1440/60),minutes:mins%60}
}
export function deadlineText(iso:string|null,at:Date,L:Lang){
 const d=deadlineInfo(iso,at)
 if(!d)return L('Waktu belum diketahui','Time unknown')
 if(d.expired)return L('Waktu tercatat telah lewat','Recorded time has passed')
 return [d.days?d.days+L(' hari','d'):null,d.hours?d.hours+L(' jam','h'):null,d.minutes||(!d.days&&!d.hours)?d.minutes+L(' menit','m'):null].filter(Boolean).join(' ')
}
/** The native picker is explicitly UTC, never interpreted as server-local time. */
export function utcPickerValue(iso:string|null){return iso?new Date(iso).toISOString().slice(0,23):''}
export function parseUtcPicker(local:string){
 if(!local)return null
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?$/.test(local))return null
 const date=new Date(local+'Z')
 if(!Number.isFinite(date.getTime())||!date.toISOString().startsWith(local.slice(0,16)))return null
 return date.toISOString()
}
