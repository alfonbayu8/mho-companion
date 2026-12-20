import 'fake-indexeddb/auto'
import {expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {AvenorDB} from './storage'
import {blankActivity,completeTaskForPeriod,isComplete,taskPeriod,toggleTask,type Task} from './activities'
import {dashboardModel} from './dashboard'
import {DashboardScreen} from './DashboardScreen'
const at=new Date('2026-12-20T10:00:00Z'),L=(id:string)=>id,fmt=(n:number)=>String(n)
const daily=():Task=>({id:crypto.randomUUID(),name:'Synthetic daily',frequency:'daily',reset:{timezone:'UTC',clock:'12:00',week_start:1},enabled:true,notes:''})
test('dashboard completion is one-way and cannot mark a newly reset period',()=>{
 const task=daily(),a={...blankActivity(crypto.randomUUID()),tasks:[task]},period=taskPeriod(task,at)
 const next=completeTaskForPeriod(a,task.id,period,at)
 expect(isComplete(next,task,at)).toBe(true)
 expect(()=>completeTaskForPeriod(next,task.id,period,at)).toThrow('TASK_ALREADY_COMPLETE')
 expect(()=>completeTaskForPeriod(a,task.id,period,new Date('2026-12-20T12:00:00Z'))).toThrow('RESET_PERIOD_CHANGED')
 expect(()=>completeTaskForPeriod({...a,tasks:[{...task,enabled:false}]},task.id,period,at)).toThrow('TASK_DISABLED')
 expect(isComplete(toggleTask(next,task,new Date('2026-12-20T10:01:00Z')),task,at)).toBe(false)
})
test('dashboard checklist write rejects stale revision and leaves independent edits intact',async()=>{
 const db=new AvenorDB('phase74-'+crypto.randomUUID())
 try{
  const p=await db.createProfile('Synthetic'),task=daily()
  const a=await db.saveActivity(p.id,{...blankActivity(p.id),tasks:[task]},0)
  const draft=completeTaskForPeriod(a,task.id,taskPeriod(task,at),at)
  await db.saveActivity(p.id,{...a,events:[{id:crypto.randomUUID(),name:'Independent',starts_at:null,ends_at:null,notes:'',claimed:false}]},a.revision)
  await expect(db.saveActivity(p.id,draft,a.revision)).rejects.toThrow('STALE_ACTIVITY')
  const live=await db.getSnapshot(p.id)
  expect(live.activity.events).toHaveLength(1)
  expect(isComplete(live.activity,task,at)).toBe(false)
  const next=await db.saveActivity(p.id,completeTaskForPeriod(live.activity,task.id,taskPeriod(task,at),at),live.activity.revision)
  expect(isComplete(next,task,at)).toBe(true)
 }finally{await db.delete()}
})
test('hunt brief separates missing, unknown and covered without auto-completing or spending',async()=>{
 const db=new AvenorDB('phase74-'+crypto.randomUUID())
 try{
  const p=await db.createProfile('Synthetic'),a=await db.addEntity(p.id,'Test coin','currency'),b=await db.addEntity(p.id,'Test ore','material'),c=await db.addEntity(p.id,'Test item','item')
  await db.adjust(p.id,a.id,'set',1);await db.adjust(p.id,b.id,'set',10)
  const goal=(resource_id:string,name:string)=>({id:crypto.randomUUID(),resource_id,name,desired:5,rate:null,status:'active' as const,notes:''})
  const task=daily()
  await db.saveActivity(p.id,{...blankActivity(p.id),tasks:[task,{...daily(),enabled:false}],farming:[goal(b.id,'Covered goal'),goal(c.id,'Unknown goal'),goal(a.id,'Missing goal')]},0)
  const snap=await db.getSnapshot(p.id),model=dashboardModel(snap,at)
  expect(model.farmCounts).toEqual({missing:1,unknown:1,covered:1})
  expect(model.farmGoals.map(f=>f.state)).toEqual(['missing','unknown','covered'])
  expect(model.pendingTasks.map(t=>t.task.id)).toEqual([task.id])
  expect(model.farmGoals[2].goal.status).toBe('active')
  expect(model.farmGoals[0].estimate.deficit).toBe(4)
  const html=renderToStaticMarkup(<MemoryRouter><DashboardScreen snapshot={snap} L={L} fmt={fmt}/></MemoryRouter>)
  expect(html).toContain('Tandai selesai: Synthetic daily')
  expect(html).toContain('Missing goal')
  expect(html).toContain('/resources?item='+a.id)
  expect(html).toContain('Semua 18 modul')
  expect(html.indexOf('Fokus perburuan')).toBeLessThan(html.indexOf('Persediaan'))
  await db.saveTarget(p.id,{name:'Incomplete',from_stage:0,to_stage:1,multiplier:1,priority:1,status:'active',costs_complete:false,costs:[{stage:1,entity_id:b.id,quantity:2}],notes:''})
  await db.saveActivity(p.id,{...snap.activity,farming:[{...goal(b.id,'Linked uncertainty'),goal_mode:'upgrade_queue'}]},snap.activity.revision)
  const linked=dashboardModel(await db.getSnapshot(p.id),at)
  expect(linked.farmGoals[0].state).toBe('unknown')
  expect(linked.farmGoals[0].partial).toBe(true)
  expect((await db.getSnapshot(p.id)).balances.find(x=>x.entity_id===b.id)?.quantity).toBe(10)
 }finally{await db.delete()}
})
