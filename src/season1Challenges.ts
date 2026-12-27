// Community-reported Season 1 rewards (observed 2026-12-28). Keep S0 history intact.
export const s1ChallengeSource='https://gamewith.ai/monster-hunter-outlanders/en/articles/cerulean-light-coin'
export const s1JourneySource='https://mhobuilds.com/unlocks/'
export type Grade='S'|'A'|'B'|'C'
type Rewards=Record<string,number>
type Group={mode:'Normal'|'Master';tiers:readonly number[];perTier:number;rewards:Record<Grade,Rewards>}
const coin='Cerulean Light Coin',ruta='Rutacoin'
export const s1ChallengeGroups:readonly Group[]=[
 {mode:'Normal',tiers:[1,2,3,4,5,6],perTier:2,rewards:{S:{[coin]:50},A:{[coin]:30},B:{[coin]:20},C:{[ruta]:100}}},
 {mode:'Normal',tiers:[7,8,9],perTier:1,rewards:{S:{[coin]:200},A:{[coin]:150},B:{[coin]:50},C:{[ruta]:200}}},
 {mode:'Master',tiers:[1,2],perTier:1,rewards:{S:{[coin]:100},A:{[coin]:300},B:{'Apex Challenge Order':1},C:{[ruta]:300}}},
 {mode:'Master',tiers:[3,4],perTier:1,rewards:{S:{[coin]:100},A:{[coin]:100},B:{[coin]:200},C:{[ruta]:300}}}
]
export function s1ChallengeMaximum(mode:Group['mode'],grade:Grade):Rewards{
 const grades:Grade[]=['S','A','B','C'],results:Rewards={}
 for(const group of s1ChallengeGroups.filter(g=>g.mode===mode)) for(const g of grades.slice(grades.indexOf(grade)))for(const [item,n] of Object.entries(group.rewards[g]))results[item]=(results[item]??0)+n*group.tiers.length*group.perTier
 return results
}
export const s1Journey=[
 {monster:'Zinogre',completed:330,prior:null,study:null,extra:null},
 {monster:'Deviljho',completed:360,prior:'Zinogre',study:5,extra:null},
 {monster:'Radiant Dodogama',completed:390,prior:'Deviljho',study:5,extra:'Head to Magma Lake'},
 {monster:'Radiant Lavasioth',completed:420,prior:'Radiant Dodogama',study:5,extra:null},
 {monster:'Radiant Azure Rathalos',completed:450,prior:'Radiant Lavasioth',study:5,extra:null}
] as const
