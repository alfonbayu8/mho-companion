import {expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {s1EquipmentReset,s0ApexRetirement,ownedS1ResetPreview,s1ResetPreview,savedS1ResetPreview,seasonalPlanSplit} from './seasonalEquipment'
import {SeasonalPlanCosts,S0ApexRetirementRule} from './SeasonResetPanel'
import {aggregate,gearPlan,apexPlan} from './wikiEngine'
import {s1Gear,s1ApexCandidates} from './season1Reference'
import type {Target} from './planner'
const w=s1Gear.find(g=>g.type==='weapon')!,a=s1Gear.find(g=>g.type==='armor')!,name=s1ApexCandidates[0].name
test('S1 reset is a bounded preview, with all compensation rates unknown',()=>{
 for(const r of [15,16,17])expect(s1ResetPreview(r)).toEqual({before:r,after:14,refundZenny:null})
 for(const r of [null,0,14,18,15.5,NaN])expect(s1ResetPreview(r)).toBeNull()
 expect(Object.values(s1EquipmentReset.refundZennyByRarity)).toEqual([null,null,null])
 expect(ownedS1ResetPreview({kind:'weapon',rarity:17})?.after).toBe(14)
 expect(ownedS1ResetPreview({kind:'equipment',rarity:16})?.after).toBe(14)
 expect(ownedS1ResetPreview({kind:'visage',rarity:17})).toBeNull()
})
test('weapon and armor split only selected additional costs, with no changed totals',()=>{
 for(const g of [w,a])for(const from of [0,14,15,16,17]){
  const p=gearPlan(g,from,17,'S1'),before=JSON.stringify(p),s=seasonalPlanSplit(p)!
  expect(s.retainedSteps.length).toBe(from===0?1:0)
  expect(s.seasonalSteps.length).toBe(17-Math.max(14,from))
  expect(aggregate([{name:p.name,steps:[...s.retainedSteps,...s.seasonalSteps]}])).toEqual(aggregate([p]))
  expect(JSON.stringify(p)).toBe(before)
 }
 expect(seasonalPlanSplit(gearPlan(w,0,14,'S1'))).toBeNull()
})
test('Apex awakening and tempering are seasonal; S0 is excluded',()=>{
 const p=apexPlan(name,0,17,0,5,2,3,'S1'),s=seasonalPlanSplit(p)!
 expect(s.retainedSteps.map(x=>x.label)).toEqual(['Craft R14'])
 expect(s.seasonalSteps.length).toBe(9)
 expect(s.seasonalSteps.at(-1)?.label).toContain('Tempering')
 expect(seasonalPlanSplit(apexPlan(name,17,17,5,5,0,1,'S1'))?.seasonalSteps.length).toBe(1)
 expect(seasonalPlanSplit(apexPlan('historical',0,14,0,5,0,1,'S0'))).toBeNull()
})
test('saved target uses rarity reference not generic stage count',()=>{
 const p=gearPlan(w,0,17,'S1'),ref:Target['wiki_ref']={recipe_version:'test',season:'S1',gear_ref:p.gearRef,stages:p.steps.map(({label,complete,evidence})=>({label,complete,evidence}))}
 expect(savedS1ResetPreview({wiki_ref:ref})?.after).toBe(14)
 expect(savedS1ResetPreview({wiki_ref:{...ref,season:'S0'}})).toBeNull()
 expect(savedS1ResetPreview({wiki_ref:{...ref,gear_ref:undefined}})).toBeNull()
 expect(savedS1ResetPreview({wiki_ref:undefined})).toBeNull()
})
test('both UI locales show unknown compensation without modifying plan',()=>{
 const p=gearPlan(w,0,17,'S1'),before=JSON.stringify(p)
 const en=renderToStaticMarkup(<SeasonalPlanCosts plans={[p]} L={(_,en)=>en}/>)
 const id=renderToStaticMarkup(<SeasonalPlanCosts plans={[p]} L={(id)=>id}/>)
 expect(en).toContain('Zenny compensation: unknown')
 expect(en).toContain('R17 → R14')
 expect(id).toContain('Kompensasi Zenny: belum diketahui')
 expect(en).toContain('Wild Edge')
 expect(JSON.stringify(p)).toBe(before)
})

test('legacy S0 Apex exchange is not a known dismantle payout',()=>{
 expect(s0ApexRetirement.looseCrystalExchangeZenny).toBe(20000)
 expect(s0ApexRetirement.legacyDismantleCrystalReturn).toBeNull()
 expect(s0ApexRetirement.legacyDismantleGemReturn).toBeNull()
 expect(s0ApexRetirement.gearUsable).toBe(true)
 expect(s0ApexRetirement.seasonalTraitsActive).toBe(false)
 const en=renderToStaticMarkup(<S0ApexRetirementRule L={(_,en)=>en}/>)
 const id=renderToStaticMarkup(<S0ApexRetirementRule L={(id)=>id}/>)
 expect(en).toContain('20,000 Zenny')
 expect(id).toContain('20.000 Zenny')
 expect(en).toContain('unverified')
 expect(id).toContain('belum terverifikasi')
 expect(en).toContain('No balance or compensation is credited automatically.')
})
