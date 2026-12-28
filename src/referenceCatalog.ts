import publishedCatalog from './adminPublishedCatalog.json'
import {selectPublishedCatalog} from './adminPublication'
import {publicEventBulletin} from './eventBulletin'
import {huntGate,rankSources,freeHunt6,s1StoryHunts} from './progressionGates'
import {s1ChallengeSource,s1ChallengeGroups,s1JourneySource,s1Journey} from './season1Challenges'
import {s1ApexAwakeningMaterial,s1ApexUnlockSource} from './season1ApexReference'
import {s1Gear,s1WeaponFamilies,s1FutureWeaponSeries,s1ArmorSkillRows,s1ArmorName,s1FullArmorForge,s1Gems,s1Rewards,s1Sources,s1ApexCandidates,s1ApexForgeSource,s1ApexChallenge,s1TemperingStars} from './season1Reference'
/** Independently curated factual leads, not a copy of a third-party catalogue.
 * Bundled read-only; no account, personal balance, or installed data is written.
 * Source review date is recorded at day precision (UTC midnight marker).
 */
import season1 from '../docs/data/season1-baseline.json'
import huntRewards from '../docs/data/hunt-request-rewards.json'
import {canonicalMaterialName} from './resourceIdentity'
import {characterReference} from './characterReference'
import {buddyReference} from './buddyReference'
import {monsterReference} from './monsterReference'
import {availabilityPending} from './weaponAvailability'
import {catalogSchema,type Catalog} from './catalog'
import {createAcquisitionLookup} from './catalogAcquisition'
import type {WikiDataset,WikiGear} from './wikiDataset'
import {batch3Gear} from './referenceGearData'
import {auditGear,auditArmorSkills,apexCandidates,apexIndexSource} from './referenceGearAudit'
import {gearRepairs,guildRecipeSource,guildSkillRepairs} from './referenceGearRepairs'

const sources:Catalog['sources']=[]
const entities:Catalog['entities']=[]
const relations:Catalog['relations']=[]
type Kind=Catalog['entities'][number]['kind']
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const legacyMaterialIds:Record<string,string>={'Tasty Felyne Food':'Tastycorn','Gourmet Felyne Food':'Premium Acorn','Supreme Felyne Food':'Prized Acorn'}
export const referenceId=(kind:Kind,name:string)=>'ref:'+kind+':'+slug(kind==='material'?(legacyMaterialIds[canonicalMaterialName(name)]??canonicalMaterialName(name)):name)
const base='https://gamewith.ai/monster-hunter-outlanders/en/'
function source(id:string,title:string,path:string,patch:string|null=null){
 const key='ref:source:'+id
 sources.push({id:key,title,url:path.startsWith('https://')?path:base+path,observed_at:'2026-12-21T00:00:00Z',patch,region:null,redistribution_status:'unknown',verification_status:'unverified'})
 return key
}
const official=source('official','Monster Hunter Outlanders — official overview','https://monsterhunteroutlanders.com/en/index.html')
const ore=source('ore','GameWith — ore and bone gathering','articles/how-to-farm-ore-and-bones')
const gather=source('gather','GameWith — gathering mechanics','articles/gathering-guide')
const level=source('level','GameWith — adventurer growth','articles/level-up-guide')
const buddyLevel=source('buddy-level','GameWith — buddy growth','articles/buddy-level-up-guide')
const acorns=source('acorns','GameWith — buddy ascension materials','articles/how-to-farm-acorns')
const gems=source('gems','GameWith — engraved gems','articles/engraved-gems-guide')
const visage=source('visage','GameWith — visage growth and materials','articles/visage-guide')
const apex=source('apex','GameWith — apex weapon growth','articles/apex-weapons','Season 0')
const apexCostsSource=source('apex-costs-season0','MHO Builds — Apex cost review','https://mhobuilds.com/apex-weapons/','Season 0')
const apexForgeSource=source('apex-forge-season0','MH Outlanders Build — forge observation','https://mhoutlandersbuild.com/news/monster-hunter-outlanders-apex-challenge-guide','Season 0')
const apexChallenge=source('apex-challenge','GameWith — Apex Challenge','articles/apex-challenge','Season 0')
const bond=source('bond','GameWith — adventurer bond rewards','articles/bond-level-guide')
const ruta=source('rutacoin','GameWith — Rutacoin sources','articles/how-to-farm-rutacoin')
const coopPoints=source('coop-points','GameWith — Co-op Points','articles/co-op-points')
const supply=source('supply','GameWith — recruitment vouchers','articles/supply-vouchers')
const chronicle=source('chronicle','GameWith — Chronicle Coin','articles/chronicle-coin')
const currencyShop=source('shop-currency','GameWith — shop pack currencies','articles/best-purchases')
const zenny=source('zenny','GameWith — Zenny sources','articles/how-to-farm-zenny')
const monsters=source('monster-list','GameWith — monster index','monsters')
const buddies=source('buddy-list','GameWith — buddy index','buddies')
const jade5=source('jade-v','GameWith — Hunter’s Jade V','items/hunters-jade-5')
const jade6=source('jade-vi','GameWith — Hunter’s Jade VI','items/hunters-jade-vi')
const weapon=source('shattercryst','GameWith — Radiant Shattercryst+ recipe','weapons/radiant-shattercryst')
const armor=source('legiana-armor','GameWith — Radiant Legiana armor recipes','armor/radiant-legiana')
const radiantLegiana=source('radiant-legiana','GameWith — Radiant Legiana','monsters/radiant-legiana')
const legiana=source('legiana','GameWith — Legiana field guide','monsters/legiana')
const jagras=source('great-jagras','GameWith — Great Jagras field guide','monsters/great-jagras')
const tobi=source('tobi-kadachi','GameWith — Tobi-Kadachi field guide','monsters/tobi-kadachi')
const rathalos=source('rathalos','GameWith — Rathalos field guide','monsters/rathalos')
const blackDiablos=source('black-diablos','GameWith — Black Diablos field guide','monsters/black-diablos')
function entry(kind:Kind,name:string,src:string,desc:string|null=null,aliases:string[]=[]){
 const id=referenceId(kind,name)
 if(!entities.some(e=>e.id===id))entities.push({id,kind,original_name:name,aliases,description:desc,source_id:src,verification_status:'unverified'})
 return id
}
function relate(from:string,to:string,type:string,src:string){
 const id='ref:rel:'+from.replace('ref:','')+':'+to.replace('ref:','')+':'+slug(type)
 // Length ceiling in the schema; the shortened IDs below are deterministic.
 const hash=(value:string)=>{let h=2166136261;for(const c of value){h=Math.imul(h^c.charCodeAt(0),16777619)}return (h>>>0).toString(16)}
 const key=id.length<=120?id:'ref:rel:'+hash(id)+':'+slug(type)
 if(!relations.some(r=>r.from_entity_id===from&&r.to_entity_id===to&&r.relation_type===type))relations.push({id:key,from_entity_id:from,to_entity_id:to,relation_type:type,source_id:src,verification_status:'unverified'})
}
const farming=(name:string,src:string,desc:string|null=null)=>entry('farming',name,src,desc)
const shop=(name:string,src:string)=>entry('shop',name,src)
const loc=(name:string,src:string)=>entry('location',name,src)
const mat=(name:string,src:string,desc:string|null=null,aliases:string[]=[])=>entry('material',name,src,desc,aliases)
const rewards=(from:string,names:readonly string[],src:string,type='possible material source')=>names.forEach(n=>relate(from,mat(n,src),type,src))

const giant=loc('Giantwood Locale',ore), plains=loc('Searing Plains',ore), abyss=loc('Rotfall Abyss',ore), arch=loc('Grand Archipelago',ore)
const mineral=loc('Mineral & Fossil Area',ore), resourceCenter=shop('Resource Center',ore)
for(const [place,names] of [[mineral,['Iron Ore','Monster Bone S']],[giant,['Machalite Ore','Ancient Bone']],[plains,['Earth Crystal','Boulder Bone']],[abyss,['Dragonite Ore','Charred Bone']],[arch,['Coral Crystal','Coral Bone']]] as const){
 rewards(place,names,ore,'gathered at')
 rewards(resourceCenter,names,ore,'sells')
}
rewards(resourceCenter,['Lightcrystal'],ore,'sells')
for(const [area,names] of [
 ['Plant Resource Area',['Herb','Antidote Herb','Sleep Herb','Hot Pepper','Honey','Dustbush','Energy Kelp']],
 ['Honey & Mushroom Area',['Chillshroom','Parashroom','Nitroshroom']],
 ['Tree Resource Area',['Hardwood','Ironwood']]
] as const)rewards(loc(area,gather),names,gather,'gathered at')
const localSpecialty=loc('Local Specialty Area',gather)
for(const [place,names] of [[giant,['Moonlit Mushroom','Sunkissed Grass']],[plains,['Bauble Cactus','Dragonbloom','Divineapple','Sunbloom']],[abyss,['Heavenberry','Underground Fruit']]] as const){
 rewards(place,names,gather,'gathered at')
 relate(place,localSpecialty,'contains gathering area',gather)
}
const money=entry('currency','Zenny',zenny,'General upgrade and crafting currency.')
for(const name of ['Marathon Hunt','Hunt Request: Zenny','Ore Gatherer','Adventure Requests','Arena','Free Hunt Research objectives'])relate(farming(name,zenny),money,'possible income source',zenny)
const rutacoin=entry('currency','Rutacoin',ruta,'Recruitment currency; earned from game milestones as well as optional purchases.')
for(const n of ['Monster Challenge','Area Study'])relate(farming(n,ruta),rutacoin,'possible task reward',ruta)
entry('currency','Crimson Crest Coin',currencyShop,'Premium shop currency.')
const coop=shop('Co-op Exchange',level)
const co=entry('currency','Co-op Points',coopPoints,'Exchange currency earned by eligible Assist matchmaking.')
relate(farming('Assist matchmaking',coopPoints),co,'possible task reward',coopPoints)
relate(co,coop,'spent at',coopPoints)
const recruitment=shop('Recruitment Exchange',supply)
for(const [n,d] of [['Standard Supply Voucher','From R recruitment pulls.'],['Special Supply Voucher','From SR and SSR recruitment pulls.']]){
 const currency=entry('currency',n,supply,d)
 relate(farming('Recruitment',supply),currency,'possible material source',supply)
 relate(currency,recruitment,'spent at',supply)
}
const cc=entry('currency','Chronicle Coin',chronicle,'Hero’s Journey exchange currency.')
relate(farming("Hero's Journey",chronicle),cc,'possible task reward',chronicle)
for(const n of ['Standard Contract','Featured Contract'])relate(recruitment,entry('item',n,supply,'Recruitment ticket; inspect current exchange availability.'),'sells',supply)
relate(farming('Bond Level 10',bond),mat('Resonance Crystal',bond,'Engraving material from eligible adventurer bond rewards.'),'possible task reward',bond)

const dew=farming('Hunt Request: Keepsake Upgrade',level),amber=farming('Hunt Request: Keepsake Ascension',level)
rewards(dew,['Verdant Dew','Aqua Dew','Mystic Dew'],level)
rewards(amber,['Clear Amber','Gleam Amber','Shimmer Amber'],level)
const berries=farming('Hunt Request: Buddy Upgrade',buddyLevel),nuts=farming('Hunt Request: Buddy Ascension',acorns)
rewards(berries,['Dewberry','Primeberry','Deluxeberry'],buddyLevel)
mat('Tasty Felyne Food',acorns,'Player Hunt Request label; older community labels retained as aliases.',['Tasty Acorn','Tastycorn'])
mat('Gourmet Felyne Food',acorns,'Player Hunt Request label.',['Premium Acorn'])
mat('Supreme Felyne Food',acorns,'Player Hunt Request label.',['Prized Acorn'])
rewards(nuts,['Tasty Felyne Food','Gourmet Felyne Food','Supreme Felyne Food'],acorns)
rewards(coop,['Verdant Dew','Clear Amber','Dewberry','Tasty Felyne Food'],level,'sells')
const expedition=farming('Trial Expedition',gems),investigation=farming('Investigation Notes Study',gems),seasonShop=shop('Season Shop',gems)
const primal=mat('Primal Engraved Gem',gems,'Universal gem; can substitute an elemental gem through material merge.')
for(const activity of [expedition,investigation])relate(activity,primal,'possible task reward',gems)
relate(seasonShop,primal,'reported season offer; check availability',gems)
for(const [element,prefix] of [['Fire','Blazing'],['Water','Torrent'],['Thunder','Thunderclap'],['Ice','Frostbound'],['Dragon','Dragoncursed']]){
 const id=mat(prefix+' Engraved Gem',gems,element+' engraving material.')
 relate(farming('Path of Trials: '+element,gems),id,'possible task reward',gems)
 relate(primal,id,'material merge',gems)
}
rewards(farming('Hunt Request: Visage Upgrade',visage),['Rough Pigment','Mineral Pigment','Scale Pigment','Luminous Pigment'],visage)
rewards(farming('Hunt Request: Visage Resketch',visage),['Pure Brush','Unusual Brush','Radiant Brush'],visage)
// Do not claim every quality of brush is stocked in a particular exchange.
const challenge=farming('Apex Challenge',apexChallenge,'Season-specific challenge; check available difficulties and rewards.')
relate(farming('Apex Challenge: first clear (Normal / Apex)',apexChallenge),mat('Radiant Gem',apex),'possible task reward',apex)
rewards(challenge,['Radiant Crystal','Lucent Crystallite'],apex)
rewards(farming('Anonymous Request',apex),['Radiant Crystal'],apex)
rewards(farming('Bounty rewards',apex),['Lucent Crystallite'],apex)
rewards(shop('Bounty Contest exchange',apex),['Lucent Crystallite'],apex,'sells')
for(const [grade,src] of [['V',jade5],['VI',jade6]] as const){
 const name="Hunter's Jade "+grade
 rewards(farming('Free Hunt: Difficulty '+grade,src),[name],src)
 rewards(farming('Field Hunts',src),[name],src)
 rewards(shop('Research Points Shop',src),[name],src,'sells')
}
const charWorkbook='ref:source:character-workbook-season0'
sources.push({id:charWorkbook,title:'Player workbook — Character, Season 0',url:null,observed_at:'2026-12-22T00:00:00Z',patch:'Season 0',region:null,redistribution_status:'unknown',verification_status:'unverified'})
for(const c of characterReference)entry('character',c.name,c.source?source('character-'+slug(c.name),'S1 community reference — '+c.name,c.source,'Season 1'):charWorkbook,[c.rarity,c.type,c.roles.map(r=>r.role).join(' / '),c.element,c.weapon].join(' · '))
const buddyWorkbook='ref:source:buddy-workbook-2026-12-23'
sources.push({id:buddyWorkbook,title:'Player workbook — Buddy',url:null,observed_at:'2026-12-23T00:00:00Z',patch:null,region:null,redistribution_status:'unknown',verification_status:'unverified'})
const buddyCoreSource=source('buddy-core-tiers','MHO Builds — Buddy core tiers','https://mhobuilds.com/buddies/')
for(const b of buddyReference)entry('buddy',b.name,b.source?buddyWorkbook:b.name==='Thornwind'?source('buddy-thornwind','S1 community reference — Thornwind',b.coreSource!,'Season 1'):buddyCoreSource,b.rarity+' · '+b.role)
for(const [name,role] of [['Kojiro','Assault Palico'],['Daisho','Assault Palico'],['Pipa','Assault Palico'],['Ro','Assault Palico'],['Hoppy','Disruptor Rutaco'],['Devu','Disruptor Rutaco'],['Aryo','Disruptor Rutaco'],['Nailu','Support Trillan'],['Pheasant','Support Trillan'],['Elwin','Support Trillan'],['Icarus','Assault Palico']])
 entry('buddy',name,buddies,role)
const monster=(name:string,src:string,desc:string,places:string[]=[])=>{
 const id=entry('monster',name,src,desc)
 for(const p of places)relate(id,p,'reported habitat',src)
 return id
}
const gJagras=monster('Great Jagras',jagras,'Fire weakness; head and belly are useful target areas. Reported rank ★1–16.',[giant,arch])
const gTobi=monster('Tobi-Kadachi',tobi,'Fire, Water and Ice are listed weaknesses; target the tail. Reported rank ★5–16.',[giant,arch])
const gLegiana=monster('Legiana',legiana,'Thunder weakness; head is a weak point. Reported rank ★10–16.',[arch])
monster('Rathalos',rathalos,'Dragon weakness; head is a weak point. Reported rank ★8–16.',[giant,plains])
monster('Black Diablos',blackDiablos,'Ice weakness. Reported rank ★15–16.',[plains])
const rad=monster('Radiant Legiana',radiantLegiana,'Fire weakness. Habitat and reward availability may differ by activity or rank.',[loc('Muddy Swamp',radiantLegiana),loc('Mistwood',radiantLegiana)])
for(const n of ['Radiant Rathalos','Radiant Rathian','Radiant Anjanath','Radiant Diablos','Radiant Kulu-Ya-Ku','Pink Rathian'])monster(n,official,'Featured monster; check live availability.')
for(const n of ['Diablos','Anjanath','Barroth','Pukei-Pukei','Great Girros','Kulu-Ya-Ku','Rathian','Radiant Black Diablos','Radiant Pink Rathian','Radiant Radobaan','Radiant Great Girros','Ruger Aidal','Kushala Daora'])monster(n,monsters,'Monster index entry; habitat and rank not yet curated.')
// Rank-specific records rather than removing the Roman numeral from a material.
for(const [grade,rank] of [['III','9–10'],['IV','11–12'],['V','13–14'],['VI','15–16']]){
 for(const [part,where] of [['Scale','hunt rewards / carve / capture'],['Hide','body break / hunt rewards'],['Claw','foreleg break / capture'],['Mane','head break / capture']]){
  const m=mat('Great Jagras '+part+' '+grade,jagras,'Reported ★'+rank+'; '+where+'. Drop quantity varies.')
  relate(gJagras,m,'drops',jagras)
 }
}
for(const part of ['Scale','Pelt','Membrane','Claw','Electrode']){
 const m=mat('Tobi-Kadachi '+part+' II',tobi,'Reported ★5–8; rewards depend on capture, carve or part break.')
 relate(gTobi,m,'drops',tobi)
}
for(const [grade,rank] of [['III','10–11'],['IV','12–13'],['V','14–15'],['VI','16']])
 for(const part of ['Scale','Hide','Claw','Webbing','Tail Webbing','Plate']){
 const m=mat('Legiana '+part+' '+grade,legiana,'Reported ★'+rank+'; see field guide for reward method.')
 relate(gLegiana,m,'drops',legiana)
}
for(const grade of ['V','VI'])for(const part of ['Scale','Hide','Claw','Webbing','Plate','Tail Webbing']){
 const name='Radiant Legiana '+part+' '+grade
 const src=source('item-'+slug(name),'GameWith — '+name,'items/radiant-legiana-'+slug(part)+'-'+(grade==='V'?'5':'vi'))
 const rank=grade==='V'?'13–15':'16'
 const method=part==='Webbing'?'Wing part break is listed.':part==='Tail Webbing'?'Tail part break is listed.':'Acquisition method is not specified in the source table.'
 const m=mat(name,src,'Radiant Legiana ★'+rank+' reported. '+method+' Drop quantity varies.')
 relate(rad,m,'possible material source',src)
}
const skillRows:Record<string,readonly [string,number,number][]> = {
 Head:[['Ice Damage Up',3,7],['Blessing',1,5]],
 Chest:[['Charged Power Shot',3,7],['Ice Resistance',1,3]],
 Arms:[['Ice Damage Up',1,7],['Ice Resistance',1,3],['Windproof',1,3]],
 Waist:[['Blessing',2,5],['Ice Resistance',1,3]],
 Legs:[['Blessing',1,5],['Charged Power Shot',2,7],['Insight',1,7]]
}
for(const [name,max] of [['Ice Damage Up',7],['Blessing',5],['Charged Power Shot',7],['Ice Resistance',3],['Windproof',3],['Insight',7]] as const){
 const src=source('skill-'+slug(name),'GameWith — '+name,'skills/'+slug(name))
 entry('skill',name,src,'Reported armor skill maximum: '+max+'.')
}
const setSkill=entry('skill','Legiana Blessing',armor,'Two matching armor pieces: Blessing +1; check in game.')
const gear:WikiGear[]=[]
function addGear(name:string,slot:WikiGear['slot'],parts:string[],src:string,crystals:boolean){
 const id=entry(slot?'equipment':'weapon',name,src,'Rarity 11 → 14. Reported ingredient quantities; standard equipment requires no Zenny (player observation).',slot?[name.replace(/ VI$/,' V'),name.replace(/ VI$/,'')]:['Radiant Shattercryst+','Heavy Bowgun','Ice'])
 if(slot){for(const [name] of skillRows[slot])relate(id,referenceId('skill',name),'armor skill',src);relate(id,setSkill,'two-piece set effect',src)}
 const stages=[11,12,13,14].map(rarity=>{
  const names=["Hunter's Jade "+(rarity<=12?'V':'VI'),...parts.map(p=>'Radiant Legiana '+p+' '+(rarity===14?'VI':'V'))]
  const costs:WikiGear['stages'][number]['costs']=names.map(n=>({name:n,quantity:4,kind:'material',sources:[]}))
  if(crystals&&rarity>11)costs.push({name:'Radiant Crystal',quantity:[12,15,20][rarity-12],kind:'material',sources:[]})
  costs.push({name:'Zenny',quantity:0,kind:'currency',sources:[]})
  for(const c of costs){
   const material=referenceId(c.kind,c.name)
   if(c.kind==='material')relate(id,material,'requires material',src)
  }
  return {label:rarity===11?'Craft R11':'R'+(rarity-1)+' → R'+rarity,rarity,type:rarity===11?'craft' as const:'upgrade' as const,costs,complete:costs.every(c=>c.quantity!==null)}
 })
 relate(rad,id,'equipment family',src)
 gear.push({id,name,type:slot?'armor':'weapon',weapon_type:slot?null:'Heavy Bowgun',attribute:slot?null:'Ice',slot,set:slot?'Radiant Legiana':null,initial_rarity:11,max_rarity:14,stages,skills:slot?[11,12,13,14].map(rarity=>({rarity,skills:skillRows[slot].map(([name,level,max])=>({name,level,max}))})):[],set_effect:slot?'Legiana Blessing (+1 Blessing at 2 pieces; not included in base totals)':null,set_effect_pieces:slot?2:null,source:sources.find(s=>s.id===src)!.url!,patch:null,verification:'candidate'})
}
addGear('Radiant Shattercryst+ VI',null,['Hide','Claw'],weapon,true)
addGear('Radiant Legiana Helm VI','Head',['Scale','Hide'],armor,false)
addGear('Radiant Legiana Mail VI','Chest',['Hide','Claw'],armor,false)
addGear('Radiant Legiana Vambraces VI','Arms',['Scale','Claw','Webbing','Plate'],armor,false)
addGear('Radiant Legiana Coil VI','Waist',['Scale','Hide'],armor,false)
addGear('Radiant Legiana Greaves VI','Legs',['Scale','Claw','Tail Webbing'],armor,false)

// Batch 2: individual recipe sources, including transitions between names.
// Only numerical ingredients published in the reference are recorded.
type Ingredient=readonly [string,number]
type StepRow=readonly [number,readonly Ingredient[],string?]
const jade=(grade:string,n:number):Ingredient=>["Hunter's Jade "+grade,n]
const crystal=(n:number):Ingredient=>['Radiant Crystal',n]
const run=(from:number,to:number,fn:(r:number)=>readonly Ingredient[]):StepRow[]=>Array.from({length:to-from+1},(_,i)=>[from+i,fn(from+i)])
for(const [i,grade] of ['I','II','III','IV'].entries()){
 const src=source('jade-'+grade.toLowerCase(),'GameWith — Hunter’s Jade '+grade,'items/hunters-jade-'+(i+1))
 rewards(farming('Free Hunt: Difficulty '+grade,src),["Hunter's Jade "+grade],src,'possible task reward')
}
const radDiablosSrc=source('radiant-diablos-drops','GameWith — Radiant Diablos rewards','monsters/radiant-diablos')
const radBlackSrc=source('radiant-black-diablos-drops','GameWith — Radiant Black Diablos rewards','monsters/radiant-black-diablos')
const radPinkSrc=source('radiant-pink-rathian-drops','GameWith — Radiant Pink Rathian rewards','monsters/radiant-pink-rathian')
const radAnjaSrc=source('radiant-anjanath-drops','GameWith — Radiant Anjanath rewards','monsters/radiant-anjanath')
const recordDrops=(monsterName:string,src:string,parts:readonly string[],grade:string,rank:string)=>{
 for(const part of parts){
  const m=mat(part+' '+grade,src,'Reported ★'+rank+' reward; inspect source for carve, capture or part-break method. Quantity varies.')
  relate(referenceId('monster',monsterName),m,'possible material source',src)
 }
}
for(const grade of ['V','VI']){
 recordDrops('Radiant Diablos',radDiablosSrc,['Radiant Diablos Shell','Radiant Diablos Fang','Radiant Twisted Horn','Radiant Diablos Ridge','Radiant Diablos Marrow','Radiant Diablos Tailcase'],grade,grade==='V'?'13–15':'16')
 recordDrops('Radiant Pink Rathian',radPinkSrc,['Radiant Pink Rathian Scale+','Radiant Pink Rathian Carapace','Radiant Rathian Shell','Radiant Rathian Plate','Radiant Rathian Webbing','Radiant Rathian Spike'],grade,grade==='V'?'14–15':'16')
}
recordDrops('Radiant Black Diablos',radBlackSrc,['Radiant Black Diablos Carapace','Radiant Black Diablos Spiral Horn+','Radiant Black Diablos Ridge+','Radiant Diablos Fang','Radiant Diablos Marrow','Radiant Diablos Tailcase'],'VI','16')
for(const [grade,rank] of [['II','5–9'],['III','10–11'],['IV','12–13'],['V','14–15'],['VI','16']])
 recordDrops('Radiant Anjanath',radAnjaSrc,['Scale','Pelt','Nosebone','Fang','Tail','Plate'].map(p=>'Radiant Anjanath '+p),grade,rank)
function recipe(name:string,src:string,rows:readonly StepRow[],opts:{weaponType?:WikiGear['weapon_type'];attribute?:WikiGear['attribute'];slot?:WikiGear['slot'];set?:string;effect?:string;skills?:readonly [string,number,number][];aliases?:string[];monster?:string;description?:string}){
 const initial=rows[0][0],max=rows[rows.length-1][0],type=opts.slot?'armor':'weapon'
 const id=entry(type==='armor'?'equipment':'weapon',name,src,opts.description??('Rarity '+initial+' → '+max+'. Candidate ingredient quantities; standard equipment requires no Zenny (player observation).'),opts.aliases??[name.replace(/ VI$/,''),...(!opts.slot?[opts.weaponType!,opts.attribute!]:[])])
 const stages=rows.map(([rarity,ingredients,stageSrc])=>{
  const costs:WikiGear['stages'][number]['costs']=ingredients.map(([n,quantity])=>{
   const material=mat(n,stageSrc??src)
   relate(id,material,'requires material',stageSrc??src)
   return {name:n,quantity,kind:'material',sources:[]}
  })
  costs.push({name:'Zenny',quantity:0,kind:'currency',sources:[]})
  return {label:rarity===initial?'Craft R'+rarity:'R'+(rarity-1)+' → R'+rarity,rarity,type:rarity===initial?'craft' as const:'upgrade' as const,costs,complete:costs.every(c=>c.quantity!==null)}
 })
 if(opts.monster)relate(referenceId('monster',opts.monster),id,'equipment family',src)
 for(const [skill] of opts.skills??[])relate(id,referenceId('skill',skill),'armor skill',src)
 if(opts.effect)relate(id,referenceId('skill',"Pink Rathian's Rampage"),'two-piece set effect',src)
 gear.push({id,name,type,weapon_type:opts.weaponType??null,attribute:opts.attribute??null,slot:opts.slot??null,set:opts.set??null,initial_rarity:initial,max_rarity:max,stages,skills:opts.skills?rows.map(([rarity])=>({rarity,skills:opts.skills!.map(([name,level,max])=>({name,level,max}))})):[],set_effect:opts.effect??null,set_effect_pieces:opts.effect?2:null,source:sources.find(s=>s.id===src)!.url!,patch:null,verification:'candidate'})
}
function radiantFour(parts:readonly string[]):StepRow[]{
 return run(11,14,r=>[jade(r<=12?'V':'VI',4),...parts.map((p):Ingredient=>[p+' '+(r===14?'VI':'V'),4]),...(r>11?[crystal([12,15,20][r-12])]:[])])
}
for(const [name,path,weaponType] of [
 ['Radiant Frost Blaze VI','radiant-frost-blaze','Great Sword'],
 ['Radiant Stealer VI','radiant-stealer','Long Sword'],
 ['Radiant Freeze Chain VI','radiant-freeze-chain','Dual Blades'],
 ['Radiant Legiana Halberd VI','radiant-legiana-halberd','Lance'],
 ['Radiant Snowfletcher VI','radiant-snowfletcher','Bow'],
 ['Radiant Gigafrost VI','radiant-gigafrost','Charge Blade']
] as const){
 const src=source('weapon-'+path,'GameWith — '+name,'weapons/'+path)
 recipe(name,src,radiantFour(['Radiant Legiana Hide','Radiant Legiana Claw']),{weaponType,attribute:'Ice',monster:'Radiant Legiana'})
}
const radiantDual=source('weapon-radiant-dual-threat','GameWith — Radiant Dual Threat','weapons/radiant-dual-threat')
recipe('Radiant Dual Threat VI',radiantDual,radiantFour(['Radiant Diablos Shell','Radiant Diablos Fang']),{weaponType:'Heavy Bowgun',attribute:'Water',monster:'Radiant Diablos'})
for(const [name,path,weaponType] of [
 ['Radiant Griffon Blazooka VI','radiant-griffon-blazooka','Heavy Bowgun'],
 ['Radiant Diablos Tyrannis VI','radiant-diablos-tyrannis','Charge Blade'],
 ['Radiant Cera Coilbender VI','radiant-cera-coilbender','Bow']
] as const){
 const src=source('weapon-'+path,'GameWith — '+name,'weapons/'+path)
 recipe(name,src,[[14,[jade('VI',4),['Radiant Black Diablos Carapace VI',4],['Radiant Diablos Fang VI',4],crystal(20)]]],{weaponType,attribute:'Dragon',monster:'Radiant Black Diablos'})
}
const shatterEarly=source('weapon-shattercryst-early','GameWith — Shattercryst R8–9','weapons/shattercryst')
const shatterPlus=source('weapon-shattercryst-plus','GameWith — Shattercryst+ R10–14','weapons/shattercryst-plus')
function evolvedRows(parts:readonly string[],start:number):StepRow[]{
 return run(start,14,r=>{
  const grade=r<=9?'III':r<=11?'IV':r<=13?'V':'VI',j=r===8?'III':r<=10?'IV':r<=12?'V':'VI',n=r<=10?3:4
  return [jade(j,r<=10?2:4),...parts.map((p):Ingredient=>[p+' '+grade,n]),...(r>=12?[crystal([12,15,20][r-12])]:[])]
 })
}
recipe('Shattercryst+ VI',shatterPlus,evolvedRows(['Legiana Hide','Legiana Claw'],8).map(([r,c])=>[r,c,r<10?shatterEarly:shatterPlus]),{weaponType:'Heavy Bowgun',attribute:'Ice',monster:'Legiana',aliases:['Shattercryst','Shattercryst III','Shattercryst+','Heavy Bowgun','Ice'],description:'One continuous family: Shattercryst at R8–9, Shattercryst+ at R10–14. No Zenny for standard equipment (player observation).'})
relate(referenceId('monster','Legiana'),referenceId('weapon','Shattercryst+ VI'),'early craft source',shatterEarly)
const hammerEarly=source('weapon-radiant-blazing-hammer','GameWith — Radiant Blazing Hammer R5–7','weapons/radiant-blazing-hammer')
const hammerLate=source('weapon-radiant-anja-striker','GameWith — Radiant Anja Striker R8–14','weapons/radiant-anja-striker')
const hammerParts=['Radiant Anjanath Pelt','Radiant Anjanath Fang']
const hammerRows:StepRow[]=[...run(5,7,r=>[jade(r===7?'III':'II',r===7?2:1),...hammerParts.map((p):Ingredient=>[p+' II',r===7?3:2])]).map(([r,c]):StepRow=>[r,c,hammerEarly]),...evolvedRows(hammerParts,8)]
recipe('Radiant Anja Striker VI',hammerLate,hammerRows,{weaponType:'Hammer',attribute:'Fire',monster:'Radiant Anjanath',aliases:['Radiant Blazing Hammer','Radiant Anja Striker','Hammer','Fire'],description:'Continuous R5–14 recipe: Radiant Blazing Hammer R5–7 evolves into Radiant Anja Striker R8–14. No Zenny for standard equipment (player observation).'})
relate(referenceId('monster','Radiant Anjanath'),referenceId('weapon','Radiant Anja Striker VI'),'early craft source',hammerEarly)
const guildWater=source('weapon-guild-crimson-crest-hbg-water','GameWith — Guild Crimson Crest Heavy Bowgun (Water)','weapons/guild-crimson-crest-heavy-bowgun-water')
recipe('Guild Crimson Crest Heavy Bowgun (Water) VI',guildWater,run(1,14,r=>{
 const grade=r<=4?'I':r<=6?'II':r<=8?'III':r<=10?'IV':r<=12?'V':'VI'
 return [jade(grade,r<=6?1:r<=10?2:4),['Iron Ore',r<=4?1:r<=6?2:r<=10?3:4],...(r>=12?[crystal([12,15,20][r-12])]:[])]
}),{weaponType:'Heavy Bowgun',attribute:'Water'})
const pinkArmor=source('armor-radiant-pink-rathian','GameWith — Radiant Pink Rathian armor','armor/radiant-pink-rathian')
for(const [name,max] of [['Unshaken Resolve',3],['Critical Element',3],['Grace Under Pressure',3],['Recovery Booster',3],['Poison Resistance',3],['Capacity Boost',7]] as const){
 const src=source('skill-'+slug(name),'GameWith — '+name,'skills/'+slug(name))
 entry('skill',name,src,'Reported armor skill maximum: '+max+'.')
}
entry('skill',"Pink Rathian's Rampage",pinkArmor,'Two matching armor parts: Radiant Frenzy +1. Confirm in game.')
const pinkEffect="Pink Rathian's Rampage (+1 Radiant Frenzy at 2 pieces; not included in base totals)"
const pinkPieces:readonly {name:string;slot:NonNullable<WikiGear['slot']>;parts:readonly string[];skills:readonly [string,number,number][]}[]=[
 {name:'Helm',slot:'Head',parts:['Radiant Pink Rathian Scale+','Radiant Pink Rathian Carapace','Radiant Rathian Plate'],skills:[['Unshaken Resolve',1,3],['Critical Element',2,3],['Grace Under Pressure',1,3]]},
 {name:'Mail',slot:'Chest',parts:['Radiant Pink Rathian Scale+','Radiant Rathian Shell'],skills:[['Unshaken Resolve',2,3],['Grace Under Pressure',1,3],['Critical Element',1,3]]},
 {name:'Braces',slot:'Arms',parts:['Radiant Pink Rathian Scale+','Radiant Rathian Webbing'],skills:[['Insight',2,7],['Unshaken Resolve',1,3],['Grace Under Pressure',1,3]]},
 {name:'Coil',slot:'Waist',parts:['Radiant Rathian Shell','Radiant Rathian Spike'],skills:[['Recovery Booster',1,3],['Poison Resistance',2,3]]},
 {name:'Greaves',slot:'Legs',parts:['Radiant Rathian Shell'],skills:[['Recovery Booster',1,3],['Capacity Boost',3,7]]}
]
for(const p of pinkPieces){
 const name='Radiant Rath Heart '+p.name+' VI'
 recipe(name,pinkArmor,run(12,14,r=>[jade(r===12?'V':'VI',4),...p.parts.map((part):Ingredient=>[part+' '+(r===14?'VI':'V'),4])]),{slot:p.slot,set:'Radiant Pink Rathian',effect:pinkEffect,skills:p.skills,monster:'Radiant Pink Rathian',aliases:[name.replace(/ VI$/,' V'),name.replace(/ VI$/,''),'Radiant Pink Rathian']})
}

// Batch 3: preserve earlier reference IDs, add independently sourced rarity
// rows. No inferred prices, drop amounts, or missing upgrade stages.
const skillIndex=source('armor-skill-index','GameWith — armor skill caps','skills')
function batchSource(url:string){
 const prev=sources.find(s=>s.url===url);if(prev)return prev.id
 const path=url.replace(base,'')
 const title=url.startsWith(base)?'GameWith — '+path.replace(/^(armor|weapons)\//,'').replace(/-/g,' '):url.includes('mhobuilds.com')?'MHO Builds — '+new URL(url).pathname:url.includes('eso-ui.com')?'Hunterpedia — weapon forging':'MH Outlanders Wiki — weapon index'
 return source('batch3-'+slug(path),title,url)
}
for(const d of [...batch3Gear,...auditGear]){
 const src=batchSource(d.source),kind=d.slot?'equipment':'weapon'
 const entityAliases=[...new Set([...d.aliases,...(d.set?[d.set]:[d.weaponType!,d.attribute!])])].filter(n=>n!==d.name).slice(0,20)
 const id=entry(kind,d.name,src,(availabilityPending({id:referenceId(kind,d.name),type:d.slot?'armor':'weapon',name:d.name})?'Availability unverified: not found in the player’s Season 0 Forge. ':'')+'Documented rarity '+d.initial+'–'+d.max+'; candidate costs and skills. Missing material stages are unknown; standard equipment requires no Zenny (player observation).',entityAliases)
 if(gear.some(g=>g.id===id))throw Error('DUPLICATE_REFERENCE_GEAR '+d.name)
 const stages:WikiGear['stages']=d.stages.map(s=>{
  const stageSrc=batchSource(s.source)
  const costs:WikiGear['stages'][number]['costs']=s.ingredients.map(([name,quantity])=>{
   const resourceKind=name==='Zenny'?'currency':'material'
   const material=entry(resourceKind,name,stageSrc)
   if(resourceKind==='material')relate(id,material,'requires material',stageSrc)
   return {name,quantity,kind:resourceKind,sources:[]}
  })
  if(costs.some(c=>c.kind==='currency'&&c.name==='Zenny'&&c.quantity!==0))throw Error('STANDARD_ZENNY_CONFLICT '+d.name)
  if(!costs.some(c=>c.kind==='currency'&&c.name==='Zenny'))costs.push({name:'Zenny',quantity:0,kind:'currency',sources:[]})
  return {source:s.source,label:s.rarity===d.initial?'Craft R'+s.rarity:'R'+(s.rarity-1)+' → R'+s.rarity,rarity:s.rarity,type:s.rarity===d.initial?'craft':'upgrade',costs,complete:costs.every(c=>c.quantity!==null)}
 })
 if(d.monster)relate(entry('monster',d.monster,src,'Associated with an armor family; drop ranks and quantities not inferred.'),id,'equipment family',src)
 for(const row of d.skills)for(const k of row.skills){
  const skill=entry('skill',k.name,skillIndex,'Reported armor skill maximum: '+k.max+'.')
  relate(id,skill,'armor skill',src)
 }
 if(d.effectName&&d.pieces)relate(id,entry('skill',d.effectName,src,'Candidate set effect: '+d.pieces+' matching pieces.'),d.pieces+'-piece set effect',src)
 gear.push({id,name:d.name,type:d.slot?'armor':'weapon',weapon_type:d.weaponType,attribute:d.attribute,slot:d.slot,set:d.set,initial_rarity:d.initial,max_rarity:d.max,stages,skills:d.skills,set_effect:d.effect,set_effect_pieces:d.pieces,source:d.source,patch:null,verification:'candidate'})
}

// Fill only the observed R11 skill gaps; independent source, no inferred costs.
for(const a of auditArmorSkills){
 const g=gear.find(g=>g.name===a.name&&g.type==='armor')
 if(!g||g.skills.some(r=>r.rarity===a.row.rarity))throw Error('AUDIT_ARMOR_SKILL_OVERLAP '+a.name)
 const src=batchSource(a.source)
 g.skills=[...g.skills,{...a.row,source:a.source}].sort((a,b)=>a.rarity-b.rarity)
 for(const k of a.row.skills)relate(g.id,entry('skill',k.name,skillIndex,'Reported armor skill maximum: '+k.max+'.'),'armor skill',src)
}
const repairMonsters:Record<string,string[]>={
 'kadachi':['Tobi-Kadachi'],'radiant-kulu-ya-ku':['Radiant Kulu-Ya-Ku'],'radiant-great-girros':['Radiant Great Girros'],'radiant-tzitzi-ya-ku':['Radiant Tzitzi-Ya-Ku'],
 'cera-coilbender':['Black Diablos','Diablos'],'diablos-tyrannis':['Black Diablos','Diablos'],'griffon-blazooka':['Black Diablos','Diablos'],
 'radiant-jagras-cannon':['Radiant Great Jagras'],'radiant-blood-drinker-chainblade':['Radiant Odogaron'],'dazzling-flash':['Tzitzi-Ya-Ku'],'garon-dhara':['Odogaron'],
 'jagras-hacker':['Great Jagras'],'kulu-hasta':['Kulu-Ya-Ku'],'wyvern-blade-verde':['Rathian'],'blood-drinker-chainblade':['Odogaron'],'radiant-water-shot':['Radiant Jyuratodus'],'wyvern-blade-blood':['Rathalos']
}
// Batch 6: only fill explicit gaps, never overwrite independent source rows.
for(const row of gearRepairs){
 const g=gear.find(g=>g.name===row.name)
 if(!g||row.rarity<g.initial_rarity||row.rarity>g.max_rarity||g.stages.some(s=>s.rarity===row.rarity))throw Error('REPAIR_OVERLAP '+row.name+' R'+row.rarity)
 if(row.checkRarity){
  const next=g.stages.find(s=>s.rarity===row.checkRarity)
  const actual=next?.costs.filter(c=>c.kind==='material').map(c=>[c.name,c.quantity]).sort()
  if(JSON.stringify(actual)!==JSON.stringify([...row.ingredients].sort()))throw Error('REPAIR_CROSSCHECK '+row.name)
 }
 const src=batchSource(row.source)
 const costs:WikiGear['stages'][number]['costs']=row.ingredients.map(([name,quantity])=>{
  if(!Number.isInteger(quantity)||quantity<=0)throw Error('REPAIR_QUANTITY')
  const material=entry('material',name,src)
  relate(g.id,material,'requires material',src)
  for(const monster of repairMonsters[row.source.split('/').filter(Boolean).at(-1)??'']??[])if(name.startsWith(monster+' ')||monster==='Black Diablos'&&name==='Diablos Fang VI')relate(entry('monster',monster,src),material,'possible material source',src)
  return {name,quantity,kind:'material',sources:[]}
 })
 costs.push({name:'Zenny',quantity:0,kind:'currency',sources:[]})
 const craft=row.rarity===g.initial_rarity
 g.stages=[...g.stages,{rarity:row.rarity,source:row.source,type:craft?'craft':'upgrade',label:craft?'Craft R'+row.rarity:'R'+(row.rarity-1)+' → R'+row.rarity,costs,complete:true}].sort((a,b)=>a.rarity-b.rarity) as WikiGear['stages']
}
// Patch 1.0.9.3 cap 11 (MHO Field Guide) corroborated by current Gacha.gg skill levels.
const guildMightUrl="https://www.gacha.gg/monster-hunter-outlanders/skills"
const guildMightSource=source("guild-might-patch","Gacha.gg — Guild Might R1–11",guildMightUrl,"1.0.9.3+")
for(const [name,...names] of guildSkillRepairs){
 const g=gear.find(g=>g.name===name&&g.type==='armor')!
 const src=batchSource(guildRecipeSource)
 const might=g.skills.find(s=>s.rarity===8)?.skills.find(k=>k.name.startsWith("Guild Might - "))
 if(!might)throw Error("GUILD_MIGHT_MISSING "+name)
 const mightEntry=entities.find(e=>e.id===referenceId("skill",might.name))!
 mightEntry.description="Guild Might scales with rank; reported maximum 11 since patch 1.0.9.3."
 mightEntry.source_id=guildMightSource
 g.skills=g.skills.map(s=>({...s,skills:s.skills.map(k=>k.name===might.name?{...k,max:11}:k)}))
 const skills=names.map(n=>{const prior=g.skills.find(s=>s.rarity===8)?.skills.find(k=>k.name===n);if(!prior)throw Error('GUILD_SKILL_CAP '+n);return {...prior,level:1}})
 for(const rarity of [9,10,11]){
  if(g.skills.some(s=>s.rarity===rarity))throw Error('GUILD_SKILL_OVERLAP')
  g.skills.push({rarity,source:guildMightUrl,complete:true,skills:[{name:might.name,level:rarity,max:11},...skills]})
 }
 for(const k of skills)relate(g.id,entry('skill',k.name,skillIndex),'armor skill',src)
}
// Apex identity index is separate from the ordinary forge tree. Shared R9–R14
// calculations stay in apexPlan; free-text remains available for patch additions.
const apexIdx=batchSource(apexIndexSource)
for(const a of apexCandidates){
 const id=entry('weapon',a.name,apexIdx,'Apex weapon · '+a.weaponType+' · '+a.attribute+' · R9–R14. Candidate index; use the Apex calculator.',[a.weaponType,a.attribute,'Apex weapon'])
 for(const n of ['Radiant Gem','Radiant Crystal'])relate(id,referenceId('material',n),'requires material',apexForgeSource)
 relate(id,referenceId('material','Lucent Crystallite'),'awakening material',apexCostsSource)
}
// Batch 13 — community drop leads cross-referenced against the player's five worksheets.
// Keep unknown ranks and methods out of inferred recipe or yield counts.
for(const m of monsterReference){
 const src=source('monster-drop-'+slug(m.name),'Community monster reference — '+m.name,m.url,m.patch??null)
 const id=entry('monster',m.name,src,[m.species,m.size,m.rank,m.availabilityNote==='scheduled'?'Scheduled; current availability unconfirmed':null].filter(Boolean).join(' · ')||null)
 for(const habitat of m.habitats?.split(' / ')??[])if(habitat)relate(id,loc(habitat,src),'reported habitat',src)
 for(const drop of m.drops){
  const existing=entities.find(e=>['material','item','currency'].includes(e.kind)&&e.original_name.toLowerCase()===drop.material.toLowerCase())
  const material=existing?.id??entry('material',drop.material,src)
  relate(id,material,'drops',src)
 }
}
// Player-confirmed Hunt Request rows are exposed as individually scoped
// acquisition leads. Preserve provenance; amounts are not universal season rules.
const playerHuntSource='ref:source:player-hunt-request-season0'
sources.push({id:playerHuntSource,title:'Player Hunt Request rewards — Season 0',url:null,observed_at:'2026-12-24T00:00:00Z',patch:'Season 0',region:null,redistribution_status:'unknown',verification_status:'unverified'})
for(const m of huntRewards.modes)for(const d of m.difficulties){
 const from=farming('Hunt Request: '+m.name+' D'+d.difficulty,playerHuntSource,'Player-reported reward, 20 Energy; unlock requirements pending.')
 for(const [label,q] of Object.entries(d.rewards)){if(typeof q!=='number')continue;const name=canonicalMaterialName(label),k=name==='Zenny'?'currency':'material';const to=entry(k,name,playerHuntSource);relate(from,to,'reported reward ×'+q,playerHuntSource)}
}
// Season 1 reported identities and source leads, separate from S0 recipe/drop rows.
const s1Field='ref:source:s1-field-guide',s1Patch='ref:source:s1-update',s1Temper='ref:source:s1-tempering'
for(const [id,title,url] of [[s1Field,'MHO Field Guide — Season 1 update',season1.sources[1]],[s1Patch,'GameWith — Season 1 patch summary',season1.sources[2]],[s1Temper,'GameWith — Season Tempering',season1.sources[3]]])sources.push({id,title,url,observed_at:'2026-12-26T00:00:00Z',patch:'Season 1',region:null,redistribution_status:'unknown',verification_status:'unverified'})
for(const n of [...season1.largeMonstersReported,...season1.smallMonstersReported])entry('monster',n,s1Field,'Season 1 roster report; drop tables and live availability not independently verified.')
for(const r of season1.upcomingReported)entry('monster',r.name,s1Field,'Reported upcoming '+r.dateUtc+' UTC; schedule subject to change.')
entry('location',season1.region,s1Field,'Season 1 region; map coordinates not verified.')
for(const n of season1.areas)entry('location',n,s1Field,'Reported Magma Lake area; map coordinates not verified.')
entry('currency',season1.seasonCurrency,s1Patch,'Season 1 seasonal currency; expires at season end.')
for(const n of season1.materials)entry('material',n,s1Field,'Season 1 upgrade material; stage quantities incomplete.')
const temper=entry('farming','Season Tempering',s1Temper,'Season 1 activity; stage-specific rewards need verification.')
for(const n of [season1.seasonCurrency,'Wild Edge','Wild Radiance'])relate(temper,referenceId(n===season1.seasonCurrency?'currency':'material',n),'possible task reward',s1Temper)
const marathon6=entry('farming','Marathon Hunt: Difficulty VI',s1Patch,'Reported Season 1 difficulty; chest quantities and unlock not recorded.')
for(const n of ['Wild Radiance','Resonance Shard','Zenny'])relate(marathon6,entry(n==='Zenny'?'currency':'material',n,s1Patch),'possible task reward',s1Patch)
const challengeS1='ref:source:s1-monster-challenge',journeyS1='ref:source:s1-investigative-journey'
for(const [id,title,url] of [[challengeS1,'Season 1 Monster Challenge grade rewards',s1ChallengeSource],[journeyS1,'Season 1 Investigative Journey prerequisites',s1JourneySource]])sources.push({id,title,url,observed_at:'2026-12-28T00:00:00Z',patch:'Season 1',region:null,redistribution_status:'unknown',verification_status:'unverified'})
for(const group of s1ChallengeGroups){
 const from=farming('Monster Challenge: '+group.mode+' T'+group.tiers[0]+'–'+group.tiers.at(-1)+' (S1)',challengeS1,'Community-reported cumulative grades; '+(group.perTier===2?'per monster':'per tier')+'.')
 for(const [grade,rewards] of Object.entries(group.rewards))for(const [name,q] of Object.entries(rewards))relate(from,entry(name==='Apex Challenge Order'?'item':'currency',name,challengeS1),'grade '+grade+' reward ×'+q,challengeS1)
}
for(const row of s1Journey){
 const from=farming('Investigative Journey: '+row.monster+' (S1)',journeyS1,row.completed+' completed objectives'+(row.prior?'; '+row.study+' '+row.prior+' studies':'')+(row.extra?'; '+row.extra:''))
 relate(from,entry('monster',row.monster,journeyS1),'reported unlock',journeyS1)
}
// S1 data is kept separate from historical recipe counts and user data.
const s1NewSources=Object.fromEntries(Object.entries(s1Sources).map(([k,url])=>{
 const id='ref:source:s1-research-'+k;sources.push({id,title:'Season 1 research — '+k,url,observed_at:'2026-12-27T00:00:00Z',patch:'Season 1',region:null,redistribution_status:'unknown',verification_status:'unverified'});return [k,id]
}))
const s1ApexSource='ref:source:s1-apex-forge';sources.push({id:s1ApexSource,title:'Season 1 Apex forge reference',url:s1ApexForgeSource,observed_at:'2026-12-27T00:00:00Z',patch:'Season 1',region:null,redistribution_status:'unknown',verification_status:'unverified'})
for(const a of s1ApexCandidates){
 const id=entry('weapon',a.name,s1ApexSource,'Season 1 Accursed Apex candidate, starts R14; use Apex calculator.',[a.weaponType,a.attribute,'Apex weapon'])
 for(const n of ['Incandescent Gem','Radiant Blaze Crystal'])relate(id,entry('material',n,s1ApexSource),'requires material',s1ApexSource)
}
for(const n of ['Incandescent Gem','Radiant Blaze Crystal'])relate(entry('monster','Umbral Ruger Aidal',s1NewSources.field),entry('material',n,s1ApexSource),'possible material source',s1ApexSource)
const s1ApexChallengeSource='ref:source:s1-apex-challenge';sources.push({id:s1ApexChallengeSource,title:'Season 1 Apex Challenge community reward reference',url:s1ApexChallenge.source,observed_at:'2026-12-27T00:00:00Z',patch:'Season 1',region:null,redistribution_status:'unknown',verification_status:'unverified'})
const s1Normal=farming('Apex Challenge: Umbral Ruger Aidal (Normal, S1)',s1ApexChallengeSource,'Community-reported ticket / first clear rewards; schedule unverified.')
relate(s1Normal,entry('material','Radiant Blaze Crystal',s1ApexChallengeSource),'reported ticket reward ×4',s1ApexChallengeSource)
relate(s1Normal,entry('material','Incandescent Gem',s1ApexChallengeSource),'first clear reward ×1',s1ApexChallengeSource)
const s1AwakeSource='ref:source:s1-apex-awakening';sources.push({id:s1AwakeSource,title:'Season 1 Awakening unlock and material',url:s1ApexUnlockSource,observed_at:'2026-12-28T00:00:00Z',patch:'Season 1',region:null,redistribution_status:'unknown',verification_status:'unverified'})
const scorching=entry('material',s1ApexAwakeningMaterial,s1AwakeSource,'Candidate Season 1 Apex Awakening and Tempering resource. Awakening costs 18 per slot; Tempering quantity unknown.')
relate(s1Normal,scorching,'reported reward ×12',s1ApexChallengeSource)
for(const a of s1ApexCandidates)relate(referenceId('weapon',a.name),scorching,'awakening material',s1AwakeSource)
for(const r of s1TemperingStars){
 const from=farming('Season Tempering S1: stage 6, star '+r.stars,s1NewSources.temper,'Individual one-time star reward; not repeatable farming.')
 for(const [n,q] of Object.entries(r.rewards))if(q!==undefined)relate(from,entry(n==='Cerulean Light Coin'?'currency':'material',n,s1NewSources.temper),'reported star reward ×'+q,s1NewSources.temper)
}
for(const [r,monsters] of Object.entries(s1Gems))for(const name of monsters){
 const m=entry('monster',name,s1NewSources.field),gem=entry('material',name+' Wyvern Gem',s1NewSources.materials,'Reported ★16 hunt reward; method and quantity unknown. R'+r+' upgrade material; verify availability.')
 relate(m,gem,'possible material source',s1NewSources.materials)
}
for(const g of s1Gear){
 const kind=g.type==='weapon'?'weapon':'equipment',src='ref:source:s1-gear-'+slug(g.type==='weapon'?g.name:g.set??g.name)
 if(!sources.some(s=>s.id===src))sources.push({id:src,title:'S1 gear reference — '+(g.set??g.name),url:g.source,observed_at:'2026-12-27T00:00:00Z',patch:'Season 1',region:null,redistribution_status:'unknown',verification_status:'unverified'})
 const id=entry(kind,g.name,src,'S1 R14–17 per-stage materials reported; Zenny and live availability unknown.',[...(g.weapon_type?[g.weapon_type]:[]),...(g.attribute?[g.attribute]:[]),...(g.set?[g.set]:[])])
 const monster=g.set??s1WeaponFamilies.find(f=>f.weapons.some(([name])=>name+' VI'===g.name))?.monster
 if(monster)relate(entry('monster',monster,s1NewSources.field),id,'reported gear family',s1NewSources.field)
 for(const c of g.stages.flatMap(s=>s.costs))if(c.quantity!==null)relate(id,entry(c.kind,c.name,src),'requires material',src)
 if(g.type==='armor')for(const [set,piece,,skills] of s1ArmorSkillRows)if(g.name===s1ArmorName(set,piece))for(const [name,level] of skills)relate(id,entry('skill',name,s1NewSources.field),'reported R14 skill ×'+level,src)
}
for(const [set,materials] of Object.entries(s1FullArmorForge)){
 const src='ref:source:s1-gear-'+slug(set)
 for(const [name,q] of Object.entries(materials))entry('material',name,src,'Reported in S1 '+set+' five-piece forge total; individual recipe recorded separately.')
}
for(const r of s1FutureWeaponSeries)entry('weapon',r.name,s1NewSources.field,'Upcoming weapon series (not a confirmed live recipe).',[r.type,r.monster])
const currencyKind=(n:string)=>['Zenny','Cerulean Light Coin'].includes(n)?'currency' as const:'material' as const
for(const [i,row] of s1Rewards.temper.entries()){
 const id=farming('Season Tempering S1: task '+(i+1),s1NewSources.temper,row.task)
 for(const [n,q] of Object.entries(row.rewards))relate(id,entry(currencyKind(n),n,s1NewSources.temper),'reported reward ×'+q,s1NewSources.temper)
}
for(const row of s1Rewards.urgent){
 const id=farming('Urgent Request: '+row.tier,s1NewSources.urgent,'Random reward tier; not deterministic per run.')
 for(const [n,q] of Object.entries(row.rewards))relate(id,entry(currencyKind(n),n,s1NewSources.urgent),'possible task reward',s1NewSources.urgent)
}
relate(farming('Marathon Hunt: Difficulty V (S1)',s1NewSources.materials),entry('material','Wild Radiance',s1NewSources.materials),'possible task reward',s1NewSources.materials)
const s1Shop=shop('Season 1 Shop',s1NewSources.shop)
for(const row of s1Rewards.shop)if(row.price!==null){
 const kind=['Zenny','Cerulean Light Coin'].includes(row.item)?'currency':row.item==='Primal Engraved Gem'?'material':'item'
 relate(s1Shop,entry(kind,row.item,s1NewSources.shop),'sells',s1NewSources.shop)
}
// Separate provenance for candidate unlocks; preserve player reward quantities.
const rankSourceIds=Object.fromEntries(Object.entries(rankSources).map(([k,url])=>{
 const id='ref:source:b27-'+k
 sources.push({id,title:'Batch 27 community reference: '+k,url,observed_at:'2026-12-28T00:00:00Z',patch:k==='unlocks'?'Season 1':'Historical baseline',region:null,redistribution_status:'unknown',verification_status:'unverified'})
 return [k,id]
}))
for(const m of huntRewards.modes)for(const d of m.difficulties){
 const gate=huntGate(m.name,d.difficulty),row=entities.find(e=>e.id===referenceId('farming','Hunt Request: '+m.name+' D'+d.difficulty))
 if(row)row.description='Player-reported S0 reward, 20 Energy. Candidate ecological rank: '+(gate.rank??'unknown')+(gate.alternative?' / '+gate.alternative+' (conflicting sources)':'')+'. Gate reference: '+gate.source+(gate.alternative?' and '+rankSources.crosscheck:'')
}
const free6=farming('Free Hunt: Difficulty VI',rankSourceIds.unlocks)
const free6Row=entities.find(e=>e.id===free6)
if(free6Row)free6Row.description='Community candidate AR'+freeHunt6.ar+' / ER'+freeHunt6.er+'; individual hunt story prerequisites still apply. '+freeHunt6.source
for(const row of s1StoryHunts){
 const hunt=farming('Free Hunt VI: '+row.monster,rankSourceIds.unlocks,'Community candidate AR54 / ER9, finish '+row.quest+'; live availability unverified.')
 relate(hunt,entry('monster',row.monster,rankSourceIds.unlocks),'reported hunt target',rankSourceIds.unlocks)
}
const path=farming('Path of Expedition',rankSourceIds.expedition,'Community reference: 150 stages; permits for stages 21–125; first-clear amounts unknown.')
for(const item of ['Expedition Permit','Reset Permit','Esoteric Tome'])entry('item',item,rankSourceIds.expedition,'Community reference; exact current-season availability not verified.')
relate(path,referenceId('item','Expedition Permit'),'reported entry requirement',rankSourceIds.expedition)
relate(path,referenceId('item','Esoteric Tome'),'reported reward at stages 60 and 120',rankSourceIds.expedition)
relate(expedition,referenceId('item','Reset Permit'),'reported weekly reset requirement',rankSourceIds.expedition)
// Include editorial events in the Studio export, retaining stable event IDs
// and reusing existing resource IDs rather than creating duplicate materials.
const bulletin=publicEventBulletin((_,en)=>en)
if(bulletin.catalog_schema_version!==3)throw Error('INVALID_BULLETIN_SCHEMA')
// Only structurally complete rows enter the mandatory release baseline.
 // Uncertain dates/counts remain labelled in the editorial calendar; requiring
 // them in every future release would force guesses or permanently block release.
const eligibleSchedules=bulletin.event_schedules.filter(s=>(s.starts_at||s.ends_at)&&s.rewards.every(r=>r.quantity!==null)&&s.currency_deadlines.every(d=>d.expires_at!==null))
const eligibleIds=new Set(eligibleSchedules.flatMap(s=>[s.event_id,...s.rewards.map(r=>r.resource_id),...s.currency_deadlines.map(d=>d.currency_id)]))
const chosenEntities=bulletin.entities.filter(e=>eligibleIds.has(e.id))
const chosenSources=new Set([...eligibleSchedules.map(s=>s.source_id),...chosenEntities.map(e=>e.source_id)])
sources.push(...bulletin.sources.filter(s=>chosenSources.has(s.id)))
const bulletinResourceIds=new Map<string,string>()
for(const e of chosenEntities){
 if(e.kind==='event'){
  entities.push(e);bulletinResourceIds.set(e.id,e.id)
 }else{
  const id=entities.find(x=>x.kind===e.kind&&x.original_name.toLowerCase()===e.original_name.toLowerCase())?.id??entry(e.kind,e.original_name,e.source_id)
  bulletinResourceIds.set(e.id,id)
 }
}
const eventSchedules=eligibleSchedules.map(s=>({...s,rewards:s.rewards.map(r=>({...r,resource_id:bulletinResourceIds.get(r.resource_id)!})),currency_deadlines:s.currency_deadlines.map(d=>({...d,currency_id:bulletinResourceIds.get(d.currency_id)!}))}))
export const bundledReferenceCatalog=catalogSchema.parse({catalog_schema_version:3,dataset_version:'public-reference-2026-12-28.23',sources,entities,relations,upgrade_templates:[],event_schedules:eventSchedules})
export const referenceCatalog=selectPublishedCatalog(bundledReferenceCatalog,publishedCatalog)
// Null until the explicitly reviewed catalogue slot is actually published.
export const releasedCalendarCatalog=publishedCatalog===null?null:referenceCatalog
// Acquisition is reused across thousands of recipe stages; cache by stable ID.
const acquisitionCache=new Map<string,string[]>()
const lookupAcquisition=createAcquisitionLookup(referenceCatalog)
function knownAcquisition(kind:Kind,name:string){
 const id=referenceId(kind,name);let rows=acquisitionCache.get(id)
 if(!rows){rows=[...new Set(lookupAcquisition(id).map(a=>a.entry.original_name))];acquisitionCache.set(id,rows)}
 return rows
}
export const referenceGear:readonly WikiGear[]=gear.map(g=>({...g,zenny_free:true,stages:g.stages.map(s=>({...s,costs:s.costs.map(c=>({...c,sources:knownAcquisition(c.kind,c.name)}))}))}))
export function withReferenceGear(data:WikiDataset):WikiDataset{
 const norm=(s:string)=>s.trim().toLowerCase().replace(/ (?:iii|iv|v|vi)$/,'')
 const localNames=new Set(data.gear.map(g=>g.type+':'+norm(g.name)))
 return {...data,gear:[...data.gear,...referenceGear.filter(g=>!localNames.has(g.type+':'+norm(g.name)))]}
}
export function referenceEntryPath(id:string){return '/database?'+new URLSearchParams({source:'public',entry:id})}
