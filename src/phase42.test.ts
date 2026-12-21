import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import {afterEach,beforeEach,expect,test} from 'vitest'
import {AvenorDB,parseBackup} from './storage'
import {blankHunter,latestStats,type Owned,type Build,type Stats} from './hunter'
let db:AvenorDB
const id=()=>crypto.randomUUID(),date='2026-12-20T00:00:00Z'
const own=(kind:Owned['kind'],name='Synthetic'):Owned=>({id:id(),kind,name,element:'',type:'',level:null,rarity:null,power:null,stage:null,character_id:null,status:'active',notes:'',created_at:date})
const stat=(rank:number):Stats=>({id:id(),adventure_rank:rank,adventure_progress:10,adventure_required:20,ecological_rank:null,research_level:null,observed_at:date})
const build=(o:Owned):Build=>({id:id(),name:'Synthetic build',notes:'',created_at:date,status:'active',slots:[{id:id(),kind:o.kind,label:'',reference:{mode:'owned',owned_id:o.id}},{id:id(),kind:'equipment',label:'planned slot',reference:{mode:'planned',name:'Synthetic planned equipment'}}]})
beforeEach(()=>{db=new AvenorDB('phase42-'+id())})
afterEach(async()=>{await db.delete()})
test('rank snapshots immutable; blank unknown; progress validation; timezone validation',async()=>{
  const p=await db.createProfile('A'),empty=(await db.getSnapshot(p.id)).hunter
  expect(latestStats(empty)).toBeUndefined()
  const a=await db.saveHunter(p.id,{...empty,info:{guild:'Synthetic guild',region:'',timezone:'Asia/Jakarta'},stats:[stat(5)]},0)
  const b=await db.saveHunter(p.id,{...a,stats:[...a.stats,stat(6)]},a.revision)
  expect(latestStats(b)?.adventure_rank).toBe(6);expect(b.stats[0].adventure_rank).toBe(5)
  await expect(db.saveHunter(p.id,{...b,stats:[stat(7)]},b.revision)).rejects.toThrow('STATS_HISTORY_IMMUTABLE')
  await expect(db.saveHunter(p.id,{...b,stats:[...b.stats,{...stat(7),adventure_progress:21}]},b.revision)).rejects.toThrow()
  await expect(db.saveHunter(p.id,{...b,info:{...b.info,timezone:'bad/timezone'}},b.revision)).rejects.toThrow()
})
test('duplicate weapon name independent; stable build refs, archive not delete',async()=>{
  const p=await db.createProfile('A'),h=blankHunter(p.id),c=own('character'),w={...own('weapon'),character_id:c.id},w2={...own('weapon'),character_id:c.id},b=build(w)
  const a=await db.saveHunter(p.id,{...h,owned:[c,w,w2],builds:[b]},0)
  const next=await db.saveHunter(p.id,{...a,owned:[c,{...w,name:'Renamed',status:'archived'},w2]},a.revision)
  expect(next.owned.filter(o=>o.kind==='weapon')).toHaveLength(2)
  expect(next.builds[0].slots[0].reference).toEqual({mode:'owned',owned_id:w.id})
  await expect(db.saveHunter(p.id,{...next,owned:[c,w2]},next.revision)).rejects.toThrow()
  expect((await db.getSnapshot(p.id)).hunter.owned).toHaveLength(3)
})
test('profile isolation, invalid slot type/reference and stale editor rejection',async()=>{
  const a=await db.createProfile('A'),b=await db.createProfile('B'),w=own('weapon'),h=blankHunter(a.id)
  const saved=await db.saveHunter(a.id,{...h,owned:[w]},0)
  await expect(db.saveHunter(b.id,saved,saved.revision)).rejects.toThrow('PROFILE_MISMATCH')
  await expect(db.saveHunter(b.id,{...blankHunter(b.id),builds:[build(w)]},0)).rejects.toThrow()
  const wrong=build(w);wrong.slots[0].kind='character'
  await expect(db.saveHunter(a.id,{...saved,builds:[wrong]},saved.revision)).rejects.toThrow()
  await expect(db.saveHunter(a.id,{...h,info:{...h.info,guild:'stale'}},0)).rejects.toThrow('STALE_HUNTER')
  expect((await db.getSnapshot(b.id)).hunter.owned).toEqual([])
})
test('backup v3 remaps all linked collection and build ids, preserves planned slots; old v2 accepted',async()=>{
  const p=await db.createProfile('A'),h=blankHunter(p.id),c=own('character'),w={...own('weapon'),character_id:c.id}
  await db.saveHunter(p.id,{...h,owned:[c,w],builds:[build(w)],stats:[stat(5)]},0)
  const raw=await db.exportProfile(p.id),copy=await db.importProfile(raw),restored=(await db.getSnapshot(copy.id)).hunter
  expect(restored.profile_id).toBe(copy.id)
  expect(restored.owned[1].character_id).toBe(restored.owned[0].id)
  expect(restored.owned[1].id).not.toBe(w.id)
  expect(restored.builds[0].slots[0].reference).toEqual({mode:'owned',owned_id:restored.owned[1].id})
  expect(restored.builds[0].slots[1].reference).toEqual({mode:'planned',name:'Synthetic planned equipment'})
  expect(restored.stats[0].adventure_rank).toBe(5)
  const v2=JSON.parse(raw);delete v2.hunter;delete v2.activity;v2.backup_schema_version=2
  expect(parseBackup(JSON.stringify(v2)).hunter.owned).toEqual([])
  const bad=JSON.parse(raw);bad.hunter.builds[0].slots[0].reference.owned_id=id()
  await expect(db.importProfile(JSON.stringify(bad))).rejects.toThrow()
  expect(await db.profiles.count()).toBe(2)
})
test('actual v2 database upgrades without losing profile/catalog target tables',async()=>{
  const old=new Dexie(db.name)
  old.version(1).stores({profiles:'id,created_at',entities:'id,profile_id,[profile_id+kind]',balances:'[profile_id+entity_id],profile_id',ledger:'id,profile_id,&[profile_id+sequence],[profile_id+entity_id]',preferences:'id'})
  old.version(2).stores({targets:'id,profile_id',catalog:'id'})
  const pid=id();await old.table('profiles').add({id:pid,nickname:'Previous',created_at:date,updated_at:date,next_sequence:1})
  await old.table('catalog').add({id:'active',data:{catalog_schema_version:1,dataset_version:'synthetic',sources:[],entities:[],relations:[]}})
  old.close()
  expect((await db.getSnapshot(pid)).hunter).toEqual(blankHunter(pid))
  expect((await db.catalog.get('active'))?.data.dataset_version).toBe('synthetic')
})
