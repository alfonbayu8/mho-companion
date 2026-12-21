/** Independently curated factual leads, not a copy of a third-party catalogue.
 * Bundled read-only; no account, personal balance, or installed data is written.
 * Source review date is recorded at day precision (UTC midnight marker).
 */
import {catalogSchema,type Catalog} from './catalog'
import {acquisitionRows} from './catalogAcquisition'
import type {WikiDataset,WikiGear} from './wikiDataset'

const sources:Catalog['sources']=[]
const entities:Catalog['entities']=[]
const relations:Catalog['relations']=[]
type Kind=Catalog['entities'][number]['kind']
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
export const referenceId=(kind:Kind,name:string)=>'ref:'+kind+':'+slug(name)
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
mat('Tastycorn',acorns,'English guide calls this Tasty Acorn. Confirm the in-game label for your region.',['Tasty Acorn'])
rewards(nuts,['Tastycorn','Premium Acorn','Prized Acorn'],acorns)
rewards(coop,['Verdant Dew','Clear Amber','Dewberry','Tastycorn'],level,'sells')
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
for(const [name,role,w] of [['Freya','Disruptor','Great Sword'],['Stylia','Support','Bow'],['Midori','Assault','Long Sword'],['Rhodes','Assault','Hammer'],['Haze','Support','Dual Blades']])
 entry('character',name,official,role+' · '+w)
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
 const id=entry(slot?'equipment':'weapon',name,src,'Rarity 11 → 14. Reported ingredient quantities; Zenny not documented.',slot?[name.replace(/ VI$/,' V'),name.replace(/ VI$/,'')]:['Radiant Shattercryst+','Heavy Bowgun','Ice'])
 if(slot){for(const [name] of skillRows[slot])relate(id,referenceId('skill',name),'armor skill',src);relate(id,setSkill,'two-piece set effect',src)}
 const stages=[11,12,13,14].map(rarity=>{
  const names=["Hunter's Jade "+(rarity<=12?'V':'VI'),...parts.map(p=>'Radiant Legiana '+p+' '+(rarity===14?'VI':'V'))]
  const costs:WikiGear['stages'][number]['costs']=names.map(n=>({name:n,quantity:4,kind:'material',sources:[]}))
  if(crystals&&rarity>11)costs.push({name:'Radiant Crystal',quantity:[12,15,20][rarity-12],kind:'material',sources:[]})
  costs.push({name:'Zenny',quantity:null,kind:'currency',sources:[]})
  for(const c of costs){
   const material=referenceId(c.kind,c.name)
   if(c.kind==='material')relate(id,material,'requires material',src)
  }
  return {label:rarity===11?'Craft R11':'R'+(rarity-1)+' → R'+rarity,rarity,type:rarity===11?'craft' as const:'upgrade' as const,costs,complete:false}
 })
 relate(rad,id,'equipment family',src)
 gear.push({id,name,type:slot?'armor':'weapon',weapon_type:slot?null:'Heavy Bowgun',attribute:slot?null:'Ice',slot,set:slot?'Radiant Legiana':null,initial_rarity:11,max_rarity:14,stages,skills:slot?[11,12,13,14].map(rarity=>({rarity,skills:skillRows[slot].map(([name,level,max])=>({name,level,max}))})):[],set_effect:slot?'Legiana Blessing (+1 Blessing at 2 pieces; not included in base totals)':null,source:sources.find(s=>s.id===src)!.url!,patch:null,verification:'candidate'})
}
addGear('Radiant Shattercryst+ VI',null,['Hide','Claw'],weapon,true)
addGear('Radiant Legiana Helm VI','Head',['Scale','Hide'],armor,false)
addGear('Radiant Legiana Mail VI','Chest',['Hide','Claw'],armor,false)
addGear('Radiant Legiana Vambraces VI','Arms',['Scale','Claw','Webbing','Plate'],armor,false)
addGear('Radiant Legiana Coil VI','Waist',['Scale','Hide'],armor,false)
addGear('Radiant Legiana Greaves VI','Legs',['Scale','Claw','Tail Webbing'],armor,false)

export const referenceCatalog=catalogSchema.parse({catalog_schema_version:3,dataset_version:'public-reference-2026-12-21.1',sources,entities,relations,upgrade_templates:[],event_schedules:[]})
export const referenceGear:readonly WikiGear[]=gear.map(g=>({...g,stages:g.stages.map(s=>({...s,costs:s.costs.map(c=>({...c,sources:acquisitionRows(referenceCatalog,referenceId(c.kind,c.name)).map(a=>a.entry.original_name)}))}))}))
export function withReferenceGear(data:WikiDataset):WikiDataset{
 const norm=(s:string)=>s.trim().toLowerCase().replace(/ (?:iii|iv|v|vi)$/,'')
 const localNames=new Set(data.gear.map(g=>g.type+':'+norm(g.name)))
 return {...data,gear:[...data.gear,...referenceGear.filter(g=>!localNames.has(g.type+':'+norm(g.name)))]}
}
export function referenceEntryPath(id:string){return '/database?'+new URLSearchParams({source:'public',entry:id})}
