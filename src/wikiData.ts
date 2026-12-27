// Wiki guide + calculator use the same facts. Community figures are review
// candidates, not official or patch-verified. In-game observations are scoped
// to the user's reported mechanics, not all characters/patches.
import type {ResourceKind} from './storage'
import type {Art} from './modules'
export type Evidence='observed'|'candidate'|'conflicting'
export type TopicId='weapon'|'armor'|'character'|'engraving'|'visage'|'buddy'|'build'|'farming'|'monster'
export const topics:{id:TopicId;title:string;desc:[string,string];art:Art}[]=[
 {id:'weapon',title:'Weapon',desc:['Crafting, rarity, Apex, Awakening & Tempering','Crafting, rarity, Apex, Awakening & Tempering'],art:'armory-cover'},
 {id:'armor',title:'Armor',desc:['Craft dan upgrade beberapa bagian sekaligus','Craft and upgrade multiple pieces'],art:'forge-cover'},
 {id:'character',title:'Character',desc:['Keepsake Level & Ascension','Keepsake Level & Ascension'],art:'collection-cover'},
 {id:'engraving',title:'Engraving',desc:['Lima cabang hingga 100% tahapan','Five branches through all upgrades'],art:'hunter'},
 {id:'visage',title:'Visage',desc:['EXP, Sketch, Reshuffle, Core & Set Effect','EXP, Sketch, Reshuffle, Core & Set Effect'],art:'monster'},
 {id:'buddy',title:'Buddy',desc:['Level Up, Ascension & Replenish','Level Up, Ascension & Replenish'],art:'forest'},
 {id:'build',title:'Build Library',desc:['Rekomendasi senjata, armor dan Visage','Weapon, armor and Visage recommendations'],art:'loadout-cover'},
 {id:'monster',title:'Monster Atlas',desc:['Monster, kelemahan, drop dan Investigation Notes','Monsters, weaknesses, drops and Investigation Notes'],art:'monster'},
 {id:'farming',title:'Farming',desc:['Sumber material dan kebutuhan aktual','Material sources and actual deficits'],art:'expedition'}
]
export type Resource={name:string;kind:ResourceKind;sources?:string[]}
const resources:Resource[]=[
 {name:'Zenny',kind:'currency',sources:['Hunt Request — Zenny','Daily Tasks']},
 ...['Verdant Dew','Aqua Dew','Mystic Dew'].map(name=>({name,kind:'material' as const,sources:['Hunt Request — Keepsake Upgrade Materials']})),
 ...['Clear Amber','Gleam Amber','Shimmer Amber'].map(name=>({name,kind:'material' as const,sources:['Hunt Request — Keepsake Ascension Materials']})),
 ...['Dewberry','Primeberry','Deluxeberry'].map(name=>({name,kind:'material' as const,sources:['Hunt Request — Buddy Upgrade Materials']})),
 ...['Tasty Felyne Food','Gourmet Felyne Food','Supreme Felyne Food'].map(name=>({name,kind:'material' as const,sources:['Hunt Request — Buddy Ascension Materials']})),
 ...['Rough Pigment','Mineral Pigment','Scale Pigment','Luminous Pigment','Pure Brush','Unusual Brush','Radiant Brush'].map(name=>({name,kind:'material' as const})),
 {name:'Primal Engraved Gem',kind:'material',sources:['Trial Expedition','Investigation Notes Study','Season Shop (when available)']},
 ...['Blazing','Torrent','Thunderclap','Frostbound','Dragoncursed'].map((name,i)=>({name:name+' Engraved Gem',kind:'material' as const,sources:['Path of Trials — '+['Fire','Water','Thunder','Ice','Dragon'][i]]})),
 {name:'Resonance Shard',kind:'material',sources:['Marathon Hunt','Weekly Activity']},
 {name:'Resonance Crystal',kind:'material',sources:['Bond Level 10','Resonance Shard synthesis (verify availability)']},
 {name:'Radiant Gem',kind:'material',sources:['Apex Challenge — First Clear (season-dependent)']},
 {name:'Radiant Crystal',kind:'material',sources:['Apex Challenge','Anonymous Request (season-dependent)']},
 {name:'Lucent Crystallite',kind:'material',sources:['Apex Challenge','Bounty / Bounty Contest (season-dependent)']}
]
export const resourceDefinitions=Object.fromEntries(resources.map(r=>[r.name,r])) as Readonly<Record<string,Resource>>
export const replenishFamilies=[
 ['Verdant Dew','Aqua Dew','Mystic Dew'],['Clear Amber','Gleam Amber','Shimmer Amber'],
 ['Dewberry','Primeberry','Deluxeberry'],['Tasty Felyne Food','Gourmet Felyne Food','Supreme Felyne Food']
] as const
export const pigmentValues=[['Rough Pigment',100],['Mineral Pigment',500],['Scale Pigment',2000],['Luminous Pigment',5000]] as const
export const berryValues=[['Dewberry',100],['Primeberry',500],['Deluxeberry',2000]] as const
export const qualities=['Rare','Epic','Superior'] as const
export type Quality=typeof qualities[number]
export const visageQuality={
 Rare:{factor:1,brush:'Pure Brush',sketch:4000,reshuffle:20000},Epic:{factor:4,brush:'Unusual Brush',sketch:8000,reshuffle:40000},Superior:{factor:10,brush:'Radiant Brush',sketch:16000,reshuffle:80000}
} as const
// MHO Hub — independently reported EXP from using a Visage as upgrade material.
export const visageMaterialXpSource='https://mhohub.com/guides/visages/'
export const visageMaterialXp=[25,185,505,825,1305,1785,2425,3225,4825,6425] as const
export const coreAttributeSource='https://mhobuilds.com/guides/engraving/'
export const coreAttributeGroups=[
 {attribute:'Affinity',gem:'Primal Engraved Gem',characters:['Fated','Keres','Midori']},
 {attribute:'Ultimate Charge Rate',gem:'Primal Engraved Gem',characters:['Madelyn','Raya','Ryuunosuke']},
 {attribute:'Water Damage Up',gem:'Torrent Engraved Gem',characters:['Ouyang Varen','Pepper']},
 {attribute:'Fire Damage Up',gem:'Blazing Engraved Gem',characters:['Freya']},
 {attribute:'Ice Damage Up',gem:'Frostbound Engraved Gem',characters:['Rhodes','Stylia']},
 {attribute:'Thunder Damage Up',gem:'Thunderclap Engraved Gem',characters:['Haze','Luka','Luxheart']},
 {attribute:'Dragon Damage Up',gem:'Dragoncursed Engraved Gem',characters:['Arkaya','Pyro','Yumia']}
] as const
export const coreAttributeFor=(name:string)=>coreAttributeGroups.find(g=>g.characters.some(n=>n.toLowerCase()===name.trim().toLowerCase()))
export const visageXp=[200,400,400,600,600,800,1000,2000,2000] as const
export const visageSets=['Ink of Might','Ink of Flames','Ink of Water','Ink of Thunder','Ink of Combat','Ink of Guidance','Ink of Grace','Ink of Protection','Ink of Dragon','Ink of Resonance','Ink of Frost',"Kushala Daora's Tempest"] as const
export type VisageSet=typeof visageSets[number]
export const attributes=['Physical','Fire','Water','Thunder','Ice','Dragon','Poison','Blast','Sleep','Paralysis'] as const
export const weaponTypes=['Great Sword','Long Sword','Dual Blades','Hammer','Lance','Charge Blade','Bow','Heavy Bowgun'] as const
export const armorSlots=['Head','Chest','Arms','Waist','Legs'] as const
export const progressionBoundaries=[
 'Lv. 1','Lv. 20 · before Ascension','Lv. 20 · after Ascension','Lv. 30 · before Ascension','Lv. 30 · after Ascension',
 'Lv. 40 · before Ascension','Lv. 40 · after Ascension','Lv. 50 · before Ascension','Lv. 50 · after Ascension',
 'Lv. 60 · before Ascension','Lv. 60 · after Ascension','Lv. 70 · before Ascension','Lv. 70 · after Ascension','Lv. 80'
] as const
export const progressionLabels=['Lv. 1 → 20','Ascension I (Lv. 20)','Lv. 20 → 30','Ascension II (Lv. 30)','Lv. 30 → 40','Ascension III (Lv. 40)','Lv. 40 → 50','Ascension IV (Lv. 50)','Lv. 50 → 60','Ascension V (Lv. 60)','Lv. 60 → 70','Ascension VI (Lv. 70)','Lv. 70 → 80'] as const
export const characterRows=[
 [29000,'Verdant Dew',29],[9000,'Clear Amber',3],[40000,'Verdant Dew',40],[18000,'Clear Amber',6],[80000,'Verdant Dew',80],[54000,'Gleam Amber',6],[160000,'Aqua Dew',40],[81000,'Gleam Amber',9],[320000,'Aqua Dew',80],[162000,'Shimmer Amber',6],[640000,'Aqua Dew',160],[324000,'Shimmer Amber',12],[1600000,'Mystic Dew',100]
] as const
// Step 11 is explicitly unresolved: the player reported Mystic Dew, the
// earlier community reference said Aqua Dew. Do not substitute one silently.
export const buddyRows=[
 [30000,3200,'',0],[9000,0,'Tasty Felyne Food',3],[40000,4200,'',0],[18000,0,'Tasty Felyne Food',6],[80000,8200,'',0],[54000,0,'Gourmet Felyne Food',6],[160000,16100,'',0],[81000,0,'Gourmet Felyne Food',9],[320000,32100,'',0],[162000,0,'Supreme Felyne Food',6],[640000,64000,'',0],[324000,0,'Supreme Felyne Food',12],[1600000,160000,'',0]
] as const
export const engravingGroups=[
 {name:'Skill Boost',levels:[40,60,70,80,80,80,80],base:0,rows:[[150000,0,0],[250000,0,1],[300000,0,2],[400000,0,3],[800000,0,0],[800000,0,0],[800000,0,0]]},
 {name:'Ultimate',levels:[30,40,50,60,70,80],base:1,rows:[[100000,0,0],[150000,0,0],[200000,0,0],[250000,0,1],[300000,0,2],[400000,0,3]]},
 {name:'Elemental Specialization',levels:[30,40,50,60,70,80],base:1,rows:[[50000,0,0],[75000,100,0],[100000,200,0],[125000,300,0],[150000,600,0],[200000,900,0]]},
 {name:'Core Passive',levels:[50,60,70,80],base:0,rows:[[100000,1200,0],[200000,1800,0],[300000,3600,0],[400000,5400,0]]},
 {name:'Core Attribute',levels:[80,80,80,80,80],base:0,rows:[[300000,6400,0],[500000,9600,0],[1000000,0,0],[1000000,0,0],[1000000,0,0]]}
] as const
export const apexRarityCosts=[8,10,12,15,20] as const
export const temperCosts=[8,16,24,48,80] as const
