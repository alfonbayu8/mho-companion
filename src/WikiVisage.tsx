import {ScrollTable} from './ScrollTable'
import {useMemo,useState} from 'react'
import {useLiveQuery} from 'dexie-react-hooks'
import {db} from './storage'
import {LocalModal} from './LocalUI'
import {qualities,visageSets} from './wikiData'
import {visageLoadout} from './wikiEngine'
import type {WikiDataset,WikiVisage} from './wikiDataset'
import {photoURL,type WikiPhoto} from './wikiMedia'
import {referencePortrait} from './visageReference'
import {groupVisages,groupSets,visageGroupKey} from './visageGroups'
import {albumXp,albumGuarantees,albumOdds,albumRequirement,newAlbumXp,albumSource} from './visageAlbum'
import type {Quality as VisageQuality} from './wikiData'
import type {Lang} from './collectionPresentation'

const norm=(s:string)=>s.trim().normalize('NFKC').toLocaleLowerCase()
export function filterVisages(rows:readonly WikiVisage[],query:string,set:string,quality:string,cost:string){
 const q=norm(query)
 return rows.filter(v=>(set==='all'||v.set===set)&&(quality==='all'||v.quality===quality)&&(cost==='all'||String(v.cost)===cost)&&(!q||norm([v.name,v.set,v.core_effect??'',...v.sources].join(' ')).includes(q))).sort((a,b)=>a.name.localeCompare(b.name)||qualities.indexOf(b.quality)-qualities.indexOf(a.quality)||a.id.localeCompare(b.id))
}
function Evidence({value,L}:{value:string;L:Lang}){
 return <span className={'wiki-evidence wiki-'+value}>{value==='observed'?L('Observasi pemain','Player observation'):value==='conflicting'?L('Data berbeda','Conflicting data'):L('Perlu verifikasi','Needs verification')}</span>
}
function Quality({value}:{value:WikiVisage['quality']}){return <span className="visage-quality" data-quality={value}>{value}</span>}

export function VisagePortrait({entry,photo,L,large=false}:{entry:WikiVisage|null;photo?:WikiPhoto|null;L:Lang;large?:boolean}){
 const effective=entry?(photo?.visage_id===entry.id?photo:referencePortrait(entry)):undefined
 const src=effective?photoURL(effective):null,[failed,setFailed]=useState<string|null>(null)
 return <div className={'visage-portrait '+(large?'portrait-large':'')} data-quality={entry?.quality??'empty'}>
  {src&&failed!==src?<img src={src} alt={entry!.name} onError={()=>setFailed(src)} loading={large?'eager':'lazy'} decoding="async"/>:<div className="portrait-placeholder"><span className="portrait-symbol" aria-hidden="true"/><small>{entry?L('Foto belum tersedia','Photo unavailable'):L('Slot kosong','Empty slot')}</small></div>}
 </div>
}
function LocalPortrait({entry,L,large=false}:{entry:WikiVisage|null;L:Lang;large?:boolean}){
 const photo=useLiveQuery(async()=>entry?await db.wikiMedia.get(entry.id):undefined,[entry?.id],undefined)
 return <VisagePortrait entry={entry} photo={photo} L={L} large={large}/>
}

export function VisageCard({entry,variants=[entry],photo,L,open}:{entry:WikiVisage;variants?:readonly WikiVisage[];photo?:WikiPhoto|null;L:Lang;open:()=>void}){
 const sets=groupSets(variants),costs=[...new Set(variants.map(v=>v.cost))].sort((a,b)=>a-b),effects=new Set(variants.map(v=>v.core_effect))
 return <button className="visage-card" data-quality={entry.quality} onClick={open} type="button" aria-label={L('Lihat detail ','View details for ')+entry.name+' · '+entry.quality}>
   <div className="visage-card-image"><VisagePortrait entry={entry} photo={photo} L={L}/><span className="visage-cost">Cost {costs.join(' / ')}</span></div>
   <div className="visage-card-info"><Quality value={entry.quality}/><h3>{entry.name}</h3><div className="visage-set-tags">{sets.map(set=><span key={set}>{set}</span>)}</div><p>{effects.size>1?L('Core Effect berbeda menurut set; lihat detail.','Core Effect varies by set; see details.'):entry.core_effect??L('Core effect belum dicatat','Core effect not recorded')}</p><span className="visage-card-link">{L('Lihat detail','View detail')} <span aria-hidden="true">↗</span></span></div>
 </button>
}
function VisageDetails({entry,variants,select,photo,L,close,calculate}:{entry:WikiVisage;variants:readonly WikiVisage[];select:(id:string)=>void;photo?:WikiPhoto|null;L:Lang;close:()=>void;calculate?:()=>void}){
 return <LocalModal title={entry.name} close={close} L={L} className="visage-dialog">
  <div className="visage-detail-head"><VisagePortrait entry={entry} photo={photo} L={L} large/><div><Quality value={entry.quality}/><h3>{L('Set tersedia','Available sets')}</h3><div className="visage-set-tags">{variants.map(v=><button type="button" key={v.id} aria-pressed={v.id===entry.id} onClick={()=>select(v.id)}>{v.set}</button>)}</div><p>Cost {entry.cost}</p><Evidence value={entry.verification} L={L}/><small className="wiki-source">{entry.source} · {entry.patch??L('Patch belum dicatat','Patch not recorded')}</small>{(photo??referencePortrait(entry))&&<small className="wiki-source">{L('Foto: ','Photo: ')}{(photo??referencePortrait(entry))?.source}</small>}</div></div>
  <section className="visage-detail-section"><h3>Core Effect</h3><p>{entry.core_effect??L('Belum dicatat. Ini tidak berarti Visage tidak memiliki Core Effect.','Not recorded. This does not mean the Visage has no Core Effect.')}</p></section>
  <section className="visage-detail-section"><h3>{L('Cara mendapatkan','How to obtain')}</h3>{entry.sources.length?<ul>{entry.sources.map((s,i)=><li key={i}>{s}</li>)}</ul>:<p>{L('Sumber belum dicatat.','Source not recorded.')}</p>}</section>
  <section className="visage-detail-section"><h3>Sketch Stats</h3>{entry.sketch_stats.length?<dl className="visage-stat-list">{entry.sketch_stats.map((s,i)=><div key={i}><dt>{s.name}</dt><dd>{s.min??'?'} – {s.max??'?'} {s.unit??''}</dd></div>)}</dl>:<p>{L('Stat dan rentang belum dicatat.','Stats and ranges not recorded.')}</p>}</section>
  {calculate&&<button className="primary" type="button" onClick={calculate}>{L('Mulai kalkulator baru untuk Visage ini','Start a new calculator for this Visage')} →</button>}
 </LocalModal>
}
export function VisageGallery({data,L,onCalculate,onImport}:{data:WikiDataset;L:Lang;onCalculate:(v:WikiVisage)=>void;onImport:()=>void}){
 const [q,setQ]=useState(''),[set,setSet]=useState('all'),[quality,setQuality]=useState('all'),[cost,setCost]=useState('all'),[limit,setLimit]=useState(24),[selected,setSelected]=useState('')
 const groups=useMemo(()=>groupVisages(data.visages),[data.visages]),allGroups=new Map(groups.map(g=>[g.key,g]))
 // Match at membership level, then collapse matching memberships into cards.
 // Keep the complete group for set labels and variant details.
 const results=useMemo(()=>groupVisages(filterVisages(data.visages,q,set,quality,cost)),[data.visages,q,set,quality,cost]),visible=results.slice(0,limit),selectedEntry=data.visages.find(x=>x.id===selected)
 const selectedGroup=selectedEntry?allGroups.get(visageGroupKey(selectedEntry)):undefined
 const localPhotos=useLiveQuery(()=>db.wikiMedia.toArray(),[],undefined)
 const byId=new Map((localPhotos??[]).map(p=>[p.visage_id,p]))
 const count=groups.filter(g=>g.variants.some(v=>referencePortrait(v)||byId.has(v.id))).length
 const cardPhoto=(entry:WikiVisage,variants:readonly WikiVisage[])=>{const p=byId.get(entry.id)??variants.map(v=>byId.get(v.id)).find(Boolean);return p?{...p,visage_id:entry.id}:undefined}
 const change=(fn:(s:string)=>void,v:string)=>{fn(v);setLimit(24)}
 const reset=()=>{setQ('');setSet('all');setQuality('all');setCost('all');setLimit(24)}
 return <section className="visage-library" aria-labelledby="visage-library-title">
  <div className="visage-library-head"><div><h2 id="visage-library-title">{L('Koleksi Visage','Visage collection')}</h2><p>{groups.length} Visage · {count} {L('foto','photos')} · {visageSets.length} {L('set','sets')}</p></div><button type="button" onClick={onImport}>{L('Kelola data','Manage data')}</button></div>
  {data.visages.length===0?<div className="visage-empty"><img src="/art/collection-cover.webp" alt="" loading="lazy"/><div><h3>{L('Koleksi belum diisi','Collection is not populated')}</h3><p>{L('Impor database Visage beserta foto untuk melihat kartu, Core Effect, Sketch, dan sumber perolehan.','Import Visage data with photos to view cards, core effects, Sketch, and sources.')}</p><button type="button" className="primary" onClick={onImport}>{L('Buka pengelola Wiki','Open Wiki manager')} →</button></div></div>:<>
  <div className="visage-filter-panel"><label className="visage-search">{L('Cari Visage','Search Visage')}<input type="search" value={q} placeholder={L('Nama, set, Core Effect…','Name, set, Core Effect…')} onChange={e=>change(setQ,e.target.value)}/></label><label>Set<select value={set} onChange={e=>change(setSet,e.target.value)}><option value="all">{L('Semua set','All sets')}</option>{visageSets.map(s=><option key={s}>{s}</option>)}</select></label><label>Quality<select value={quality} onChange={e=>change(setQuality,e.target.value)}><option value="all">{L('Semua quality','All qualities')}</option>{qualities.map(s=><option key={s}>{s}</option>)}</select></label><label>Cost<select value={cost} onChange={e=>change(setCost,e.target.value)}><option value="all">{L('Semua cost','All costs')}</option>{[1,3,4].map(c=><option key={c}>{c}</option>)}</select></label></div>
  <div className="visage-result-head"><span role="status">{results.length} {L('Visage ditemukan','Visages found')}</span>{[q,set!=='all',quality!=='all',cost!=='all'].some(Boolean)&&<button type="button" className="field-link" onClick={reset}>{L('Reset filter','Reset filters')}</button>}</div>
  {results.length?<div className="visage-gallery">{visible.map(g=>{const variants=allGroups.get(g.key)!.variants;return <VisageCard key={g.key} entry={g.entry} variants={variants} photo={cardPhoto(g.entry,variants)} L={L} open={()=>setSelected(g.entry.id)}/>})}</div>:<div className="field-empty"><h3>{L('Tidak ada hasil','No matches')}</h3>{quality!=='all'&&!data.visages.some(v=>v.quality===quality)&&<p>{L('Referensi quality ini belum tersedia. Gunakan slot manual di Set Planner.','This quality is not yet in the reference. Use manual slots in Set Planner.')}</p>}<button type="button" onClick={reset}>{L('Reset filter','Reset filters')}</button></div>}
  {visible.length<results.length&&<button type="button" className="visage-more" onClick={()=>setLimit(n=>n+24)}>{L('Tampilkan lebih banyak','Show more')} ({results.length-visible.length})</button>}
  </>}
  {selectedEntry&&selectedGroup&&<VisageDetails key={selectedGroup.key} entry={selectedEntry} variants={selectedGroup.variants} select={setSelected} photo={cardPhoto(selectedEntry,selectedGroup.variants)} L={L} close={()=>setSelected('')} calculate={()=>{setSelected('');onCalculate(selectedEntry)}}/>}
 </section>
}
export function VisageSetDirectory({data,L}:{data:WikiDataset;L:Lang}){
 const [character,setCharacter]=useState('all'),names=[...new Set(data.recommendations.map(r=>r.character))].sort(),recs=data.recommendations.filter(r=>character==='all'||r.character===character)
 return <section className="panel visage-directory"><div className="wiki-section-head"><div><h2>Set Effects</h2><p>{L('Threshold 2/4 piece aktif bersamaan; Kushala menggunakan 1/2 piece.','2/4-piece thresholds activate together; Kushala uses 1/2-piece thresholds.')}</p></div></div><div className="visage-set-directory">{visageSets.map((s,i)=>{const thresholds=i===11?[1,2]:[2,4],count=groupVisages(data.visages.filter(v=>v.set===s)).length;return <details key={s}><summary><span>{s}<small>{count} Visage</small></span><span className="set-threshold">{thresholds.join(' / ')}</span></summary>{thresholds.map(p=>{const e=data.set_effects.find(x=>x.set===s&&x.pieces===p);return <div key={p} className="set-effect-entry"><strong>{p} pc</strong><div>{e?.effect??L('Efek belum dicatat','Effect not recorded')}{e&&<><small className="wiki-source">{e.source} · {e.patch??'Patch ?'}</small><Evidence value={e.verification} L={L}/></>}</div></div>})}</details>})}</div><div className="wiki-section-head"><h3>{L('Rekomendasi karakter','Character recommendations')}</h3>{names.length>0&&<label>{L('Karakter','Character')}<select value={character} onChange={e=>setCharacter(e.target.value)}><option value="all">{L('Semua','All')}</option>{names.map(n=><option key={n}>{n}</option>)}</select></label>}</div>{recs.length?<div className="visage-recommendations">{recs.map(r=><article key={r.character+r.role}><div><strong>{r.character}</strong><span className="visage-role">{r.role==='main'?'Main':'Sub'}</span></div><p>{r.sets.join(' + ')}</p>{r.notes&&<small>{r.notes}</small>}<small className="wiki-source">{r.source} · {r.patch??'Patch ?'}</small><Evidence value={r.verification} L={L}/></article>)}</div>:<p className="muted">{L('Belum ada rekomendasi tercatat.','No recommendations recorded.')}</p>}</section>
}
type ManualSlot={quality:VisageQuality;set:WikiVisage['set'];cost:WikiVisage['cost']|null}
export function VisageLoadoutBoard({data,L}:{data:WikiDataset;L:Lang}){
 const [ids,setIds]=useState(['','','','','']),[manual,setManual]=useState<Record<number,ManualSlot>>({})
 const items=ids.map(id=>data.visages.find(x=>x.id===id)??null)
 const selected=items.filter(Boolean).length+Object.keys(manual).length
 const incomplete=Object.values(manual).some(v=>v.cost===null)
 const result=visageLoadout(items.map((v,i)=>manual[i]?manual[i].cost===null?null:{id:'manual:'+i,set:manual[i].set,cost:manual[i].cost!,core_effect:null}:v),data)
 const valid=result.valid&&!incomplete
 const groups=useMemo(()=>groupVisages(data.visages),[data.visages])
 const update=(i:number,id:string)=>{setIds(old=>old.map((x,j)=>j===i?id:x));setManual(old=>{const next={...old};delete next[i];return next})}
 const changeManual=(i:number,patch:Partial<ManualSlot>)=>{setIds(old=>old.map((x,j)=>j===i?'':x));setManual(old=>({...old,[i]:{...(old[i]??{quality:'Rare',set:visageSets[0],cost:null}),...patch}}))}
 return <section className="panel visage-board"><div className="wiki-section-head"><div><h2>Visage Set Planner</h2><p>{L('Satu core + empat pendamping. Core juga dihitung untuk Set Effect.','One core + four supports. Core counts toward set effects.')}</p></div><strong className="visage-slots-count">{selected}/5 {L('slot','slots')}</strong></div>
  <p className="muted">{L('Campur Rare, Epic, dan Superior. Jika Visage belum ada di Atlas, pilih slot manual dan isi cost sesuai game. Slot manual hanya menghitung set dan cost; Core Effect dan Sketch tidak diasumsikan.','Mix Rare, Epic and Superior. If a Visage is missing from the Atlas, choose a manual slot and enter its in-game cost. Manual slots count only toward sets and cost; Core Effects and Sketch are not assumed.')}</p>
  <div className={'visage-budget '+(!result.valid?'over-budget':'')}><div className="wiki-section-head"><span>Cost</span><strong>{result.total}{incomplete?' + ?':''} <small>/ 12</small></strong></div><div className="visage-budget-meter" role="meter" aria-label="Visage cost" aria-valuemin={0} aria-valuemax={12} aria-valuenow={Math.min(12,result.total)} aria-valuetext={result.total+(incomplete?' + ?':'')+' / 12'}>{Array.from({length:12},(_,i)=><span className={i<result.total?'used':''} key={i}/>)}</div><small>{incomplete?L('Isi seluruh cost manual untuk memvalidasi set.','Enter all manual costs to validate the set.'):result.valid?L('Sisa cost: ','Remaining cost: ')+(12-result.total):L('Cost melebihi 12 atau ada pilihan ganda.','Cost exceeds 12 or a Visage is duplicated.')}</small></div>
  <div className="visage-loadout-slots">{ids.map((id,i)=>{const m=manual[i],role=i===0?'Core':'Support '+i;return <article className={'visage-slot '+(i===0?'visage-core-slot':'')} key={i}><span className="visage-slot-role">{role}</span>{m?<div className="visage-manual-art" data-quality={m.quality}><Quality value={m.quality}/><strong>{L('Slot manual','Manual slot')}</strong></div>:<LocalPortrait entry={items[i]} L={L}/>}
  {items[i]&&<div className="visage-slot-info"><Quality value={items[i]!.quality}/><strong>{items[i]!.name}</strong><span>{items[i]!.set} · Cost {items[i]!.cost}</span></div>}
  <label><span className="visually-hidden">{role}</span><select value={m?'__manual':items[i]?visageGroupKey(items[i]!):''} onChange={e=>{if(e.target.value==='__manual'){changeManual(i,{});return}const group=groups.find(g=>g.key===e.target.value);update(i,group?.variants.find(v=>v.id===id||!ids.includes(v.id))?.id??'')}}><option value="">{L('Pilih Visage','Choose Visage')}</option><option value="__manual">{L('Isi manual (set & cost)','Manual (set & cost)')}</option>{groups.filter(g=>g.variants.some(v=>v.id===id||!ids.includes(v.id))).map(g=><option key={g.key} value={g.key}>{g.entry.name} · {g.entry.quality}</option>)}</select></label>
  {m?<><label>Quality<select aria-label={role+' quality'} value={m.quality} onChange={e=>changeManual(i,{quality:e.target.value as VisageQuality})}>{qualities.map(q=><option key={q}>{q}</option>)}</select></label><label>Set<select aria-label={role+' set'} value={m.set} onChange={e=>changeManual(i,{set:e.target.value as WikiVisage['set']})}>{visageSets.map(s=><option key={s}>{s}</option>)}</select></label><label>Cost<select aria-label={role+' cost'} value={m.cost??''} onChange={e=>changeManual(i,{cost:e.target.value?+e.target.value as WikiVisage['cost']:null})}><option value="">{L('Pilih cost','Choose cost')}</option>{[1,3,4].map(c=><option key={c}>{c}</option>)}</select></label></>:items[i]&&<label>{L('Set Visage','Visage set')}<select aria-label={role+' set'} value={id} onChange={e=>update(i,e.target.value)}>{groups.find(g=>g.key===visageGroupKey(items[i]!))?.variants.filter(v=>v.id===id||!ids.includes(v.id)).map(v=><option key={v.id} value={v.id}>{v.set} · Cost {v.cost}</option>)}</select></label>}</article>})}</div>
  <div className="visage-effects-grid"><section><h3>Core Effect</h3><p>{manual[0]?L('Core manual: efek belum diketahui.','Manual core: effect unknown.'):result.core??L('Efek core belum dicatat atau slot masih kosong.','Core effect not recorded or slot is empty.')}</p></section><section><h3>{L('Set Effect aktif','Active set effects')}</h3>{!valid?<p className="warning">{L('Lengkapi atau perbaiki pilihan agar set valid.','Complete or adjust the selection to validate the set.')}</p>:result.sets.length?result.sets.map(s=><div className="set-effect-entry" key={s.set+s.pieces}><strong>{s.pieces} pc</strong><span>{s.set}<small className="wiki-source">{s.effect??L('Efek belum dicatat','Effect not recorded')}</small></span></div>):<p>{L('Belum mencapai threshold.','No threshold reached yet.')}</p>}</section></div>
  {result.progress.length>0&&<div className="visage-set-progress"><h3>{L('Progres komposisi','Set composition progress')}</h3>{result.progress.map(p=><div key={p.set}><strong>{p.set}</strong><span>{p.thresholds.map(n=><span className={p.count>=n?'reached':''} key={n}>{Math.min(p.count,n)}/{n} pc</span>)}</span></div>)}</div>}
  <div className="actions"><button type="button" disabled={!selected} onClick={()=>{setIds(['','','','','']);setManual({})}}>{L('Kosongkan semua slot','Clear all slots')}</button></div>
 </section>
}

export function VisageAlbum({L}:{L:Lang}){
 const [level,setLevel]=useState(18),[stars,setStars]=useState(12),[previous,setPrevious]=useState<VisageQuality|null>(null),[obtained,setObtained]=useState<VisageQuality>('Superior')
 const odds=albumOdds(level,stars)
 return <section className="panel visage-directory">
 <div className="wiki-section-head"><div><h2>Visage Album</h2><p>{L('EXP koleksi berdasarkan nama dan quality, bukan set atau gear yang dipakai.','Collection EXP is based on name and quality, not set or equipped gear.')}</p></div></div>
 <div className="wiki-fields"><label>Album Level<select value={level} onChange={e=>setLevel(+e.target.value)}>{albumXp.map((_,i)=><option key={i} value={i+1}>{i+1}</option>)}</select></label><label>{L('Bintang monster','Monster stars')}<select value={stars} onChange={e=>setStars(+e.target.value)}><option value={7}>1–7★</option><option value={8}>8–11★</option><option value={12}>12–16★</option></select></label></div>
 <div className="visage-effects-grid"><section><h3>{L('EXP minimum kumulatif','Minimum cumulative EXP')}</h3><strong>{albumXp[level-1].toLocaleString()}</strong> / 40,200 EXP<p>{level<25?L('EXP antar level: ','EXP between levels: ')+(albumXp[level]-albumXp[level-1]).toLocaleString()+' EXP':L('Level maksimum','Maximum level')}</p><p>{L('Jatah guarantee mingguan: ','Weekly guaranteed draws: ')}{albumGuarantees[level-1]??20}</p><p>{L('Peluang dasar per hunt: 20%.','Base chance per hunt: 20%.')}</p></section><section><h3>{L('Quality setelah berhasil mendapat Visage','Quality after a successful draw')}</h3>{qualities.map(q=><div className="set-effect-entry" key={q}><Quality value={q}/><strong>{odds[q]}%</strong><small>{(odds[q]*0.2).toLocaleString()}% {L('setelah guarantee habis','after guarantee')}</small></div>)}<small>{L('Peluang quality bukan peluang total per hunt.','Quality odds are not total hunt drop odds.')}</small></section></div>
 <p>{L('Rare 100 EXP, Epic 300 EXP, Superior 600 EXP. Jika langsung mendapat Superior yang belum dimiliki sama sekali, totalnya ','Rare 100 EXP, Epic 300 EXP, Superior 600 EXP. A first-ever Superior grants ')}<strong>{newAlbumXp(null,'Superior')} EXP</strong>. {L('Duplikat tidak menambah EXP Album.','Duplicates grant no Album EXP.')}</p>
 <div className="visage-album-estimate"><h3>{L('Simulasi EXP dari satu Visage','EXP from one Visage')}</h3><p className="muted">{L('Untuk nama yang sama, pilih quality tertinggi yang pernah dimiliki. Set tidak memengaruhi EXP.','For the same name, choose the highest quality ever owned. Set does not affect EXP.')}</p><div className="wiki-fields"><label>{L('Pernah dimiliki','Previously owned')}<select value={previous??''} onChange={e=>setPrevious(e.target.value as VisageQuality||null)}><option value="">{L('Belum pernah','Never owned')}</option>{qualities.map(q=><option key={q}>{q}</option>)}</select></label><label>{L('Quality diterima','Quality obtained')}<select value={obtained} onChange={e=>setObtained(e.target.value as VisageQuality)}>{qualities.map(q=><option key={q}>{q}</option>)}</select></label></div><strong className="visage-album-result" aria-live="polite">+{newAlbumXp(previous,obtained).toLocaleString()} EXP</strong><small>{newAlbumXp(previous,obtained)===0?L('Sudah tercatat: tidak menambah EXP Album.','Already credited: no Album EXP.'):L('Termasuk quality lebih rendah yang belum tercatat.','Includes lower qualities not yet credited.')}</small></div>
 <details><summary>{L('Tabel kebutuhan seluruh level','All level requirements')}</summary><ScrollTable L={L} label={L('Kebutuhan EXP Album','Album EXP requirements')}><table className="wiki-table"><thead><tr><th>Lv.</th><th>{L('Total EXP','Total EXP')}</th><th>{L('Tambahan EXP','Extra EXP')}</th><th>{L('Syarat (referensi)','Requirement (reference)')}</th></tr></thead><tbody>{albumXp.map((xp,i)=><tr key={i}><td>{i+1}</td><td>{xp.toLocaleString()}</td><td>{(xp-(albumXp[i-1]??0)).toLocaleString()}</td><td>{albumRequirement(i+1)}</td></tr>)}</tbody></table></ScrollTable></details>
 <p className="muted">{L('Tabel EXP dan syarat berasal dari referensi komunitas, belum diuji di akun sendiri.','EXP and requirements are from a community reference, not verified on a player account.')} <a href={albumSource} target="_blank" rel="noreferrer">MHO Hub ↗</a></p>
 </section>
}
