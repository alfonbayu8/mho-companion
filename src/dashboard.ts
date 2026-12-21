import type { db } from './storage'
import { allocateTargets } from './planner'
import { eventStatus, isComplete, taskPeriod, estimateFarm, estimateQueueFarm } from './activities'
import { latestStats } from './hunter'
import { modules, type Module } from './modules'
import { groupResources } from './resourceKinds'

export type DashboardSnapshot = Awaited<ReturnType<typeof db.getSnapshot>>
export type Lang = (id:string,en:string)=>string

export function dashboardModel(snapshot:DashboardSnapshot, at:Date) {
  const balances = new Map(snapshot.balances.map(b=>[b.entity_id,b.quantity]))
  const sorted = [...snapshot.entities].sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned))
  const resourceRow=(entity:typeof sorted[number])=>({entity,quantity:balances.get(entity.id)??null})
  const resources=sorted.slice(0,4).map(resourceRow)
  const resourceGroups=groupResources(sorted,e=>e.kind).map(g=>({kind:g.kind,total:g.rows.length,rows:g.rows.slice(0,4).map(resourceRow)}))
  const queue = allocateTargets(snapshot.targets,snapshot.balances)
  const tasks = snapshot.activity.tasks.filter(t=>t.enabled)
  const pendingTasks=tasks.filter(t=>!isComplete(snapshot.activity,t,at)).map(task=>({task,period:taskPeriod(task,at)}))
  const completedTasks=tasks.filter(t=>isComplete(snapshot.activity,t,at))
  const completed=completedTasks.length
  const farmGoals=snapshot.activity.farming.filter(f=>f.status==='active').map(goal=>{
    const balance=balances.get(goal.resource_id)
    const linked=goal.goal_mode==='upgrade_queue'
    const live=linked?estimateQueueFarm(goal.resource_id,queue,balance,goal.rate):null
    const estimate=live??estimateFarm(goal.desired,balance,goal.rate)
    const desired=live?.desired??goal.desired
    const state: 'missing'|'unknown'|'covered'=live?.unknown||estimate.deficit===null?'unknown':estimate.deficit>0?'missing':'covered'
    return {goal,entity:snapshot.entities.find(e=>e.id===goal.resource_id),balance,desired,estimate,state,partial:!!live?.unknown}
  }).sort((a,b)=>({missing:0,unknown:1,covered:2}[a.state]-{missing:0,unknown:1,covered:2}[b.state]))
  const farmCounts={missing:farmGoals.filter(f=>f.state==='missing').length,unknown:farmGoals.filter(f=>f.state==='unknown').length,covered:farmGoals.filter(f=>f.state==='covered').length}
  const events = snapshot.activity.events.filter(e=>!e.claimed&&eventStatus(e,at)==='active')
    .sort((a,b)=>Date.parse(a.ends_at!)-Date.parse(b.ends_at!))
  return {
    resources, resourceGroups, queue, focus:queue[0], tasks:tasks.length, completed, events,
    farms:farmGoals.length, pendingTasks, completedTasks, farmGoals, farmCounts,
    stats:latestStats(snapshot.hunter)
  }
}

// Count resource lines, never add unlike units (e.g. Zenny and gems).
export function targetCoverage(entry:ReturnType<typeof allocateTargets>[number]){
  if(entry.uncertain)return null
  return {total:entry.rows.length, covered:entry.rows.filter(r=>r.deficit===0).length}
}

const quickIds=['M03','M04','M06','M09','M15','M17']
export function findModules(query:string):Module[]{
  const q=query.trim().toLocaleLowerCase()
  if(!q)return quickIds.map(id=>modules.find(m=>m.id===id)!)
  return modules.filter(m=>[m.label,m.en,m.group,...m.desc].some(s=>s.toLocaleLowerCase().includes(q)))
}
