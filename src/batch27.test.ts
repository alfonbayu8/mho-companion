import 'fake-indexeddb/auto'
import {expect,test} from 'vitest'
import {huntGate,huntGateStatus,ecologyRanks,expeditionReference,freeHunt6} from './progressionGates'
import {evaluateHunts,suggestHunts,gameModes} from './gameModes'
import {AvenorDB} from './storage'
import {apexPlan,exactProgressionPlan} from './wikiEngine'
import {compareGearRecipe} from './recipeReview'
import {s1ApexCandidates} from './season1Reference'
import {referenceCatalog,referenceId} from './referenceCatalog'
test('reference gates preserve split mode thresholds and conflicting candidate data',()=>{
 expect(gameModes.hunt.modes.flatMap(m=>m.difficulties.map(d=>huntGate(m.name,d.difficulty))).filter(g=>g.rank!==null)).toHaveLength(28)
 expect(huntGate('Buddy Upgrade Materials',5).rank).toBe(7)
 expect(huntGate('Keepsake Upgrade Materials',5).rank).toBe(6)
 expect(huntGateStatus('Visage Upgrade Materials',3,5)).toBe('conflict')
 expect(huntGateStatus('Visage Upgrade Materials',3,6)).toBe('candidate-open')
 expect(ecologyRanks.find(r=>r.rank===9)?.buddy).toBeNull()
 expect(expeditionReference.permitStages).toEqual([21,125])
 expect(freeHunt6).toMatchObject({ar:54,er:9})
 expect(huntGate('Zenny',1).rank).toBeNull()
 expect(()=>huntGateStatus('Zenny',1,11)).toThrow()
 const row=referenceCatalog.entities.find(e=>e.id===referenceId('farming','Hunt Request: Visage Upgrade Materials D3'))
 expect(row?.description).toContain('conflicting sources')
})
test('optional ER filtering excludes locked and conflicting requests without changing reward table',()=>{
 const demand=[{name:'Primeberry',kind:'material',deficit:100}]
 expect(suggestHunts(100,5,demand,'smart',6)).toEqual([])
 expect(suggestHunts(100,5,demand,'smart',7)[0].mode).toBe('Buddy Upgrade Materials')
 expect(suggestHunts(100,5,[],'zenny',5)).toEqual([])
 expect(()=>evaluateHunts(20,[{mode:'Visage Upgrade Materials',difficulty:3,runs:1}],5)).toThrow('HUNT_RANK')
 expect(evaluateHunts(20,[{mode:'Zenny',difficulty:5,runs:1}],6).rewards.Zenny).toBe(80000)
 expect(evaluateHunts(20,[{mode:'Zenny',difficulty:5,runs:1}]).rewards.Zenny).toBe(80000)
})
test('Apex and deterministic progression recipe review is read-only, roundtrips; auto Berry allocation remains untracked',async()=>{
 const db=new AvenorDB('b27-'+crypto.randomUUID())
 try{
 const profile=await db.createProfile('QA')
 const plans=[apexPlan(s1ApexCandidates[0].name,14,17,0,5,0,0,'S1'),
 exactProgressionPlan('Arkaya','character',{level:60,ascended:true},{level:70,ascended:false}),
 exactProgressionPlan('Buddy','buddy',{level:60,ascended:true},{level:70,ascended:false},'Dewberry'),
 exactProgressionPlan('Buddy','buddy',{level:60,ascended:true},{level:70,ascended:false},'auto')]
 const targets=await db.saveWikiPlans(profile.id,plans)
 const snapshot=await db.getSnapshot(profile.id)
 expect(targets.map(t=>compareGearRecipe(t,snapshot.entities,[]).state)).toEqual(['same','same','same','untracked'])
 const changed={...targets[0],costs:targets[0].costs.map((c,i)=>i===0?{...c,quantity:999}:c)}
 expect(compareGearRecipe(changed,snapshot.entities,[]).state).toBe('changed')
 expect((await db.getSnapshot(profile.id)).targets).toEqual(snapshot.targets)
 expect(snapshot.transactions).toEqual([])
 const clone=await db.importProfile(await db.exportProfile(profile.id)),restored=await db.getSnapshot(clone.id)
 expect(restored.targets.map(t=>compareGearRecipe(t,restored.entities,[]).state).sort()).toEqual(['same','same','same','untracked'])
 }finally{await db.delete()}
})

import {blankJournal,saveWeek} from './challengeJournal'
test('current patch snapshot accepts observed carryover/additional Apex orders without rewriting historical rules',()=>{
 const row={period:'2026-12-28',apexUsed:7,bountyUsed:4,fortifyExchanges:0,arenaSolo:null,arenaSquad:null,updated:'2026-12-28T00:00:00Z'}
 const now=new Date(row.updated)
 expect(()=>saveWeek(blankJournal(),row,now)).toThrow()
 const current=saveWeek(blankJournal(),{...row,rule_profile:'current-reference'},now)
 expect(current.weeks[0].apexUsed).toBe(7)
 expect(current.weeks[0].bountyUsed).toBe(4)
 expect(current.fortify).toBeNull()
})
