import 'fake-indexeddb/auto'
import {expect,test} from 'vitest'
import {blankJournal,challengePeriods,saveWeek,saveRadiant,recordedExchangeSpend,challengeJournalSchema} from './challengeJournal'
import {AvenorDB,parseBackup} from './storage'
const fri=new Date('2026-12-24T21:00:00Z'),mon=new Date('2026-12-27T21:00:00Z')
test('server reset: Friday hunt, daily issue and Monday weekly rollover, Friday exchange rollover',()=>{
 expect(challengePeriods(new Date(fri.getTime()-1))).toMatchObject({radiant:'2026-12-18',radiantOpen:false,radiantIssued:3})
 expect(challengePeriods(fri)).toEqual({week:'2026-12-21',radiant:'2026-12-25',radiantOpen:true,radiantIssued:1})
 expect(challengePeriods(new Date('2026-12-25T21:00:00Z')).radiantIssued).toBe(2)
 expect(challengePeriods(mon)).toEqual({week:'2026-12-28',radiant:'2026-12-25',radiantOpen:false,radiantIssued:3})
})
test('weekly records reject excess tickets and stale period; persistent claims retained',()=>{
 const row={period:'2026-12-21',apexUsed:3,bountyUsed:4,fortifyExchanges:1,arenaSolo:'S' as const,arenaSquad:null,updated:fri.toISOString()}
 const j={...blankJournal(),fortify:{balance:4,updated:fri.toISOString()},apexFirstClears:[{season:'S0',monster:'Ruger Aidal',claimed:['Normal' as const],updated:fri.toISOString()}]}
 const next=saveWeek(j,row,fri)
 expect(next.fortify?.balance).toBe(4);expect(next.apexFirstClears).toEqual(j.apexFirstClears)
 expect(()=>saveWeek(j,{...row,apexUsed:4},fri)).toThrow()
 expect(()=>saveWeek(j,{...row,bountyUsed:5},fri)).toThrow()
 expect(()=>saveWeek(j,row,mon)).toThrow('PERIOD_CHANGED')
 expect(saveWeek(next,{...row,period:'2026-12-28',apexUsed:0},mon).weeks).toHaveLength(2)
})
test('Radiant shop separate price tiers and limits; no future tickets, no monster mixing',()=>{
 const r={period:'2026-12-25',monster:'Radiant Great Jagras',ticketsUsed:1,firstClearThrough:10,coinBalance:null,purchases:[{id:'radiant-exchange-1',count:1},{id:'radiant-exchange-2',count:1}],updated:fri.toISOString()}
 const j=saveRadiant(blankJournal(),r,fri)
 expect(recordedExchangeSpend(r)).toBe(2000)
 expect(()=>saveRadiant(j,{...r,ticketsUsed:2},fri)).toThrow('TICKET_NOT_ISSUED')
 expect(()=>saveRadiant(j,{...r,monster:'Other'},fri)).toThrow('RADIANT_MONSTER_LOCKED')
 expect(()=>saveRadiant(j,{...r,purchases:[{id:'radiant-exchange-1',count:2}]},fri)).toThrow()
 expect(()=>challengeJournalSchema.parse({...j,radiant:[r,r]})).toThrow()
})
test('journal persists in profile backup, new profile restore and no inventory mutations',async()=>{
 const d=new AvenorDB('weekly-journal-'+crypto.randomUUID())
 try{
  const p=await d.createProfile('Test'),s=await d.getSnapshot(p.id)
  const journal=saveWeek(blankJournal(),{period:'2026-12-21',apexUsed:2,bountyUsed:null,fortifyExchanges:null,arenaSolo:null,arenaSquad:null,updated:fri.toISOString()},fri)
  const next=await d.saveActivity(p.id,{...s.activity,challenge_journal:journal},s.activity.revision)
  expect(next.challenge_journal).toEqual(journal)
  await expect(d.saveActivity(p.id,{...s.activity,challenge_journal:journal},s.activity.revision)).rejects.toThrow('STALE_ACTIVITY')
  const backup=await d.exportProfile(p.id)
  expect(parseBackup(backup).activity.challenge_journal).toEqual(journal)
  const copy=await d.importProfile(backup),s2=await d.getSnapshot(copy.id)
  expect(s2.activity.challenge_journal).toEqual(journal);expect(s2.transactions).toHaveLength(0)
 }finally{await d.delete()}
})
