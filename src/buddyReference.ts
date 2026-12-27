// Player-supplied MHO - Buddy.xlsx, 2026-12-23. Effect summaries only.
// A recorded tier is evidence for a specific Core Passive, not an account's
// current tier or a default for new acquisitions. Unobserved tiers are sourced separately from public community research.
export type BuddyTier=0|1|2
export type BuddyRole='Assault'|'Disruptor'|'Support'
export type BuddyRarity='SSR'|'SR'|'R'
export type BuddyReference={id:string;name:string;rarity:BuddyRarity;role:BuddyRole;coreByTier:Partial<Record<BuddyTier,string>>;ultimate:string|null;source:{sheet:string;row:number}|null;observedTier?:BuddyTier;coreSource?:string}
export const buddyTierRules={startingTier:0,maxTier:2,upgradeMethod:'duplicate buddy',upgrades:'Core Passive',duplicatesPerUpgrade:null,communityTokenPerTier:1} as const
const entry=(name:string,rarity:BuddyRarity,role:BuddyRole,tier:BuddyTier,core:string,ultimate:string,row:number):BuddyReference=>({id:name.toLowerCase().replaceAll(' ','-'),name,rarity,role,coreByTier:{[tier]:core},ultimate,observedTier:tier,source:{sheet:'Buddy '+role,row}})
const workbookBuddies:BuddyReference[]=[
 entry("Ro","SSR","Assault",0,"Ice damage +15% for 10s after dealing Charge damage; squad damage +2%.","Spins toward the monster, dealing multiple hits.",3),
 entry("Daisho","SSR","Assault",0,"Dragon damage +21% for 10s after Parry or Ferocity; squad damage +2%.","Deals heavy damage.",4),
 entry("Pipa","SSR","Assault",0,"Thunder damage +25% when the equipped adventurer deals Piercing damage; squad damage +2%.","Deals heavy damage.",5),
 entry("Kojiro","SSR","Assault",1,"Fire damage +40% for 10s after dealing Rupture damage; squad damage +3.5%.","Deals heavy damage in synergy with adventurer attacks.",6),
 entry("Fortie","SR","Assault",0,"Squad damage +1%.","Tracks and damages the monster.",7),
 entry("Banako","SR","Assault",2,"Squad affinity +1%.","Tracks and damages the monster.",8),
 entry("Icarus","SR","Assault",0,"Squad elemental damage +1.8%.","Tracks and damages the monster.",9),
 entry("Sand Velvet","SR","Assault",0,"Squad elemental critical damage +1.2%.","Throws a multi-hit attack.",10),
 entry("Tidal Claw","SR","Assault",0,"Squad part break efficiency +2%.","Deals sustained multi-hit damage.",11),
 entry("Alon","R","Assault",2,"Squad damage +1%.","Throws a multi-hit attack.",12),
 entry("Ron","R","Assault",2,"Squad damage +1%.","Throws a multi-hit attack.",13),
 entry("Zira","R","Assault",2,"Squad damage +1%.","Tracks and damages the monster.",14),
 entry("Aloo","R","Assault",2,"Squad damage +1%.","Tracks and damages the monster.",15),
 entry("Shadow","R","Assault",2,"Squad damage +1%.","Tracks and damages the monster.",16),
 entry("Hoppy","SSR","Disruptor",0,"Water damage +21% while the equipped adventurer is airborne; squad damage +2%.","Taunts the monster, applying Suppression when the taunt ends.",3),
 entry("Devu","SSR","Disruptor",0,"Dragon damage +15% for 10s after dealing Combo damage; squad damage +2%.","Applies Suppression and vulnerability to the monster.",4),
 entry("Aryo","SSR","Disruptor",2,"Fire damage +6% for 15s on a successful Draw Weapon attack; up to 5 stacks, each trigger refreshes duration; squad damage +5%.","Suppresses the monster and inflicts Sleep.",5),
 entry("Nako","SR","Disruptor",0,"Squad damage against suppressed monsters +2%.","Attacks, suppresses and inflicts Paralysis.",6),
 entry("Barim","SR","Disruptor",2,"Suppression duration +15% when any squad adventurer suppresses a monster.","Attacks and extends the current Suppression.",7),
 entry("Falee Hendsom","SR","Disruptor",0,"Squad part break efficiency against suppressed monsters +4%.","Rocket attack inflicts Dazed.",8),
 entry("Sand Echo","SR","Disruptor",0,"Squad stamina recovery rate +1.8%.","Rocket attack inflicts Dazed.",9),
 entry("Reefcore","SR","Disruptor",0,"Restores 5 stamina to every squad adventurer when any squad adventurer suppresses a monster.","Attacks and extends the current Suppression.",10),
 entry("Wolfe","R","Disruptor",2,"Squad damage +1%.","Rocket attack inflicts Dazed.",11),
 entry("Mac","R","Disruptor",2,"Squad damage +1%.","Rocket attack inflicts Dazed.",12),
 entry("Pupo","R","Disruptor",2,"Squad damage +1%.","Attacks and extends the current Suppression.",13),
 entry("Wrench","R","Disruptor",0,"Squad damage +0.6%.","Rocket attack inflicts Dazed.",14),
 entry("Boomie","R","Disruptor",0,"Squad damage +0.6%.","Attacks, suppresses and inflicts Paralysis.",15),
 entry("Aku","R","Disruptor",0,"Squad damage +0.6%.","Attacks and extends the current Suppression.",16),
 entry("Pheasant","SSR","Support",0,"Thunder damage +15% for 10s after Parry; squad damage +2%.","Grants allies Paralytic Edge, adding paralysis build-up to attacks.",3),
 entry("Nailu","SSR","Support",0,"Dragon damage +30% for 10s after shielding an ally; squad damage +2%.","Continuously boosts nearby adventurers' affinity.",4),
 entry("Elwin","SSR","Support",2,"Ice damage +25% for 10s after landing a Bow attack at its highest charge level; squad damage +5%.","Boosts nearby adventurers' airborne skill damage.",5),
 entry("Golden Bell","SR","Support",2,"Squad stamina recovery rate +3%.","Continuously boosts nearby adventurers' elemental damage and affinity.",6),
 entry("Blademaster","SR","Support",0,"Squad damage +1%.","Continuously heals nearby adventurers.",7),
 entry("Tidal Sound","SR","Support",0,"Squad damage reduction +3.5%.","Cleanses current ailments and reduces damage taken.",8),
 entry("Ario","SR","Support",0,"Squad affinity +0.6%.","Continuously heals nearby adventurers.",9),
 entry("Ravinge","SR","Support",0,"Squad elemental damage +1.8%.","Continuously boosts nearby adventurers' elemental damage and affinity.",10),
 entry("Viper","R","Support",2,"Squad damage +1%.","Continuously boosts nearby adventurers' elemental damage and affinity.",11),
 entry("Lynn","R","Support",0,"Squad damage +0.6%.","Continuously heals nearby adventurers.",12),
 entry("Mith","R","Support",0,"Squad damage +0.6%.","Continuously boosts nearby adventurers' elemental damage and affinity.",13),
 entry("Bladey","R","Support",0,"Squad damage +0.6%.","Continuously heals nearby adventurers.",14),
 entry("Horn","R","Support",0,"Squad damage +0.6%.","Cleanses current ailments and reduces damage taken.",15),
 entry("Lido","R","Support",2,"Squad damage +1%.","Continuously heals nearby adventurers.",16),
]
const coreValues:Record<string,[number,number,number]>={
 Ro:[15,20,25],Daisho:[21,28,35],Pipa:[25,32,40],Kojiro:[30,40,50],Fortie:[1,1.3,1.8],Banako:[0.6,0.8,1],Icarus:[1.8,3,4],'Sand Velvet':[1.2,1.6,2],'Tidal Claw':[2,4,6],
 Hoppy:[21,28,35],Devu:[15,20,25],Aryo:[3.6,4.8,6],Nako:[2,2.6,3.6],Barim:[5,10,15],'Falee Hendsom':[4,8,12],'Sand Echo':[1.8,2.5,3],Reefcore:[5,10,15],
 Pheasant:[15,20,25],Nailu:[30,40,50],Elwin:[15,20,25],'Golden Bell':[1.8,2.5,3],Blademaster:[1,1.3,1.8],'Tidal Sound':[3.5,5,6],Ario:[0.6,0.8,1],Ravinge:[1.8,3,4]
}
const coreSource='https://mhobuilds.com/buddies/'
export const buddyReference:BuddyReference[]=[...workbookBuddies.map(b=>{
 const original=b.coreByTier[b.observedTier!]!,values=b.rarity==='R'?[0.6,0.8,1]:coreValues[b.name]
 if(!values)throw Error('MISSING_BUDDY_REFERENCE '+b.name)
 const coreByTier=Object.fromEntries([0,1,2].map(t=>{
  const primary=b.name==='Reefcore'?original.replace(/Restores \d+ stamina/,'Restores '+values[t]+' stamina'):original.replace(/\d+(?:\.\d+)?%/,values[t]+'%')
  return [t,b.rarity==='SSR'?primary.replace(/squad damage \+\d+(?:\.\d+)?%/,'squad damage +'+[2,3.5,5][t]+'%'):primary]
 })) as Record<BuddyTier,string>
 if(coreByTier[b.observedTier!]!==original)throw Error('BUDDY_CORE_OBSERVATION_CONFLICT '+b.name)
 return {...b,coreByTier,coreSource}
}),{id:'furencio',name:'Furencio',rarity:'SR',role:'Assault',coreByTier:{0:'Squad elemental damage +1.8%.',1:'Squad elemental damage +3%.',2:'Squad elemental damage +4%.'},ultimate:null,source:null,coreSource:'https://mhobuilds.com/buddies/furencio/'},{id:'thornwind',name:'Thornwind',rarity:'SSR',role:'Assault',coreByTier:{0:'After consuming Charge Blade phials, dragon damage +25% for 10s; squad damage +2%.',1:'After consuming Charge Blade phials, dragon damage +32% for 10s; squad damage +3.5%.',2:'After consuming Charge Blade phials, dragon damage +40% for 10s; squad damage +5%.'},ultimate:'Thornfall Rain: repeated projectile damage, reported 207% of Attack per hit.',source:null,coreSource:'https://mhobuilds.com/buddies/thornwind/'}]
export const buddyTiers:BuddyTier[]=[0,1,2]
export function buddyCoreAt(entry:BuddyReference,tier:BuddyTier):string|null{
 return entry.coreByTier[tier]??null
}
export function filterBuddies(query:string,rarity:string='all',role:string='all'){
 const q=query.trim().toLowerCase()
 return buddyReference.filter(b=>(rarity==='all'||b.rarity===rarity)&&(role==='all'||b.role===role)&&(!q||[b.name,b.rarity,b.role,b.ultimate??'',...Object.values(b.coreByTier)].some(s=>s.toLowerCase().includes(q))))
}
