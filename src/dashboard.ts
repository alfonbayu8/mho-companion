import type { db } from './storage'
import { allocateTargets } from './planner'
import { eventStatus, isComplete } from './activities'
import { latestStats } from './hunter'
import { modules, type Module } from './modules'

export type DashboardSnapshot = Awaited<ReturnType<typeof db.getSnapshot>>
export type Lang = (id:string,en:string)=>string

export function dashboardModel(snapshot:DashboardSnapshot, at:Date) {
  const balances = new Map(snapshot.balances.map(b=>[b.entity_id,b.quantity]))
  const resources = [...snapshot.entities].sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned))
    .slice(0,4).map(entity=>({entity,quantity:balances.get(entity.id)??null}))
  const queue = allocateTargets(snapshot.targets,snapshot.balances)
  const tasks = snapshot.activity.tasks.filter(t=>t.enabled)
  const completed = tasks.filter(t=>isComplete(snapshot.activity,t,at)).length
  const events = snapshot.activity.events.filter(e=>!e.claimed&&eventStatus(e,at)==='active')
    .sort((a,b)=>Date.parse(a.ends_at!)-Date.parse(b.ends_at!))
  return {
    resources, queue, focus:queue[0], tasks:tasks.length, completed, events,
    farms:snapshot.activity.farming.filter(f=>f.status==='active').length,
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
