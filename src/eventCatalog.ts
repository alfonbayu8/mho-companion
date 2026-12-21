import type {Catalog,CatalogEvent} from './catalog'
export type ScheduleState='active'|'upcoming'|'ended'|'unknown'
export function scheduleState(s:CatalogEvent,at:Date):ScheduleState{
 if(s.verification_status==='deprecated'||s.verification_status==='conflicting')return 'unknown'
 const t=at.getTime(),start=s.starts_at===null?null:Date.parse(s.starts_at),end=s.ends_at===null?null:Date.parse(s.ends_at)
 if(end!==null&&end<=t)return 'ended'
 if(start!==null&&start>t)return 'upcoming'
 return start!==null&&end!==null?'active':'unknown'
}
export type CalendarRow={schedule:CatalogEvent;entity:Catalog['entities'][number];source:Catalog['sources'][number];state:ScheduleState;verified:boolean}
export function scheduleDeadline(row:CalendarRow):{iso:string|null;kind:'start'|'end'|'unknown'}{
 if([row.schedule.verification_status,row.entity.verification_status,row.source.verification_status].some(v=>v==='deprecated'||v==='conflicting'))return {iso:null,kind:'unknown'}
 if(row.state==='upcoming'&&row.schedule.starts_at)return {iso:row.schedule.starts_at,kind:'start'}
 if(row.schedule.ends_at)return {iso:row.schedule.ends_at,kind:'end'}
 return {iso:null,kind:'unknown'}
}
export function calendarModel(catalog:Catalog|null|undefined,at:Date,region='all'):{rows:CalendarRow[];regions:string[];version:string|null}{
 if(catalog?.catalog_schema_version!==3)return {rows:[],regions:[],version:catalog?.dataset_version??null}
 const entities=new Map(catalog.entities.map(e=>[e.id,e])),sources=new Map(catalog.sources.map(s=>[s.id,s]))
 const regions=[...new Set(catalog.event_schedules.map(s=>s.region).filter((r):r is string=>r!==null))].sort()
 const rows=catalog.event_schedules.filter(s=>region==='all'||(region==='__unknown__'?s.region===null:s.region===region)).map(schedule=>{
   const entity=entities.get(schedule.event_id)!,source=sources.get(schedule.source_id)!
   const unusable=[entity.verification_status,source.verification_status].some(v=>v==='deprecated'||v==='conflicting')
   const state=unusable?'unknown' as const:scheduleState(schedule,at)
   const verified=schedule.verification_status==='verified'&&entity.verification_status==='verified'&&source.verification_status==='verified'
   return {schedule,entity,source,state,verified}
 }).sort((a,b)=>{
  const priority={active:0,upcoming:1,unknown:2,ended:3}
  const aTime=a.state==='upcoming'?a.schedule.starts_at:a.schedule.ends_at,bTime=b.state==='upcoming'?b.schedule.starts_at:b.schedule.ends_at
  return priority[a.state]-priority[b.state]||(a.state==='ended'?-1:1)*((aTime?Date.parse(aTime):Number.MAX_SAFE_INTEGER)-(bTime?Date.parse(bTime):Number.MAX_SAFE_INTEGER))||a.schedule.id.localeCompare(b.schedule.id)
 })
 return {rows,regions,version:catalog.dataset_version}
}

// Explicit download only. Local calendar clients decide whether to honor the alarm.
function icsText(value:string){return value.replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,')}
function utcStamp(value:string|Date){return new Date(value).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z')}
function fold(line:string){let out='',part='',bytes=0;for(const char of line){const n=new TextEncoder().encode(char).length;if(bytes+n>73){out+=part+'\r\n';part=' ';bytes=1}part+=char;bytes+=n}return out+part}
export function reminderItems(row:CalendarRow,catalog:Catalog,at:Date){
 if([row.schedule.verification_status,row.entity.verification_status,row.source.verification_status].some(v=>v==='deprecated'||v==='conflicting'))return []
 const s=row.schedule
 const entries:{id:string;title:string;time:string}[]=[]
 const future=(time:string|null):time is string=>!!time&&Date.parse(time)>at.getTime()
 if(future(s.starts_at))entries.push({id:s.id+'-start',title:'Start: '+row.entity.original_name,time:s.starts_at})
 if(future(s.ends_at))entries.push({id:s.id+'-end',title:'End: '+row.entity.original_name,time:s.ends_at})
 for(const d of s.currency_deadlines){if(future(d.expires_at))entries.push({id:s.id+'-expiry-'+d.currency_id,title:'Currency expiry: '+(catalog.entities.find(e=>e.id===d.currency_id)?.original_name??d.currency_id),time:d.expires_at})}
 return entries
}
export function calendarReminders(row:CalendarRow,catalog:Catalog,at:Date){
 const items=reminderItems(row,catalog,at)
 if(!items.length)throw Error('NO_FUTURE_REMINDER')
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MHO Companion//Local event reminders//EN','CALSCALE:GREGORIAN']
 for(const item of items){
  const title=(row.verified?'':'[Candidate] ')+item.title
  lines.push('BEGIN:VEVENT','UID:'+item.id+'@mho-companion.local','DTSTAMP:'+utcStamp(at),'DTSTART:'+utcStamp(item.time),'SUMMARY:'+icsText(title),'DESCRIPTION:'+icsText('Region: '+(row.schedule.region??'unknown')+'\nDataset: '+catalog.dataset_version+'\nSource: '+row.source.title+' '+(row.source.url??'')+'\nVerify in game; schedule may change.'),'BEGIN:VALARM','TRIGGER:-PT1H','ACTION:DISPLAY','DESCRIPTION:'+icsText(title),'END:VALARM','END:VEVENT')
 }
 return lines.map(fold).join('\r\n')+'\r\nEND:VCALENDAR\r\n'
}
