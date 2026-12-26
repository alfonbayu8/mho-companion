import 'fake-indexeddb/auto'
import {test,expect} from 'vitest'
import {AvenorDB} from './storage'
import {gearSlots,quickEquipPreview} from './buildBridge'
import {referenceGear} from './referenceCatalog'
import {availabilityPending} from './weaponAvailability'
import {gearPlan} from './wikiEngine'
import type {Build,Owned} from './hunter'
const id=()=>crypto.randomUUID(),time='2026-12-26T00:00:00Z'
const gear=referenceGear.find(g=>g.type==='weapon'&&!availabilityPending(g))!
const build=(name:string):Build=>({id:id(),name:'Example build',notes:'',status:'active',created_at:time,slots:[{id:id(),kind:'weapon',label:'Weapon',reference:{mode:'planned',name}}]})
const owned=(name:string):Owned=>({id:id(),kind:'weapon',name,element:'',type:'',level:null,rarity:gear.initial_rarity,power:null,stage:null,character_id:null,status:'active',notes:'',created_at:time})
test('Quick Equip uses exact unique active match, not ambiguous or already used item',async()=>{
 const d=new AvenorDB('build-bridge-'+id())
 try{
  const p=await d.createProfile('QA'),h=(await d.getSnapshot(p.id)).hunter,b=build(gear.name),a=owned(gear.name)
  expect(quickEquipPreview(b,{...h,owned:[a]})).toHaveLength(1)
  expect(quickEquipPreview(b,{...h,owned:[a,owned(gear.name)]})).toEqual([])
  expect(quickEquipPreview(b,{...h,owned:[{...a,status:'archived'}]})).toEqual([])
  const twice={...b,slots:[...b.slots,{...b.slots[0],id:id()}]}
  expect(quickEquipPreview(twice,{...h,owned:[a]})).toHaveLength(1)
 }finally{await d.delete()}
})
test('build target drafts use shared recipe, prevent repeats and preserve source on restore',async()=>{
 const d=new AvenorDB('build-bridge-'+id())
 try{
  const p=await d.createProfile('QA'),h=(await d.getSnapshot(p.id)).hunter,b=build(gear.name)
  const saved=await d.saveHunter(p.id,{...h,builds:[b]},h.revision)
  const row=gearSlots(b,saved,referenceGear,[])[0]
  expect(row.gear?.id).toBe(gear.id)
  const plan=gearPlan(gear,0,gear.initial_rarity)
  const options={name:b.name,build:{id:b.id,revision:saved.revision,rows:[{slot_id:b.slots[0].id,gear_id:gear.id}]}}
  const [t]=await d.saveWikiPlans(p.id,[plan],options)
  expect(t.costs_complete).toBe(false);expect(t.build_origin).toMatchObject({build_id:b.id,slot_id:b.slots[0].id,gear_id:gear.id})
  await expect(d.saveWikiPlans(p.id,[plan],options)).rejects.toThrow('DUPLICATE_BUILD_TARGET')
  await expect(d.saveWikiPlans(p.id,[plan],{...options,build:{...options.build,revision:h.revision}})).rejects.toThrow('STALE_BUILD')
  const s=await d.getSnapshot(p.id);expect(s.transactions).toHaveLength(0)
  expect(gearSlots(b,s.hunter,referenceGear,s.targets)[0].blocked?.id).toBe(t.id)
  const copy=await d.importProfile(await d.exportProfile(p.id)),clone=await d.getSnapshot(copy.id)
  expect(clone.targets[0].build_origin?.build_id).toBe(clone.hunter.builds[0].id)
  expect(clone.targets[0].build_origin?.slot_id).toBe(clone.hunter.builds[0].slots[0].id)
  expect(clone.targets[0].build_origin?.build_id).not.toBe(b.id)
 }finally{await d.delete()}
})
