// Runtime source of truth: player submissions in docs/data, not duplicated tables.
import hunt from '../docs/data/hunt-request-rewards.json'
import activity from '../docs/data/activity-rewards.json'
import marathon from '../docs/data/marathon-hunt-rewards.json'
import apex from '../docs/data/apex-challenge-rewards.json'
import radiantShop from '../docs/data/radiant-hunt-exchange.json'
import monsterGrades from '../docs/data/monster-challenge-grade-rewards.json'
import monsterTimes from '../docs/data/monster-challenge-time-grades.json'
import bounty from '../docs/data/bounty-contest-rewards.json'
import arena from '../docs/data/arena-tournament-rewards.json'
import season1 from '../docs/data/season1-baseline.json'
import reset from '../docs/data/reset-schedule.json'
import {taskPeriod,apClaimSchema,energySnapshotSchema,type Task,type Activity} from './activities'
import {huntRankPermits} from './progressionGates'
import {identityKey} from './resourceIdentity'
export const gameModes={season1,hunt,activity,marathon,apex,radiantShop,monsterGrades,monsterTimes,bounty,arena,reset}
export const serverReset={timezone:'Asia/Singapore',clock:reset.daily.time,week_start:1}
export const dailyTaskKey=(i:number)=>'activity-'+(i+1)
const dailyTask=(key:string):Task=>({id:'',name:key,frequency:'daily',reset:serverReset,enabled:true,notes:''})
export function activityPeriod(at:Date){return taskPeriod(dailyTask(''),at)}
export function activityWeek(at:Date){return taskPeriod({...dailyTask(''),frequency:'weekly'},at)}
export function seedGameTasks(a:Activity,uuid:()=>string=()=>crypto.randomUUID()):Activity{
 const keys=new Set(a.tasks.map(t=>t.game_task_id))
 const newTasks=activity.tasks.flatMap((t,i)=>keys.has(dailyTaskKey(i))?[]:[{...dailyTask(t.task),id:uuid(),game_task_id:dailyTaskKey(i),notes:t.ap+' AP · player-confirmed Season 0'}])
 return {...a,tasks:[...a.tasks,...newTasks]}
}
export function activityPoints(a:Activity,at:Date){
 const day=activityPeriod(at),week=activityWeek(at)
 const values=new Map(activity.tasks.map((t,i)=>[dailyTaskKey(i),t.ap]))
 const byId=new Map(a.tasks.filter(t=>t.game_task_id).map(t=>[t.id,values.get(t.game_task_id!)]))
 const days=new Map<string,number>()
 for(const c of a.completions){
  const points=byId.get(c.task_id)
  if(points===undefined||c.undone_at!==null||c.period<week||c.period>day)continue
  days.set(c.period,(days.get(c.period)??0)+points)
 }
 const today=Math.min(activity.dailyCap,days.get(day)??0),weekly=Math.min(activity.weeklyCap,[...days.values()].reduce((s,n)=>s+Math.min(activity.dailyCap,n),0))
 return {today,weekly,day,week,dailyRewards:activity.dailyRewards.filter(r=>r.ap<=today),weeklyRewards:activity.weeklyRewards.filter(r=>r.ap<=weekly)}
}
export function recordEnergy(a:Activity,regular:number,stored:number,at:Date):Activity{
 return {...a,energy_snapshot:energySnapshotSchema.parse({regular,stored,recorded_at:at.toISOString()})}
}
export function setAPClaim(a:Activity,frequency:'daily'|'weekly',ap:number,expectedPeriod:string,claimed:boolean,at:Date):Activity{
 const period=frequency==='daily'?activityPeriod(at):activityWeek(at)
 if(period!==expectedPeriod)throw Error('RESET_PERIOD_CHANGED')
 const row=apClaimSchema.parse({frequency,period,ap,claimed_at:at.toISOString()})
 const matches=(r:typeof row)=>r.frequency===frequency&&r.period===period&&r.ap===ap
 const old=a.ap_claims??[]
 if(claimed&&old.some(matches)||!claimed&&!old.some(matches))return a
 return {...a,ap_claims:claimed?[...old,row]:old.filter(r=>!matches(r))}
}
export type HuntRun={mode:string;difficulty:number;runs:number}
export type Demand={name:string;kind:string;deficit:number|null;unknown?:boolean;priority?:number}
export const energyRules={regularCap:120,storedCap:1200,regularMinutes:12,storedMinutes:36,runCost:hunt.energyPerRun}
const integer=(n:number,min:number,max:number)=>Number.isInteger(n)&&n>=min&&n<=max
export function energyBudget(regular:number,stored:number,transfer:number){
 if(!integer(regular,0,energyRules.regularCap)||!integer(stored,0,energyRules.storedCap)||!integer(transfer,0,Math.min(stored,energyRules.regularCap-regular)))throw Error('ENERGY_RANGE')
 return {regular:regular+transfer,stored:stored-transfer,maxRuns:Math.floor((regular+transfer)/hunt.energyPerRun)}
}
export function huntRewards(mode:string,difficulty:number):Record<string,number>{
 const row=hunt.modes.find(m=>m.name===mode)?.difficulties.find(d=>d.difficulty===difficulty)
 if(!row)throw Error('HUNT_MODE')
 return Object.fromEntries(Object.entries(row.rewards).filter(([,n])=>typeof n==='number')) as Record<string,number>
}
const keyFor=(name:string)=>identityKey(name,name==='Zenny'?'currency':'material')
export function evaluateHunts(budget:number,rows:readonly HuntRun[],rank:number|null=null){
 if(!integer(budget,0,120)||rows.some(r=>!integer(r.runs,0,6)))throw Error('ENERGY_RANGE')
 if(rows.some(r=>r.runs>0&&!huntRankPermits(r.mode,r.difficulty,rank)))throw Error('HUNT_RANK')
 const runs=rows.reduce((s,r)=>s+r.runs,0),used=runs*hunt.energyPerRun
 if(used>budget)throw Error('ENERGY_BUDGET')
 const rewards:Record<string,number>={}
 for(const r of rows)for(const [name,count] of Object.entries(huntRewards(r.mode,r.difficulty)))rewards[name]=(rewards[name]??0)+r.runs*count
 return {runs,used,remaining:budget-used,adventureRankExp:runs*hunt.adventureRankExpPerRun,rewards}
}
// Greedy deterministic overlap coverage. Do not convert uncertain goals into
// estimates. The user chooses an accessible difficulty, not an inferred rank.
export function suggestHunts(budget:number,difficulty:number,demands:readonly Demand[],mode:'smart'|'priority'|'zenny',rank:number|null=null):HuntRun[]{
 if(!integer(budget,0,120)||!integer(difficulty,1,5))throw Error('ENERGY_RANGE')
 if(mode==='zenny')return huntRankPermits('Zenny',difficulty,rank)?[{mode:'Zenny',difficulty,runs:Math.floor(budget/hunt.energyPerRun)}]:[]
 const missing=new Map<string,{left:number;initial:number;priority:number}>()
 for(const d of demands){if(d.deficit===null||d.unknown||d.deficit<=0)continue;const k=identityKey(d.name,d.kind),prior=missing.get(k);missing.set(k,{left:(prior?.left??0)+d.deficit,initial:(prior?.initial??0)+d.deficit,priority:Math.min(prior?.priority??Infinity,d.priority??999)})}
 const rows:HuntRun[]=[]
 for(let remaining=budget;remaining>=hunt.energyPerRun;remaining-=hunt.energyPerRun){
  const active=[...missing.values()].filter(r=>r.left>0),priority=active.length?Math.min(...active.map(r=>r.priority)):Infinity
  const options=hunt.modes.filter(m=>huntRankPermits(m.name,difficulty,rank)).map(m=>({mode:m.name,rewards:huntRewards(m.name,difficulty)})).map(m=>({...m,score:Object.entries(m.rewards).reduce((score,[n,q])=>{const d=missing.get(keyFor(n));return score+(d&&d.left>0&&(mode==='smart'||d.priority===priority)?Math.min(q,d.left)/d.initial:0)},0)})).sort((a,b)=>b.score-a.score||a.mode.localeCompare(b.mode))
  const best=options[0];if(!best||best.score<=0)break
  const r=rows.find(r=>r.mode===best.mode);if(r)r.runs++;else rows.push({mode:best.mode,difficulty,runs:1})
  for(const [name,q] of Object.entries(best.rewards)){const d=missing.get(keyFor(name));if(d)d.left=Math.max(0,d.left-q)}
 }
 return rows
}
export const season1RosterLeads={ownerJourney:['Zinogre','Deviljho','Radiant Dodogama','Radiant Lavasioth','Radiant Azure Rathalos'],inferredVariants:['Radiant Zinogre','Radiant Deviljho'],candidateCap:season1.rarityCap,reported:season1}
export function radiantFirstClear(advanced:number,recommended:boolean){if(!integer(advanced,0,3))throw Error('RANGE');return (5500+300*advanced)*(recommended?1.5:1)}
