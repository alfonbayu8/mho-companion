import type {Quality} from './wikiData'
export const albumSource='https://mhohub.com/guides/visages/'
export const albumXp=[0,100,200,300,400,500,600,800,1000,1570,2270,3070,3970,4970,6070,7270,8570,11280,14280,17480,20880,24480,28480,33480,40200] as const
export const albumGuarantees=[10,12,14,15,16,17,18,19,20] as const
export const albumXpByQuality={Rare:100,Epic:300,Superior:600} as const
export function albumOdds(level:number,stars:number){
 if(!Number.isInteger(level)||level<1||level>25||!Number.isInteger(stars)||stars<1||stars>16)throw Error('RANGE')
 if(stars<=7||level<=9)return {Rare:100,Epic:0,Superior:0}
 if(level<17){const Rare=70-(level-10)*10;return {Rare,Epic:100-Rare,Superior:0}}
 if(stars<=11||level===17)return {Rare:0,Epic:100,Superior:0}
 const Epic=70-(level-18)*10;return {Rare:0,Epic,Superior:100-Epic}
}
// Obtaining a higher quality also credits missing lower qualities once.
// The caller passes the highest previously owned quality, not the set or loadout.
const qualityOrder=['Rare','Epic','Superior'] as const
export function newAlbumXp(previous:Quality|null,obtained:Quality){
 const from=previous===null?-1:qualityOrder.indexOf(previous),to=qualityOrder.indexOf(obtained)
 return qualityOrder.slice(from+1,Math.max(from+1,to+1)).reduce((sum,q)=>sum+albumXpByQuality[q],0)
}
export function albumRequirement(level:number){return ({10:'Ecological Rank 5',18:'Ecological Rank 8',24:'Survey 51',25:'Survey 56'} as Record<number,string>)[level]??'—'}
