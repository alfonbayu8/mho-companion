import {expect,test} from 'vitest'
import {apexAwakeningSlots,s1ApexEffects,s1ApexHunterEffects,s1ApexUnlocks} from './season1ApexReference'
import {s1ApexCandidates} from './season1Reference'
import {aggregate,apexPlan,planComplete} from './wikiEngine'
const name=s1ApexCandidates[0].name
test('S1 awakening capacity uses 0/2/4/5, not inherited S0 slot formula',()=>{
 expect([0,14,15,16,17].map(r=>apexAwakeningSlots(r,'S1'))).toEqual([0,0,2,4,5])
 expect([9,10,11,12,13,14].map(r=>apexAwakeningSlots(r,'S0'))).toEqual([0,1,2,3,4,5])
 expect(s1ApexUnlocks.map(r=>[r.rank,r.temperingStage])).toEqual([[45,2],[50,4],[55,6]])
 for(const [r,n] of [[14,1],[15,3],[16,5],[17,6]])expect(()=>apexPlan(name,0,r,0,n,0,0,'S1')).toThrow('RANGE')
 expect(()=>apexPlan(name,14,17,1,5,0,0,'S1')).toThrow('RANGE')
 expect(()=>apexPlan(name,16,17,5,5,0,0,'S1')).toThrow('RANGE')
 expect(()=>apexPlan(name,15,15,0,2,0,1,'S1')).toThrow('RANGE')
})
test('five S1 awakening slots cost 90 crystallite; partial progress only counts remaining slots',()=>{
 for(const a of s1ApexCandidates){
  const p=apexPlan(a.name,0,17,0,5,0,0,'S1')
  const totals=aggregate([p])
  expect(totals.find(r=>r.name==='Scorching Crystallite')).toMatchObject({known:90,quantity:90,unknown:false})
  expect(totals.find(r=>r.name==='Zenny')).toMatchObject({unknown:true,quantity:null})
  expect(totals.some(r=>r.name==='Lucent Crystallite')).toBe(false)
  expect(planComplete(p)).toBe(false)
 }
 expect(aggregate([apexPlan(name,16,17,4,5,0,0,'S1')]).find(r=>r.name==='Scorching Crystallite')?.quantity).toBe(18)
 expect(apexPlan(name,0,14,0,0,0,0,'S1').steps[0].costs.some(r=>r.name==='Zenny')).toBe(false)
})
test('S1 tempering consumes named resource but unknown cost cannot masquerade as an exact total',()=>{
 const p=apexPlan(name,14,17,0,5,3,4,'S1')
 expect(aggregate([p]).find(r=>r.name==='Scorching Crystallite')).toMatchObject({known:90,unknown:true,quantity:null})
 expect(planComplete(p)).toBe(false)
 expect(aggregate([apexPlan('Custom',0,17,0,5,0,0,'S1')]).find(r=>r.name==='Scorching Crystallite')?.quantity).toBeNull()
})
test('S1 has 8 mastery profiles, 16 weapon effects and 17 named keepsake effect leads',()=>{
 expect(s1ApexEffects).toHaveLength(8)
 expect(s1ApexEffects.reduce((n,x)=>n+x.effects.length,0)).toBe(16)
 expect(s1ApexHunterEffects).toHaveLength(17)
 expect(s1ApexHunterEffects.every(([,t])=>s1ApexEffects.some(r=>r.weaponType===t))).toBe(true)
})
