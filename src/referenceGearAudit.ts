// Cross-index gear audit, 2026-12-21. Community candidates, not game-client verification.
// Missing numerical rows are absent deliberately; do not synthesize from neighbouring rarity.
import names from './referenceWeaponAuditNames.json'
import w1 from './referenceWeaponAudit-1.json'
import w2 from './referenceWeaponAudit-2.json'
import w3 from './referenceWeaponAudit-3.json'
import w4 from './referenceWeaponAudit-4.json'
import apex from './referenceApexAudit.json'
import skills from './referenceArmorSkillAudit.json'
import type {BatchGear} from './referenceGearData'
import type {WikiGear} from './wikiDataset'
const get=(list:readonly string[],index:number)=>{const v=list[index];if(v===undefined)throw Error('AUDIT_INDEX');return v}
export const auditGear:BatchGear[]=[...w1,...w2,...w3,...w4].map(w=>({
 name:w.n,source:get(names.sources,w.u),aliases:w.aliases,initial:w.i,max:w.x,
 stages:w.r.map(([rarity,src,...costs])=>{
  if(costs.length%2!==0||!costs.length)throw Error('AUDIT_INGREDIENT_ROW')
  return {rarity,source:get(names.sources,src),ingredients:Array.from({length:costs.length/2},(_,i)=>[get(names.materials,costs[i*2]),costs[i*2+1]] as const)}
 }),
 skills:[],weaponType:w.t as WikiGear['weapon_type'],attribute:w.a as WikiGear['attribute'],slot:null,set:null,monster:null,effect:null,effectName:null,pieces:null
}))
export const auditArmorSkills=skills
export const apexCandidates=apex
export const apexIndexSource='https://monsterhunteroutlanders.cc/weapons/'
