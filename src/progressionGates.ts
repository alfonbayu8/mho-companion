// Community observations, historical baseline, not live availability.
// Disagreement is retained instead of selecting one source as authoritative.
export const rankSources={
 ecology:'https://gamewith.ai/monster-hunter-outlanders/en/articles/ecological-rank-guide',
 crosscheck:'https://www.gacha.gg/monster-hunter-outlanders/progression',
 unlocks:'https://mhobuilds.com/unlocks/',
 expedition:'https://gamewith.ai/monster-hunter-outlanders/en/articles/trial-expedition'
} as const
export const ecologyRanks=[
 [1,null,30,20,1],[2,15,30,30,2],[3,20,40,40,4],[4,25,50,50,6],[5,30,60,60,8],
 [6,35,70,60,10],[7,40,70,70,11],[8,45,80,70,12],[9,50,80,null,13],[10,55,80,80,16]
].map(([rank,ar,keepsake,buddy,stars])=>({rank:rank!,ar,keepsake,buddy,stars}))
export const disputedBuddyCap={rank:9,reported:[70,80]} as const
type Gate={rank:number|null;alternative?:number;source:string}
export function huntGate(mode:string,difficulty:number):Gate{
 const core=['Keepsake Upgrade Materials','Keepsake Ascension Materials','Buddy Upgrade Materials','Buddy Ascension Materials','Zenny']
 const visage=['Visage Upgrade Materials','Visage Resketch Materials']
 if(![...core,...visage].includes(mode)||!Number.isInteger(difficulty)||difficulty<1||difficulty>5)throw Error('HUNT_MODE')
 if(difficulty===1)return {rank:null,source:rankSources.ecology}
 if(visage.includes(mode)){
  if(difficulty===2)return {rank:5,source:rankSources.crosscheck}
  if(difficulty===3)return {rank:5,alternative:6,source:rankSources.ecology}
  return {rank:difficulty===4?8:9,source:rankSources.ecology}
 }
 return {rank:difficulty===5?(mode.startsWith('Buddy')?7:6):difficulty+1,source:rankSources.ecology}
}
export function huntGateStatus(mode:string,difficulty:number,rank:number|null):'unknown'|'below'|'conflict'|'candidate-open'{
 const gate=huntGate(mode,difficulty)
 if(rank!==null&&(!Number.isInteger(rank)||rank<1||rank>10))throw Error('RANK_RANGE')
 if(rank===null||gate.rank===null)return 'unknown'
 if(rank<gate.rank)return 'below'
 if(gate.alternative!==undefined&&rank<gate.alternative)return 'conflict'
 return 'candidate-open'
}
export function huntRankPermits(mode:string,difficulty:number,rank:number|null){
 const status=huntGateStatus(mode,difficulty,rank)
 return status!=='below'&&status!=='conflict'
}
export const expeditionReference={
 pathStages:150,trialsUnlock:41,trialElements:['Water','Fire','Ice','Thunder','Dragon'],stagesPerElement:10,
 permitStages:[21,125],dailyRefill:3,permitCap:6,weeklyResetCap:1,weeklyResetRefill:1,
 tomeStages:[60,120],titleStage:150
} as const
export const freeHunt6={ar:54,er:9,source:rankSources.unlocks}
export const s1StoryHunts=[
 {monster:'Dodogama',quest:'Into the Heat'},
 {monster:'Lavasioth',quest:'A Shortcut Through the Caves'},
 {monster:'Uragaan',quest:'Follow the Radiant Particles'},
 {monster:'Azure Rathalos',quest:"Lair at Light's End"}
] as const
export const marathonGate={modeAR:29,difficulty5ER:10,difficulty6ER:null} as const
// Patch summaries are candidate references; preserve earlier player observations.
export const challengePolicy={
 patchSource:'https://gamewith.ai/monster-hunter-outlanders/en/articles/latest-update',
 apexSource:'https://gamewith.ai/monster-hunter-outlanders/en/articles/apex-challenge',
 bountyPatchAt:'2026-12-13T20:00:00Z',failedRefund:true,retireRefund:false,fortifyOnFailure:false,
 apexWeekly:3,apexHoldCap:6,apexExtraSource:'Monster Challenge (Season 1)',
 apexBounties:[{rank:'Bronze',example:'Topple Umbral Ruger Aidal twice',quantity:2},{rank:'Silver',example:'Clear Umbral Ruger Aidal three times',quantity:4},{rank:'Gold',example:'Clear twice without endemic life',quantity:6}]
} as const
