import {Fragment,useEffect,useMemo,useState} from 'react'
import { Link } from 'react-router-dom'
import {useLiveQuery} from 'dexie-react-hooks'
import {db,defaults} from './storage'
import {backupReminderDue} from './backupReminder'
import { dashboardModel, findModules, targetCoverage, type DashboardSnapshot, type Lang } from './dashboard'
import { stateLabel } from './planner'
import type { Art, Module } from './modules'
import { kindLabel,kindArt } from './resourceKinds'
import { modules as allModules,tabs } from './modules'
import { HuntChecklist,HuntFarming } from './HuntBrief'
import {visibleWidgets} from './dashboardPreferences'
import {useVisualQuality} from './VisualQuality'
import {CatalogEventBrief} from './CatalogEvents'

const ArtImage=({art,className=''}:{art:Art;className?:string})=>useVisualQuality()==='data-saver'?null:<img className={'art '+className} src={'/art/'+art+'.webp'} alt="" loading="lazy" decoding="async"/>
const href=(id:string)=>'/resources?item='+encodeURIComponent(id)
export function FieldTile({m,L,featured=false}:{m:Module;L:Lang;featured?:boolean}){
  return <Link className={'field-tile '+(featured?'field-featured':'')} data-group={m.group} data-module={m.id} to={m.path}>
    <ArtImage art={m.art}/><div className="field-tile-copy"><h3>{L(m.label,m.en)}</h3><p>{L(...m.desc)}</p><span className="field-arrow" aria-hidden="true">↗</span></div>
  </Link>
}
export function DashboardScreen({snapshot,L,fmt}:{snapshot?:DashboardSnapshot;L:Lang;fmt:(n:number)=>string}){
  const [query,setQuery]=useState(''),[showAll,setShowAll]=useState(false)
  const [at,setAt]=useState(()=>new Date())
  useEffect(()=>{const t=setInterval(()=>setAt(new Date()),15000);return()=>clearInterval(t)},[])
  const model=useMemo(()=>snapshot?dashboardModel(snapshot,at):undefined,[snapshot,at])
  const prefs=useLiveQuery(()=>db.preferences.get('device').then(p=>p??defaults),[],undefined)
  const quality=useVisualQuality(),widgets=visibleWidgets(snapshot?.profile.dashboard_widgets)
  const modules=showAll&&!query.trim()?allModules:findModules(query)
  return <>
    {snapshot&&prefs&&backupReminderDue(prefs,at)&&<div className="banner"><span className="grow">{L('Saatnya backup data lokal. Simpan ZIP di luar penyimpanan browser.','Time to back up your local data. Save a ZIP outside browser storage.')}</span><Link className="button" to="/settings">{L('Backup','Backup')}</Link></div>}
    <div className={'dashboard-top '+(snapshot&&model?'dashboard-top-profile':'dashboard-top-guest')}>
    <section className={'hero field-hero '+(snapshot?'profile-hero':'guest-hero')}>
      {quality!=='data-saver'&&<img className="art" src="/art/expedition.webp" alt="" fetchPriority="high" decoding="async"/>}
      <div className="hero-copy">
        <h1>{L('Siap berburu?','Ready to hunt?')}</h1>
        <p>{snapshot?L('Selamat datang, ','Welcome, ')+snapshot.profile.nickname+'. '+L('Siapkan agenda, pantau persediaan, dan rencanakan upgrade berikutnya.','Review your agenda, supplies and next upgrade.'):L('Catat progres, koleksi, dan kebutuhan upgrade dalam satu tempat.','Track progress, collections, and upgrades in one place.')}</p>
        <div className="hero-actions">{snapshot?<><Link className="button hero-action" to="/planner/tasks">{L('Lihat agenda hari ini','View today’s agenda')} <span aria-hidden="true">→</span></Link></>:<Link className="button hero-action" to="/hunter/account">{L('Buat profil','Create profile')} <span aria-hidden="true">→</span></Link>}<Link className="button hero-action hero-secondary" to="/database/wiki">Wiki &amp; {L('Kalkulator','Calculators')} →</Link></div>
      </div>
      <span className="hero-local"><span className="local-dot" aria-hidden="true"/>{L('Data lokal','Local data')}</span>
    </section>
    {snapshot&&model&&<section className="field-rank" aria-labelledby="field-rank-title">
        <div className="rank-stats">
          {([['adventure_rank','Adventure Rank','expedition'],['ecological_rank','Ecological Rank','forest'],['research_level','Research Level','journal']] as const).map(([key,label,art])=><div key={key} data-rank={key} className="atlas-rank-cell">
            <ArtImage art={art}/>
            <div className="atlas-rank-copy"><div className="spread"><small>{label}</small><strong>{model.stats?.[key]==null?'—':fmt(model.stats[key])}</strong></div>
              {key==='adventure_rank'&&model.stats?.adventure_progress!=null&&model.stats.adventure_required!=null&&model.stats.adventure_required>0&&<div className="rank-exp"><progress max={model.stats.adventure_required} value={model.stats.adventure_progress} aria-label="Adventure EXP"/><small>{fmt(model.stats.adventure_progress)} / {fmt(model.stats.adventure_required)} EXP</small></div>}
            </div>
          </div>)}
        </div>
        <Link className="field-link atlas-edit-profile" to="/hunter/account">{L('Edit profil','Edit profile')} →</Link>
        <h2 id="field-rank-title" className="visually-hidden">{L('Progres Hunter','Hunter progress')}</h2>
      </section>}
    </div>
    {snapshot&&model ? <>
      <nav className="dashboard-actions-strip" aria-label={L('Akses cepat','Quick actions')}>
        <Link to="/resources?quick=1"><ArtImage art="supply-cover"/><span><strong>{L('Catat resource','Record resource')}</strong><small>{L('Perbarui saldo','Update balances')}</small></span><span aria-hidden="true">›</span></Link>
        <Link to="/planner/upgrades"><ArtImage art="forge-cover"/><span><strong>{L('Target upgrade','Upgrade targets')}</strong><small>{L('Kebutuhan material','Material requirements')}</small></span><span aria-hidden="true">›</span></Link>
        <Link to="/planner/events"><ArtImage art="agenda-cover"/><span><strong>Event &amp; Notice</strong><small>{L('Jadwal dan hadiah','Schedule and rewards')}</small></span><span aria-hidden="true">›</span></Link>
      </nav>
      <div className="spread dashboard-customize"><Link className="field-link" to="/settings">{L('Atur widget','Customize widgets')} →</Link></div>
      {(()=>{const cards={checklist:<HuntChecklist key={snapshot.profile.id} snapshot={snapshot} model={model} L={L}/>,
stock:<section className="atlas-column atlas-stock" aria-label={L('Persediaan','Supplies')}>
          <div className="atlas-section-heading"><h2>Resource</h2><Link className="field-link" to="/resources?quick=1">{L('Catat resource','Record resource')} →</Link></div>
        <div className="dashboard-supplies">{model.resourceGroups.map(g=><section className="supply-group" key={g.kind} data-kind={g.kind} aria-label={kindLabel(g.kind,L)}>
          <div className="spread category-heading"><div className="category-title"><h3>{kindLabel(g.kind,L)}</h3></div><Link className="field-link" to={'/resources?kind='+g.kind}>{g.total?L('Lihat semua','View all'):L('Tambah','Add')} →</Link></div>
          {g.rows.length?<div className="supply-strip">{g.rows.map(({entity,quantity})=><Link className="supply-tile" key={entity.id} to={href(entity.id)}>
            <ArtImage art={kindArt[g.kind]}/><div><small>{entity.pinned&&<span className="favorite-star" aria-label={L('Favorit','Favorite')}>★ </span>}{entity.original_name}</small><strong>{quantity===null?'—':fmt(quantity)}</strong></div>
          </Link>)}</div>:<p className="category-empty muted">{L('Belum ada catatan di kategori ini.','Nothing recorded in this category.')}</p>}
            </section>)}</div>
          <Link className="field-link" to="/resources">{L('Semua resource','All resources')} →</Link>
        </section>,
target:<article className="focus-upgrade atlas-column">
            <div className="atlas-section-heading"><h2>{L('Target upgrade','Upgrade target')}</h2><Link className="field-link" to="/planner/upgrades">{L('Planner','Planner')} →</Link></div>
            <div className="focus-art"><ArtImage art="weapon"/><div><h3>{model.focus?.target.name??L('Siapkan upgrade','Plan an upgrade')}</h3></div></div>
            <div className="focus-body">
              {model.focus?<><div className="spread"><span className={'chip state-'+model.focus.state}>{stateLabel(model.focus.state,L)}</span><small>{L('Antrean aktif','Active queue')}: {model.queue.length}</small></div>
                {(()=>{const coverage=targetCoverage(model.focus);return coverage&&coverage.total>0?<div className="focus-progress"><div className="spread"><small>{L('Jenis resource terpenuhi','Resource types covered')}</small><strong>{coverage.covered}/{coverage.total}</strong></div><progress value={coverage.covered} max={coverage.total} aria-label={L('Jenis resource terpenuhi','Resource types covered')}/></div>:null})()}
                {model.focus.rows.slice(0,3).map(r=><Link className="focus-cost" key={r.entity_id} to={href(r.entity_id)}><span>{snapshot.entities.find(e=>e.id===r.entity_id)?.original_name??L('Resource','Resource')}</span><strong className={r.deficit===0&&!r.unknown?'positive':'warning'}>{r.unknown||r.deficit===null?'—':r.deficit===0?L('Cukup','Covered'):L('Kurang ','Need ')+fmt(r.deficit)}</strong></Link>)}
              </>:<p className="muted">{L('Tentukan kebutuhan bahan dan prioritas agar stok dialokasikan dengan tepat.','Set costs and priority to allocate your stock accurately.')}</p>}
              <Link className="button primary" to="/planner/upgrades">{L('Upgrade Planner','Upgrade Planner')} →</Link>
            </div>
          </article>,
farming:<HuntFarming model={model} L={L} fmt={fmt}/>,
events:<div className="atlas-events"><CatalogEventBrief L={L} at={at}/>
            <Link className="focus-event" to="/planner/events"><ArtImage art="forest"/><div><small>{L('EVENT PRIBADI · BELUM DIKLAIM','PERSONAL · UNCLAIMED EVENTS')}</small><h3>{model.events[0]?.name??L('Tidak ada event aktif tercatat','No active events recorded')}</h3>{model.events[0]&&<small>{L('Berakhir','Ends')}: {new Date(model.events[0].ends_at!).toLocaleString()} {model.events.length>1?' · +'+(model.events.length-1):''}</small>}</div><span className="arrow" aria-hidden="true">›</span></Link>
          </div>}
      return <>{widgets.length>0&&<section className="atlas-workspace dashboard-widget-grid" data-count={Math.min(widgets.length,3)} aria-label={L('Fokus perburuan','Hunt focus')}>{widgets.slice(0,3).map(id=><Fragment key={id}>{cards[id]}</Fragment>)}</section>}
      {widgets.length>3&&<section className="field-section atlas-followup" aria-labelledby="atlas-planning-title"><div className="field-section-heading"><h2 id="atlas-planning-title">{L('Agenda & ekspedisi','Agenda & expedition')}</h2><Link className="field-link" to="/planner">{L('Semua planner','All planners')} →</Link></div><div className="atlas-planning-grid dashboard-widget-grid" data-count={widgets.length-3}>{widgets.slice(3).map(id=><Fragment key={id}>{cards[id]}</Fragment>)}</div></section>}
      </>})()}
    </>:<section className="field-empty guest-note"><ArtImage art="journal"/><div><h2>{L('Jurnalmu masih kosong','Your journal is empty')}</h2><p>{L('Tidak ada rank atau saldo yang diasumsikan. Buat profil lokal untuk mulai mencatat.','No rank or balance is assumed. Create a local profile to start recording.')}</p></div></section>}
    <section className="field-section" aria-labelledby="field-explore-title">
      <div className="field-section-heading"><h2 id="field-explore-title">{L('Jelajahi modul','Explore modules')}</h2><button type="button" className="button" aria-pressed={showAll&&!query.trim()} onClick={()=>{setQuery('');setShowAll(v=>query.trim()?true:!v)}}>{showAll&&!query.trim()?L('Akses cepat','Quick access'):L('Semua 18 modul','All 18 modules')}</button></div>
      <label className="module-search">{L('Cari modul','Search modules')}<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={L('Contoh: senjata, resource, peta','e.g. weapons, resources, map')}/></label>
      {showAll&&!query.trim()?<div className="module-groups">{tabs.map(t=><section className="module-group" data-group={t.group} key={t.group}><div className="module-group-title"><h3>{t.label}</h3><small>{allModules.filter(m=>m.group===t.group).length} {L('modul','modules')}</small></div><div className="field-grid all-modules-grid">{allModules.filter(m=>m.group===t.group).map(m=><FieldTile key={m.id} m={m} L={L}/>)}</div></section>)}</div>:<div className={'field-grid '+(!query.trim()&&!showAll?'quick-field-grid':'')}>{modules.map((m,i)=><FieldTile key={m.id} m={m} L={L} featured={!query.trim()&&!showAll&&i===0}/>)}</div>}
      {!modules.length&&<p className="empty">{L('Tidak ada modul yang cocok.','No matching modules.')}</p>}
    </section>
  </>
}
