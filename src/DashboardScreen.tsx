import {useEffect,useMemo,useState} from 'react'
import { Link } from 'react-router-dom'
import { dashboardModel, findModules, targetCoverage, type DashboardSnapshot, type Lang } from './dashboard'
import { stateLabel } from './planner'
import type { Art, Module } from './modules'
import { kindLabel,kindArt } from './resourceKinds'

const ArtImage=({art,className=''}:{art:Art;className?:string})=><img className={'art '+className} src={'/art/'+art+'.webp'} alt="" loading="lazy" decoding="async"/>
const href=(id:string)=>'/resources?item='+encodeURIComponent(id)
export function FieldTile({m,L,featured=false}:{m:Module;L:Lang;featured?:boolean}){
  return <Link className={'field-tile '+(featured?'field-featured':'')} to={m.path}>
    <ArtImage art={m.art}/><div className="field-tile-copy"><h3>{L(m.label,m.en)}</h3><p>{L(...m.desc)}</p><span className="field-arrow" aria-hidden="true">↗</span></div>
  </Link>
}
export function DashboardScreen({snapshot,L,fmt}:{snapshot?:DashboardSnapshot;L:Lang;fmt:(n:number)=>string}){
  const [query,setQuery]=useState('')
  const [at,setAt]=useState(()=>new Date())
  useEffect(()=>{const t=setInterval(()=>setAt(new Date()),15000);return()=>clearInterval(t)},[])
  const model=useMemo(()=>snapshot?dashboardModel(snapshot,at):undefined,[snapshot,at])
  const modules=findModules(query)
  return <>
    <section className="hero field-hero">
      <img className="art" src="/art/expedition.webp" alt="" fetchPriority="high" decoding="async"/>
      <div className="hero-copy">
        <span className="eyebrow">{L('JURNAL HUNTER','HUNTER JOURNAL')}</span>
        <h1>{snapshot?L('Halo, ','Hello, ')+snapshot.profile.nickname:L('Selamat datang, Hunter','Welcome, Hunter')}</h1>
        <p>{snapshot?L('Siapkan perburuan berikutnya dari catatanmu.','Prepare for the next hunt from your journal.'):L('Catat progres, koleksi, dan kebutuhan upgrade dalam satu tempat.','Track progress, collections, and upgrades in one place.')}</p>
        <Link className="button hero-action" to={snapshot?'/planner':'/hunter/account'}>{snapshot?L('Buka Planner','Open Planner'):L('Buat profil','Create profile')} <span aria-hidden="true">→</span></Link>
      </div>
      <span className="hero-local"><span className="local-dot" aria-hidden="true"/>{L('Data lokal','Local data')}</span>
    </section>
    {snapshot&&model ? <>
      <section className="field-rank" aria-labelledby="field-rank-title">
        <div className="field-rank-identity"><ArtImage art="hunter"/><div><h2 id="field-rank-title">{L('Progres Hunter','Hunter progress')}</h2><Link to="/hunter/account">{L('Profil & rank','Profile & ranks')} →</Link></div></div>
        <div className="rank-stats">
          {([['adventure_rank','Adventure Rank'],['ecological_rank','Ecological Rank'],['research_level','Research Lv']] as const).map(([key,label])=><div key={key}><small>{label}</small><strong>{model.stats?.[key]==null?'—':fmt(model.stats[key])}</strong></div>)}
        </div>
        {model.stats?.adventure_progress!=null&&model.stats.adventure_required!=null&&model.stats.adventure_required>0&&<div className="rank-exp"><div className="spread"><small>Adventure EXP</small><small>{fmt(model.stats.adventure_progress)} / {fmt(model.stats.adventure_required)}</small></div><progress max={model.stats.adventure_required} value={model.stats.adventure_progress} aria-label="Adventure EXP"/></div>}
      </section>
      <section className="field-section" aria-labelledby="field-stock-title">
        <div className="field-section-heading"><div><h2 id="field-stock-title">{L('Persediaan','Supplies')}</h2><small>{L('Favorit tampil lebih dulu · saldo manual','Favorites first · manual balances')}</small></div><div className="actions capture-launch"><Link className="button primary" to="/resources?quick=1">{L('Catat cepat','Quick capture')}</Link><Link className="field-link" to="/resources">{L('Semua resource','All resources')} →</Link></div></div>
        <div className="dashboard-supplies">{model.resourceGroups.map(g=><section className="supply-group" key={g.kind} data-kind={g.kind} aria-label={kindLabel(g.kind,L)}>
          <div className="spread category-heading"><div className="category-title"><ArtImage art={kindArt[g.kind]}/><div><h3>{kindLabel(g.kind,L)}</h3><small>{g.total} {L('jenis','types')}</small></div></div><Link className="field-link" to={'/resources?kind='+g.kind}>{g.total?L('Lihat semua','View all'):L('Tambah','Add')} →</Link></div>
          {g.rows.length?<div className="supply-strip">{g.rows.map(({entity,quantity})=><Link className="supply-tile" key={entity.id} to={href(entity.id)}>
            <ArtImage art={kindArt[g.kind]}/><div><small>{entity.pinned&&<span className="favorite-star" aria-label={L('Favorit','Favorite')}>★ </span>}{entity.original_name}</small><strong>{quantity===null?'—':fmt(quantity)}</strong><small>{quantity===null?L('Belum diketahui','Unknown'):L('Saldo tercatat','Recorded balance')}</small></div><span className="supply-edit" aria-hidden="true">↗</span>
          </Link>)}</div>:<p className="category-empty muted">{L('Belum ada catatan di kategori ini.','Nothing recorded in this category.')}</p>}
        </section>)}</div>
      </section>
      <section className="field-section" aria-labelledby="field-focus-title">
        <div className="field-section-heading"><h2 id="field-focus-title">{L('Fokus perburuan','Hunt focus')}</h2><Link className="field-link" to="/planner">{L('Semua planner','All planners')} →</Link></div>
        <div className="focus-board">
          <article className="focus-upgrade">
            <div className="focus-art"><ArtImage art="weapon"/><div><small>{L('TARGET PRIORITAS','PRIORITY TARGET')}</small><h3>{model.focus?.target.name??L('Siapkan upgrade','Plan an upgrade')}</h3></div></div>
            <div className="focus-body">
              {model.focus?<><div className="spread"><span className={'chip state-'+model.focus.state}>{stateLabel(model.focus.state,L)}</span><small>{L('Antrean aktif','Active queue')}: {model.queue.length}</small></div>
                {(()=>{const coverage=targetCoverage(model.focus);return coverage&&coverage.total>0?<div className="focus-progress"><div className="spread"><small>{L('Jenis resource terpenuhi','Resource types covered')}</small><strong>{coverage.covered}/{coverage.total}</strong></div><progress value={coverage.covered} max={coverage.total} aria-label={L('Jenis resource terpenuhi','Resource types covered')}/></div>:null})()}
                {model.focus.rows.filter(r=>r.unknown||r.deficit===null||r.deficit>0).slice(0,2).map(r=><Link className="focus-cost" key={r.entity_id} to={href(r.entity_id)}><span>{snapshot.entities.find(e=>e.id===r.entity_id)?.original_name??L('Resource','Resource')}</span><strong className="warning">{r.unknown||r.deficit===null?'—':L('Kurang ','Need ')+fmt(r.deficit)}</strong></Link>)}
              </>:<p className="muted">{L('Tentukan kebutuhan bahan dan prioritas agar stok dialokasikan dengan tepat.','Set costs and priority to allocate your stock accurately.')}</p>}
              <Link className="button primary" to="/planner/upgrades">{L('Upgrade Planner','Upgrade Planner')} →</Link>
            </div>
          </article>
          <div className="focus-side">
            <Link className="focus-check" to="/planner/tasks"><div className="focus-check-heading"><ArtImage art="journal"/><div><h3>{L('Daily & Weekly','Daily & Weekly')}</h3><small>{L('Checklist sesuai periode setiap tugas','Checklist by each task period')}</small></div><span aria-hidden="true" className="arrow">›</span></div><div className="check-number"><strong>{model.completed}</strong><span> / {model.tasks}</span></div>{model.tasks>0?<progress value={model.completed} max={model.tasks} aria-label={L('Checklist selesai','Completed checklists')}/>:<small>{L('Belum ada tugas tercatat','No tasks recorded')}</small>}</Link>
            <Link className="focus-event" to="/planner/events"><ArtImage art="forest"/><div><small>{L('EVENT AKTIF · BELUM DIKLAIM','ACTIVE · UNCLAIMED EVENTS')}</small><h3>{model.events[0]?.name??L('Tidak ada event aktif tercatat','No active events recorded')}</h3>{model.events[0]&&<small>{L('Berakhir','Ends')}: {new Date(model.events[0].ends_at!).toLocaleString()} {model.events.length>1?' · +'+(model.events.length-1):''}</small>}</div><span className="arrow" aria-hidden="true">›</span></Link>
            <Link className="focus-farm" to="/planner/farming"><ArtImage art="material"/><div><h3>Farming Planner</h3><small>{model.farms} {L('target aktif','active goals')}</small></div><span className="arrow" aria-hidden="true">›</span></Link>
          </div>
        </div>
      </section>
    </>:<section className="field-empty guest-note"><ArtImage art="journal"/><div><h2>{L('Jurnalmu masih kosong','Your journal is empty')}</h2><p>{L('Tidak ada rank atau saldo yang diasumsikan. Buat profil lokal untuk mulai mencatat.','No rank or balance is assumed. Create a local profile to start recording.')}</p></div></section>}
    <section className="field-section" aria-labelledby="field-explore-title">
      <div className="field-section-heading"><h2 id="field-explore-title">{L('Jelajahi modul','Explore modules')}</h2><small>{L('18 modul','18 modules')}</small></div>
      <label className="module-search">{L('Cari modul','Search modules')}<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={L('Contoh: senjata, resource, peta','e.g. weapons, resources, map')}/></label>
      <div className={'field-grid '+(!query.trim()?'quick-field-grid':'')}>{modules.map((m,i)=><FieldTile key={m.id} m={m} L={L} featured={!query.trim()&&i===0}/>)}</div>
      {!modules.length&&<p className="empty">{L('Tidak ada modul yang cocok.','No matching modules.')}</p>}
    </section>
  </>
}
