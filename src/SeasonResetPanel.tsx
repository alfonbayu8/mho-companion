import {aggregate,type Plan} from './wikiEngine'
import {s1EquipmentReset,s0ApexRetirement,seasonalPlanSplit} from './seasonalEquipment'
import type {Lang} from './collectionPresentation'

export function SeasonResetRule({L}:{L:Lang}){
 return <p className="wiki-note">{L('Season 1: R15–17 bersifat sementara untuk Weapon, Armor dan Apex Weapon. Pada akhir S1 rarity turun ke R14. Kompensasi Zenny dilaporkan berdasarkan rarity dan jumlah gear; nominal belum diketahui.','Season 1: R15–17 are temporary for Weapons, Armor and Apex Weapons. At S1 end, rarity reverts to R14. Zenny compensation is reported to depend on rarity and gear count; amounts are unknown.')} <a href={s1EquipmentReset.source} target="_blank" rel="noreferrer">{L('Referensi komunitas','Community source')} ↗</a></p>
}
export function S0ApexRetirementRule({L}:{L:Lang}){
 const rate=new Intl.NumberFormat(L('id-ID','en-US')).format(s0ApexRetirement.looseCrystalExchangeZenny)
 return <details className="wiki-note"><summary>{L('Apex Season 0 setelah reset: simpan atau dismantle?','Season 0 Apex after reset: keep or dismantle?')}</summary>
 <p>{L('Apex lama masih dapat dipakai; trait khusus S0 tidak aktif. Patch melaporkan pengembalian Zenny upgrade, Awakening dan Tempering S0 lewat mail setelah reset. Ini berbeda dari reward dismantle.','Legacy Apex remains usable; S0-only traits are inactive. The patch reports reimbursement of S0 upgrade, Awakening and Tempering Zenny by mail after reset. This is separate from dismantle proceeds.')}</p>
 <p>{L('Radiant Crystal yang tersisa dapat ditukar di Ruck (Resource Center) sejak 25 Desember 2026.','Leftover Radiant Crystals can be exchanged at Ruck (Resource Center) since December 25, 2026.')} 1 Radiant Crystal = {rate} Zenny. <a href={s0ApexRetirement.source} target="_blank" rel="noreferrer">{L('Ringkasan patch','Patch summary')} ↗</a></p>
 <p>{L('Panduan dismantle S0 menyebut material craft dan upgrade dikembalikan, bukan material Awakening. Jumlah aktual untuk senjata S0 yang dibongkar pada S1 belum terverifikasi. Periksa preview dalam game; jangan bongkar senjata cadangan sebelum punya pengganti yang cocok.','The S0 dismantle guide reports crafting and upgrade materials are returned, not Awakening materials. The actual return for S0 gear dismantled in S1 is unverified. Check the in-game preview; retain backup weapons until a suitable replacement is available.')} <a href={s0ApexRetirement.dismantleSource} target="_blank" rel="noreferrer">{L('Panduan komunitas','Community guide')} ↗</a></p>
 <p>{L('Tidak ada saldo atau kompensasi yang ditambahkan otomatis.','No balance or compensation is credited automatically.')}</p></details>
}
export function SeasonalPlanCosts({plans,L}:{plans:readonly Plan[];L:Lang}){
 const rows=plans.flatMap(p=>{const split=seasonalPlanSplit(p);return split?[{p,split}]:[]})
 if(!rows.length)return null
 const format=new Intl.NumberFormat(L('id-ID','en-US'))
 return <details className="wiki-note"><summary>{L('R15–17: biaya musiman & simulasi reset','R15–17: seasonal costs & reset preview')}</summary>
 <SeasonResetRule L={L}/>
 <p>{L('Hanya simulasi target S1. Biaya tetap bruto, tanpa mengurangi kompensasi yang belum diketahui. Tidak mengubah koleksi, target, atau saldo.','S1 target preview only. Costs remain gross, without deducting unknown compensation. Collection, targets and balances remain unchanged.')}</p>
 {rows.map(({p,split},i)=><div key={i}><strong>{p.name} · R{split.reset.before} → R{split.reset.after}</strong>
 {([['Biaya hingga R14 (rarity bertahan)','Costs up to R14 (retained rarity)',split.retainedSteps],['Biaya musiman R15–17 / Apex Awakening dan Tempering','Seasonal R15–17 / Apex Awakening and Tempering costs',split.seasonalSteps]] as const).map(([id,en,steps])=><div key={en}><h4>{L(id,en)} · {steps.length} {L('tahap','stages')}</h4>{!steps.length?<small>{L('Tidak ada tahap tambahan pada rentang ini.','No additional stages in this range.')}</small>:<>{aggregate([{name:p.name,steps}]).map(c=><div className="spread" key={c.kind+':'+c.name}><span>{c.name}</span><strong>{c.unknown?(c.known?format.format(c.known)+' + ?':'?'):format.format(c.known)}</strong></div>)}{steps.some(s=>!s.complete)&&<small>{L('Biaya tercatat belum lengkap; angka bukan total terverifikasi.','Recorded costs are incomplete; figures are not verified totals.')}</small>}</>}</div>)}
 <p>{L('Kompensasi Zenny: belum diketahui','Zenny compensation: unknown')}</p></div>)}</details>
}
