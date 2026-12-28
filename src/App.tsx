import { Component, Suspense, lazy, createContext, useContext, useEffect, useRef, useState, type ReactNode, type FormEvent } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, defaults, parseBackup, type Profile, type Backup, type Preferences } from './storage'
import {LocalModal,LocalError,useBusy} from './LocalUI'
import {downloadBackupArchive,readBackupFile} from './backupArchive'
import {QualityContext} from './VisualQuality'
import {useShellInsets} from './useShellInsets'
import {ReleaseScope} from './ReleaseScope'
import {DashboardSettings} from './DashboardSettings'
import {WallpaperLayer} from './WallpaperLayer'
import {UpdateNotice} from './UpdateNotice'
import {ConnectionNotice} from './ConnectionNotice'
import {Brand,PrimaryNavigation,ModuleNavigation,CurrentLocation} from './ShellNavigation'
import {ModuleMasthead} from './ModuleMasthead'
import {HunterOverview,PlannerOverview} from './FieldWorkflow'
const RecoverySnapshots=lazy(()=>import('./RecoverySnapshots').then(m=>({default:m.RecoverySnapshots})))
const WorkspaceBackup=lazy(()=>import('./DeviceArchive').then(m=>({default:m.WorkspaceBackup})))
const WallpaperSettings=lazy(()=>import('./WallpaperSettings').then(m=>({default:m.WallpaperSettings})))
import { groupFor, modules, type Module, type Art } from './modules'

const DashboardScreen=lazy(()=>import('./DashboardScreen').then(m=>({default:m.DashboardScreen})))
const Resources=lazy(()=>import('./ResourceScreen').then(m=>({default:m.ResourceScreen})))
const StorageHealth=lazy(()=>import('./StorageHealth').then(m=>({default:m.StorageHealth})))
const FarmingScreen=lazy(()=>import('./ActivityScreens').then(m=>({default:m.FarmingScreen})))
const TasksScreen=lazy(()=>import('./ActivityScreens').then(m=>({default:m.TasksScreen})))
const EventsScreen=lazy(()=>import('./ActivityScreens').then(m=>({default:m.EventsScreen})))
const ShopsScreen=lazy(()=>import('./ActivityScreens').then(m=>({default:m.ShopsScreen})))
const MapScreen=lazy(()=>import('./ActivityScreens').then(m=>({default:m.MapScreen})))
const AnalyticsScreen=lazy(()=>import('./ActivityScreens').then(m=>({default:m.AnalyticsScreen})))
const ProfileStats=lazy(()=>import('./HunterScreens').then(m=>({default:m.ProfileStats})))
const CollectionScreen=lazy(()=>import('./HunterScreens').then(m=>({default:m.CollectionScreen})))
const BuildScreen=lazy(()=>import('./HunterScreens').then(m=>({default:m.BuildScreen})))
const UpgradeScreen=lazy(()=>import('./UpgradeScreen').then(m=>({default:m.UpgradeScreen})))
const GlobalSearch=lazy(()=>import('./GlobalSearch').then(m=>({default:m.GlobalSearch})))
const WikiScreen=lazy(()=>import('./WikiScreen').then(m=>({default:m.WikiScreen})))
const CatalogScreen=lazy(()=>import('./CatalogScreen').then(m=>({default:m.CatalogScreen})))
const Locale=createContext<'id'|'en'>('id')
const useL=()=>{const locale=useContext(Locale);return(id:string,en:string)=>locale==='id'?id:en}
const useFormat=()=>{const locale=useContext(Locale);return(n:number)=>new Intl.NumberFormat(locale==='id'?'id-ID':'en-US').format(n)}
type Snapshot=Awaited<ReturnType<typeof db.getSnapshot>>
const ArtImage=({art,className=''}:{art:Art;className?:string})=><img className={'art '+className} src={'/art/'+art+'.webp'} alt="" loading="lazy"/>
const Empty=({children}:{children:ReactNode})=><div className="empty">{children}</div>
function ErrorMessage({children}:{children?:ReactNode}){return <LocalError L={useL()}>{children}</LocalError>}
export class ErrorBoundary extends Component<{children:ReactNode},{failed:boolean}>{
  state={failed:false};static getDerivedStateFromError(){return{failed:true}}
  render(){return this.state.failed?<div className="fatal"><h1>MHO Companion</h1><p>Data lokal tidak dapat dibuka / Local data could not be opened.</p><p>Jangan hapus data browser. / Do not clear browser data.</p><button onClick={()=>location.reload()}>Coba lagi / Retry</button></div>:this.props.children}
}
function Modal({title,close,children}:{title:string;close:()=>void;children:ReactNode}){return <LocalModal title={title} close={close} L={useL()}>{children}</LocalModal>}
function ModuleCard({m}:{m:Module}){const L=useL();return <Link className="module-card" to={m.path}><ArtImage art={m.art}/><div><h3>{L(m.label,m.en)}</h3><p>{L(...m.desc)}</p>{!m.ready&&<span className="chip">{L('Direncanakan','Planned')}</span>}</div><span className="arrow">›</span></Link>}
function Heading({title,desc,action}:{title:string;desc?:string;action?:ReactNode}){return <header className="heading"><div><h1>{title}</h1>{desc&&<p>{desc}</p>}</div>{action}</header>}
function Pending({m}:{m:Module}){const L=useL();return <><Heading title={L(m.label,m.en)} desc={L(...m.desc)}/><section className="panel empty pending"><ArtImage art={m.art}/><h2>{L('Belum tersedia','Not yet available')}</h2><p>{L('Rute sudah disiapkan. Fitur dan data terverifikasi akan diimplementasikan pada tahap berikutnya.','Route prepared. Functionality and verified data will be implemented in the next stage.')}</p><Link className="button" to="/">{L('Kembali ke Dashboard','Back to Dashboard')}</Link></section>{m.path==='/database'&&<ModuleCard m={modules.find(m=>m.path==='/database/map')!}/>}</>}
function ProfileRequired({path}:{path:string}){const L=useL(),m=modules.find(m=>m.path===path)!;return <><ModuleMasthead title={L(m.label,m.en)} description={L(...m.desc)} art={m.art}/><section className="field-empty profile-required"><ArtImage art="hunter"/><div><h2>{L('Mulai jurnal Hunter','Start a Hunter journal')}</h2><p>{L('Buat profil lokal untuk menyimpan progres dan koleksi pribadi. Tidak perlu akun game.','Create a local profile to save your progress and collection. No game account required.')}</p></div><Link className="button primary" to="/hunter/account">{L('Buat profil','Create profile')}</Link></section></>}
function Profiles({profiles,prefs}:{profiles:Profile[];prefs:Preferences}){const L=useL(),[name,setName]=useState(''),[editing,setEditing]=useState<Profile|null>(null),op=useBusy()
  const onCreate=(e:FormEvent)=>{e.preventDefault();void op.run(async()=>{await db.createProfile(name);setName('')})}
  return <><div className="detail-grid profile-management"><section className="panel"><h2>{L('Profil baru','New profile')}</h2><form onSubmit={onCreate}><label>{L('Nickname','Nickname')}<input value={name} onChange={e=>setName(e.target.value)} maxLength={100} required placeholder={L('Nama Hunter','Hunter name')}/></label><button className="primary" disabled={op.busy||!name.trim()}>{L('Buat profil','Create profile')}</button></form>{op.error&&<ErrorMessage/>}</section><section className="panel"><h2>{L('Pilih profil','Select profile')}</h2>{!profiles.length?<Empty>{L('Belum ada profil','No profiles yet')}</Empty>:<div className="list">{profiles.map(p=><div key={p.id} className="profile-row"><ArtImage art="hunter"/><div className="grow"><strong>{p.nickname}</strong><small>{p.id===prefs.active_profile_id?L('Aktif','Active'):L('Profil lokal','Local profile')}</small></div><button disabled={op.busy||p.id===prefs.active_profile_id} onClick={()=>void op.run(()=>db.selectProfile(p.id))}>{L('Pilih','Select')}</button><button onClick={()=>setEditing(p)}>{L('Edit','Edit')}</button></div>)}</div>}</section></div>{editing&&<RenameModal profile={editing} close={()=>setEditing(null)}/>}</>
}
function RenameModal({profile,close}:{profile:Profile;close:()=>void}){const L=useL(),[name,setName]=useState(profile.nickname),op=useBusy();return <Modal title={L('Ubah nickname','Rename profile')} close={()=>{if(!op.busy)close()}}><form onSubmit={e=>{e.preventDefault();void op.run(async()=>{await db.renameProfile(profile.id,name);close()})}}><label>Nickname<input value={name} onChange={e=>setName(e.target.value)} maxLength={100} required/></label><button className="primary" disabled={op.busy||!name.trim()}>{L('Simpan','Save')}</button>{op.error&&<ErrorMessage/>}</form></Modal>}
function Settings({prefs,snapshot}:{prefs:Preferences;snapshot?:Snapshot}){const L=useL(),op=useBusy(),[fileText,setFileText]=useState(''),[backup,setBackup]=useState<Backup|null>(null),[importError,setImportError]=useState(false),[status,setStatus]=useState(''),readId=useRef(0)
  async function pick(file?:File){const token=++readId.current;setBackup(null);setFileText('');setImportError(false);setStatus('');if(!file)return;try{const txt=await readBackupFile(file,'profile',20*1024*1024);const b=parseBackup(txt);if(token!==readId.current)return;setFileText(txt);setBackup(b)}catch{if(token===readId.current)setImportError(true)}}
  const download=()=>{if(!snapshot)return;void op.run(async()=>{const raw=await db.exportProfile(snapshot.profile.id);await downloadBackupArchive(raw,'profile',20*1024*1024);setStatus(L('Backup diekspor.','Backup exported.'))})}
  return <><ModuleMasthead title="Settings" description={L('Preferensi perangkat, tampilan dan data lokal.','Device preferences, appearance and local data.')} art="journal"/><div className="detail-grid"><section className="panel"><h2>{L('Tampilan','Appearance')}</h2><label>{L('Tema','Theme')}<select aria-label={L('Tema','Theme')} value={prefs.theme} disabled={op.busy} onChange={e=>void op.run(()=>db.setPreferences({theme:e.target.value as Preferences['theme']}))}><option value="dark">Dark</option><option value="light">Light</option><option value="system">System</option></select></label><label>{L('Bahasa','Language')}<select aria-label={L('Bahasa','Language')} value={prefs.locale} disabled={op.busy} onChange={e=>void op.run(()=>db.setPreferences({locale:e.target.value as Preferences['locale']}))}><option value="id">Indonesia</option><option value="en">English</option></select></label><label>{L('Kualitas visual','Visual quality')}<select aria-label={L('Kualitas visual','Visual quality')} value={prefs.visual_quality??'high'} disabled={op.busy} onChange={e=>void op.run(()=>db.setPreferences({visual_quality:e.target.value as Preferences['visual_quality']}))}><option value="high">High</option><option value="balanced">Balanced</option><option value="data-saver">Data Saver</option></select></label><small>{L('Balanced mengurangi efek visual; Data Saver juga menyembunyikan dekorasi Dashboard, header modul dan wallpaper. Data serta gambar referensi tetap tersedia.','Balanced reduces visual effects; Data Saver also skips dashboard decoration, module headers and wallpaper. Data and reference images remain available.')}</small><Link className="button" to="/hunter/account">{L('Kelola profil','Manage profiles')}</Link></section><section className="panel"><h2>{L('Mode penyimpanan','Storage mode')}</h2><span className="chip">Local-only</span><p>{L('Sinkronisasi otomatis belum tersedia. Data tersimpan di browser perangkat ini, bukan di akun MHO atau GitHub.','Automatic sync is not available. Data lives in this device browser, not an MHO account or GitHub.')}</p><p className="warning">{L('Browser dapat menghapus data lokal. Simpan backup secara rutin.','Browsers can clear local data. Keep regular backups.')}</p></section></div>{snapshot&&<DashboardSettings key={snapshot.profile.id} profile={snapshot.profile} L={L}/>}<WallpaperSettings L={L}/><StorageHealth L={L}/><RecoverySnapshots profile={snapshot?.profile} L={L}/><WorkspaceBackup L={L}/><ReleaseScope L={L}/><section className="panel"><h2>Backup & Restore</h2><p>{L('Ekspor profil terpilih atau impor sebagai profil baru. Data yang ada tidak ditimpa. Backup berisi informasi pribadi.','Export the selected profile or import as a new profile. Existing data is not overwritten. Backup contains private information.')}</p><button className="primary" disabled={!snapshot||op.busy} onClick={download}>{L('Ekspor ZIP','Export ZIP')}</button><label>{L('Pilih backup ZIP atau JSON lama (payload maks. 20 MiB)','Select ZIP or legacy JSON backup (20 MiB payload)')}<input type="file" accept=".zip,.json,application/zip,application/json" disabled={op.busy} onChange={e=>{void pick(e.target.files?.[0]);e.target.value=''}}/></label>{importError&&<ErrorMessage>{L('Backup tidak valid atau versinya tidak didukung. Tidak ada perubahan.','Invalid backup or unsupported version. No changes made.')}</ErrorMessage>}{backup&&<div className="preview"><h3>{L('Preview impor','Import preview')}</h3><p>{backup.profile.nickname} · {backup.entities.length} {L('item','items')} · {backup.transactions.length} {L('transaksi','transactions')} · {backup.targets.length} {L('target','targets')} · {backup.hunter.owned.length} {L('koleksi','collection entries')} · {backup.hunter.builds.length} builds · {backup.activity.tasks.length} tasks</p><p>{L('Akan membuat profil baru; profil lama tetap utuh.','Creates a new profile; existing profiles remain intact.')}</p><div className="actions"><button className="primary" disabled={op.busy} onClick={()=>void op.run(async()=>{await db.importProfile(fileText);setBackup(null);setFileText('');setStatus(L('Backup dipulihkan sebagai profil baru.','Backup restored as a new profile.'))})}>{L('Konfirmasi impor','Confirm import')}</button><button disabled={op.busy} onClick={()=>{setBackup(null);setFileText('')}}>{L('Batal','Cancel')}</button></div></div>}{op.error&&<ErrorMessage/>}{status&&<p role="status" className="positive">{status}</p>}</section></>
}
function Shell({prefs,profiles,snapshot}:{prefs:Preferences;profiles:Profile[];snapshot?:Snapshot}){const L=useL(),fmt=useFormat(),loc=useLocation(),group=groupFor(loc.pathname),op=useBusy(),routeModule=modules.find(m=>m.path===loc.pathname)
  const [searchOpen,setSearchOpen]=useState(false),mainRef=useRef<HTMLElement>(null),previousPath=useRef(loc.pathname),shellRef=useRef<HTMLDivElement>(null)
  useShellInsets(shellRef)
  useEffect(()=>{window.scrollTo(0,0);if(previousPath.current!==loc.pathname){mainRef.current?.focus({preventScroll:true});previousPath.current=loc.pathname}},[loc.pathname])
  useEffect(()=>{const handle=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.altKey&&!e.isComposing&&!e.repeat&&!document.querySelector('dialog[open]')){e.preventDefault();setSearchOpen(true)}};window.addEventListener('keydown',handle);return()=>window.removeEventListener('keydown',handle)},[])
  return <QualityContext.Provider value={prefs.visual_quality??'high'}><div ref={shellRef} className="shell" data-visual-quality={prefs.visual_quality??'high'}>
   {prefs.visual_quality!=='data-saver'&&<WallpaperLayer/>}
   <button type="button" className="skip-content" onClick={()=>{mainRef.current?.focus({preventScroll:true});mainRef.current?.scrollIntoView({block:'start'})}}>{L('Lewati ke konten','Skip to content')}</button>
   <aside className="sidebar">
    <Brand/><small className="brand-note">{L('Aplikasi pendamping tidak resmi','Unofficial companion')}</small>
    <PrimaryNavigation pathname={loc.pathname} L={L}/>
    <ModuleNavigation pathname={loc.pathname} L={L}/>
    <p className="side-note">{L('Data tersimpan di perangkat ini.','Data stays on this device.')}<br/><Link to="/settings">{L('Backup & pengaturan','Backup & settings')}</Link></p>
   </aside>
   <div className="main">
    <header className="app-header">
     <div className="topbar">
      <Brand mobile/><CurrentLocation pathname={loc.pathname} L={L}/>
      <button type="button" className="topbar-search" aria-label={L('Cari di MHO Companion','Search MHO Companion')} onClick={()=>setSearchOpen(true)}><span className="search-symbol" aria-hidden="true"/><span className="topbar-search-label">{L('Cari monster, material, atau alat…','Search monsters, materials, or tools…')}</span><kbd>Ctrl K</kbd></button>
      <div className="profile-switch"><span className="local-dot" aria-hidden="true"/><span>{L('Lokal','Local')}</span>{profiles.length>0?<select aria-label={L('Profil aktif','Active profile')} disabled={op.busy} value={prefs.active_profile_id??''} onChange={e=>{if(e.target.value)void op.run(()=>db.selectProfile(e.target.value))}}><option value="" disabled>{L('Pilih profil','Select profile')}</option>{profiles.map(p=><option key={p.id} value={p.id}>{p.nickname}</option>)}</select>:<Link className="guest-profile-link" to="/hunter/account">{L('Buat profil','Create profile')}</Link>}</div>
     </div>
     <ModuleNavigation pathname={loc.pathname} L={L} mobile/>
    </header>
    {searchOpen&&<Suspense fallback={<p role="status">{L('Memuat pencarian…','Loading search…')}</p>}><GlobalSearch key={snapshot?.profile.id??'guest'} snapshot={snapshot} L={L} fmt={fmt} close={()=>setSearchOpen(false)}/></Suspense>}
    {op.error&&<ErrorMessage/>}
    <main ref={mainRef} tabIndex={-1} className="content" data-group={group} data-art={routeModule?.art} data-route={routeModule?.id??group}><ConnectionNotice L={L}/><UpdateNotice L={L}/><Suspense fallback={<div className="module-loading" role="status"><span className="loading-mark" aria-hidden="true"/>{L('Memuat modul…','Loading module…')}</div>}>
<Routes><Route path="/" element={<DashboardScreen snapshot={snapshot} L={L} fmt={fmt}/>}/><Route path="/hunter" element={<HunterOverview snapshot={snapshot} L={L}/>}/><Route path="/planner" element={<PlannerOverview snapshot={snapshot} L={L}/>}/><Route path="/hunter/account" element={<><ModuleMasthead title={L('Profil Hunter','Hunter profile')} description={L('Progres dan profil pribadi yang tersimpan di perangkat ini.','Your progress and personal profiles stored on this device.')} art="hunter"/>{snapshot&&<ProfileStats key={snapshot.profile.id} state={snapshot.hunter} L={L}/>}<Profiles profiles={profiles} prefs={prefs}/></>}/><Route path="/resources" element={<Resources key={'r-'+snapshot?.profile.id} snapshot={snapshot} L={L} fmt={fmt}/>}/><Route path="/inventory" element={<Resources key={'i-'+snapshot?.profile.id} snapshot={snapshot} L={L} fmt={fmt} inventory/>}/>{([{path:'/hunter/characters',kinds:['character']},{path:'/hunter/weapons',kinds:['weapon']},{path:'/hunter/visage',kinds:['visage','buddy']},{path:'/hunter/equipment',kinds:['equipment']}] as const).map(r=><Route key={r.path} path={r.path} element={snapshot?<CollectionScreen key={r.path+snapshot.profile.id} state={snapshot.hunter} L={L} kinds={[...r.kinds]}/>:<ProfileRequired path={r.path}/>}/>)}<Route path="/hunter/builds" element={snapshot?<BuildScreen key={snapshot.profile.id} state={snapshot.hunter} L={L}/>:<ProfileRequired path="/hunter/builds"/>}/><Route path="/database/wiki" element={<WikiScreen key={snapshot?.profile.id??'guest'} snapshot={snapshot} L={L} fmt={fmt}/>}/><Route path="/database/wiki/:topic" element={<WikiScreen key={snapshot?.profile.id??'guest'} snapshot={snapshot} L={L} fmt={fmt}/>}/><Route path="/database" element={<CatalogScreen key={snapshot?.profile.id??'guest'} L={L} profileId={snapshot?.profile.id} personal={snapshot?.entities} owned={snapshot?.hunter.owned}/>}/><Route path="/planner/upgrades" element={snapshot?<UpgradeScreen key={snapshot.profile.id} L={L} profileId={snapshot.profile.id} entities={snapshot.entities} balances={snapshot.balances} targets={snapshot.targets}/>:<ProfileRequired path="/planner/upgrades"/>}/><Route path="/planner/farming" element={snapshot?<FarmingScreen key={snapshot.profile.id} snapshot={snapshot} L={L}/>:<ProfileRequired path="/planner/farming"/>}/><Route path="/planner/tasks" element={snapshot?<TasksScreen key={snapshot.profile.id} snapshot={snapshot} L={L}/>:<ProfileRequired path="/planner/tasks"/>}/><Route path="/planner/events" element={<EventsScreen key={snapshot?.profile.id??'guest'} snapshot={snapshot} L={L}/>}/><Route path="/planner/shops" element={snapshot?<ShopsScreen key={snapshot.profile.id} snapshot={snapshot} L={L}/>:<ProfileRequired path="/planner/shops"/>}/><Route path="/database/map" element={snapshot?<MapScreen key={snapshot.profile.id} snapshot={snapshot} L={L}/>:<ProfileRequired path="/database/map"/>}/><Route path="/analytics" element={snapshot?<AnalyticsScreen key={snapshot.profile.id} snapshot={snapshot} L={L}/>:<ProfileRequired path="/analytics"/>}/><Route path="/settings" element={<Settings prefs={prefs} snapshot={snapshot}/>}/>{modules.filter(m=>!m.ready).map(m=><Route key={m.id} path={m.path} element={<Pending m={m}/>}/>)}<Route path="*" element={<Empty>{L('Halaman tidak ditemukan.','Page not found.')} <Link to="/">Home</Link></Empty>}/></Routes></Suspense></main></div><PrimaryNavigation pathname={loc.pathname} L={L} mobile/></div></QualityContext.Provider>

}
export function App(){
  const prefs=useLiveQuery(()=>db.preferences.get('device').then(x=>x??defaults),[],undefined)
  const profiles=useLiveQuery(()=>db.profiles.orderBy('created_at').toArray(),[],undefined)
  const pid=prefs?.active_profile_id
  const snapshot=useLiveQuery(()=>pid?db.getSnapshot(pid):Promise.resolve(undefined),[pid],undefined)
  useEffect(()=>{
    const query=window.matchMedia('(prefers-color-scheme: dark)')
    const setTheme=()=>{const selected=prefs?.theme??'dark';const theme=selected==='system'?(query.matches?'dark':'light'):selected;document.documentElement.dataset.theme=theme;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#101D38':'#EAF0FA')}
    setTheme();document.documentElement.lang=prefs?.locale??'id'
    if(prefs?.theme==='system')query.addEventListener('change',setTheme)
    return()=>query.removeEventListener('change',setTheme)
  },[prefs?.theme,prefs?.locale])
  if(!prefs||!profiles)return <div className="fatal"><h1>MHO Companion</h1><p>Memuat data lokal… / Loading local data…</p></div>
  // Ignore stale hook result when switching profile, never render another profile's data.
  const active=snapshot&&snapshot.profile.id===pid?snapshot:undefined
  if(pid&&!active&&profiles.some(p=>p.id===pid))return <div className="fatal"><h1>MHO Companion</h1><p>Memuat profil… / Loading profile…</p></div>
  return <Locale.Provider value={prefs.locale}><Shell prefs={prefs} profiles={profiles} snapshot={active}/></Locale.Provider>
}
