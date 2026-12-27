import 'fake-indexeddb/auto'
import {test,expect} from 'vitest'
import {appendChallengeRun,removeChallengeRun,blankJournal,challengeJournalSchema,type ChallengeRun} from './challengeJournal'
import {AvenorDB,parseBackup} from './storage'
const fri=new Date('2026-12-24T21:00:00Z'),mon=new Date('2026-12-27T21:00:00Z')
const base=():Omit<ChallengeRun,'recorded_at'>=>({id:crypto.randomUUID(),mode:'radiant',period:'2026-12-25',season:'S0',monster:'Radiant Great Jagras',stage:'10',outcome:'clear',ticket:'spent',grade:null,rewards:[{name:'Hunting Coin',quantity:null}],notes:''})
test('run log preserves unknown reward, rejects duplicates, invalid stages, modes and reset races',()=>{
 const input=base(),j=appendChallengeRun(blankJournal(),input,fri)
 expect(j.runs?.[0].rewards[0].quantity).toBeNull()
 expect(j.weeks).toEqual([]);expect(j.radiant).toEqual([])
 expect(()=>appendChallengeRun(j,input,fri)).toThrow('DUPLICATE_RUN')
 expect(()=>appendChallengeRun(j,{...base(),stage:'11'},fri)).toThrow()
 expect(()=>appendChallengeRun(j,{...base(),period:'2026-12-18'},fri)).toThrow()
 expect(()=>appendChallengeRun(j,{...base(),mode:'arena-solo',stage:'Solo',period:'2026-12-21'},fri)).toThrow()
 expect(()=>appendChallengeRun(j,{...base(),mode:'apex',stage:'Normal',period:'2026-12-21'},mon)).toThrow()
 expect(()=>appendChallengeRun(j,{...base(),rewards:[{name:'Coin',quantity:1},{name:'coin',quantity:2}]},fri)).toThrow()
 expect(removeChallengeRun(j,input.id).runs).toEqual([])
 expect(()=>removeChallengeRun(j,crypto.randomUUID())).toThrow('RUN_NOT_FOUND')
 expect(challengeJournalSchema.parse(blankJournal()).runs).toBeUndefined()
})
test('run observations remain profile-scoped, stale writes rejected, clone backup and no automatic rewards',async()=>{
 const d=new AvenorDB('run-log-'+crypto.randomUUID())
 try{
 const p=await d.createProfile('QA'),s=await d.getSnapshot(p.id),input=base()
 const journal=appendChallengeRun(blankJournal(),input,fri)
 const updated=await d.saveActivity(p.id,{...s.activity,challenge_journal:journal},s.activity.revision)
 await expect(d.saveActivity(p.id,{...s.activity,challenge_journal:journal},s.activity.revision)).rejects.toThrow('STALE_ACTIVITY')
 const raw=await d.exportProfile(p.id);expect(parseBackup(raw).activity.challenge_journal?.runs).toEqual(journal.runs)
 const clone=await d.importProfile(raw),snapshot=await d.getSnapshot(clone.id)
 expect(snapshot.activity.challenge_journal?.runs).toEqual(journal.runs)
 expect(snapshot.balances).toEqual([]);expect(snapshot.transactions).toEqual([])
 const other=await d.createProfile('Other');expect((await d.getSnapshot(other.id)).activity.challenge_journal).toBeUndefined()
 await d.selectProfile(p.id)
 await d.saveActivity(p.id,{...updated,challenge_journal:removeChallengeRun(journal,input.id)},updated.revision)
 expect((await d.getSnapshot(p.id)).activity.challenge_journal?.runs).toEqual([])
 expect((await d.getSnapshot(clone.id)).activity.challenge_journal?.runs).toHaveLength(1)
 }finally{await d.delete()}
})
