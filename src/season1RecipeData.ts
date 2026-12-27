/** Community UI observation, 2026-12-27. MHO Builds individual-piece drawers and
 * weapon rarity tabs display cumulative materials; the encoded rows represent
 * verified-by-subtraction stage deltas, not game-client observations.
 * All 29 weapon pages and 35 armor pieces at all four rarities were inspected.
 * Zenny was not displayed. R17 may not yet be obtainable. */
export const s1WeaponEdgeByRarity={15:12,16:15,17:20} as const
export const s1ArmorRadianceByRarity={15:4,16:5,17:6} as const
export const s1ApexCrystalByRarity={15:15,16:20,17:30} as const
// Each named piece's material quantities were individually checked at R14–17.
// The repeated base material quantities were validated against all three upgrade deltas.
// The exceptional Radiant Gem is forge-only, not a recurring upgrade ingredient.
export const s1ArmorPieceIngredients:Record<string,readonly [string,number][]> = {
 'Dodogama Helm VI':[['Dodogama Jaw VI',4],['Dodogama Scale+ VI',4]],
 'Dodogama Mail VI':[['Dodogama Hide+ VI',4],['Dodogama Scale+ VI',4]],
 'Dodogama Vambraces VI':[['Dodogama Scale+ VI',4],['Dodogama Talon VI',4]],
 'Dodogama Coil VI':[['Dodogama Hide+ VI',4],['Dodogama Tail VI',4]],
 'Dodogama Greaves VI':[['Dodogama Hide+ VI',4]],
 'Lavasioth Helm VI':[['Lavasioth Fang+ VI',4],['Lavasioth Scale+ VI',4]],
 'Lavasioth Mail VI':[['Lavasioth Fin+ VI',4],['Lavasioth Scale+ VI',4]],
 'Lavasioth Vambraces VI':[['Lavasioth Carapace VI',4]],
 'Lavasioth Coil VI':[['Lavasioth Carapace VI',4]],
 'Lavasioth Greaves VI':[['Lavasioth Carapace VI',4],['Lavasioth Scale+ VI',4]],
 'Uragaan Helm VI':[['Uragaan Jaw VI',4],['Uragaan Marrow VI',4],['Uragaan Scale+ VI',4]],
 'Uragaan Mail VI':[['Uragaan Carapace VI',4],['Uragaan Scale+ VI',4]],
 'Uragaan Vambraces VI':[['Uragaan Carapace VI',4]],
 'Uragaan Coil VI':[['Uragaan Carapace VI',4],['Uragaan Scute VI',4]],
 'Uragaan Greaves VI':[['Uragaan Jaw VI',4],['Uragaan Scale+ VI',4]],
 'Rathalos Soul Helm VI':[['Azure Rathalos Carapace VI',4]],
 'Rathalos Soul Mail VI':[['Azure Rathalos Carapace VI',4],['Azure Rathalos Scale+ VI',4]],
 'Rathalos Soul Vambraces VI':[['Azure Rathalos Scale+ VI',4],['Azure Rathalos Wing VI',4],['Rathalos Plate VI',4]],
 'Rathalos Soul Coil VI':[['Azure Rathalos Scale+ VI',4],['Azure Rathalos Tail VI',4],['Azure Rathalos Wing VI',4]],
 'Rathalos Soul Greaves VI':[['Azure Rathalos Carapace VI',4]],
 'Zinogre Helm VI':[['Supercharged Thunderbug',4],['Zinogre Cortex VI',4],['Zinogre Deathly Shocker VI',4],['Zinogre Hardhorn VI',4]],
 'Zinogre Mail VI':[['Zinogre Deathly Shocker VI',4],['Zinogre Electrofur+ VI',4]],
 'Zinogre Braces VI':[['Zinogre Cortex VI',4],['Zinogre Deathly Shocker VI',4],['Zinogre Hardclaw VI',4]],
 'Zinogre Coil VI':[['Zinogre Cortex VI',4],['Zinogre Electrofur+ VI',4],['Zinogre Lash VI',4]],
 'Zinogre Greaves VI':[['Zinogre Cortex VI',4],['Zinogre Electrofur+ VI',4]],
 'Cruel Helm VI':[['Deviljho Hide VI',4],['Deviljho Scalp VI',4],['Deviljho Tallfang VI',4]],
 'Cruel Mail VI':[['Deviljho Blackscale VI',4],['Deviljho Hide VI',4],['Deviljho Scalp VI',4]],
 'Cruel Bracers VI':[['Deviljho Hide VI',4],['Deviljho Talon VI',4]],
 'Cruel Coil VI':[['Deviljho Hide VI',4],['Deviljho Tail VI',4],['Deviljho Talon VI',4]],
 'Cruel Greaves VI':[['Deviljho Scalp VI',4],['Deviljho Talon VI',4]],
 "Mad King's Lies VI":[['Ruger Aidal Warped Scale',3],['Ruger Aidal Wildmane',3]],
 "Mad King's Dominion VI":[['Ruger Aidal Bursting Shell',3],['Ruger Aidal Radiant Gem',1],['Ruger Aidal Unyielding Claw',3]],
 "Mad King's Judgment VI":[['Ruger Aidal Bursting Shell',3],['Ruger Aidal Unyielding Claw',3],['Ruger Aidal Warped Scale',3]],
 "Mad King's Blasphemy VI":[['Ruger Aidal Bursting Shell',3],['Ruger Aidal Hardtail Blade',3],['Ruger Aidal Warped Scale',3]],
 "Mad King's Conquest VI":[['Ruger Aidal Bursting Shell',3],['Ruger Aidal Warped Scale',3]]
}
export const s1ArmorGemBySlot=(slot:string,r:15|16|17)=>{
 const i=slot==='Head'?0:slot==='Chest'||slot==='Arms'?1:slot==='Waist'||slot==='Legs'?2:-1
 if(i<0)throw Error('S1_ARMOR_SLOT')
 return ({15:['Dodogama','Lavasioth','Zinogre'],16:['Uragaan','Azure Rathalos','Deviljho'],17:['Radiant Dodogama','Radiant Lavasioth','Radiant Azure Rathalos']}[r][i])+' Wyvern Gem'
}
