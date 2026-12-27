/** Season 1 community references reviewed 2026-12-28; no game-client assertion. */
export const s1ApexUnlockSource='https://mhobuilds.com/unlocks/'
export const s1ApexEffectsSource='https://mhobuilds.com/season-1/apex-weapons/'
export const s1ApexNoForgeZennySource='https://mhobuilds.com/apex-weapons/'
export const s1ApexAwakeningMaterial='Scorching Crystallite'
export const s1ApexAwakeningCost=18
export const s1ApexUnlocks=[
 {rarity:15,rank:45,temperingStage:2,slots:2},
 {rarity:16,rank:50,temperingStage:4,slots:4},
 {rarity:17,rank:55,temperingStage:6,slots:5}
] as const
/** Unlike Season 0, R14 has no awakened slots. */
export const apexAwakeningSlots=(rarity:number,season:'S0'|'S1')=>season==='S1'?(rarity>=17?5:rarity===16?4:rarity===15?2:0):Math.min(5,Math.max(0,rarity-9))
export const s1ApexEffects=[
 {weaponType:'Great Sword',mastery:'Damage +4%; charge speed +10%; drawing weapon grants 10% affinity vs crystallized targets for 5s.',effects:[['Power Charge','Yellow charge hit: +4% damage; orange: +6%; doubled vs crystallized, 20s, no stacking.'],['Victorious Follow-up','Ultimate triggers +6% damage (12% vs crystallized), 20s, no stacking.']]},
 {weaponType:'Long Sword',mastery:'Damage +5%; burst hits add 3% crystallized-target damage per stack (max 3), 5s cooldown, lasts the hunt.',effects:[['Burst Echo','Burst hit: damage +5% (10% vs crystallized) for 10s; no stacking.'],['Spirit Ascension','Ultimate gives +1 Spirit Gauge level and +6% damage (12% vs crystallized) for 30s; no stacking.']]},
 {weaponType:'Dual Blades',mastery:'Outside Demon Mode: gauge fills 20% faster. In Demon Mode: +6% damage, +12% affinity vs crystallized targets.',effects:[['Critical Edge','Critical hits stack damage +1% (8 max, 12 vs crystallized) until hunt end.'],['Maniac Moment','Perfect evade/parry: +6% damage (10% vs crystallized) and +10% Demon Gauge fill speed, 20s; no stacking.']]},
 {weaponType:'Hammer',mastery:'Damage +4%; head hits add 3% and more stun; another 6% vs crystallized targets.',effects:[['Charged Heavy Attack','Charged attack hit: +5% damage (8% vs crystallized), 20s; no stacking.'],['Ultimate Echo','Ultimate: +6% damage (12% vs crystallized), 30s; no stacking.']]},
 {weaponType:'Lance',mastery:'Damage +5%; additional 5% vs crystallized targets.',effects:[['Mighty Strike','Hit with stamina-cost skill: +5% damage (10% vs crystallized), 20s; no stacking.'],['Turn the Tables','Perfect guard/evade: +6% damage (10% vs crystallized), 15s; no stacking.']]},
 {weaponType:'Charge Blade',mastery:'Damage +5%; obtaining a phial adds 12% damage vs crystallized targets for 8s.',effects:[['Overloaded Parry','Perfect guard/evade grants a phial plus +6% damage (10% vs crystallized), 15s; no stacking.'],['Reload Boost','Each loaded phial stacks +1.5% damage (4 max, 7 vs crystallized) until hunt end.']]},
 {weaponType:'Heavy Bowgun',mastery:'Damage +5%; breaking a crystallized monster part adds 6% damage until hunt end.',effects:[['Weak Point Pursuit','Weak-point hit: +5% damage (8% vs crystallized), 15s; no stacking.'],['Victorious Range','Critical Range hit stacks +0.75% damage (5 max, 10 vs crystallized) until hunt end.']]},
 {weaponType:'Bow',mastery:'Damage +5%; weak-point hits on crystallized targets stack +1.5% damage vs them (max 4), 2s cooldown, until hunt end.',effects:[['Extreme Shooting Technique','Critical Range hit: 30% chance to stack +1% damage (5 max, 10 vs crystallized) until hunt end.'],['Stamina Overload','Stamina use: +5% damage (8% vs crystallized), 10s; no stacking.']]}
] as const
// Character effects are identity references, not automatic damage modifiers or a complete roll pool.
export const s1ApexHunterEffects=[
 ['Pyro','Great Sword','Undaunted'],['Luxheart','Great Sword','Endless Feast'],['Freya','Great Sword','Wyvern Severance'],
 ['Midori','Long Sword','Final Bloom'],['Ryunosuke','Long Sword','To the Fullest'],
 ['Keres','Dual Blades','Relentless Pursuit'],['Raya','Dual Blades','Blazing Resolve'],['Haze','Dual Blades','Crimson Flurry'],
 ['Rhodes','Hammer','Heavensplitter'],['Ouyang Varen','Lance','Piercing Will'],['Arkaya','Lance','United Resolve'],['Vitrana','Lance','Storm Rising'],
 ['Pepper','Heavy Bowgun','Chain Burst'],['Madelyn','Bow','Vital Surge'],['Luka','Bow','Resonant Scythe'],['Stylia','Bow','Aerial Concerto'],['Yumia','Charge Blade','Critical Assault']
] as const
