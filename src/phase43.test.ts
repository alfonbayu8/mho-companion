import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import {beforeEach,afterEach,expect,test} from 'vitest'
import {AvenorDB,parseBackup} from './storage'
import {blankActivity,taskPeriod,isComplete,toggleTask,estimateFarm,eventStatus,shopQueue,type Task,type Offer} from './activities'
let db:AvenorDB
const id=()=>crypto.randomUUID(),instant=(s:string)=>new Date(s)
const task=(frequency:Task['frequency']='daily'):Task=>({id:id(),name:'Synthetic',frequency,reset:frequency==='once'?null:{timezone:'Asia/Jakarta',clock:'05:00',week_start:1},enabled:true,notes:''})
const offer=(currency_id:string,price:number|null=20):Offer=>({id:id(),name:'Synthetic offer',currency_id,price,pack:5,limit:10,count:2,expires_at:'2026-12-21T00:00:00Z',status:'planned',notes:''})
beforeEach(()=>{db=new AvenorDB('phase43-'+id())})
afterEach(async()=>{await db.delete()})
test('daily reset uses configured local clock, weekly uses configured week start; histories survive boundary',()=>{
 const t=task(),w=task('weekly'),before=instant('2026-12-20T21:59:59Z'),after=instant('2026-12-20T22:00:00Z')
 expect(taskPeriod(t,before)).toBe('2026-12-20');expect(taskPeriod(t,after)).toBe('2026-12-21')
 expect(taskPeriod(w,before)).toBe('2026-12-14');expect(taskPeriod(w,after)).toBe('2026-12-21')
 const a={...blankActivity(id()),tasks:[t]},b=toggleTask(a,t,before)
 expect(isComplete(b,t,before)).toBe(true);expect(isComplete(b,t,after)).toBe(false)
 const c=toggleTask(b,t,after);expect(c.completions).toHaveLength(2)
 const d=toggleTask(c,t,after);expect(d.completions).toHaveLength(2);expect(isComplete(d,t,after)).toBe(false)
 expect(isComplete(d,t,before)).toBe(true)
})
test('farm estimates distinguish known zero, unknown and invalid rate',()=>{
 expect(estimateFarm(100,200,null)).toEqual({deficit:0,days:0})
 expect(estimateFarm(100,undefined,20)).toEqual({deficit:null,days:null})
 expect(estimateFarm(100,10,0)).toEqual({deficit:90,days:null})
 expect(estimateFarm(100,10,40)).toEqual({deficit:90,days:3})
})
test('event bounds inclusive start, exclusive end; unknown dates not active',()=>{
 const e={id:id(),name:'Synthetic',starts_at:'2026-12-20T00:00:00Z',ends_at:'2026-12-21T00:00:00Z',claimed:false,notes:''}
 expect(eventStatus(e,instant(e.starts_at))).toBe('active')
 expect(eventStatus(e,instant(e.ends_at))).toBe('ended')
 expect(eventStatus({...e,starts_at:null},instant(e.starts_at))).toBe('unknown')
})
test('shop allocations share stock, block expired and over limit, propagate unknown price',()=>{
 const c=id(),at=instant('2026-12-20T00:00:00Z'),a=offer(c),b=offer(c)
 expect(shopQueue([a,b],[{entity_id:c,quantity:50}],at).map(x=>[x.cost,x.deficit,x.state])).toEqual([[40,0,'ready'],[40,30,'missing']])
 expect(shopQueue([{...a,expires_at:at.toISOString()},b],[{entity_id:c,quantity:50}],at).map(x=>x.state)).toEqual(['expired','ready'])
 expect(shopQueue([{...a,limit:1},b],[{entity_id:c,quantity:50}],at).map(x=>x.state)).toEqual(['over_limit','ready'])
 expect(shopQueue([offer(c,null),b],[{entity_id:c,quantity:50}],at).map(x=>x.state)).toEqual(['unknown','unknown'])
})
test('activities ownership, reset history lock, stale revision, no spending, backup remaps refs',async()=>{
 const a=await db.createProfile('A'),b=await db.createProfile('B'),c=await db.addEntity(a.id,'Synthetic currency','currency'),t=task()
 await db.adjust(a.id,c.id,'set',100)
 const initial={...blankActivity(a.id),tasks:[t],offers:[offer(c.id)],farming:[{id:id(),name:'Synthetic',resource_id:c.id,desired:200,rate:20,notes:'',status:'active' as const}]}
 await expect(db.saveActivity(b.id,{...initial,profile_id:b.id},0)).rejects.toThrow('PROFILE_MISMATCH')
 const s=await db.saveActivity(a.id,initial,0),completed=await db.saveActivity(a.id,toggleTask(s,t,instant('2026-12-20T00:00:00Z')),s.revision)
 await expect(db.saveActivity(a.id,s,s.revision)).rejects.toThrow('STALE_ACTIVITY')
 await expect(db.saveActivity(a.id,{...completed,tasks:[{...t,reset:{...t.reset!,clock:'06:00'}}]},completed.revision)).rejects.toThrow('RESET_HISTORY_LOCKED')
 expect((await db.getSnapshot(a.id)).balances[0].quantity).toBe(100)
 const raw=await db.exportProfile(a.id),copy=await db.importProfile(raw),r=await db.getSnapshot(copy.id)
 expect(r.activity.offers[0].currency_id).toBe(r.entities[0].id)
 expect(r.activity.farming[0].resource_id).toBe(r.entities[0].id)
 expect(r.activity.completions[0].task_id).toBe(r.activity.tasks[0].id)
 const v3=JSON.parse(raw);delete v3.activity;v3.backup_schema_version=3
 expect(parseBackup(JSON.stringify(v3)).activity.tasks).toEqual([])
 const bad=JSON.parse(raw);bad.activity.offers[0].currency_id=id()
 await expect(db.importProfile(JSON.stringify(bad))).rejects.toThrow('INVALID_ACTIVITY_RESOURCE')
})
test('new v4 table does not erase actual v3 profile data',async()=>{
 const old=new Dexie(db.name)
 old.version(1).stores({profiles:'id,created_at',entities:'id,profile_id,[profile_id+kind]',balances:'[profile_id+entity_id],profile_id',ledger:'id,profile_id,&[profile_id+sequence],[profile_id+entity_id]',preferences:'id'})
 old.version(2).stores({targets:'id,profile_id',catalog:'id'})
 old.version(3).stores({hunter:'profile_id'})
 const pid=id(),date='2026-12-20T00:00:00Z'
 await old.table('profiles').add({id:pid,nickname:'Synthetic',created_at:date,updated_at:date,next_sequence:1})
 await old.table('hunter').add({profile_id:pid,revision:1,info:{guild:'Synthetic guild',region:'',timezone:''},stats:[],owned:[],builds:[]})
 old.close()
 const s=await db.getSnapshot(pid)
 expect(s.hunter.info.guild).toBe('Synthetic guild');expect(s.activity).toEqual(blankActivity(pid))
})
