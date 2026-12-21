// Numerical candidate recipes and exact rarity rows. Dictionaries preserve names
// without repeating them thousands of times. No artwork or guide prose bundled.
import names from './referenceGearNames.json'
import armor1 from './referenceArmorBatch3-1.json'
import armor2 from './referenceArmorBatch3-2.json'
import armor3 from './referenceArmorBatch3-3.json'
import armor4 from './referenceArmorBatch3-4.json'
import weapons from './referenceWeaponBatch3.json'
import type {WikiGear} from './wikiDataset'
type Ingredient=readonly [string,number]
type Stage={rarity:number;ingredients:Ingredient[];source:string}
type SkillRow=WikiGear['skills'][number]
const get=(list:readonly string[],index:number)=>{const val=list[index];if(val===undefined)throw Error('REFERENCE_INDEX');return val}
const ingredients=(nums:number[]):Ingredient[]=>{
 if(nums.length%2!==0)throw Error('REFERENCE_INGREDIENT_ROW')
 return Array.from({length:nums.length/2},(_,i)=>[get(names.materials,nums[i*2]),nums[i*2+1]])
}
const skills=(nums:number[]):SkillRow=>{
 const [rarity,...triples]=nums;if(triples.length%3!==0)throw Error('REFERENCE_SKILL_ROW')
 return {rarity,skills:Array.from({length:triples.length/3},(_,i)=>({name:get(names.skills,triples[i*3]),level:triples[i*3+1],max:triples[i*3+2]}))}
}
export type BatchGear={name:string;source:string;aliases:string[];initial:number;max:number;stages:Stage[];skills:SkillRow[];weaponType:WikiGear['weapon_type'];attribute:WikiGear['attribute'];slot:WikiGear['slot'];set:string|null;monster:string|null;effect:string|null;effectName:string|null;pieces:number|null}
export const batch3Gear:BatchGear[]=[
 ...[...armor1,...armor2,...armor3,...armor4].flatMap(a=>a.parts.map(p=>({
  name:p.n,source:get(names.sources,a.u),aliases:p.a,initial:p.i,max:p.x,stages:p.r.map(([rarity,...costs])=>({rarity,ingredients:ingredients(costs),source:get(names.sources,a.u)})),skills:p.k.map(skills),
  weaponType:null,attribute:null,slot:p.s as WikiGear['slot'],set:a.n,monster:a.m,effect:a.e,effectName:a.k,pieces:a.p
 }))),
 ...weapons.map(w=>({
  name:w.n,source:get(names.sources,w.u),aliases:w.aliases,initial:w.i,max:w.x,stages:w.r.map(([rarity,src,...costs])=>({rarity,ingredients:ingredients(costs),source:get(names.sources,src)})),skills:[],
  weaponType:w.t as WikiGear['weapon_type'],attribute:w.a as WikiGear['attribute'],slot:null,set:null,monster:null,effect:null,effectName:null,pieces:null
 }))
]
