/** Community-reported S1 factual leads, reviewed 2026-12-27.
 * No numeric cost is inferred from reward amounts or adjacent stages. */
import type {WikiGear} from './wikiDataset'
import {s1WeaponEdgeByRarity,s1ArmorRadianceByRarity,s1ArmorGemBySlot,s1ArmorPieceIngredients} from './season1RecipeData'
export const s1Sources={
 field:'https://mhfg.quest/updates/', materials:'https://mhobuilds.com/materials/',
 temper:'https://gamewith.ai/monster-hunter-outlanders/en/articles/season-tempering',
 urgent:'https://gamewith.ai/monster-hunter-outlanders/en/articles/anonymous-request',
 shop:'https://gamewith.ai/monster-hunter-outlanders/en/articles/season-shop',
 coins:'https://gamewith.ai/monster-hunter-outlanders/en/articles/cerulean-light-coin',
 patch:'https://gamewith.ai/monster-hunter-outlanders/en/articles/latest-update'
}
type WeaponFamily={monster:string;element:NonNullable<WikiGear['attribute']>;weapons:[string,NonNullable<WikiGear['weapon_type']>][]}
export const s1WeaponFamilies:WeaponFamily[]=[
 {monster:'Dodogama',element:'Blast',weapons:[['Gama Cannon','Heavy Bowgun'],['Gama Pilebunker','Lance'],['Gama Silt','Charge Blade']]},
 {monster:'Lavasioth',element:'Fire',weapons:[['Lava Blaze','Great Sword'],['Lava Cyclone','Dual Blades']]},
 {monster:'Uragaan',element:'Fire',weapons:[['Brazenridge','Long Sword'],['Brazencord','Bow'],['Brass Breaker','Hammer']]},
 {monster:'Azure Rathalos',element:'Fire',weapons:[['Wyvern Blade "Azure"','Long Sword'],['Azure Mightbow','Bow'],['Blue Wing','Great Sword'],['Blue Tail','Lance'],['Halberion Blade','Charge Blade']]},
 {monster:'Zinogre',element:'Thunder',weapons:[["Usurper's Boltslicer",'Long Sword'],["Usurper's Rumble",'Bow'],['Severing Bolt','Great Sword'],["Usurper's Fulgur",'Dual Blades'],['Mightning','Heavy Bowgun'],['Thunderpierce','Lance'],["Usurper's Lightning",'Charge Blade'],["Usurper's Thunder",'Hammer']]},
 {monster:'Deviljho',element:'Dragon',weapons:[['Reaver "Cruelty"','Long Sword'],["Insurgent's Bow",'Bow'],['Berserker Sword','Great Sword'],['Wrath & Rancor','Dual Blades'],['Gluttonous Cannon','Heavy Bowgun'],['Grief Lance','Lance'],["Tyrant's Charge Blade",'Charge Blade'],["Devil's Due",'Hammer']]}
]
export const s1FutureWeaponSeries=['Dodogama','Lavasioth','Azure Rathalos'].flatMap(monster=>s1WeaponFamilies.find(f=>f.monster===monster)!.weapons.map(([n,type])=>({name:'Radiant '+n,type,monster:'Radiant '+monster})))
export const s1ArmorSets=[
 ['Dodogama','Thrifty Meal +1'],['Lavasioth','Recovery Booster +1'],['Uragaan','Defense Up +1'],['Azure Rathalos','Master Climber +1'],['Zinogre',null],['Deviljho','Quick-Bite +1'],['Umbral Ruger Aidal','Skyglow Suppression +1'],['Radiant Dodogama','Suppression Recovery +1'],['Radiant Lavasioth','Improviser +1'],['Radiant Azure Rathalos','Perfect +1']
] as const
// Zinogre bonus terminology disagrees across sources; no automatic set activation.
export const s1ArmorSkillRows=[
 ['Dodogama','Helm','Head',[['Charged Power Shot',2],['Blast Resistance',1],['Fearless',1]]],
 ['Dodogama','Mail','Chest',[['Bento Lover',2],['Fearless',1],['Suppression Recovery',1]]],
 ['Dodogama','Vambraces','Arms',[['Bento Lover',2],['Thrifty Meal',1],['Fearless',1]]],
 ['Dodogama','Coil','Waist',[['Charged Power Shot',2],['Thrifty Meal',1],['Fearless',1]]],
 ['Dodogama','Greaves','Legs',[['Health Boost',1],['Blast Resistance',2]]],
 ['Lavasioth','Helm','Head',[['Counter Boost',2],['Flawless',1],['Improviser',1]]],
 ['Lavasioth','Mail','Chest',[['Recovery Booster',1],['Improviser',2]]],
 ['Lavasioth','Vambraces','Arms',[['Fire Damage Up',2],['Flawless',1],['Recovery Booster',1]]],
 ['Lavasioth','Coil','Waist',[['Flawless',1],['Counter Boost',2],['Fire Resistance',1]]],
 ['Lavasioth','Greaves','Legs',[['Fire Resistance',1],['Fire Damage Up',2],['Critical Element',1]]],
 ['Zinogre','Helm','Head',[['Thunder Damage Up',2],['Health Recovery',1],['Unleashed',1]]],
 ['Zinogre','Mail','Chest',[['Health Recovery',2],['Deterrence',1]]],
 ['Zinogre','Braces','Arms',[['Combo Enhancement',2],['Deterrence',1],['Unleashed',1]]],
 ['Zinogre','Coil','Waist',[['Unleashed',1],['Stun Resistance',1],['Thunder Damage Up',2]]],
 ['Zinogre','Greaves','Legs',[['Combo Enhancement',2],['Unleashed',1],['Stun Resistance',1]]],
 ['Uragaan','Helm','Head',[['Immovable Stance',2],['Breaker',1],['Guard Technique',1]]],
 ['Uragaan','Mail','Chest',[['Breaker',1],['Offensive Defense',2],['Guard Technique',1]]],
 ['Uragaan','Vambraces','Arms',[['Blast Resistance',1],['Defense Up',2]]],
 ['Uragaan','Coil','Waist',[['Immovable Stance',2],['Blast Resistance',1],['Breaker',1]]],
 ['Uragaan','Greaves','Legs',[['Blast Resistance',1],['Offensive Defense',2],['Adversity',1]]],
 ['Azure Rathalos','Helm','Head',[['Hunting Instinct',1],['Airborne',2],['Windproof',1]]],
 ['Azure Rathalos','Mail','Chest',[['Suppression Recovery',1],['Airborne',2],['Hunting Instinct',1]]],
 ['Azure Rathalos','Vambraces','Arms',[['Windproof',2],['Deterrence',1]]],
 ['Azure Rathalos','Coil','Waist',[['Flash Draw',2],['Instinct',1],['Suppression Recovery',1]]],
 ['Azure Rathalos','Greaves','Legs',[['Flash Draw',2],['Hunting Instinct',1],['Suppression Recovery',1]]],
 ['Deviljho','Helm','Head',[['Dragon Damage Up',2],['Weakspot Follow-Up',1],['Dragon Resistance',1]]],
 ['Deviljho','Mail','Chest',[['Quick-Bite',1],['Radiant Particle Resistance',2]]],
 ['Deviljho','Bracers','Arms',[['Dragon Resistance',1],['Stamina Conversion',2],['Weakspot Follow-Up',1]]],
 ['Deviljho','Coil','Waist',[['Weakspot Follow-Up',1],['Dragon Damage Up',2],['Radiant Particle Resistance',1]]],
 ['Deviljho','Greaves','Legs',[['Dragon Resistance',1],['Stamina Conversion',2],['Weakspot Follow-Up',1]]],
 ['Umbral Ruger Aidal','Lies','Head',[['Roar Resistance',2],['Health Boost',1]]],
 ['Umbral Ruger Aidal','Dominion','Chest',[['Disruptor Strike',1],['Critical Element',1],['Insight',1],['Iron Skin',1]]],
 ['Umbral Ruger Aidal','Judgment','Arms',[['Health Boost',1],['Iron Skin',2]]],
 ['Umbral Ruger Aidal','Blasphemy','Waist',[['Disruptor Strike',2],['Roar Resistance',1],['Critical Element',1]]],
 ['Umbral Ruger Aidal','Conquest','Legs',[['Critical Element',1],['Disruptor Strike',1],['Adversity',1],['Insight',1]]]
] as const
export const s1ArmorName=(set:string,piece:string)=>(set==='Azure Rathalos'?'Rathalos Soul '+piece:set==='Deviljho'?'Cruel '+piece:set==='Umbral Ruger Aidal'?"Mad King's "+piece:set+' '+piece)+' VI'
export const s1ForgeMaterials:Record<string,string[]>={
 Dodogama:['Dodogama Hide+ VI','Dodogama Scale+ VI'],
 Lavasioth:['Lavasioth Carapace VI','Lavasioth Scale+ VI'],
 Uragaan:['Uragaan Carapace VI','Uragaan Scale+ VI'],
 'Azure Rathalos':['Azure Rathalos Carapace VI','Azure Rathalos Scale+ VI'],
 Zinogre:['Zinogre Deathly Shocker VI','Zinogre Electrofur+ VI'],
 Deviljho:['Deviljho Scalp VI','Deviljho Talon VI']
}
// Individually reviewed weapon pages, each shows these three quantities at R14.
// Full set totals are NOT per-piece recipes.
export const s1FullArmorForge:Record<string,Record<string,number>>={
 Dodogama:{"Hunter's Jade VI":20,'Dodogama Hide+ VI':12,'Dodogama Scale+ VI':12,'Dodogama Jaw VI':4,'Dodogama Talon VI':4,'Dodogama Tail VI':4},
 Lavasioth:{"Hunter's Jade VI":20,'Lavasioth Carapace VI':12,'Lavasioth Scale+ VI':12,'Lavasioth Fang+ VI':4,'Lavasioth Fin+ VI':4},
 Uragaan:{"Hunter's Jade VI":20,'Uragaan Carapace VI':12,'Uragaan Scale+ VI':12,'Uragaan Jaw VI':8,'Uragaan Marrow VI':4,'Uragaan Scute VI':4},
 'Azure Rathalos':{"Hunter's Jade VI":20,'Azure Rathalos Carapace VI':12,'Azure Rathalos Scale+ VI':12,'Azure Rathalos Tail VI':4,'Azure Rathalos Wing VI':8,'Rathalos Plate VI':4},
 Zinogre:{"Hunter's Jade VI":20,'Supercharged Thunderbug':4,'Zinogre Cortex VI':16,'Zinogre Deathly Shocker VI':12,'Zinogre Electrofur+ VI':12,'Zinogre Hardclaw VI':4,'Zinogre Hardhorn VI':4,'Zinogre Lash VI':4},
 Deviljho:{"Hunter's Jade VI":20,'Deviljho Blackscale VI':4,'Deviljho Hide VI':16,'Deviljho Scalp VI':12,'Deviljho Tail VI':4,'Deviljho Tallfang VI':4,'Deviljho Talon VI':12},
 'Umbral Ruger Aidal':{"Hunter's Jade VI":20,'Ruger Aidal Bursting Shell':12,'Ruger Aidal Hardtail Blade':3,'Ruger Aidal Radiant Gem':1,'Ruger Aidal Unyielding Claw':6,'Ruger Aidal Warped Scale':12,'Ruger Aidal Wildmane':3}
}
const slug=(x:string)=>x.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
export const s1Gems={
 15:['Dodogama','Lavasioth','Zinogre'],16:['Uragaan','Azure Rathalos','Deviljho'],17:['Radiant Dodogama','Radiant Lavasioth','Radiant Azure Rathalos']
} as const
export const s1WeaponGem=(r:number)=>r===15?'Dodogama Wyvern Gem':r===16?'Uragaan Wyvern Gem':r===17?'Radiant Dodogama Wyvern Gem':null
export const s1ArmorGemOptions=(r:number)=>r===15||r===16||r===17?s1Gems[r].map(n=>n+' Wyvern Gem'):[]
const base={initial_rarity:14,max_rarity:17,patch:'Season 1',verification:'candidate' as const,skills:[]}
function gearStages(name:string,monster:string,url:string,slot?:string):WikiGear['stages']{
 const ingredients:readonly [string,number][]=slot?s1ArmorPieceIngredients[name]:s1ForgeMaterials[monster].map(n=>[n,4])
 if(!ingredients)throw Error('S1_RECIPE_MISSING '+name)
 const material=(name:string,quantity:number,sources:string[]=[])=>({name,kind:'material' as const,quantity,sources})
 const zenny={name:'Zenny',kind:'currency' as const,quantity:null,sources:[]}
 return ([14,15,16,17] as const).map(r=>{
  const costs=ingredients.filter(([n])=>r===14||n!=='Ruger Aidal Radiant Gem').map(([n,q])=>material(n,q,[monster]))
  if(r===14)costs.push(material("Hunter's Jade VI",4,['Free Hunt: Difficulty VI']))
  else{
   const gem=slot?s1ArmorGemBySlot(slot,r):s1WeaponGem(r)!
   costs.push(material(gem,4,[gem.replace(' Wyvern Gem','')]),slot?material('Wild Radiance',s1ArmorRadianceByRarity[r],['Marathon Hunt: Difficulty V','Marathon Hunt: Difficulty VI','Season Tempering']):material('Wild Edge',s1WeaponEdgeByRarity[r],['Urgent Request','Season Tempering']))
  }
  return {label:r===14?'Craft R14':'R'+(r-1)+' → R'+r,rarity:r,type:r===14?'craft':'upgrade',complete:false,source:url,costs:[...costs,zenny]}
 })
}
export const s1Gear:WikiGear[]=[
 ...s1WeaponFamilies.flatMap(f=>f.weapons.map(([series,weapon_type]):WikiGear=>{const name=series+' VI',url='https://mhobuilds.com/weapons/'+slug(name)+'/';return {...base,stages:gearStages(name,f.monster,url),id:'ref:weapon:'+slug(name),name,type:'weapon',weapon_type,attribute:f.element,slot:null,set:null,set_effect:null,source:url}})),
 ...s1ArmorSkillRows.map(([set,piece,slot]):WikiGear=>{const name=s1ArmorName(set,piece),url='https://mhobuilds.com/armor/'+slug(set)+'/';return {...base,stages:gearStages(name,set,url,slot),id:'ref:equipment:'+slug(name),name,type:'armor',weapon_type:null,attribute:null,slot,set,set_effect:s1ArmorSets.find(s=>s[0]===set)?.[1]??null,set_effect_pieces:set==='Zinogre'?null:2,source:url}})
]
export const s1Rewards={
 temper:[
  {task:'Trigger crystal suppression 3 times',rewards:{'Wild Edge':8,'Radiant Brush':6}},
  {task:'Equip one seasonal armor R15+',rewards:{'Wild Radiance':10,'Primal Engraved Gem':700}},
  {task:'Complete 30 investigation tasks or 15 designated tasks',rewards:{'Wild Edge':8,'Resonance Shard':1}},
  {task:'Earn 500 Cerulean Light Coins',rewards:{'Wild Radiance':10,'Radiant Brush':6}},
  {task:'Clear 3 Urgent Requests',rewards:{'Wild Edge':8,'Primal Engraved Gem':700}},
  {task:'Unlock one large monster in Investigative Journey',rewards:{'Wild Radiance':10,'Resonance Shard':1}}
 ].map(t=>({...t,rewards:{...t.rewards,'Cerulean Light Coin':100}})),
 urgent:[
  {tier:'Normal',rewards:{'Surprise Pack':1,Zenny:2000}},
  {tier:'Epic',rewards:{'Wild Edge':2,'Cerulean Light Coin':150,Zenny:30000}},
  {tier:'Superior',rewards:{'Wild Edge':8,Zenny:200000}}
 ],
 urgentLetterZenny:30000,urgentPity:{epicDaily:4,superiorDaily:2,epicMisses:7},
 shop:[
  {item:"Fated Adventurer's Insight Selection Box",quantity:1,price:50,limit:60},
  {item:'Featured Contract',quantity:1,price:100,limit:10},
  {item:'Umbral Ruger Aidal Visage (α)',quantity:1,price:100,limit:20,unlock:'Monster unlocked in Investigation Notes'},
  {item:'Umbral Ruger Aidal Visage (β)',quantity:1,price:100,limit:20,unlock:'Monster unlocked in Investigation Notes'},
  {item:'Visage Box (Epic)',quantity:1,price:50,limit:20},
  {item:'Visage Box (Superior)',quantity:1,price:80,limit:20},
  {item:'Frostfeather Heaven Veil box (each of 2 colors)',quantity:1,price:400,limit:5,variants:2},
  {item:'Layered Apex Weapon (each of 8 types)',quantity:1,price:1000,limit:1,variants:8,unlock:'Season Tempering stage (exact stage unknown)'},
  {item:'Primal Engraved Gem',quantity:200,price:50,limit:20},
  {item:'Zenny',quantity:10000,price:50,limit:null},
  {item:'Teostra Visage',quantity:null,price:null,limit:null,unlock:'Teostra unlocked in Investigation Notes'}
 ] as {item:string;quantity:number|null;price:number|null;limit:number|null;variants?:number;unlock?:string}[],
 refundPerRadiantCrystal:20000
}

// R14 forge recipe is explicitly shown for all eight Accursed series by the community
// index and the individual weapon pages; elemental variants are identity leads.
export const s1ApexFamilies=[
 ['Manic Précieuse','Long Sword'],['Insensate Rabicano','Bow'],['Delirant Murgleys','Great Sword'],['Unhinged Balisarda','Dual Blades'],['Tormented Agramante','Heavy Bowgun'],['Phrenetic Rodomonte','Lance'],['Haunted Roncevaux','Charge Blade'],['Irascible Termagant','Hammer']
] as const
export const s1ApexCandidates=s1ApexFamilies.flatMap(([family,weaponType])=>['Physical','Fire','Water','Thunder','Ice','Dragon'].map(attribute=>({name:family+' - Accursed ('+attribute+')',weaponType,attribute,source:'https://mhobuilds.com/weapons/'+slug(family+' - Accursed')+'/'})))
export const s1ApexForgeSource='https://mhobuilds.com/unlocks/'

// Published guide dated Dec 26; higher-tier reward amounts are not shown.
// The opening date disagrees between community pages, so no live schedule is inferred.
export const s1ApexChallenge={
 source:'https://gamewith.ai/monster-hunter-outlanders/en/articles/apex-challenge',
 unlockSource:s1ApexForgeSource,monster:'Umbral Ruger Aidal',weakness:['Ice','Dragon'],
 tiers:[
  {name:'Normal',unlock:'Complete Forged of Light (quest name reported by unlock index)',power:13363,firstClear:{'Incandescent Gem':1,'Radiant Blaze Crystal':4},ticket:{'Radiant Blaze Crystal':4,'Scorching Crystallite':12}},
  {name:'Veteran',unlock:'Own any R14 Umbral Ruger Aidal Apex weapon',power:null,firstClear:null,ticket:null},
  {name:'Apex',unlock:'Own any R16 Umbral Ruger Aidal Apex weapon',power:null,firstClear:null,ticket:null}
 ]
}

// Stage 6 individual star rewards; unnamed cosmetic rewards deliberately kept generic.
export const s1TemperingStars=[
 {stars:1,rewards:{'Cerulean Light Coin':100,'Scorching Crystallite':40,'Wild Radiance':20},cosmetic:null},
 {stars:2,rewards:{'Cerulean Light Coin':200,'Scorching Crystallite':60,'Wild Radiance':40},cosmetic:null},
 {stars:3,rewards:{'Cerulean Light Coin':300,'Wild Radiance':60},cosmetic:'Special sword emblem (name unknown)'},
 {stars:4,rewards:{'Cerulean Light Coin':400,'Scorching Crystallite':100,'Wild Radiance':80},cosmetic:null},
 {stars:5,rewards:{'Cerulean Light Coin':500,'Wild Radiance':100},cosmetic:'Title (name unknown)'}
]
