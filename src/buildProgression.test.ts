import 'fake-indexeddb/auto'
import {expect,test} from 'vitest'
import {AvenorDB} from './storage'
import {progressionRows,progressionDraft} from './buildProgression'
import {s1ApexCandidates} from './season1Reference'
import type {Build,Owned} from './hunter'
const id=()=>crypto.randomUUID(),time='2026-12-28T00:00:00Z'
const slot=(kind:Owned['kind'],name:string)=>({id:id(),kind,label:kind,reference:{mode:'planned' as const,name}})
test('build progression uses shared calculators and explicit endpoints without invented costs',async()=>{
 const d=new AvenorDB('progression-'+id())
 try{
 const p=await d.createProfile('QA'),h=(await d.getSnapshot(p.id)).hunter
 const build:Build={id:id(),name:'Progression',notes:'',status:'active',created_at:time,slots:[slot('character','Arkaya'),slot('buddy','Example Buddy'),slot('visage','Example Visage'),slot('weapon',s1ApexCandidates[0].name),slot('weapon','Unidentified weapon')]}
 const saved=await d.saveHunter(p.id,{...h,builds:[build]},h.revision)
 const rows=progressionRows(build,saved,[])
 expect(rows.map(r=>r.kind)).toEqual(['character','buddy','visage','apex'])
 const plans=[
 progressionDraft(rows[0],{kind:'character',from:{level:61,ascended:false},to:{level:70,ascended:false}}),
 progressionDraft(rows[1],{kind:'buddy',from:{level:60,ascended:true},to:{level:70,ascended:false}}),
 progressionDraft(rows[2],{kind:'visage',quality:'Superior',level:2,target:4,xp:0,sketched:1,sketchTarget:2}),
 progressionDraft(rows[3],{kind:'apex',current:14,target:17,awakened:0,desiredAwakening:5})]
 expect(plans[0].steps[0].complete).toBe(false)
 expect(plans[1].steps[0].costs.some(c=>c.name==='Dewberry')).toBe(true)
 expect(plans[2].steps).toHaveLength(2)
 expect(plans[3].steps.some(s=>s.costs.some(c=>c.name==='Zenny'&&c.quantity===null))).toBe(true)
 const options={build:{id:build.id,revision:saved.revision,rows:rows.map(r=>({slot_id:r.slot.id,gear_id:r.key}))}}
 const targets=await d.saveWikiPlans(p.id,plans,options)
 expect(targets).toHaveLength(4);expect(targets.every(t=>!t.costs_complete)).toBe(true)
 await expect(d.saveWikiPlans(p.id,plans,options)).rejects.toThrow('DUPLICATE_BUILD_TARGET')
 const snapshot=await d.getSnapshot(p.id)
 expect(snapshot.transactions).toHaveLength(0);expect(snapshot.balances).toHaveLength(0)
 expect(progressionRows(build,saved,snapshot.targets).every(r=>r.blocked)).toBe(true)
 const clone=await d.importProfile(await d.exportProfile(p.id)),restored=await d.getSnapshot(clone.id)
 expect(restored.targets.every(t=>t.build_origin?.build_id===restored.hunter.builds[0].id)).toBe(true)
 }finally{await d.delete()}
})
test('reject wrong progression kind, archived owned, mismatched actual level and forged origin',async()=>{
 const d=new AvenorDB('progression-guard-'+id())
 try{
 const p=await d.createProfile('QA'),h=(await d.getSnapshot(p.id)).hunter
 const owned:Owned={id:id(),kind:'buddy',name:'Buddy',element:'',type:'',level:60,rarity:null,power:null,stage:null,character_id:null,notes:'',status:'active',created_at:time}
 const build:Build={id:id(),name:'Guard',notes:'',status:'active',created_at:time,slots:[{id:id(),kind:'buddy',label:'Buddy',reference:{mode:'owned',owned_id:owned.id}}]}
 const saved=await d.saveHunter(p.id,{...h,owned:[owned],builds:[build]},h.revision)
 const row=progressionRows(build,saved,[])[0]
 expect(progressionRows(build,{...saved,owned:[{...owned,status:'archived'}]},[])).toEqual([])
 expect(()=>progressionDraft(row,{kind:'buddy',from:{level:59,ascended:false},to:{level:70,ascended:false}})).toThrow('ACTUAL_PROGRESS_MISMATCH')
 const plan=progressionDraft(row,{kind:'buddy',from:{level:60,ascended:true},to:{level:70,ascended:false}})
 await expect(d.saveWikiPlans(p.id,[plan],{build:{id:build.id,revision:saved.revision,rows:[{slot_id:row.slot.id,gear_id:'progression:character:buddy'}]}})).rejects.toThrow('INVALID_BUILD_SLOT')
 expect((await d.getSnapshot(p.id)).targets).toEqual([])
 }finally{await d.delete()}
})
