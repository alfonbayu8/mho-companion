import {test,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {s1Talents,s1TemperingProgress,s1TalentSource} from './season1Talents'
import {GameRewardsPanel} from './GameModePanels'
test('15 S1 talents are distinct and grouped in five sets of three',()=>{
 expect(new Set(s1Talents.map(t=>t.id)).size).toBe(15)
 for(const stage of s1TemperingProgress.selectionStages) expect(s1Talents.filter(t=>t.stage===stage)).toHaveLength(3)
 const pairs=s1Talents.filter(t=>t.stage===5).map(t=>t.pair)
 expect(new Set(pairs)).toEqual(new Set(s1Talents.filter(t=>t.stage===3).map(t=>t.id)))
 expect(s1TemperingProgress.stage2.quests).toBeNull()
 expect(s1TemperingProgress.stage3to5QuestRequirements).toBeNull()
 expect(s1TemperingProgress.expiresAtSeasonEnd).toBe(true)
})
test('both locales render season-only scope, source and all pairings without claiming official names',()=>{
 const en=renderToStaticMarkup(<GameRewardsPanel L={(_,en)=>en}/>)
 const id=renderToStaticMarkup(<GameRewardsPanel L={(id)=>id}/>)
 expect(en).toContain(s1TalentSource)
 expect(en).toContain('not official names')
 expect(en).toContain('Stage 3–5 gates')
 expect(id).toContain('bukan nama resmi')
 expect(id).toContain('Syarat Stage 3–5')
 for(const t of s1Talents){expect(en).toContain(t.name[1]);expect(id).toContain(t.name[0])}
 expect(en.match(/Stage 3 pair/g)).toHaveLength(3)
})
