import {visageMaterialXp,visageQuality,type Quality} from './wikiData'
// Independent community guide corroborates base and max-level feed XP.
export const visageFeedSource='https://mhobuilds.com/guides/visage-drops/'
export function visageFeedBudget(quality:Quality,level:number,count:number){
 if(!visageQuality[quality]||!Number.isInteger(level)||level<1||level>10||!Number.isInteger(count)||count<0||count>15)throw Error('RANGE')
 return visageMaterialXp[level-1]*visageQuality[quality].factor*count
}
export const regularGearGateSource='https://mhobuilds.com/unlocks/'
export const regularGearGates=[
 {rarity:15,adventureRank:56,ecologicalRank:null,temperingStage:null,tasks:null},
 {rarity:16,adventureRank:55,ecologicalRank:10,temperingStage:4,tasks:13},
 {rarity:17,adventureRank:null,ecologicalRank:10,temperingStage:6,tasks:23}
] as const
