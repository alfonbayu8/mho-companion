// Descriptive labels (not official localized names); numeric community reference only.
export const s1TalentSource='https://gamewith.ai/monster-hunter-outlanders/en/articles/season-tempering'
export const s1TemperingProgress={
 stageCount:6,selectionStages:[1,2,3,4,5],optionsPerStage:3,
 stage1:{quests:6,required:4,carryover:2},
 stage2:{quests:null,required:4,requiresStory:true},
 stage3to5QuestRequirements:null,stage6Stars:5,
 canSwitchOutsideHuntsAndQuests:true,expiresAtSeasonEnd:true,
} as const
// Independent community unlock list, observed 2026-12-28. Cumulative claim
// milestones, not the number of distinct quests in each stage or guaranteed unlocks.
export const s1TemperingGateSource='https://mhobuilds.com/unlocks/'
export const s1ReportedClaimGates={
 stage:[{stage:2,claims:4,expected:true},{stage:3,claims:8,expected:true},{stage:4,claims:13,expected:true},{stage:5,claims:18,expected:false},{stage:6,claims:23,expected:false}],
 stars:[{stars:1,claims:27},{stars:2,claims:31},{stars:3,claims:35},{stars:4,claims:39},{stars:5,claims:42}],
 totalTasks:50
} as const
type Talent={id:string;stage:1|2|3|4|5;pair?:string;name:readonly [string,string];effect:readonly [string,string]}
export const s1Talents:readonly Talent[]=[
 {id:'assault',stage:1,name:['Assault · Ultimate','Assault · Ultimate'],effect:['Ultimate +30% damage; Co-op Skill pada kristal: +30% damage ke kristal selama 10 dtk.','Ultimate damage +30%; crystalline hit with Co-op Skill: +30% crystal damage for 10s.']},
 {id:'disruptor',stage:1,name:['Disruptor · Ultimate','Disruptor · Ultimate'],effect:['Target menerima +5% damage selama 8 dtk setelah Ultimate mengenai (stack dengan sumber berbeda); Co-op Skill pada kristal: suppression 8 dtk.','Ultimate hit: target takes +5% damage for 8s (stacks with different sources); Co-op Skill on crystals: 8s suppression.']},
 {id:'support',stage:1,name:['Support · Ultimate','Support · Ultimate'],effect:['Ultimate: damage party +15% selama 10 dtk; Co-op Skill pada kristal: buff party +2% per stack selama 10 dtk.','Ultimate: party damage +15% for 10s; Co-op Skill on crystals: party buff +2% per stack for 10s.']},
 {id:'evade',stage:2,name:['Heal saat evade','Evade healing'],effect:['Evade berhasil: 15 HP (25 melawan monster terkristalisasi); maksimal sekali per 30 dtk; Perfect Evade, parry, ferocity dan Perfect Guard dihitung.','Successful evade: 15 HP (25 against crystallized monsters); once per 30s; Perfect Evade, parry, ferocity and Perfect Guard qualify.']},
 {id:'hit-defense',stage:2,name:['Pertahanan per hit','Hit-based defense'],effect:['Damage diterima −2% per stack (−3% terhadap kristal); 7 dtk, maks. 10 stack, interval 0,5 dtk.','Damage taken −2% per stack (−3% against crystallized monster); 7s, cap 10, interval 0.5s.']},
 {id:'special-defense',stage:2,name:['Pertahanan special move','Special-move defense'],effect:['Special move mengenai: damage diterima −15% (−20% terhadap kristal), 12 dtk; interval 10 dtk.','Special move hit: damage taken −15% (−20% against crystallized monster), 12s; interval 10s.']},
 {id:'full-hp',stage:3,name:['Stack HP penuh','Full-health stacks'],effect:['Damage +1% per detik saat HP penuh; maks. 30 stack; hilang saat HP turun.','Damage +1% per second at full HP; cap 30; lost below full HP.']},
 {id:'ultimate-mark',stage:3,name:['Efek target Ultimate','Ultimate target debuff'],effect:['Ultimate mengenai: target menerima +10% damage selama 8 dtk.','Ultimate hit: target takes +10% damage for 8s.']},
 {id:'hit-stack',stage:3,name:['Stack damage per hit','Hit-based damage stacks'],effect:['Damage +1,25% per stack, 6 dtk, maks. 20; interval 0,5 dtk; stack baru memperbarui durasi.','Damage +1.25% per stack, 6s, cap 20; 0.5s interval; new stack refreshes duration.']},
 {id:'same-part',stage:4,name:['Combo bagian sama','Single-part combo'],effect:['8 hit bagian yang sama: bonus 170% ATK, suppression kristal 8 dtk; cooldown 35 dtk, interval hit 0,5 dtk; ganti bagian mereset hit.','8 consecutive hits on one part: 170% ATK bonus, crystal suppression 8s; 35s cooldown, hit interval 0.5s; changing parts resets count.']},
 {id:'broken-part',stage:4,name:['Burst bagian pecah','Broken-part burst'],effect:['Special move mengenai: 90% ATK ke setiap bagian pecah; +30% damage ke kristal, interval 35 dtk.','Special move hit: 90% ATK to each broken part; +30% crystal damage, 35s interval.']},
 {id:'roar',stage:4,name:['Bonus setelah roar','Post-roar bonus'],effect:['Terkena roar: damage +20% dan bonus kristal +30%, selama 15 dtk.','Affected by roar: damage +20% and crystal bonus +30%, for 15s.']},
 {id:'full-hp-plus',stage:5,pair:'full-hp',name:['Peningkatan stack HP penuh','Full-health upgrade'],effect:['Bonus tiap stack menjadi 2%; stack bertahan 8 dtk saat HP turun; pulih penuh mempertahankan stack, damage berikutnya tidak memperpanjang waktu.','2% per stack; 8s grace below full HP; full healing preserves stacks, further damage does not extend grace.']},
 {id:'ultimate-plus',stage:5,pair:'ultimate-mark',name:['Peningkatan debuff Ultimate','Ultimate debuff upgrade'],effect:['Special move +35% damage; mengenai target bertanda Ultimate: damage diterima menjadi +16%, total durasi 13 dtk.','Special move damage +35%; hit on Ultimate-marked target: damage taken becomes +16%, total duration 13s.']},
 {id:'hit-plus',stage:5,pair:'hit-stack',name:['Bonus stack hit','Hit-stack follow-up'],effect:['Jika stack >10: setiap serangan mendapat bonus damage sebesar damage serangan × (jumlah stack × 1,2%).','At >10 stacks: extra attack damage = attack damage × (stack count × 1.2%).']},
]
