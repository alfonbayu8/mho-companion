import type {GearRecipeRef,ProgressionRecipeRef} from './recipeRef'
import {apexAwakeningSlots,s1ApexAwakeningCost,s1ApexAwakeningMaterial,s1ApexUnlockSource} from './season1ApexReference'
import {s1ApexCrystalByRarity} from './season1RecipeData'
import {s1WeaponGem,s1ArmorGemOptions,s1Sources,s1ApexCandidates,s1ApexForgeSource} from './season1Reference'
import {identityKey} from './resourceIdentity'
import type {Catalog,UpgradeTemplate} from './catalog'
import type {Balance,Entity,ResourceKind} from './storage'
import {coreAttributeFor,coreAttributeSource,apexRarityCosts,buddyRows,characterRows,engravingGroups,pigmentValues,berryValues,progressionLabels,replenishFamilies,resourceDefinitions,temperCosts,visageQuality,visageXp,visageSets,type Evidence,type Quality} from './wikiData'
import type {WikiGear,WikiVisage,WikiDataset} from './wikiDataset'
export type Cost={name:string;kind:ResourceKind;quantity:number|null;sources?:string[]}
export type Step={label:string;costs:Cost[];complete:boolean;evidence:Evidence;source?:string}
export type Plan={name:string;steps:Step[];note?:string;zennyFree?:boolean;season?:GearSeason;recipeVersion?:string;gearRef?:GearRecipeRef;progressionRef?:ProgressionRecipeRef}
export const cost=(name:string,quantity:number|null,kind?:ResourceKind,sources?:string[]):Cost=>({name,quantity,kind:kind??resourceDefinitions[name]?.kind??'material',sources:sources??resourceDefinitions[name]?.sources})
const step=(label:string,costs:Cost[],evidence:Evidence='candidate',complete=true,source?:string):Step=>({label,costs:costs.filter(c=>c.quantity!==0),complete,evidence,...(source?{source}:{})})
export const resourceKey=(r:Pick<Cost,'name'|'kind'>)=>identityKey(r.name,r.kind)
export function aggregate(plans:readonly Plan[]){
 const map=new Map<string,Cost&{known:number;unknown:boolean}>()
 for(const p of plans)for(const s of p.steps)for(const c of s.costs){
  const k=resourceKey(c),r=map.get(k)??{...c,known:0,unknown:false}
  r.known+=c.quantity??0;r.unknown||=c.quantity===null;r.quantity=r.unknown?null:r.known;r.sources=[...new Set([...(r.sources??[]),...(c.sources??[])])];map.set(k,r)
 }
 return [...map.values()].sort((a,b)=>Number(b.kind==='currency')-Number(a.kind==='currency')||a.name.localeCompare(b.name))
}
export const planComplete=(p:Plan)=>p.steps.length>0&&p.steps.every(s=>s.complete&&s.costs.every(c=>c.quantity!==null))
export const planObserved=(p:Plan)=>planComplete(p)&&p.steps.every(s=>s.evidence==='observed')
const bound=(n:number,min:number,max:number)=>Number.isInteger(n)&&n>=min&&n<=max
export function characterPlan(name:string,from:number,to:number,mysticCount:number|null=null):Plan{
 if(!bound(from,0,13)||!bound(to,from,13))throw Error('RANGE')
 return {name:name+' · Character',note:'Arkaya reference; compare each character and patch. Lv. 60–70 Dew disputed.',steps:characterRows.slice(from,to).map(([z,m,q],i)=>{const idx=i+from;return idx===10?step(progressionLabels[idx],[cost('Zenny',z),cost('Mystic Dew',mysticCount)],'conflicting',false):step(progressionLabels[idx],[cost('Zenny',z),cost(m,q)])})}
}
export type XpItem=readonly [string,number]
export type Stock=Record<string,number|undefined>
export function stockFromEntities(entities:readonly Entity[],balances:readonly Balance[]):Stock{
 const byId=new Map(balances.map(b=>[b.entity_id,b.quantity])),stock:Stock={},counts=new Map<string,number>()
 for(const e of entities){const k=resourceKey({kind:e.kind,name:e.original_name});counts.set(k,(counts.get(k)??0)+1);stock[k]=byId.get(e.id)}
 for(const [k,n] of counts)if(n!==1)stock[k]=undefined
 return stock
}
export const quantityFor=(stock:Stock,r:Pick<Cost,'name'|'kind'>)=>stock[resourceKey(r)]
// Allocation is sequential per capped stage. No stock can be spent twice.
// Auto first uses known stock without exceeding required XP; any uncovered
// amount is budgeted in smallest units. This is conservative, not a drop-rate
// estimate or a guarantee of in-game rounding.
export function xpCosts(xp:number,items:readonly XpItem[],mode:string,stock:Stock):Cost[]{
 if(!Number.isInteger(xp)||xp<0)throw Error('XP')
 if(xp===0)return []
 if(mode!=='auto'){
  const item=items.find(([n])=>n===mode);if(!item)throw Error('XP_ITEM')
  return [cost(item[0],Math.ceil(xp/item[1]))]
 }
 let remaining=xp
 const sorted=[...items].sort((a,b)=>b[1]-a[1]),rows:Cost[]=[]
 for(const [n,e] of sorted){const k=resourceKey(cost(n,0)),available=stock[k];if(available===undefined)continue
  const use=Math.min(Math.floor(remaining/e),available);if(use>0){rows.push(cost(n,use));stock[k]=available-use;remaining-=use*e}
 }
 if(remaining>0){
  const [n,e]=sorted.at(-1)!,extra=Math.ceil(remaining/e),existing=rows.find(r=>r.name===n)
  if(existing)existing.quantity=(existing.quantity??0)+extra;else rows.push(cost(n,extra))
  // Budgeted missing items are not made available to another stage.
  const k=resourceKey(cost(n,0));if(stock[k]!==undefined)stock[k]=Math.max(0,stock[k]!-extra)
 }
 return rows
}
export function buddyPlan(name:string,from:number,to:number,mode:string,stock:Stock):Plan{
 if(!bound(from,0,13)||!bound(to,from,13))throw Error('RANGE')
 const available={...stock}
 return {name:name+' · Buddy',note:'Early stages community candidates; Lv. 60–70 and 70–80 user-observed. EXP conversion budget per stage.',steps:buddyRows.slice(from,to).map(([z,xp,m,q],i)=>step(progressionLabels[i+from],[cost('Zenny',z),...(xp?xpCosts(xp,berryValues,mode,available):[cost(m,q)])],i+from===10||i+from===12?'observed':'candidate'))}
}
// Endpoints at a cap are distinct before/after ascension positions. Full
// ranges use recorded totals, never interpolate an unrecorded partial range.
export type ProgressEndpoint={level:number;ascended:boolean}
export const ascensionLevels=[20,30,40,50,60,70] as const
const caps:readonly number[]=ascensionLevels
export function progressionPosition(p:ProgressEndpoint){
 if(!bound(p.level,1,80)||p.ascended&&!caps.includes(p.level))throw Error('RANGE')
 return 2*p.level+Number(p.ascended)
}
const endpoint=(level:number,ascended=false):ProgressEndpoint=>({level,ascended})
export const exactBoundaries=[endpoint(1),...caps.flatMap(l=>[endpoint(l),endpoint(l,true)]),endpoint(80)]
export function exactProgressionPlan(name:string,topic:'character'|'buddy',from:ProgressEndpoint,to:ProgressEndpoint,mode='auto',stock:Stock={}):Plan{
 const a=progressionPosition(from),b=progressionPosition(to)
 if(b<a)throw Error('RANGE')
 const available={...stock},steps:Step[]=[]
 for(let i=0;i<13;i++){
  const x=exactBoundaries[i],y=exactBoundaries[i+1],start=progressionPosition(x),end=progressionPosition(y)
  const lo=Math.max(a,start),hi=Math.min(b,end)
  if(lo>=hi)continue
  if(lo===start&&hi===end){
   if(topic==='character'){steps.push(...characterPlan(name,i,i+1).steps)}
   else {const [z,xp,m,q]=buddyRows[i];steps.push(step(progressionLabels[i],[cost('Zenny',z),...(xp?xpCosts(xp,berryValues,mode,available):[cost(m,q)])],i===10||i===12?'observed':'candidate',true,'https://gamewith.ai/monster-hunter-outlanders/en/articles/buddy-level-up-guide'))}
  }else{
   const label='Lv. '+Math.floor(lo/2)+' → '+Math.floor(hi/2)
   // Material tier is a candidate, amount is unknown; for the disputed Dew
   // range or auto Berry allocation, do not imply a specific tier.
   const material=topic==='character'?(i===10?'':characterRows[i][1]):mode==='auto'?'':mode
   steps.push(step(label,[cost('Zenny',null),...(material?[cost(material,null)]:[])],i===10&&topic==='character'?'conflicting':'candidate',false))
  }
 }
 const progressionRef:ProgressionRecipeRef|undefined=topic==='character'?{kind:'character',name,from,to}:mode==='Dewberry'||mode==='Primeberry'||mode==='Deluxeberry'?{kind:'buddy',name,from,to,mode}:undefined
 return {name:name+' · '+(topic==='character'?'Keepsake':'Buddy'),steps,progressionRef,note:'Exact Lv. '+from.level+(from.ascended?' (after Ascension)':'')+' → '+to.level+(to.ascended?' (after Ascension)':'')+'. Full-range candidate costs; partial ranges have no verified per-level table. Lv. 60–70 Keepsake Dew tier disputed.'}
}
export function engravingPlans(name:string,done:number[],gem:string,characterLevel:number):Plan[]{
 if(done.length!==5||!bound(characterLevel,1,80))throw Error('RANGE')
 return engravingGroups.map((g,i)=>{
  if(!bound(done[i],0,g.rows.length)||done[i]>g.levels.filter(l=>l<=characterLevel).length)throw Error('RANGE')
  const attr=g.name==='Core Attribute'?coreAttributeFor(name):undefined
  return {name:name+' · '+g.name,note:'Community cost candidate; confirm per-character costs and unlock level. '+(attr?attr.attribute+' · '+attr.gem: g.name==='Core Attribute'?'Unknown character; uses selected gem as a candidate.':''),steps:g.rows.slice(done[i]).map(([z,gemQty,crystal],j)=>step(g.name+' '+(done[i]+j+g.base+1)+' · Lv. '+g.levels[done[i]+j],[cost('Zenny',z),cost(attr?.gem??gem,gemQty),cost('Resonance Crystal',crystal)],'candidate',true,attr?coreAttributeSource:undefined))}
 }).filter(p=>p.steps.length>0)
}
export type VisageGoal={name:string;quality:Quality;level:number;target:number;xp:number;sketched:number;sketch:boolean;reshuffle:number;sketchTarget?:number;duplicateXp?:number}
export function visagePlans(goals:readonly VisageGoal[],mode:string,stock:Stock){
 const available={...stock},plans:Plan[]=[]
 for(const g of goals){
  const q=visageQuality[g.quality]
  if(!q||!bound(g.level,1,10)||!bound(g.target,g.level,10)||!bound(g.sketched,0,Math.floor(g.level/2))||!bound(g.reshuffle,0,99)||!bound(g.xp,0,g.level===10?0:visageXp[g.level-1]*q.factor-1)||!bound(g.duplicateXp??0,0,1000000)||g.sketchTarget!==undefined&&!bound(g.sketchTarget,g.sketched,Math.floor(g.target/2))||g.reshuffle>0&&(g.target!==10||(!g.sketch&&g.sketched<5)))throw Error('RANGE')
  // One continuous EXP budget; use table cost proportional to remaining EXP
  // as a candidate (rounding/overflow mechanics still to be verified).
  const total=Math.max(0,visageXp.slice(g.level-1,g.target-1).reduce((a,b)=>a+b*q.factor,0)-(g.target>g.level?g.xp:0))
  const steps:Step[]=[]
  if(g.target>g.level)steps.push(step('Level '+g.level+' → '+g.target+' ('+total+' EXP)',[cost('Zenny',Math.ceil(total*2.4)),...xpCosts(Math.max(0,total-(g.duplicateXp??0)),pigmentValues,mode,available)]))
  const sketchCount=g.sketch?(g.sketchTarget??Math.floor(g.target/2))-g.sketched:0
  for(let i=0;i<sketchCount;i++)steps.push(step('Sketch '+(g.sketched+i+1),[cost('Zenny',q.sketch),cost(q.brush,2)]))
  if(g.reshuffle>0)steps.push(step(g.reshuffle+' × Reshuffle Sketch',[cost('Zenny',q.reshuffle*g.reshuffle),cost(q.brush,10*g.reshuffle)],'observed'))
  if(steps.length)plans.push({name:g.name+' · '+g.quality+' Visage',steps,note:(g.duplicateXp?'Manual duplicate EXP '+g.duplicateXp+' budgeted; verify feed cost/overflow. ':'')+'Level and Sketch costs candidate; Reshuffle costs observed. Reshuffle changes all stats, no locks.'})
 }
 return plans
}
export type GearSeason='S0'|'S1'
export function apexPlan(name:string,current:number,target:number,awakened:number,desiredAwakening:number,locks:number,rolls:number,season:GearSeason='S0'):Plan{
 const progressionRef:ProgressionRecipeRef={kind:'apex',name,current,target,awakened,desiredAwakening,locks,rolls}
 const cap=season==='S1'?17:14
 const newApex=season==='S1'&&s1ApexCandidates.find(a=>a.name===name)
 const base=season==='S1'?14:9,slots=5
 if(!(current===0||bound(current,base,cap))||!bound(target,Math.max(base,current),cap)||!bound(awakened,0,apexAwakeningSlots(current,season))||!bound(desiredAwakening,awakened,apexAwakeningSlots(target,season))||!bound(rolls,0,99)||!bound(locks,0,4)||rolls>0&&desiredAwakening!==slots)throw Error('RANGE')
 if(season==='S1'){
  const steps:Step[]=[]
  if(current===0)steps.push(step('Craft R'+base,newApex?[cost('Incandescent Gem',1,'material',['Umbral Ruger Aidal']),cost('Radiant Blaze Crystal',12,'material',['Umbral Ruger Aidal']),cost('Zenny',0)]:[cost('Zenny',null)],'candidate',false,newApex?s1ApexForgeSource:undefined))
  for(let r=Math.max(current,base)+1;r<=target;r++)steps.push(step('R'+(r-1)+' → R'+r,[...(newApex?[cost('Radiant Blaze Crystal',s1ApexCrystalByRarity[r as 15|16|17],'material',['Umbral Ruger Aidal'])]:[]),cost('Zenny',null)],'candidate',false,newApex?newApex.source:s1Sources.field))
  for(let i=awakened+1;i<=desiredAwakening;i++)steps.push(step('Awakening '+i,[cost(s1ApexAwakeningMaterial,newApex?s1ApexAwakeningCost:null,'material',['Apex Challenge: Umbral Ruger Aidal (Normal, S1)']),cost('Zenny',null)],'candidate',false,s1ApexUnlockSource))
  if(rolls)steps.push(step(rolls+' × Tempering · '+locks+' locks',[cost(s1ApexAwakeningMaterial,null,'material',['Apex Challenge: Umbral Ruger Aidal (Normal, S1)']),cost('Zenny',null)],'candidate',false,'https://gamewith.ai/monster-hunter-outlanders/en/articles/apex-challenge'))
  return {name:name+' · Apex',season,progressionRef,recipeVersion:'apex-S1-reference-2026-12-28',steps,note:'Season 1: Accursed series forge R14, R15–17 crystal quantities are reported for the eight series; forge has no Zenny per community guide; upgrade and Awakening Zenny unknown. R15/16/17 unlock 2/4/5 Awakening slots; named series 18 Scorching Crystallite per slot. Custom names remain partial. Tempering resource identified, quantities/lock rules unverified; 5 slots and 0–4 locks are conservative planning constraints, not a confirmed S1 rule. No historical S0 costs assumed.'}
 }
 const steps:Step[]=[]
 if(current===0)steps.push(step('Craft R9',[cost('Radiant Gem',1),cost('Radiant Crystal',12),cost('Zenny',0)],'candidate',true,'https://mhoutlandersbuild.com/news/monster-hunter-outlanders-apex-challenge-guide'))
 for(let r=Math.max(current,9)+1;r<=target;r++){const n=apexRarityCosts[r-10];if(n===undefined){steps.push(step('R'+(r-1)+' → R'+r,[cost('Zenny',null)],'candidate',false));continue}steps.push(step('R'+(r-1)+' → R'+r,[cost('Radiant Crystal',n),cost('Zenny',n*10000)],'candidate',true,'https://mhobuilds.com/apex-weapons/'))}
 for(let i=awakened+1;i<=desiredAwakening;i++)steps.push(step('Awakening '+i,[cost('Lucent Crystallite',18),cost('Zenny',90000)],'candidate',true,'https://mhobuilds.com/apex-weapons/'))
 if(rolls)steps.push(step(rolls+' × Tempering · '+locks+' locks',[cost('Lucent Crystallite',temperCosts[locks]*rolls),cost('Zenny',temperCosts[locks]*10000*rolls)],'candidate',true,'https://mhobuilds.com/apex-weapons/'))
 return {name:name+' · Apex',season,progressionRef,recipeVersion:'apex-S0-reference-2026-12-23',steps,note:'Season 0 (Ruger Aidal) community reference; forge R9 has no Zenny cost, rarity upgrades and Awakening do. Verify against current season. No dismantle refund assumed.'}
}
export function gearPlan(g:WikiGear,from:number,to:number,season:GearSeason='S0'):Plan{
 if(g.patch==='Season 1'&&season==='S0')throw Error('SEASON_MISMATCH')
 const cap=season==='S1'?17:g.max_rarity
 if(!(from===0||bound(from,g.initial_rarity,cap))||!bound(to,Math.max(g.initial_rarity,from),cap))throw Error('RANGE')
 const start=from===0?g.initial_rarity:from+1,steps:Step[]=[]
 for(let r=start;r<=to;r++){const found=g.stages.find(s=>s.rarity===r&&s.type===(from===0&&r===g.initial_rarity?'craft':'upgrade'));steps.push(found?step(found.label,season==='S1'&&g.type==='weapon'&&found.type==='upgrade'&&r>=12&&r<=14?found.costs.filter(c=>c.name!=='Radiant Crystal'):found.costs,g.verification,found.complete,found.source??g.source):step((r===g.initial_rarity?'Craft ':'Upgrade to ')+'R'+r,season==='S1'&&r>=15?(g.type==='weapon'?[cost('Wild Edge',null,'material',['Urgent Request','Season Tempering']),cost(s1WeaponGem(r)!,null,'material',[s1WeaponGem(r)!.replace(' Wyvern Gem','')])]:[cost('Wild Radiance',null,'material',['Marathon Hunt: Difficulty V','Marathon Hunt: Difficulty VI','Season Tempering'])]):[],'candidate',false,season==='S1'&&r>=15?s1Sources.field:undefined))}
 return {name:(g.name+' · '+(from===0?'Craft':'R'+from)+' → R'+to).slice(0,100),season,gearRef:{id:g.id,from,to,type:g.type},recipeVersion:g.patch??'gear-reference-2026-12-23',steps:season==='S1'?steps.map(s=>({...s,complete:false,costs:s.costs.some(c=>c.kind==='currency'&&c.name==='Zenny')?s.costs:[...s.costs,cost('Zenny',null)]})):steps,zennyFree:season==='S0'&&g.zenny_free===true,note:(season==='S1'?'Season 1 reported seasonal cap R17, reverts to R14 at season end. Historical S0 costs are incomplete for S1; Radiant Crystal removed from regular R12–14 weapon upgrade estimates per patch report. R15–17 material quantities are recorded for the new R14 gear; Zenny and unrecorded historical gear stages remain unknown. '+(g.type==='armor'&&g.patch!=='Season 1'?'Gem groups by rarity: '+[15,16,17].filter(r=>r<=to&&r>from).map(r=>'R'+r+': '+s1ArmorGemOptions(r).join(' / ')).join('; ')+' (exact piece mapping unknown). ':'')+'':'')+g.source+' · '+(g.patch??'Patch unknown')+(g.zenny_free&&season==='S0'?' · Standard gear: no Zenny for craft or upgrade (player observation).':'')}
}
export function catalogPlan(t:UpgradeTemplate,c:Catalog,from:number,to:number):Plan{
 if(!bound(from,t.from_stage,t.steps.at(-1)!.stage)||!bound(to,from,t.steps.at(-1)!.stage))throw Error('RANGE')
 const entities=new Map(c.entities.map(e=>[e.id,e]))
 return {name:t.name.slice(0,100),steps:t.steps.filter(s=>s.stage>from&&s.stage<=to).map(s=>step('Stage '+s.stage,s.costs.map(r=>{const e=entities.get(r.resource_id)!;return cost(e.original_name,r.quantity,e.kind as ResourceKind,undefined)}),'candidate',s.costs_complete)),note:'Catalog '+c.dataset_version+' · '+t.verification_status}
}
export function replenish(demand:readonly Cost[],stock:Stock){
 const totals=aggregate([{name:'',steps:[step('',[...demand])]}]),out:{from:string;to:string;consume:number;receive:number}[]=[]
 for(const fam of replenishFamilies){
  const needs=fam.map(n=>totals.find(r=>resourceKey(r)===resourceKey(cost(n,0)))),available=fam.map(n=>quantityFor(stock,cost(n,0)))
  // Unknown stock or requirement blocks recommending conversion for that family.
  if(available.some(v=>v===undefined)||needs.some(v=>v?.unknown))continue
  const spare=available.map((v,i)=>Math.max(0,v!-(needs[i]?.known??0))),missing=available.map((v,i)=>Math.max(0,(needs[i]?.known??0)-v!))
  const mid=Math.min(missing[1],Math.floor(spare[0]/3))
  if(mid){out.push({from:fam[0],to:fam[1],consume:mid*3,receive:mid});spare[0]-=mid*3;missing[1]-=mid}
  if(missing[1])continue
  const high=Math.min(missing[2],Math.floor((spare[1]+Math.floor(spare[0]/3))/3))
  if(high){const extra=Math.max(0,high*3-spare[1]);if(extra)out.push({from:fam[0],to:fam[1],consume:extra*3,receive:extra});out.push({from:fam[1],to:fam[2],consume:high*3,receive:high})}
 }
 // Primal is shared by every elemental gem. Reserve its direct demand
 // and spend each unit once across deterministic order. Never convert down.
 const known=(name:string)=>{const row=totals.find(r=>resourceKey(r)===resourceKey(cost(name,0)));return row?.unknown?undefined:row?.known??0}
 const free=(name:string)=>{const has=quantityFor(stock,cost(name,0)),need=known(name);return has===undefined||need===undefined?undefined:Math.max(0,has-need)}
 const deficit=(name:string)=>{const has=quantityFor(stock,cost(name,0)),need=known(name);return has===undefined||need===undefined?undefined:Math.max(0,need-has)}
 let primal=free('Primal Engraved Gem')
 for(const name of ['Blazing','Torrent','Thunderclap','Frostbound','Dragoncursed'].map(n=>n+' Engraved Gem')){
  const missing=deficit(name)
  if(primal===undefined||missing===undefined)continue
  const receive=Math.min(primal,missing);if(receive){out.push({from:'Primal Engraved Gem',to:name,consume:receive,receive});primal-=receive}
 }
 const shards=free('Resonance Shard'),crystals=deficit('Resonance Crystal')
 if(shards!==undefined&&crystals!==undefined){const receive=Math.min(Math.floor(shards/10),crystals);if(receive)out.push({from:'Resonance Shard',to:'Resonance Crystal',consume:receive*10,receive})}
 return out
}
export function afterReplenish(stock:Stock,conversions:ReturnType<typeof replenish>):Stock{
 const next={...stock}
 for(const s of conversions){
  const f=resourceKey(cost(s.from,0)),t=resourceKey(cost(s.to,0))
  if(next[f]===undefined||next[t]===undefined||next[f]!<s.consume)throw Error('INVALID_CONVERSION')
  next[f]=next[f]!-s.consume;next[t]=next[t]!+s.receive
 }
 return next
}
export type VisageLoadoutItem=Pick<WikiVisage,"id"|"set"|"cost"|"core_effect">
export function visageLoadout(items:readonly (VisageLoadoutItem|null)[],dataset:WikiDataset){
 const actual=items.filter((v):v is VisageLoadoutItem=>v!==null),total=actual.reduce((s,v)=>s+v.cost,0)
 const sets=visageSets.flatMap((set,i)=>{const count=actual.filter(v=>v.set===set).length;return (i===11?[1,2]:[2,4]).filter(n=>count>=n).map(pieces=>({set,pieces,effect:dataset.set_effects.find(e=>e.set===set&&e.pieces===pieces)?.effect??null}))})
 return {total,progress:visageSets.flatMap((set,i)=>{const count=actual.filter(v=>v.set===set).length;return count?[{set,count,thresholds:i===11?[1,2]:[2,4]}]:[]}),valid:items.length<=5&&total<=12&&new Set(actual.map(v=>v.id)).size===actual.length,core:items[0]?.core_effect??null,sets}
}
export function armorSkills(selected:readonly {g:WikiGear;rarity:number}[]){
 const values=new Map<string,{name:string;level:number;max:number;conflict:boolean}>(),sets=new Map<string,{count:number;effect:string|null;pieces:number|null}>()
 let incomplete=false
 for(const {g,rarity} of selected){
  const row=g.skills.find(s=>s.rarity===rarity);if(!row||row.complete===false)incomplete=true
  for(const k of row?.skills??[]){const v=values.get(k.name.toLowerCase())??{...k,level:0,conflict:false};v.level+=k.level;v.conflict||=v.max!==k.max;values.set(k.name.toLowerCase(),v)}
  if(g.set){const pieces=g.set_effect_pieces===undefined?2:g.set_effect_pieces;const v=sets.get(g.set)??{count:0,effect:g.set_effect,pieces};v.count++;if(v.effect!==g.set_effect||v.pieces!==pieces){v.effect=null;v.pieces=null;incomplete=true}sets.set(g.set,v)}
 }
 return {skills:[...values.values()].map(v=>({...v,effective:v.conflict?null:Math.min(v.level,v.max)})),sets:[...sets].filter(([,v])=>v.pieces!==null&&v.count>=v.pieces),incomplete}
}
