// Player-observed labels supersede older English guide labels. Keep legacy IDs
// and local inventory accessible; duplicate aliases remain ambiguous.
const aliases:Record<string,string>={
 'tastycorn':'Tasty Felyne Food','tasty acorn':'Tasty Felyne Food',
 'premium acorn':'Gourmet Felyne Food','prized acorn':'Supreme Felyne Food',
 'gelam amber':'Gleam Amber','priml engraved gem':'Primal Engraved Gem',
 'radian brush':'Radiant Brush'
}
export function canonicalMaterialName(name:string){return aliases[name.trim().normalize('NFKC').toLowerCase()]??name.trim()}
export function identityKey(name:string,kind:string){return kind+':'+(kind==='material'?canonicalMaterialName(name):name).trim().normalize('NFKC').toLowerCase()}
