import {Link} from 'react-router-dom'
import {allocateTargets,summarizeQueue,stateLabel,type Target} from './planner'
import type {Balance,Entity,db} from './storage'
import {latestStats} from './hunter'
import {kindArt,kindLabel} from './resourceKinds'
import type {Lang} from './collectionPresentation'
import type {QueueFilter} from './dailyPresentation'
import './field-workflow.css'

type Snapshot=Awaited<ReturnType<typeof db.getSnapshot>>
export type QueueNeed=ReturnType<typeof summarizeQueue>[number]
export type NeedState='missing'|'unknown'|'covered'
export function needState(r:QueueNeed):NeedState{
 return r.deficit!==null&&r.deficit>0?'missing':r.unknown||r.deficit===null?'unknown':'covered'
}
export function fieldNeeds(targets:Target[],balances:Balance[],entities:Entity[]){
 const queue=allocateTargets(targets,balances),ids=new Set(entities.map(e=>e.id))
 const rows=summarizeQueue(queue).filter(r=>ids.has(r.entity_id))
 const counts={missing:0,unknown:0,covered:0}
 for(const r of rows)counts[needState(r)]++
 return {rows,counts,uncertain:queue.some(e=>e.uncertain),active:queue.length}
}
export function NeedStatus({need,L,fmt}:{need:QueueNeed;L:Lang;fmt:(n:number)=>string}){
 const state=needState(need)
 return <span className={'field-need-label need-'+state}>{state==='missing'?L('Kurang ','Missing ')+fmt(need.deficit!)+(need.unknown?' + ?':''):state==='unknown'?L('Belum pasti','Uncertain'):L('Tercukupi','Covered')}</span>
}
export function NeedOverview({targets,balances,entities,L,fmt,selected=false,onSelect,inventory=false}:{inventory?:boolean;targets:Target[];balances:Balance[];entities:Entity[];L:Lang;fmt:(n:number)=>string;selected:boolean;onSelect:()=>void}){
 const m=fieldNeeds(targets,balances,entities)
 const top=m.rows.filter(r=>needState(r)!=='covered').sort((a,b)=>Number(needState(b)==='missing')-Number(needState(a)==='missing')).slice(0,3)
 const names=new Map(entities.map(e=>[e.id,e]))
 return <section className="field-need-overview" aria-label={L('Kebutuhan upgrade','Upgrade needs')}>
  <div className="field-need-cover"><img src="/art/forge-cover.webp" alt=""/><div><h2>{L('Persiapan upgrade','Upgrade preparation')}</h2><p>{m.active?L('Cek stok untuk antrean aktif.','Check stock for the active queue.'):L('Tambahkan target dari kalkulator Wiki.','Add a goal from Wiki calculators.')}</p><Link className="button" to={m.active?'/planner/upgrades':'/database/wiki'}>{m.active?L('Lihat antrean','View queue'):L('Buka Wiki','Open Wiki')} →</Link></div></div>
  <div className="field-need-body"><small>{L('Jenis resource dalam lingkup ini','Resource types in this scope')}</small><div className="field-counts">{([{key:'missing',label:L('Kurang','Missing')},{key:'unknown',label:L('Belum pasti','Uncertain')},{key:'covered',label:L('Tercukupi','Covered')}] as const).map(s=><div key={s.key} className={'need-'+s.key}><strong>{m.counts[s.key]}</strong><small>{s.label}</small></div>)}</div>
  {m.uncertain&&<small className="warning">{L('Antrean belum pasti; kebutuhan lain mungkin belum tercatat.','Queue is uncertain; other needs may be unrecorded.')}</small>}
  {top.length>0&&<div className="field-shortages">{top.map(r=>{const e=names.get(r.entity_id)!;return <Link key={e.id} to={(inventory?'/inventory':'/resources')+'?item='+encodeURIComponent(e.id)}><img src={'/art/'+kindArt[e.kind]+'.webp'} alt=""/><span>{e.original_name}<small>{kindLabel(e.kind,L)}</small></span><NeedStatus need={r} L={L} fmt={fmt}/></Link>})}</div>}
  <div className="actions"><button type="button" aria-pressed={selected} className={selected?'selected':''} onClick={onSelect}>{selected?L('Lihat semua stok','View all stock'):L('Filter kebutuhan upgrade','Filter upgrade resources')}</button><Link className="field-link" to="/planner/farming">{L('Rencana farming','Farming plan')} →</Link></div></div>
 </section>
}
const ownedSections=[
 {kind:'character',path:'/hunter/characters',title:['Karakter','Characters'],art:'collection-cover',wiki:'character'},
 {kind:'weapon',path:'/hunter/weapons',title:['Senjata','Weapons'],art:'weapon',wiki:'weapon'},
 {kind:'equipment',path:'/hunter/equipment',title:['Equipment','Equipment'],art:'armory-cover',wiki:'armor'},
 {kind:'visage',path:'/hunter/visage',title:['Visage & Buddy','Visage & Buddy'],art:'monster',wiki:'visage'}
] as const
export function HunterOverview({snapshot,L}:{snapshot?:Snapshot;L:Lang}){
 const last=snapshot?latestStats(snapshot.hunter):undefined
 const owned=snapshot?.hunter.owned.filter(o=>o.status==='active')??[],builds=snapshot?.hunter.builds.filter(b=>b.status==='active').length??0
 return <div className="field-hunter">
  <section className="field-hunter-hero"><img src="/art/collection-cover.webp" alt=""/><div className="field-hunter-copy"><small>{L('Jurnal Hunter','Hunter journal')}</small><h1>{snapshot?.profile.nickname??'Hunter'}</h1><p>{snapshot?L('Koleksi dan perkembangan di perangkat ini.','Collections and progression on this device.'):L('Buat profil lokal untuk mulai melacak perjalananmu.','Create a local profile to track your journey.')}</p><Link className="button primary" to="/hunter/account">{snapshot?L('Lihat profil','View profile'):L('Buat profil','Create profile')} →</Link></div></section>
  {snapshot&&<section className="field-profile-progress" aria-label={L('Progres akun','Account progress')}><div className="field-counts">{[['Adventure Rank',last?.adventure_rank],['Ecological Rank',last?.ecological_rank],['Research Level',last?.research_level]].map(([label,value])=><div key={label}><small>{label}</small><strong>{value??'—'}</strong></div>)}</div>{last?.adventure_progress!=null&&last.adventure_required!=null&&last.adventure_required>0?<div className="field-exp"><div className="spread"><small>Adventure EXP</small><strong>{last.adventure_progress.toLocaleString()} / {last.adventure_required.toLocaleString()}</strong></div><progress value={last.adventure_progress} max={last.adventure_required} aria-label="Adventure EXP"/></div>:<small>{L('EXP belum dicatat.','EXP not recorded.')}</small>}</section>}
  <div className="field-hunter-grid"><section><div className="spread field-section-head"><h2>{L('Koleksi Hunter','Hunter collection')}</h2><Link to="/database/wiki" className="field-link">Wiki →</Link></div><div className="field-collection-grid">{ownedSections.map(s=>{const count=owned.filter(o=>o.kind===s.kind||(s.kind==='visage'&&o.kind==='buddy')).length;return <article className="field-collection-card" key={s.kind}><Link to={s.path} className="field-collection-image"><img src={'/art/'+s.art+'.webp'} alt="" loading="lazy"/><h3>{L(s.title[0],s.title[1])}</h3></Link><div className="field-collection-foot"><small>{snapshot?count+' '+L('tercatat','recorded'):L('Koleksi pribadi','Personal collection')}</small><Link to={'/database/wiki/'+s.wiki}>{L('Panduan','Guide')} →</Link></div></article>})}</div></section>
  <section className="field-build-feature"><img src="/art/loadout-cover.webp" alt="" loading="lazy"/><div><h2>Build Planner</h2><p>{snapshot?builds+' '+L('build aktif','active builds'):L('Susun loadout karakter dan perlengkapan.','Plan character and equipment loadouts.')}</p><Link className="button primary" to="/hunter/builds">{L('Buka build','Open builds')} →</Link><Link className="field-link" to="/database/wiki/build">{L('Panduan skill & build','Skills & build guide')} →</Link></div></section></div>
 </div>
}
export function CollectionWikiLinks({kinds,L}:{kinds:readonly string[];L:Lang}){
 const links=kinds.flatMap(k=>k==='character'?[['character',L('Level karakter','Character levels')],['engraving','Engraving']]:k==='weapon'?[['weapon',L('Craft & rarity','Craft & rarity')]]:k==='equipment'?[['armor',L('Craft armor','Craft armor')]]:k==='visage'?[['visage',L('Upgrade Visage','Upgrade Visage')]]:k==='buddy'?[['buddy',L('Upgrade Buddy','Upgrade Buddy')]]:[])
 return <nav className="field-wiki-shortcuts" aria-label={L('Kalkulator Wiki','Wiki calculators')}><span>{L('Rencanakan upgrade','Plan upgrades')}</span>{links.map(([topic,label])=><Link key={topic} className="button" to={'/database/wiki/'+topic+'?view=calculator'}>{label} →</Link>)}</nav>
}
export function QueueFocus({queue,L,filter,onFilter}:{queue:ReturnType<typeof allocateTargets>;L:Lang;filter:QueueFilter;onFilter:(v:QueueFilter)=>void}){
 const next=queue[0]
 const options:[QueueFilter,string,number][]=[['all',L('Semua','All'),queue.length],['ready',L('Siap','Ready'),queue.filter(e=>e.state==='ready').length],['missing',L('Kurang','Missing'),queue.filter(e=>e.state==='missing').length],['unknown',L('Belum pasti','Uncertain'),queue.filter(e=>e.state==='unknown').length]]
 return <section className="field-queue-focus"><div className="field-queue-art"><img src="/art/armory-cover.webp" alt=""/><div><small>{L('Prioritas pertama','First priority')}</small><h2>{next?.target.name??L('Mulai dari Wiki','Start from Wiki')}</h2><p>{next?stateLabel(next.state,L)+' · '+L('Tahap','Stage')+' '+next.target.from_stage+' → '+next.target.to_stage:L('Hitung bahan dari progres sekarang. Jadikan hasilnya target.','Calculate materials from current progress and save a goal.')}</p><Link className="button" to={next?'/planner/farming':'/database/wiki'}>{next?L('Persiapkan farming','Prepare farming'):L('Buka kalkulator','Open calculators')} →</Link></div></div><div className="field-queue-control"><h2>{L('Antrean aktif','Active queue')} · {queue.length}</h2><div className="field-status-filters" role="group" aria-label={L('Filter status antrean','Queue status filter')}>{options.map(([id,label,count])=><button type="button" key={id} className={filter===id?'selected':''} aria-pressed={filter===id} onClick={()=>onFilter(id)}><strong>{count}</strong><small>{label}</small></button>)}</div><small>{L('Prioritas Tinggi → Normal → Rendah, lalu urutan angka terkecil. Filter tidak mengubah saldo.','High → Normal → Low, then lowest order number. Filters do not change balances.')}</small></div></section>
}

export function PlannerOverview({snapshot,L}:{snapshot?:Snapshot;L:Lang}){
 const m=fieldNeeds(snapshot?.targets??[],snapshot?.balances??[],snapshot?.entities??[])
 const farm=snapshot?.activity.farming.filter(f=>f.status==='active').length??0
 const steps=[
  {path:'/database/wiki',art:'archive-cover',title:L('Hitung kebutuhan','Calculate requirements'),sub:L('Pilih progres dan tujuan upgrade.','Choose current progression and upgrade goal.')},
  {path:'/planner/upgrades',art:'forge-cover',title:'Upgrade Planner',sub:snapshot?m.active+' '+L('target aktif','active goals'):L('Simpan hasil kalkulasi.','Save calculation results.')},
  {path:'/resources',art:'supply-cover',title:'Resource & Inventory',sub:snapshot?m.counts.missing+' '+L('jenis resource kurang','resource types missing'):L('Cek saldo mata uang dan bahan di Resource.','Check currency and material stock in Resources.')},
  {path:'/planner/farming',art:'expedition',title:'Farming Planner',sub:snapshot?farm+' '+L('target farming aktif','active farming goals'):L('Temukan sumber dan catat hasil.','Find sources and record gains.')}
 ]
 return <><ModulePlannerHeading L={L}/><section className="field-route-board" aria-label={L('Alur persiapan upgrade','Upgrade preparation workflow')}>{steps.map(s=><Link className="field-route-step" to={s.path} key={s.path}><img src={'/art/'+s.art+'.webp'} alt=""/><div><h3>{s.title}</h3><small>{s.sub}</small></div><span aria-hidden="true">→</span></Link>)}</section>{m.uncertain&&<small className="warning">{L('Antrean belum pasti; periksa biaya dan stok sebelum farming.','Queue is uncertain; check costs and stock before farming.')}</small>}
 <section><h2 className="field-secondary-title">{L('Agenda & persediaan','Agenda & supplies')}</h2><div className="field-secondary-grid">{[{path:'/planner/tasks',art:'journal',title:'Daily & Weekly'},{path:'/planner/events',art:'agenda-cover',title:'Event Center'},{path:'/planner/shops',art:'market-cover',title:'Shop Manager'}].map(s=><Link key={s.path} to={s.path} className="field-secondary-card"><img src={'/art/'+s.art+'.webp'} alt="" loading="lazy"/><strong>{s.title}</strong><span aria-hidden="true">→</span></Link>)}</div></section></>
}
function ModulePlannerHeading({L}:{L:Lang}){
 return <header className="field-farm-banner field-planner-hero"><img src="/art/expedition.webp" alt=""/><div><h1>Planner</h1><p>{L('Dari target gear hingga persiapan hunt, satu alur yang terhubung.','From gear goals to hunt preparation, one connected workflow.')}</p></div></header>
}
