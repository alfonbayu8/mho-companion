import {z} from 'zod'
import radiant from '../docs/data/radiant-hunt-exchange.json'

const day=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(s=>{const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s})
const count=z.number().int().min(0).max(1000000)
const grade=z.enum(['S','A','B','C']).nullable()
const time=z.string().datetime()
const label=z.string().trim().min(1).max(100)
export const weekEntry=z.object({period:day,rule_profile:z.enum(['legacy','current-reference']).optional(),apexUsed:count.nullable(),bountyUsed:count.nullable(),fortifyExchanges:count.nullable(),arenaSolo:grade,arenaSquad:grade,updated:time}).strict().superRefine((r,ctx)=>{
 if(new Date(r.period+'T00:00:00Z').getUTCDay()!==1||r.rule_profile!=='current-reference'&&(r.apexUsed!==null&&r.apexUsed>3||r.bountyUsed!==null&&r.fortifyExchanges!==null&&r.bountyUsed>3+r.fortifyExchanges))ctx.addIssue({code:'custom',message:'WEEK_RANGE'})
})
export const radiantEntry=z.object({period:day,monster:label,ticketsUsed:count.max(3).nullable(),firstClearThrough:count.max(10).nullable(),coinBalance:count.nullable(),purchases:z.array(z.object({id:z.string(),count:count}).strict()).max(17),updated:time}).strict().superRefine((r,ctx)=>{
 if(new Date(r.period+'T00:00:00Z').getUTCDay()!==5||new Set(r.purchases.map(p=>p.id)).size!==r.purchases.length||r.purchases.some(p=>{const row=radiant.listings.find(x=>x.id===p.id);return !row||(row.weeklyLimit!==null&&p.count>row.weeklyLimit)}))ctx.addIssue({code:'custom',message:'RADIANT_RANGE'})
})
const firstClear=z.object({season:label,monster:label,claimed:z.array(z.enum(['Normal','Veteran','Apex'])).max(3),updated:time}).strict().refine(r=>new Set(r.claimed).size===r.claimed.length)
const monsterGrade=z.object({scope:z.enum(['normal','master']),period:label,fight:z.string(),grade:grade,updated:time}).strict().refine(r=>r.scope==='normal'?/^(?:[1-6][ab]|[7-9])$/.test(r.fight):/^[1-4]$/.test(r.fight))
export const runModes=['apex','radiant','bounty','arena-solo','arena-squad','monster-normal','monster-master'] as const
export type RunMode=typeof runModes[number]
export const runOptions:Record<RunMode,readonly string[]>={apex:['Normal','Veteran','Apex'],radiant:Array.from({length:10},(_,i)=>String(i+1)),bounty:['1','2','3','4','5'],'arena-solo':['Solo'],'arena-squad':['Squad'],'monster-normal':[...Array.from({length:6},(_,i)=>[String(i+1)+'a',String(i+1)+'b']).flat(),'7','8','9'],'monster-master':['1','2','3','4']}
const ticketMode=(mode:RunMode)=>mode==='apex'||mode==='radiant'||mode==='bounty'
export const runEntrySchema=z.object({
 id:z.string().uuid(),mode:z.enum(runModes),period:label,season:label,monster:label,stage:label,
 outcome:z.enum(['clear','failed','unknown']),ticket:z.enum(['spent','not-spent','unrecorded']),grade,
 rewards:z.array(z.object({name:label,quantity:count.nullable()}).strict()).max(20),recorded_at:time,notes:z.string().max(300)
}).strict().superRefine((r,ctx)=>{
 const p=challengePeriods(new Date(r.recorded_at)),period=r.mode==='radiant'?p.radiant:p.week
 if(!runOptions[r.mode].includes(r.stage)||!ticketMode(r.mode)&&r.ticket!=='unrecorded'||!r.mode.startsWith('arena-')&&!r.mode.startsWith('monster-')&&r.grade!==null||!r.mode.startsWith('monster-')&&r.period!==period||new Set(r.rewards.map(x=>x.name.toLowerCase())).size!==r.rewards.length)ctx.addIssue({code:'custom',message:'RUN_RANGE'})
})
export type ChallengeRun=z.infer<typeof runEntrySchema>
export const challengeJournalSchema=z.object({
 weeks:z.array(weekEntry).max(520),radiant:z.array(radiantEntry).max(520),apexFirstClears:z.array(firstClear).max(100),
 monsterGrades:z.array(monsterGrade).max(2000),
 runs:z.array(runEntrySchema).max(1000).optional(),
 fortify:z.object({balance:count,updated:time}).strict().nullable()
}).strict().superRefine((j,ctx)=>{
 const unique=(keys:string[])=>new Set(keys).size===keys.length
 if(!unique((j.runs??[]).map(r=>r.id))||!unique(j.weeks.map(r=>r.period))||!unique(j.radiant.map(r=>r.period))||!unique(j.apexFirstClears.map(r=>r.season.toLowerCase()+'|'+r.monster.toLowerCase()))||!unique(j.monsterGrades.map(r=>r.scope+'|'+r.period.toLowerCase()+'|'+r.fight)))ctx.addIssue({code:'custom',message:'DUPLICATE_PERIOD'})
})
export type ChallengeJournal=z.infer<typeof challengeJournalSchema>
export type WeekEntry=z.infer<typeof weekEntry>
export type RadiantEntry=z.infer<typeof radiantEntry>
export const blankJournal=():ChallengeJournal=>({weeks:[],radiant:[],apexFirstClears:[],monsterGrades:[],fortify:null})
// Server calendar day begins at 05:00 UTC+8 (21:00 UTC previous date).
export function challengePeriods(at:Date){
 const d=new Date(at.getTime()+3*3600000),dayOfWeek=d.getUTCDay()
 const date=(delta:number)=>new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()+delta)).toISOString().slice(0,10)
 const fridayOffset=(dayOfWeek-5+7)%7
 return {week:date(-((dayOfWeek+6)%7)),radiant:date(-fridayOffset),radiantOpen:fridayOffset<3,radiantIssued:Math.min(3,fridayOffset+1)}
}
export function saveWeek(j:ChallengeJournal,r:WeekEntry,at:Date){
 if(r.period!==challengePeriods(at).week)throw Error('PERIOD_CHANGED')
 return challengeJournalSchema.parse({...j,weeks:[...j.weeks.filter(w=>w.period!==r.period),{...r,updated:at.toISOString()}]})
}
export function saveRadiant(j:ChallengeJournal,r:RadiantEntry,at:Date){
 const p=challengePeriods(at)
 if(r.period!==p.radiant)throw Error('PERIOD_CHANGED')
 if(r.ticketsUsed!==null&&r.ticketsUsed>p.radiantIssued)throw Error('TICKET_NOT_ISSUED')
 const existing=j.radiant.find(x=>x.period===r.period)
 if(existing&&existing.monster.toLowerCase()!==r.monster.trim().toLowerCase())throw Error('RADIANT_MONSTER_LOCKED')
 return challengeJournalSchema.parse({...j,radiant:[...j.radiant.filter(w=>w.period!==r.period),{...r,updated:at.toISOString()}]})
}
export function recordedExchangeSpend(r:RadiantEntry) {return r.purchases.reduce((n,p)=>n+(radiant.listings.find(x=>x.id===p.id)?.price??0)*p.count,0)}

export function appendChallengeRun(j:ChallengeJournal,r:Omit<ChallengeRun,'recorded_at'>,at:Date){
 if((j.runs??[]).some(x=>x.id===r.id))throw Error('DUPLICATE_RUN')
 return challengeJournalSchema.parse({...j,runs:[...j.runs??[],{...r,recorded_at:at.toISOString()}]})
}
export function removeChallengeRun(j:ChallengeJournal,id:string){
 if(!(j.runs??[]).some(x=>x.id===id))throw Error('RUN_NOT_FOUND')
 return challengeJournalSchema.parse({...j,runs:j.runs!.filter(x=>x.id!==id)})
}
