import {test,expect} from 'vitest'
import raw from './visageReference.json'
import {groupVisages,groupSets} from './visageGroups'
import {referenceVisages,referencePortrait,withReferenceVisages} from './visageReference'
import {emptyWiki} from './wikiDataset'
import {wikiPhotoSchema} from './wikiMedia'
import {albumOdds,albumXp,newAlbumXp} from './visageAlbum'
import {visageLoadout} from './wikiEngine'
test('player workbook imports 91 set memberships, 56 distinct names, and all 24 effects',()=>{
 const rows=referenceVisages.visages
 expect(rows).toHaveLength(91)
 expect(new Set(rows.map(v=>v.name)).size).toBe(56)
 expect(referenceVisages.set_effects).toHaveLength(24)
 expect(rows.every(v=>v.quality==='Superior'&&v.core_effect&&!v.core_effect.includes('#VALUE!')&&v.sketch_stats.length)).toBe(true)
 for(const row of rows)expect(wikiPhotoSchema.safeParse(referencePortrait(row)).success).toBe(true)
 const guidance=rows.find(v=>v.name==='Radiant Kulu-Ya-Ku'&&v.set==='Ink of Guidance')!
 expect(guidance.cost).toBe(4)
 expect(guidance.core_effect).toContain('fire damage')
})
test('the bundled reference never overwrites local text',()=>{
 const v=referenceVisages.visages[0],local={...v,id:'local-visage',core_effect:'Player revision'}
 const e={...referenceVisages.set_effects[0],effect:'Player revision'}
 const data=withReferenceVisages({...emptyWiki(),visages:[local],set_effects:[e]})
 expect(data.visages).toHaveLength(91);expect(data.visages[0]).toEqual(local)
 expect(data.set_effects).toHaveLength(24);expect(data.set_effects[0]).toEqual(e)
 const slots=data.visages.filter(v=>v.set==='Ink of Might'&&v.cost===1).slice(0,3)
 const core=data.visages.find(v=>v.set==='Ink of Might'&&v.cost===4)!
 const loadout=visageLoadout([core,...slots],data)
 expect(loadout.valid).toBe(true);expect(loadout.sets.map(s=>s.pieces)).toEqual([2,4])
})
test('album EXP is cumulative by distinct name and quality; odds are conditional on monster star band',()=>{
 expect(albumXp).toHaveLength(25);expect(albumXp[24]).toBe(40200)
 expect(newAlbumXp(null,'Superior')).toBe(1000)
 expect(newAlbumXp('Rare','Superior')).toBe(900)
 expect(newAlbumXp('Epic','Superior')).toBe(600)
 expect(newAlbumXp('Superior','Rare')).toBe(0)
 expect(newAlbumXp('Superior','Superior')).toBe(0)
 expect(albumOdds(10,12)).toEqual({Rare:70,Epic:30,Superior:0})
 expect(albumOdds(18,12)).toEqual({Rare:0,Epic:70,Superior:30})
 expect(albumOdds(25,7)).toEqual({Rare:100,Epic:0,Superior:0})
 expect(albumOdds(25,8)).toEqual({Rare:0,Epic:100,Superior:0})
 expect(albumOdds(25,12)).toEqual({Rare:0,Epic:0,Superior:100})
})

test('normalized reference stores 56 identities and expands all 91 original membership IDs',()=>{
 expect(raw.visages).toHaveLength(56)
 expect(raw.visages.reduce((n,r)=>n+r.memberships.length,0)).toBe(91)
 expect(new Set(referenceVisages.visages.map(v=>v.id)).size).toBe(91)
 const groups=groupVisages(referenceVisages.visages)
 expect(groups).toHaveLength(56)
 const kulu=groups.find(g=>g.entry.name==='Kulu-Ya-Ku')!
 expect(groupSets(kulu.variants)).toEqual(['Ink of Might','Ink of Flames'])
 expect(groups.find(g=>g.entry.name==='Radiant Kulu-Ya-Ku')?.variants.map(v=>v.set)).toEqual(['Ink of Flames','Ink of Guidance'])
})

test('player-confirmed acquisition distinguishes random cost 1, matching field hunt and unverified special Visages',()=>{
 const special=['Ruger Aidal','Nergigante','Kushala Daora']
 for(const v of referenceVisages.visages){
  if(special.includes(v.name)){
   expect(v.sources).toEqual(['Special Visage — check event or Season Shop availability; exact source not yet verified.'])
  }else{
   expect(v.sources[0]).toBe(v.cost===1?'Field Hunt — random Cost 1 Visage after defeating a field monster.':`Field Hunt — defeat ${v.name} (drop subject to eligibility).`)
   expect(v.sources[1]).toBe('Selection Box — if included in the box for this quality.')
  }
 }
 for(const g of groupVisages(referenceVisages.visages)){
  for(const v of g.variants)expect(v.sources).toEqual(g.entry.sources)
 }
})

test('set progress counts core, mixed quality slots and normal/special thresholds independently',()=>{
 const base=referenceVisages.visages.find(v=>v.set==='Ink of Might'&&v.cost===4)!
 const manualRare={id:'manual:1',set:base.set,cost:1 as const,core_effect:null}
 const manualEpic={id:'manual:2',set:base.set,cost:3 as const,core_effect:null}
 const special={id:'manual:3',set:'Kushala Daora\'s Tempest' as const,cost:4 as const,core_effect:null}
 const result=visageLoadout([base,manualRare,manualEpic,special],referenceVisages)
 expect(result.total).toBe(12)
 expect(result.valid).toBe(true)
 expect(result.core).toBe(base.core_effect)
 expect(result.progress).toEqual([{set:base.set,count:3,thresholds:[2,4]},{set:special.set,count:1,thresholds:[1,2]}])
 expect(result.sets.map(v=>v.pieces)).toEqual([2,1])
 expect(visageLoadout([manualRare,base,manualEpic],referenceVisages).core).toBeNull()
 expect(visageLoadout([base,manualRare,manualEpic,special,{...manualRare,id:'manual:4'}],referenceVisages).valid).toBe(false)
})

test('every eligible Album quality distribution sums to 100; catch-up grants only uncredited quality EXP',()=>{
 for(let level=1;level<=25;level++)for(let stars=1;stars<=16;stars++){
  const odds=Object.values(albumOdds(level,stars))
  expect(odds.every(n=>n>=0&&n<=100)).toBe(true)
  expect(odds.reduce((a,b)=>a+b,0)).toBe(100)
 }
 expect(newAlbumXp(null,'Rare')).toBe(100)
 expect(newAlbumXp(null,'Epic')).toBe(400)
 expect(newAlbumXp('Rare','Epic')).toBe(300)
 expect(newAlbumXp('Epic','Rare')).toBe(0)
})
