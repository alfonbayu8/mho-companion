import {qualities} from './wikiData'
import type {WikiVisage} from './wikiDataset'

const norm=(s:string)=>s.trim().normalize('NFKC').toLocaleLowerCase().replace(/^visage:\s*/,'')
/** Album/card identity. Set remains an individual equipment membership. */
export const visageGroupKey=(v:WikiVisage)=>JSON.stringify([norm(v.name),v.quality])
export type VisageGroup={key:string;entry:WikiVisage;variants:WikiVisage[]}
export function groupVisages(rows:readonly WikiVisage[]):VisageGroup[]{
 const groups=new Map<string,VisageGroup>()
 for(const row of rows){
  const key=visageGroupKey(row),existing=groups.get(key)
  if(existing)existing.variants.push(row)
  else groups.set(key,{key,entry:row,variants:[row]})
 }
 return [...groups.values()].sort((a,b)=>a.entry.name.localeCompare(b.entry.name)||qualities.indexOf(b.entry.quality)-qualities.indexOf(a.entry.quality)||a.key.localeCompare(b.key))
}
export const groupSets=(variants:readonly WikiVisage[])=>[...new Set(variants.map(v=>v.set))]
