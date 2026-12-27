import {expect,test} from 'vitest'
import {s1Gear,s1ArmorSkillRows,s1FullArmorForge,s1Gems,s1Rewards,s1ApexCandidates} from './season1Reference'
import {aggregate,apexPlan,gearPlan,planComplete} from './wikiEngine'
test('S1 weapon R14 recipes and armor sets are separately scoped and never pretend quantities are complete',()=>{
 const w=s1Gear.filter(g=>g.type==='weapon'),a=s1Gear.filter(g=>g.type==='armor')
 expect(w).toHaveLength(29);expect(a).toHaveLength(35);expect(s1ArmorSkillRows).toHaveLength(35)
 expect(Object.keys(s1FullArmorForge)).toHaveLength(7)
 for(const g of w){
  expect(g.stages[0].costs.filter(c=>c.kind==='material').map(c=>c.quantity)).toEqual([4,4,4])
  expect(g.stages[0].costs.find(c=>c.name==='Zenny')?.quantity).toBeNull()
  expect(()=>gearPlan(g,0,14,'S0')).toThrow('SEASON_MISMATCH')
  const plan=gearPlan(g,0,17,'S1');expect(planComplete(plan)).toBe(false)
  expect(aggregate([plan]).find(c=>c.name==='Wild Edge')?.quantity).toBeNull()
 }
 for(const g of a)expect(g.stages).toHaveLength(0)
 expect(Object.values(s1Gems).flat()).toHaveLength(9)
})
test('S1 Apex roster and R14 forge are independent of historical R9 recipes',()=>{
 expect(s1ApexCandidates).toHaveLength(48)
 for(const a of s1ApexCandidates){
  const p=apexPlan(a.name,0,17,0,0,0,0,'S1')
  expect(p.steps.map(s=>s.label)).toEqual(['Craft R14','R14 → R15','R15 → R16','R16 → R17'])
  expect(p.steps[0].costs.find(c=>c.name==='Incandescent Gem')?.quantity).toBe(1)
  expect(p.steps[0].costs.find(c=>c.name==='Radiant Blaze Crystal')?.quantity).toBe(12)
  expect(p.steps.flatMap(s=>s.costs).some(c=>c.name==='Radiant Crystal')).toBe(false)
  expect(planComplete(p)).toBe(false)
 }
})
test('S1 reward references retain unknown limits, random outcomes, and one-time task scope',()=>{
 expect(s1Rewards.temper).toHaveLength(6)
 expect(s1Rewards.temper.reduce((n,t)=>n+t.rewards['Cerulean Light Coin'],0)).toBe(600)
 expect(s1Rewards.shop).toHaveLength(11)
 expect(s1Rewards.shop.find(r=>r.item==='Zenny')?.limit).toBeNull()
 expect(s1Rewards.urgent).toHaveLength(3)
})
