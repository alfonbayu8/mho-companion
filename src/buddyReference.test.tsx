import {expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {buddyReference,buddyTiers,buddyCoreAt,buddyTierRules,filterBuddies} from './buddyReference'
import {BuddyGallery} from './WikiBuddy'
import {referenceCatalog} from './referenceCatalog'

test('42 workbook buddies retain rarity, class and source row, without personal progress',()=>{
 expect(buddyReference).toHaveLength(42)
 expect(new Set(buddyReference.map(b=>b.id)).size).toBe(42)
 expect(new Set(buddyReference.map(b=>b.source.sheet+':'+b.source.row)).size).toBe(42)
 expect(['Assault','Disruptor','Support'].map(r=>filterBuddies('','all',r).length)).toEqual([14,14,14])
 expect(['SSR','SR','R'].map(r=>filterBuddies('',r).length)).toEqual([10,15,17])
 expect(buddyReference.every(b=>b.ultimate&&Object.keys(b.coreByTier).length===1&&!('level' in b)&&!('owned' in b))).toBe(true)
 expect(referenceCatalog.entities.filter(e=>e.kind==='buddy')).toHaveLength(42)
})
test('tier facts and effect coverage do not invent missing values or duplicate counts',()=>{
 expect(buddyTierRules).toMatchObject({startingTier:0,maxTier:2,duplicatesPerUpgrade:null})
 expect(buddyTiers.map(t=>buddyReference.filter(b=>buddyCoreAt(b,t)!==null).length)).toEqual([26,1,15])
 const kojiro=buddyReference.find(b=>b.name==='Kojiro')!
 const elwin=buddyReference.find(b=>b.name==='Elwin')!
 expect(buddyCoreAt(kojiro,0)).toBeNull()
 expect(buddyCoreAt(kojiro,1)).toContain('40%')
 expect(buddyCoreAt(kojiro,2)).toBeNull()
 expect(buddyCoreAt(elwin,2)).toContain('25%')
 expect(buddyCoreAt(elwin,2)).toContain('5%')
 expect(buddyCoreAt(elwin,0)).toBeNull()
})
test('atlas supports filtering by name and effect, lists every source buddy',()=>{
 expect(filterBuddies('Reefcore').map(b=>b.name)).toEqual(['Reefcore'])
 expect(filterBuddies('paralysis','all','Disruptor').map(b=>b.name)).toEqual(['Nako','Boomie'])
 const html=renderToStaticMarkup(<MemoryRouter><BuddyGallery L={(_,en)=>en}/></MemoryRouter>)
 expect(html).toContain('42 / 42')
 expect(html).toContain('Buddy Atlas')
 expect(html).toContain('Falee Hendsom')
 expect(html).toContain('Kojiro')
})
