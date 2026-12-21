// Batch 6 — individually read cumulative costs from MHO Builds (26 Nov 2026 game data).
// Each R11 armor row is the difference of the same piece's R10 and R11
// totals; the R11→R12 difference was cross-checked against Batch 5.
// These are community evidence, not direct client observations.
type Ingredient = readonly [string,number]
type Repair = {name:string;source:string;rarity:number;ingredients:readonly Ingredient[];checkRarity?:number}
const armor = (slug:string,monster:string,pieces:readonly [string,readonly string[]][]):Repair[] =>
 pieces.map(([name,parts])=>({name:name+' VI',source:'https://mhobuilds.com/armor/'+slug+'/',rarity:11,checkRarity:12,ingredients:[["Hunter's Jade V",4],...parts.map(p=>[monster+' '+p+' V',4] as const)]}))
export const gearRepairs:Repair[]=[
 ...armor('kadachi','Tobi-Kadachi',[
  ['Kadachi Helm',['Electrode','Membrane','Scale']],['Kadachi Mail',['Membrane','Pelt']],['Kadachi Vambraces',['Claw','Membrane','Scale']],['Kadachi Coil',['Pelt','Scale']],['Kadachi Greaves',['Pelt','Scale']]
 ]),
 ...armor('radiant-kulu-ya-ku','Radiant Kulu-Ya-Ku',[
  ['Radiant Kulu Headpiece',['Beak','Scale']],['Radiant Kulu Mail',['Hide','Scale']],['Radiant Kulu Vambraces',['Plume','Scale']],['Radiant Kulu Coil',['Hide']],['Radiant Kulu Greaves',['Hide']]
 ]),
 ...armor('radiant-great-girros','Radiant Great Girros',[
  ['Radiant Girros Mask',['Fang','Hood','Scale']],['Radiant Girros Mail',['Fang','Hide']],['Radiant Girros Vambraces',['Hide','Scale']],['Radiant Girros Coil',['Fang','Hood','Scale','Tail']],['Radiant Girros Greaves',['Hide','Scale']]
 ]),
 ...armor('radiant-tzitzi-ya-ku','Radiant Tzitzi-Ya-Ku',[
  ['Radiant Tzitzi Headgear',['Claw','Photophore','Scale']],['Radiant Tzitzi Mail',['Claw','Hide']],['Radiant Tzitzi Vambraces',['Hide','Scale']],['Radiant Tzitzi Coil',['Claw','Photophore','Scale']],['Radiant Tzitzi Greaves',['Hide','Scale']]
 ]),
 {name:'Cera Coilbender VI',source:'https://mhobuilds.com/weapons/cera-coilbender/',rarity:13,ingredients:[["Hunter's Jade VI",4],['Black Diablos Carapace VI',4],['Diablos Fang VI',4],['Radiant Crystal',15]]}
]
// Weapon costs are differences of consecutive cumulative totals (or the
// displayed first-rarity craft total). Explicitly transcribed missing rows.
const weapon=(name:string,slug:string,rows:readonly (readonly [number,readonly Ingredient[]])[])=>{
 for(const [rarity,ingredients] of rows)gearRepairs.push({name:name+' VI',source:'https://mhobuilds.com/weapons/'+slug+'/',rarity,ingredients})
}
const j=(tier:string,n:number):Ingredient=>["Hunter's Jade "+tier,n]
const c=(n:number):Ingredient=>['Radiant Crystal',n]
const ore=(n:number):Ingredient=>['Iron Ore',n]
const parts=(jade:string,jn:number,monster:string,items:readonly string[],tier:string,n:number,crystal?:number):Ingredient[]=>[j(jade,jn),...items.map(p=>[monster+' '+p+' '+tier,n] as const),...(crystal?[c(crystal)]:[])]
weapon('Chrome Razor','chrome-razor',[[12,[j('V',4),ore(4),c(12)]]])
weapon('Radiant Jagras Cannon','radiant-jagras-cannon',[[10,parts('IV',2,'Radiant Great Jagras',['Hide','Scale'],'IV',3)]])
weapon('Radiant Blood-drinker Chainblade','radiant-blood-drinker-chainblade',[[10,parts('IV',2,'Radiant Odogaron',['Scale','Sinew'],'IV',3)]])
weapon('Dazzling Flash','dazzling-flash',[[8,parts('III',2,'Tzitzi-Ya-Ku',['Claw','Hide'],'III',3)]])
weapon('Diablos Tyrannis','diablos-tyrannis',[[13,[j('VI',4),['Black Diablos Carapace VI',4],['Diablos Fang VI',4],c(15)]]])
weapon('Griffon Blazooka','griffon-blazooka',[[13,[j('VI',4),['Black Diablos Carapace VI',4],['Diablos Fang VI',4],c(15)]]])
weapon('Garon Dhara','garon-dhara',[[7,parts('III',2,'Odogaron',['Scale','Sinew'],'III',3)]])
weapon('Jagras Hacker','jagras-hacker',[[7,parts('III',2,'Great Jagras',['Hide','Scale'],'III',3)],[8,parts('III',2,'Great Jagras',['Hide','Scale'],'III',3)]])
weapon('Kulu Hasta','kulu-hasta',[[7,parts('III',2,'Kulu-Ya-Ku',['Hide','Scale'],'III',3)],[8,parts('III',2,'Kulu-Ya-Ku',['Hide','Scale'],'III',3)]])
weapon('Wyvern Blade "Verde"','wyvern-blade-verde',[[8,parts('III',2,'Rathian',['Scale','Shell'],'III',3)]])
weapon('Alloy Bow','alloy-bow',[[7,[j('III',2),ore(3)]],[8,[j('III',2),ore(3)]],[9,[j('IV',2),ore(3)]],[10,[j('IV',2),ore(3)]],[11,[j('V',4),ore(4)]],[12,[j('V',4),ore(4),c(12)]],[13,[j('VI',4),ore(4),c(15)]],[14,[j('VI',4),ore(4),c(20)]]])
for(const [name,slug,monster,items] of [
 ['Blood-drinker Chainblade','blood-drinker-chainblade','Odogaron',['Scale','Sinew']],
 ['Radiant Water Shot','radiant-water-shot','Radiant Jyuratodus',['Scale','Shell']]
] as const){
 // Both independently inspected pages display these exact seven increments.
 weapon(name,slug,[[8,parts('III',2,monster,items,'III',3)],[9,parts('IV',2,monster,items,'III',3)],[10,parts('IV',2,monster,items,'IV',3)],[11,parts('V',4,monster,items,'IV',4)],[12,parts('V',4,monster,items,'V',4,12)],[13,parts('VI',4,monster,items,'V',4,15)],[14,parts('VI',4,monster,items,'VI',4,20)]])
}
// R1–R11 Guild: each of the five pieces was selected individually. All
// ten increments matched; the displayed R1 cost was 1 Jade I + 1 Iron Ore.
export const guildRecipeSource='https://mhobuilds.com/armor/adventurers-guild/'
export const guildPieces=['Guild Helm','Guild Mail','Guild Gauntlets','Guild Coil','Guild Greaves'] as const
for(const name of guildPieces){
 const rows:readonly (readonly [number,readonly Ingredient[]])[]=[
  [2,[j('I',1),ore(1)]],[3,[j('I',1),ore(1)]],[4,[j('I',1),ore(1)]],[5,[j('II',1),ore(2)]],[6,[j('II',1),ore(2)]],[7,[j('III',2),ore(3)]],[8,[j('III',2),ore(3)]],[9,[j('IV',2),ore(3)]],[10,[j('IV',2),ore(3)]],[11,[j('V',4),ore(4)]]
 ]
 for(const [rarity,ingredients] of rows)gearRepairs.push({name,source:guildRecipeSource,rarity,ingredients})
}
weapon('Wyvern Blade "Blood"','wyvern-blade-blood',[[11,parts('V',4,'Rathalos',['Scale','Shell'],'IV',4)],[12,parts('V',4,'Rathalos',['Scale','Shell'],'V',4,12)]])
// Guild combat skills are visible at R9–R11, but Guild Might itself is
// omitted by this source and its cap conflicts with older references.
// Preserve the known combat skills and mark these rows partial.
export const guildSkillRepairs=[
 ['Guild Helm','Recovery Booster','Quick-Bite'],
 ['Guild Mail','Blessing','Quick-Bite'],
 ['Guild Gauntlets','Blessing','Recovery Booster'],
 ['Guild Coil','Blessing','Flinching-Free'],
 ['Guild Greaves','Quick-Bite','Recovery Booster']
] as const
