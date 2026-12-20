import 'fake-indexeddb/auto'
import {test,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {parseCatalog,type CatalogEvent} from './catalog'
import {blankCatalog,checked,asV3,saveSource,saveEntity,saveRelation,saveTemplate,saveSchedule,mergeCatalog,serializeCatalog,publicBlockers,type Source} from './studioModel'
import {calendarModel,scheduleState,calendarReminders,reminderItems} from './eventCatalog'
import {catalogDiff} from './catalogUpdate'
import {EventCatalogCard} from './CatalogEvents'
import {StudioDB} from './studioStorage'
import {AvenorDB,parseWorkspaceBackup} from './storage'
const L=(id:string)=>id
const source:Source={id:'source:test',title:'Synthetic source',url:'https://example.invalid/source',observed_at:'2026-12-20T00:00:00Z',patch:'Synthetic',region:null,verification_status:'unverified',redistribution_status:'unknown'}
const seed=()=>{let c=saveSource(blankCatalog(),source);for(const [id,kind,name] of [['event:e','event','Synthetic event'],['currency:c','currency','Synthetic coin'],['material:m','material','Synthetic ore'],['weapon:w','weapon','Synthetic weapon']] as const)c=saveEntity(c,{id,kind,original_name:name,aliases:[],description:null,source_id:source.id,verification_status:'unverified'});return c}
const schedule:CatalogEvent={id:'schedule:e',event_id:'event:e',type:'season',region:'SEA',starts_at:'2026-12-24T20:00:00Z',ends_at:'2026-12-26T20:00:00Z',source_id:source.id,verification_status:'unverified',notes:'Synthetic only',rewards:[{resource_id:'material:m',quantity:0}],currency_deadlines:[{currency_id:'currency:c',expires_at:'2026-12-25T20:00:00Z'}]}
const at=new Date('2026-12-24T19:00:00Z')
test('v3 validates event ranges, kinds, references, duplicate rewards and currency deadlines',()=>{
 const c=saveSchedule(seed(),schedule)
 expect(parseCatalog(serializeCatalog(c,'demo')).catalog_schema_version).toBe(3)
 for(const invalid of [{...schedule,event_id:'weapon:w'},{...schedule,source_id:'missing'},{...schedule,ends_at:schedule.starts_at},{...schedule,rewards:[{resource_id:'weapon:w',quantity:1}]},{...schedule,rewards:[...schedule.rewards,...schedule.rewards]},{...schedule,currency_deadlines:[{currency_id:'material:m',expires_at:null}]},{...schedule,starts_at:'2026-12-25'}])expect(()=>saveSchedule(c,invalid)).toThrow()
 expect(()=>saveSchedule(c,{...schedule,id:'schedule:duplicate'})).toThrow('DUPLICATE_EVENT_WINDOW')
 expect(()=>saveSchedule(c,{...schedule,event_id:'other'})).toThrow('EVENT_SUBJECT_LOCKED')
 expect(publicBlockers(c)).toContain('SOURCE_RIGHTS 1')
})
test('event states at boundaries; unknown times or conflicting sources never become definitely active',()=>{
 expect(scheduleState(schedule,at)).toBe('upcoming')
 expect(scheduleState(schedule,new Date(schedule.starts_at!))).toBe('active')
 expect(scheduleState(schedule,new Date(schedule.ends_at!))).toBe('ended')
 expect(scheduleState({...schedule,ends_at:null},new Date(schedule.starts_at!))).toBe('unknown')
 expect(scheduleState({...schedule,starts_at:null},at)).toBe('unknown')
 expect(scheduleState({...schedule,verification_status:'conflicting'},at)).toBe('unknown')
 const c=saveSchedule(seed(),schedule)
 expect(calendarModel(c,at,'OTHER').rows).toHaveLength(0)
 expect(calendarModel(c,at,'SEA').rows[0].verified).toBe(false)
 const conflict=saveSource(c,{...source,verification_status:'deprecated'})
 expect(calendarModel(conflict,at).rows[0].state).toBe('unknown')
 expect(reminderItems(calendarModel(conflict,at).rows[0],conflict,at)).toEqual([])
})
test('relation and upgrade editor preserve IDs, reject conflicting endpoints / duplicates / unknown complete values',()=>{
 let c=seed()
 const rel={id:'rel:1',from_entity_id:'weapon:w',to_entity_id:'material:m',relation_type:'requires',source_id:source.id,verification_status:'unverified' as const}
 c=saveRelation(c,rel)
 expect(()=>saveRelation(c,{...rel,id:'rel:2'})).toThrow('DUPLICATE_RELATION')
 expect(()=>saveRelation(c,{...rel,to_entity_id:'currency:c'})).toThrow('RELATION_ENDPOINT_LOCKED')
 const template={id:'template:w',name:'Synthetic upgrade',subject_id:'weapon:w',source_id:source.id,verification_status:'unverified' as const,from_stage:0,steps:[{stage:1,costs_complete:false,costs:[{resource_id:'material:m',quantity:null}]}]}
 c=saveTemplate(c,template)
 expect(()=>saveTemplate(c,{...template,steps:[{...template.steps[0],costs_complete:true}]})).toThrow()
 expect(()=>saveTemplate(c,{...template,subject_id:'material:m'})).toThrow('TEMPLATE_SUBJECT_LOCKED')
 expect(c.upgrade_templates[0].steps[0].costs[0].quantity).toBeNull()
})
test('v1/v2 migrations to Studio v3 preserve old data, merge blocks changed schedules',()=>{
 const c=saveSchedule(seed(),schedule)
 const {event_schedules,...rest}=c
 const v2=parseCatalog(JSON.stringify({...rest,catalog_schema_version:2}))
 expect(asV3(v2).event_schedules).toEqual([])
 expect(mergeCatalog(asV3(v2),c).catalog.event_schedules).toHaveLength(1)
 expect(mergeCatalog(c,c).added).toBe(0)
 expect(()=>mergeCatalog(c,checked({...c,event_schedules:[{...schedule,ends_at:'2026-12-27T00:00:00Z'}]}))).toThrow('CONFLICT event schedule')
})
test('offline iCalendar uses exact UTC, includes future start/end/currency reminder, no injection and no expired reminders',()=>{
 const c=saveSchedule(seed(),schedule),row=calendarModel(c,at).rows[0]
 const text=calendarReminders(row,c,at)
 expect(text).toContain('DTSTART:20261224T200000Z')
 expect(text).toContain('DTSTART:20261225T200000Z')
 expect(text).toContain('TRIGGER:-PT1H')
 expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(3)
 expect(text).toContain('[Candidate]')
 expect(()=>calendarReminders(row,c,new Date('2026-12-30T00:00:00Z'))).toThrow('NO_FUTURE_REMINDER')
 const unsafe={...row,entity:{...row.entity,original_name:'X\r\nBEGIN:VEVENT'}}
 expect(calendarReminders(unsafe,c,at).includes('X\r\nBEGIN:VEVENT')).toBe(false)
})
test('calendar card clearly shows region, candidate status, currency linked balance and source',async()=>{
 const db=new AvenorDB('phase83-card-'+crypto.randomUUID())
 try{
  const c=saveSchedule(seed(),schedule),p=await db.createProfile('Demo')
  await db.importCatalog(serializeCatalog(c,'demo'))
  const resource=await db.addCatalogResource(p.id,'currency:c','demo')
  await db.adjust(p.id,resource.id,'set',25)
  const snapshot=await db.getSnapshot(p.id)
  const html=renderToStaticMarkup(<MemoryRouter><EventCatalogCard row={calendarModel(c,at).rows[0]} catalog={c} snapshot={snapshot} at={at} L={L}/></MemoryRouter>)
  expect(html).toContain('Synthetic event');expect(html).toContain('SEA')
  expect(html).toContain('Kandidat');expect(html).toContain('2026-12-24T20:00:00Z')
  expect(html).toContain('Saldo tercatat');expect(html).toContain('25')
  expect(html).toContain('https://example.invalid/source')
  expect(html).toContain('Ekspor pengingat kalender')
 }finally{await db.delete()}
})
test('catalog import detects stale preview and ID kind change; workspace backup preserves v3 and player balance',async()=>{
 const db=new AvenorDB('phase83-update-'+crypto.randomUUID())
 try{
  const c=saveSchedule(seed(),schedule),p=await db.createProfile('Demo')
  await db.importCatalog(serializeCatalog(c,'v1'),null)
  const coin=await db.addCatalogResource(p.id,'currency:c','v1');await db.adjust(p.id,coin.id,'set',7)
  const base=(await db.catalog.get('active'))!.data
  const next={...c,event_schedules:[{...schedule,ends_at:'2026-12-27T00:00:00Z'}]}
  expect(catalogDiff(base,next).events.changed).toBe(1)
  await db.importCatalog(serializeCatalog(next,'v2'),base)
  await expect(db.importCatalog(serializeCatalog(c,'v3'),base)).rejects.toThrow('STALE_CATALOG')
  const changed={...c,event_schedules:[],entities:c.entities.map(e=>e.id==='currency:c'?{...e,kind:'item' as const}:e)}
  await expect(db.importCatalog(serializeCatalog(changed,'v4'))).rejects.toThrow('CATALOG_KIND_CHANGED')
  expect((await db.getSnapshot(p.id)).balances[0].quantity).toBe(7)
  const backup=parseWorkspaceBackup(await db.exportWorkspace())
  expect(backup.catalog?.catalog_schema_version).toBe(3)
 }finally{await db.delete()}
})
test('Studio opens previously saved v2 draft, upgrades in memory and saves v3 revision',async()=>{
 const db=new StudioDB('phase83-studio-'+crypto.randomUUID())
 try{
  const {event_schedules,...rest}=seed()
  await db.table('workspace').put({id:'draft',revision:4,catalog:{...rest,catalog_schema_version:2}})
  const saved=await db.read();expect(saved.catalog.catalog_schema_version).toBe(3)
  expect(saved.revision).toBe(4)
  const upgraded=await db.save(4,saveSchedule(saved.catalog,schedule))
  expect(upgraded.catalog.event_schedules).toHaveLength(1)
 }finally{await db.delete()}
})

import {importStructuredRows,batchExample} from './studioModel'
test('structured batch derives relationships, templates and schedules from CSV/TSV atomically',()=>{
 let c=seed()
 const rel='from_id,to_id,type,id\nweapon:w,material:m,requires,rel:csv'
 c=importStructuredRows(c,rel,',',source.id,'relations').catalog
 expect(c.relations).toHaveLength(1)
 expect(importStructuredRows(c,rel,',',source.id,'relations').skipped).toBe(1)
 expect(()=>importStructuredRows(c,'from_id,to_id,type\nweapon:w,missing,requires',',',source.id,'relations')).toThrow()
 const costs='template_id,template_name,subject_id,from_stage,stage,resource_id,quantity,costs_complete\nt:csv,Demo upgrade,weapon:w,0,1,material:m,5,true\nt:csv,Demo upgrade,weapon:w,0,2,currency:c,,false'
 c=importStructuredRows(c,costs,',',source.id,'costs').catalog
 expect(c.upgrade_templates[0].steps[1].costs[0].quantity).toBeNull()
 expect(importStructuredRows(c,costs,',',source.id,'costs').added).toBe(0)
 expect(()=>importStructuredRows(c,costs.replace('5,true','7,true'),',',source.id,'costs')).toThrow('CONFLICT')
 const events='event_id\ttype\tregion\tstarts_at\tends_at\tid\tnotes\nevent:e\tseason\tSEA\t2026-12-24T20:00:00Z\t\ts:csv\tDemo'
 c=importStructuredRows(c,events,'\t',source.id,'events').catalog
 expect(c.event_schedules[0].ends_at).toBeNull()
 expect(c.event_schedules[0].verification_status).toBe('unverified')
 expect(batchExample('events','\t')).toContain('starts_at\tends_at')
})

test('cost import rejects a blank stage mixed with resource rows in either order',()=>{
 const header='template_id,template_name,subject_id,from_stage,stage,resource_id,quantity,costs_complete'
 const empty='t:csv,Demo,weapon:w,0,1,,,false',cost='t:csv,Demo,weapon:w,0,1,material:m,5,false'
 for(const rows of [[empty,cost],[cost,empty]])expect(()=>importStructuredRows(seed(),[header,...rows].join('\n'),',',source.id,'costs')).toThrow('CONFLICT_EMPTY_STAGE')
})
