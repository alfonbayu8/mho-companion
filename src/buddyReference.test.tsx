import {expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {buddyReference,buddyTiers,buddyCoreAt,buddyTierRules,filterBuddies} from './buddyReference'
import {BuddyGallery} from './WikiBuddy'
import {referenceCatalog} from './referenceCatalog'

test('42 workbook buddies retain rarity, class and source row, without personal progress',()=>{
 expect(buddyReference).toHaveLength(43)
 expect(new Set(buddyReference.map(b=>b.id)).size).toBe(43)
 expect(new Set(buddyReference.filter(b=>b.source).map(b=>b.source!.sheet+':'+b.source!.row)).size).toBe(42)
 expect(['Assault','Disruptor','Support'].map(r=>filterBuddies('','all',r).length)).toEqual([15,14,14])
 expect(['SSR','SR','R'].map(r=>filterBuddies('',r).length)).toEqual([10,16,17])
 expect(buddyReference.every(b=>Object.keys(b.coreByTier).length===3&&!('level' in b)&&!('owned' in b))).toBe(true)
 expect(referenceCatalog.entities.filter(e=>e.kind==='buddy')).toHaveLength(43)
})
test('tier facts and effect coverage do not invent missing values or duplicate counts',()=>{
 expect(buddyTierRules).toMatchObject({startingTier:0,maxTier:2,duplicatesPerUpgrade:null})
 expect(buddyTiers.map(t=>buddyReference.filter(b=>buddyCoreAt(b,t)!==null).length)).toEqual([43,43,43])
 const kojiro=buddyReference.find(b=>b.name==='Kojiro')!
 const elwin=buddyReference.find(b=>b.name==='Elwin')!
 expect(buddyCoreAt(kojiro,0)).toContain('30%')
 expect(buddyCoreAt(kojiro,1)).toContain('40%')
 expect(buddyCoreAt(kojiro,2)).toContain('50%')
 expect(buddyCoreAt(elwin,2)).toContain('25%')
 expect(buddyCoreAt(elwin,2)).toContain('5%')
 expect(buddyCoreAt(elwin,0)).toContain('15%')
})
test('atlas supports filtering by name and effect, lists every source buddy',()=>{
 expect(filterBuddies('Reefcore').map(b=>b.name)).toEqual(['Reefcore'])
 expect(filterBuddies('paralysis','all','Disruptor').map(b=>b.name)).toEqual(['Nako','Boomie'])
 const html=renderToStaticMarkup(<MemoryRouter><BuddyGallery L={(_,en)=>en}/></MemoryRouter>)
 expect(html).toContain('43 / 43')
 expect(html).toContain('Buddy Atlas')
 expect(html).toContain('Falee Hendsom')
 expect(html).toContain('Kojiro')
})
