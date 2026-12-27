import {z} from 'zod'
import {challengeJournalSchema} from './challengeJournal'
const id=z.string().uuid(), name=z.string().trim().min(1).max(100), note=z.string().max(500), time=z.string().datetime(), qty=z.number().int().min(0).max(100_000_000), optTime=time.nullable()
const timezone=z.string().max(100).refine(v=>{try{new Intl.DateTimeFormat('en',{timeZone:v});return true}catch{return false}})
export const resetSchema=z.object({timezone,clock:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),week_start:z.number().int().min(0).max(6)}).strict()
export type Reset=z.infer<typeof resetSchema>
export const taskSchema=z.object({id,name,frequency:z.enum(['once','daily','weekly']),game_task_id:z.string().regex(/^activity-(?:[1-9]|1[0-3])$/).optional(),reset:resetSchema.nullable(),enabled:z.boolean(),notes:note}).strict().refine(t=>t.frequency==='once'||t.reset!==null,'RESET_REQUIRED').refine(t=>!t.game_task_id||(t.frequency==='daily'&&t.reset?.timezone==='Asia/Singapore'&&t.reset.clock==='05:00'&&t.reset.week_start===1),'GAME_RESET_REQUIRED')
export type Task=z.infer<typeof taskSchema>
const completion=z.object({task_id:id,period:z.string().regex(/^(once|\d{4}-\d\d-\d\d)$/),completed_at:time,undone_at:optTime}).strict().refine(c=>c.undone_at===null||c.undone_at>=c.completed_at)
export type Completion=z.infer<typeof completion>
export const farmingSchema=z.object({id,name,resource_id:id,desired:qty,goal_mode:z.enum(['manual','upgrade_queue']).optional(),rate:qty.nullable(),notes:note,status:z.enum(['active','done'])}).strict()
export type Farm=z.infer<typeof farmingSchema>
export const eventSchema=z.object({id,name,starts_at:optTime,ends_at:optTime,notes:note,claimed:z.boolean()}).strict().refine(e=>e.starts_at===null||e.ends_at===null||e.starts_at<e.ends_at,'EVENT_RANGE')
export type Event=z.infer<typeof eventSchema>
export const shopSchema=z.object({id,name,currency_id:id,price:qty.nullable(),pack:qty.nullable(),limit:qty.nullable(),count:z.number().int().min(1).max(10000),expires_at:optTime,notes:note,status:z.enum(['planned','claimed','cancelled'])}).strict()
export type Offer=z.infer<typeof shopSchema>
export const locationSchema=z.object({id,name,area:z.string().max(100),notes:note}).strict()
export type Location=z.infer<typeof locationSchema>
export const energySnapshotSchema=z.object({regular:z.number().int().min(0).max(120),stored:z.number().int().min(0).max(1200),recorded_at:time}).strict()
export type EnergySnapshot=z.infer<typeof energySnapshotSchema>
export const apClaimSchema=z.object({frequency:z.enum(['daily','weekly']),period:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),ap:z.number().int(),claimed_at:time}).strict().refine(r=>(r.frequency==='daily'?[40,60,80,100,120]:[100,200,300,400,500]).includes(r.ap),'INVALID_AP_MILESTONE')
export type APClaim=z.infer<typeof apClaimSchema>
export const activitySchema=z.object({
  profile_id:id,revision:z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  tasks:z.array(taskSchema).max(200),completions:z.array(completion).max(10000),farming:z.array(farmingSchema).max(200),
  study_progress:z.array(z.object({objective_id:z.string().min(1).max(160),count:qty.nullable(),done:z.boolean()}).strict()).max(3000).optional(),
  challenge_journal:challengeJournalSchema.optional(),
  energy_snapshot:energySnapshotSchema.optional(),ap_claims:z.array(apClaimSchema).max(5000).optional(),
  events:z.array(eventSchema).max(200),offers:z.array(shopSchema).max(200),locations:z.array(locationSchema).max(500)
}).strict().superRefine((a,ctx)=>{
  const unique=(xs:{id:string}[])=>new Set(xs.map(x=>x.id)).size===xs.length
  const taskIds=new Set(a.tasks.map(t=>t.id))
  const gameTasks=a.tasks.flatMap(t=>t.game_task_id?[t.game_task_id]:[])
  const active=new Set<string>()
  const claimKeys=(a.ap_claims??[]).map(c=>c.frequency+':'+c.period+':'+c.ap)
  let invalid=new Set(claimKeys).size!==claimKeys.length||new Set(gameTasks).size!==gameTasks.length||new Set((a.study_progress??[]).map(r=>r.objective_id)).size!==(a.study_progress??[]).length
  for(const c of a.completions){const key=c.task_id+':'+c.period;if(!taskIds.has(c.task_id)||(c.undone_at===null&&active.has(key)))invalid=true;if(c.undone_at===null)active.add(key)}
  const queueGoals=a.farming.filter(f=>f.status==='active'&&f.goal_mode==='upgrade_queue')
  if(new Set(queueGoals.map(f=>f.resource_id)).size!==queueGoals.length)invalid=true
  if(invalid||![a.tasks,a.farming,a.events,a.offers,a.locations].every(unique))ctx.addIssue({code:'custom',message:'INVALID_ACTIVITY_REFERENCE'})
})
export type Activity=z.infer<typeof activitySchema>
export const blankActivity=(profile_id:string):Activity=>({profile_id,revision:0,tasks:[],completions:[],farming:[],events:[],offers:[],locations:[]})
// Reset rules are explicit per task. Calculate local calendar date, not a fixed UTC 24h interval.
export function taskPeriod(t:Task,instant:Date):string{
  if(t.frequency==='once')return 'once'
  if(!t.reset)throw Error('RESET_REQUIRED')
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:t.reset.timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(instant).map(p=>[p.type,p.value]))
  const d=new Date(Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day)))
  if(parts.hour+':'+parts.minute<t.reset.clock)d.setUTCDate(d.getUTCDate()-1)
  if(t.frequency==='weekly')d.setUTCDate(d.getUTCDate()-(d.getUTCDay()-t.reset.week_start+7)%7)
  return d.toISOString().slice(0,10)
}
export function isComplete(a:Activity,t:Task,at:Date){
  const period=taskPeriod(t,at)
  return a.completions.some(c=>c.task_id===t.id&&c.period===period&&c.undone_at===null)
}
export function toggleTask(a:Activity,t:Task,at:Date):Activity{
  if(!t.enabled)throw Error('TASK_DISABLED')
  const period=taskPeriod(t,at),completed=a.completions.find(c=>c.task_id===t.id&&c.period===period&&c.undone_at===null)
  return {...a,completions:completed?a.completions.map(c=>c===completed?{...c,undone_at:at.toISOString()}:c):[...a.completions,{task_id:t.id,period,completed_at:at.toISOString(),undone_at:null}]}
}
// Completion from a compact view is one-way; an old click must never undo work
// or silently mark a new reset period.
export function completeTaskForPeriod(a:Activity,taskId:string,expectedPeriod:string,at:Date):Activity{
  const task=a.tasks.find(t=>t.id===taskId)
  if(!task||!task.enabled)throw Error('TASK_DISABLED')
  if(taskPeriod(task,at)!==expectedPeriod)throw Error('RESET_PERIOD_CHANGED')
  if(isComplete(a,task,at))throw Error('TASK_ALREADY_COMPLETE')
  return toggleTask(a,task,at)
}
export function estimateFarm(desired:number,balance:number|undefined,rate:number|null){
  const deficit=balance===undefined?null:Math.max(0,desired-balance)
  return {deficit,days:deficit===0?0:deficit===null||rate===null||rate===0?null:Math.ceil(deficit/rate)}
}
export function eventStatus(e:Event,at:Date){
  const t=at.getTime()
  if(e.ends_at&&t>=Date.parse(e.ends_at))return 'ended'
  if(e.starts_at&&t<Date.parse(e.starts_at))return 'upcoming'
  return e.starts_at&&e.ends_at?'active':'unknown'
}
export function shopQueue(offers:Offer[],balances:{entity_id:string;quantity:number}[],at:Date){
  const remaining=new Map(balances.map(b=>[b.entity_id,b.quantity])),uncertain=new Set<string>()
  return offers.filter(o=>o.status==='planned').map(o=>{
    const cost=o.price===null?null:o.price*o.count,available=remaining.get(o.currency_id)
    const expired=o.expires_at!==null&&Date.parse(o.expires_at)<=at.getTime()
    const over=o.limit!==null&&o.count>o.limit
    const deficit=cost===null||available===undefined?null:Math.max(0,cost-available)
    const unknown=cost===null||available===undefined||o.limit===null||o.expires_at===null||uncertain.has(o.currency_id)
    // Blocked offers do not reserve. Unknown-cost offers make later same-currency results uncertain.
    if(!expired&&!over){
      if(cost===null)uncertain.add(o.currency_id)
      else if(available!==undefined)remaining.set(o.currency_id,Math.max(0,available-cost))
    }
    const state:'expired'|'over_limit'|'missing'|'unknown'|'ready'=expired?'expired':over?'over_limit':deficit!==null&&deficit>0?'missing':unknown?'unknown':'ready'
    return {offer:o,cost,deficit,output:o.pack===null?null:o.pack*o.count,state,uncertain:unknown}
  })
}
export function remapActivity(a:Activity,pid:string,resources:Map<string,string>):Activity{
  const tasks=new Map(a.tasks.map(t=>[t.id,crypto.randomUUID()]))
  return activitySchema.parse({...a,profile_id:pid,revision:0,tasks:a.tasks.map(t=>({...t,id:tasks.get(t.id)})),completions:a.completions.map(c=>({...c,task_id:tasks.get(c.task_id)})),farming:a.farming.map(f=>({...f,id:crypto.randomUUID(),resource_id:resources.get(f.resource_id)})),events:a.events.map(e=>({...e,id:crypto.randomUUID()})),offers:a.offers.map(o=>({...o,id:crypto.randomUUID(),currency_id:resources.get(o.currency_id)})),locations:a.locations.map(l=>({...l,id:crypto.randomUUID()}))})
}

// A queue-linked goal derives live requirements; it is never a second reservation of stock.
export function estimateQueueFarm(resourceId:string,queue:{target:{costs_complete:boolean};rows:{entity_id:string;needed:number;unknown:boolean}[]}[],balance:number|undefined,rate:number|null){
  let desired=0,unknown=false
  for(const entry of queue){
    unknown ||= !entry.target.costs_complete
    const row=entry.rows.find(r=>r.entity_id===resourceId)
    if(row){desired+=row.needed;unknown ||= row.unknown}
  }
  const {deficit,days}=desired===0&&!unknown?{deficit:0,days:0}:estimateFarm(desired,balance,rate)
  return {desired,deficit,days,unknown}
}
