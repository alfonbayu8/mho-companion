import {expect,test} from 'vitest'
import {referenceCatalog,referenceGear} from './referenceCatalog'
import {monsterDataCoverage,auditStudyCoverage} from './monsterReference'
import {characterReference} from './characterReference'
import {buddyReference} from './buddyReference'
import {referenceVisages} from './visageReference'
import {apexCandidates} from './referenceGearAudit'
import {modules,tabs} from './modules'

test('runtime catalogue and module audit: identities, references, completeness counts—not game completeness',()=>{
 const {entities,relations,sources}=referenceCatalog
 const tally=Object.fromEntries([...new Set(entities.map(e=>e.kind))].map(kind=>[kind,entities.filter(e=>e.kind===kind).length]))
 expect(new Set(entities.map(e=>e.id)).size).toBe(entities.length)
 expect(new Set(sources.map(e=>e.id)).size).toBe(sources.length)
 const ids=new Set(entities.map(e=>e.id))
 expect(relations.every(r=>ids.has(r.from_entity_id)&&ids.has(r.to_entity_id))).toBe(true)
 expect(modules).toHaveLength(18);expect(new Set(modules.map(m=>m.path)).size).toBe(18);expect(tabs).toHaveLength(5)
 const weapons=referenceGear.filter(g=>g.type==='weapon'),armor=referenceGear.filter(g=>g.type==='armor')
 const allStages=referenceGear.flatMap(g=>g.stages)
 expect(referenceGear.every(g=>g.zenny_free===true)).toBe(true)
 expect(allStages.filter(s=>s.complete).every(s=>s.costs.every(c=>c.quantity!==null))).toBe(true)
 const notes=auditStudyCoverage();expect(notes.duplicateIds).toBe(0)
 console.log('RUNTIME_AUDIT '+JSON.stringify({dataset:referenceCatalog.dataset_version,entries:entities.length,relations:relations.length,sources:sources.length,kinds:tally,verification:entities.reduce<Record<string,number>>((m,x)=>(m[x.verification_status]=(m[x.verification_status]??0)+1,m),{}),weapons:weapons.length,armor:armor.length,completeWeaponPaths:weapons.filter(g=>g.stages.length===g.max_rarity-g.initial_rarity+1&&g.stages.every(s=>s.complete)).length,stages:allStages.length,completeStages:allStages.filter(s=>s.complete).length,apex:apexCandidates.length,monsters:monsterDataCoverage,notes,keepsakes:characterReference.length,buddies:buddyReference.length,visageNames:new Set(referenceVisages.visages.map(v=>v.name)).size,visageMemberships:referenceVisages.visages.length,visageSetEffects:referenceVisages.set_effects.length}))
})
