import type {Owned} from './hunter'
import type {Target} from './planner'
import type {Plan} from './wikiEngine'

// S1-specific rule, not a generic prediction of future seasons.
export const s1EquipmentReset={
 season:'S1',retainedRarity:14,cap:17,
 refundZennyByRarity:{15:null,16:null,17:null},
 evidence:'player-reported and community-corroborated',
 source:'https://gamewith.ai/monster-hunter-outlanders/en/articles/season-1'
} as const

// The S0 mail reimbursement, ordinary-weapon refund, and exchange of loose
// crystals are distinct from a dismantle payout. Do not book hypothetical proceeds.
export const s0ApexRetirement={
 season:'S0',seasonalTraitsActive:false,gearUsable:true,
 looseCrystalExchangeZenny:20000,exchangeNpc:'Ruck',exchangeSince:'2026-12-25T12:00:00Z',
 legacyDismantleCrystalReturn:null,legacyDismantleGemReturn:null,
 source:'https://gamewith.ai/monster-hunter-outlanders/en/articles/latest-update',
 dismantleSource:'https://gamewith.ai/monster-hunter-outlanders/en/articles/apex-weapons'
} as const

export function s1ResetPreview(rarity:number|null){
 if(rarity===null||!Number.isInteger(rarity)||rarity<15||rarity>s1EquipmentReset.cap)return null
 return {before:rarity,after:s1EquipmentReset.retainedRarity,refundZenny:null}
}
export function ownedS1ResetPreview(item:Pick<Owned,'kind'|'rarity'>){
 return item.kind==='weapon'||item.kind==='equipment'?s1ResetPreview(item.rarity):null
}
type RecipeEndpoints={from:number;to:number;extraSeasonalStages:number}
function endpoints(gear:Plan['gearRef'],progression:Plan['progressionRef']):RecipeEndpoints|null{
 if(gear)return {from:gear.from,to:gear.to,extraSeasonalStages:0}
 if(progression?.kind==='apex')return {from:progression.current,to:progression.target,extraSeasonalStages:progression.desiredAwakening-progression.awakened+Number(progression.rolls>0)}
 return null
}
export function seasonalPlanSplit(plan:Plan){
 if(plan.season!=='S1')return null
 const e=endpoints(plan.gearRef,plan.progressionRef)
 if(!e)return null
 const reset=s1ResetPreview(e.to)
 if(!reset)return null
 // Gear and Apex engines append rarity upgrades in order, followed by Apex
 // Awakening/Tempering. No parsing of labels, no inferred costs.
 const seasonalCount=Math.max(0,e.to-Math.max(14,e.from))+e.extraSeasonalStages
 if(seasonalCount<0||seasonalCount>plan.steps.length)return null
 const cut=plan.steps.length-seasonalCount
 return {reset,retainedSteps:plan.steps.slice(0,cut),seasonalSteps:plan.steps.slice(cut)}
}
export function savedS1ResetPreview(target:Pick<Target,'wiki_ref'>){
 const r=target.wiki_ref
 if(r?.season!=='S1')return null
 const e=endpoints(r.gear_ref,r.progression_ref)
 return e?s1ResetPreview(e.to):null
}
