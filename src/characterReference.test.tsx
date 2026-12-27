import {test,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {characterReference,filterCharacters} from './characterReference'
import photos from './characterReferencePhotos.json'
import {CharacterGallery} from './WikiCharacter'
import {referenceCatalog,referenceGear} from './referenceCatalog'
import {availabilityPending,pendingWeaponNames} from './weaponAvailability'
test('workbook identity, provenance, Fated classes and four skill groups',()=>{
 expect(characterReference).toHaveLength(17)
 expect(characterReference.filter(c=>c.rarity==='SSR')).toHaveLength(12)
 expect(characterReference.filter(c=>c.rarity==='SR')).toHaveLength(5)
 expect(new Set(characterReference.map(c=>c.id)).size).toBe(17)
 expect(characterReference[0].roles.map(r=>r.role)).toEqual(['Assault','Disruptor','Support'])
 expect(characterReference.reduce((n,c)=>n+c.roles.length,0)).toBe(19)
 const skills=characterReference.filter(c=>c.row!==null).flatMap(c=>[c.exclusive,c.survival,...c.roles.flatMap(r=>[r.squadmate,r.ultimate])])
 expect(skills).toHaveLength(68)
 expect(new Set(skills.map(s=>s.cell)).size).toBe(68)
 expect(skills.every(s=>s.name&&s.effect)).toBe(true)
 expect(Object.keys(photos)).toHaveLength(15)
 expect('4' in photos).toBe(false)
 expect(referenceCatalog.entities.filter(e=>e.kind==='character')).toHaveLength(17)
 expect(filterCharacters('Scarlet Mark','all','all','all').map(c=>c.name)).toEqual(['Haze'])
 expect(filterCharacters('','SR','Fire','all').map(c=>c.name)).toEqual(['Raya','Ryuunosuke'])
 expect(filterCharacters('','SSR','Water','Disruptor').map(c=>c.name)).toEqual(['Fated','Pepper'])
 const html=renderToStaticMarkup(<MemoryRouter><CharacterGallery L={(_,en)=>en}/></MemoryRouter>)
 expect(html).toContain('17 / 17');expect(html).toContain('Ryuunosuke');expect(html).toContain('data:image/webp;base64,')
})
test('12 unavailable-in-player-forge candidates preserved without changing recipe math',()=>{
 const pending=referenceGear.filter(availabilityPending)
 expect(pending.map(g=>g.name).sort()).toEqual([...pendingWeaponNames].sort())
 expect(referenceGear.filter(g=>g.type==='weapon'&&!availabilityPending(g))).toHaveLength(231)
 expect(pending.reduce((n,g)=>n+g.max_rarity-g.initial_rarity+1-g.stages.length,0)).toBe(52)
 expect(pending.every(g=>g.zenny_free)).toBe(true)
 expect(availabilityPending({...pending[0],id:'local-gear'})).toBe(false)
})
