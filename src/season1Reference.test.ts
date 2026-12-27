import {expect,test} from 'vitest'
import {s1Gear,s1ArmorSkillRows,s1FullArmorForge,s1Gems,s1Rewards,s1ApexCandidates,s1ApexChallenge,s1TemperingStars} from './season1Reference'
import {aggregate,apexPlan,gearPlan,planComplete} from './wikiEngine'
test('S1 R14–17 recipes retain numeric material deltas and unknown Zenny',()=>{
 const w=s1Gear.filter(g=>g.type==='weapon'),a=s1Gear.filter(g=>g.type==='armor')
 expect(w).toHaveLength(29);expect(a).toHaveLength(35);expect(s1ArmorSkillRows).toHaveLength(35)
 expect(Object.keys(s1FullArmorForge)).toHaveLength(7)
 for(const g of w){
  expect(g.stages[0].costs.filter(c=>c.kind==='material').map(c=>c.quantity)).toEqual([4,4,4])
  expect(g.stages[0].costs.find(c=>c.name==='Zenny')?.quantity).toBeNull()
  expect(()=>gearPlan(g,0,14,'S0')).toThrow('SEASON_MISMATCH')
  const plan=gearPlan(g,0,17,'S1');expect(planComplete(plan)).toBe(false)
  expect(aggregate([plan]).find(c=>c.name==='Wild Edge')?.quantity).toBe(47)
  expect(g.stages).toHaveLength(4)
  expect(gearPlan(g,15,16,'S1').steps[0].costs.find(c=>c.name==='Wild Edge')?.quantity).toBe(15)
  expect(plan.steps.every(s=>s.costs.some(c=>c.name==='Zenny'&&c.quantity===null))).toBe(true)
 }
 for(const g of a){
  expect(g.stages).toHaveLength(4)
  expect(aggregate([gearPlan(g,0,17,'S1')]).find(c=>c.name==='Wild Radiance')?.quantity).toBe(15)
  expect(g.stages.slice(1).every(s=>s.costs.some(c=>c.name.endsWith('Wyvern Gem')&&c.quantity===4))).toBe(true)
 }
 for(const [set,expected] of Object.entries(s1FullArmorForge)){
  const total=Object.fromEntries(aggregate(a.filter(g=>g.set===set).map(g=>gearPlan(g,0,14,'S1'))).filter(c=>c.kind==='material').map(c=>[c.name,c.quantity]))
  expect(total,set).toEqual(expected)
 }
 const dome=a.find(g=>g.name==="Mad King's Dominion VI")!
 expect(aggregate([gearPlan(dome,0,17,'S1')]).find(c=>c.name==='Ruger Aidal Radiant Gem')?.quantity).toBe(1)
 expect(gearPlan(a.find(g=>g.name==='Dodogama Mail VI')!,15,16,'S1').steps[0].costs.find(c=>c.name==='Azure Rathalos Wyvern Gem')?.quantity).toBe(4)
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
  expect(aggregate([p]).find(c=>c.name==='Radiant Blaze Crystal')?.quantity).toBe(77)
  expect(apexPlan(a.name,15,16,0,0,0,0,'S1').steps[0].costs.find(c=>c.name==='Radiant Blaze Crystal')?.quantity).toBe(20)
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

test('Apex S1 unlocks and Normal rewards are distinct; unseen higher rewards stay null',()=>{
 expect(s1ApexChallenge.tiers[0].ticket).toEqual({'Radiant Blaze Crystal':4,'Scorching Crystallite':12})
 expect(s1ApexChallenge.tiers.slice(1).every(t=>t.ticket===null&&t.firstClear===null)).toBe(true)
})

test('Stage 6 star rewards remain one-time per star and total 200 Scorching Crystallite',()=>{
 expect(s1TemperingStars.reduce((n,r)=>n+(r.rewards['Scorching Crystallite']??0),0)).toBe(200)
 expect(s1TemperingStars.reduce((n,r)=>n+r.rewards['Cerulean Light Coin'],0)).toBe(1500)
 expect(s1TemperingStars.reduce((n,r)=>n+r.rewards['Wild Radiance'],0)).toBe(300)
})
