import {useRef,useState} from 'react'
import {useLiveQuery} from 'dexie-react-hooks'
import {db,defaults,parseWorkspaceBackup,MAX_WORKSPACE_BACKUP,type WorkspaceBackup as Bundle} from './storage'
import {LocalError,useBusy} from './LocalUI'
import {downloadBackupArchive,readBackupFile} from './backupArchive'
import type {Lang} from './collectionPresentation'

export function downloadJson(raw:string,filename:string){
  const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a')
  a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
export function WorkspaceBackup({L}:{L:Lang}){
  const op=useBusy(),counts=useLiveQuery(async()=>({profiles:await db.profiles.count(),catalog:!!await db.catalog.get('active')}),[],undefined)
  const prefs=useLiveQuery(()=>db.preferences.get('device').then(p=>p??defaults),[],undefined)
  const [includeCatalog,setIncludeCatalog]=useState(false)
  const [bundle,setBundle]=useState<Bundle|null>(null),[raw,setRaw]=useState(''),[restoreCatalog,setRestoreCatalog]=useState(true),[invalid,setInvalid]=useState(false),[notice,setNotice]=useState(''),[reading,setReading]=useState(false),token=useRef(0)
  async function pick(file?:File){
    const id=++token.current;setBundle(null);setRaw('');setInvalid(false);setNotice('');setReading(!!file)
    if(!file)return
    try{const txt=await readBackupFile(file,'workspace',MAX_WORKSPACE_BACKUP),parsed=parseWorkspaceBackup(txt);if(id===token.current){setBundle(parsed);setRaw(txt);setRestoreCatalog(true)}}catch{if(id===token.current)setInvalid(true)}finally{if(id===token.current)setReading(false)}
  }
  const download=()=>void op.run(async()=>{await downloadBackupArchive(await db.exportWorkspace(includeCatalog),'workspace',MAX_WORKSPACE_BACKUP);await db.setPreferences({last_workspace_export:new Date().toISOString()});setNotice(L('File backup ZIP dibuat.','ZIP backup file created.'))})
  return <section className="panel workspace-backup"><div className="spread"><div><h2>{L('Backup seluruh data game','Back up all game data')}</h2><small>{counts?counts.profiles+' '+L('profil','profiles')+' · '+(counts.catalog?L('Katalog lokal tersedia','Local catalog available'):L('Tanpa katalog','No catalog')):L('Memeriksa data…','Checking data…')}</small></div><img className="art" src="/art/archive-cover.webp" alt=""/></div>
    <p>{L('Satu arsip ZIP untuk semua profil, saldo, riwayat, planner, koleksi dan aktivitas. Katalog lokal bersifat opsional; tema, screenshot wallpaper dan cache tidak termasuk. ZIP bukan enkripsi; simpan file secara pribadi.','One ZIP for all profiles, balances, history, planners, collections and activities. Local catalog is optional; theme, wallpaper screenshot and cache are excluded. ZIP is not encryption; keep this file private.')}</p>
    <label>{L('Pengingat backup','Backup reminder')}<select value={prefs?.backup_reminder??'weekly'} disabled={op.busy||!prefs} onChange={e=>void op.run(()=>db.setPreferences({backup_reminder:e.target.value as 'daily'|'weekly'|'monthly'|'off'}))}><option value="daily">{L('Harian','Daily')}</option><option value="weekly">{L('Mingguan','Weekly')}</option><option value="monthly">{L('Bulanan','Monthly')}</option><option value="off">{L('Mati','Off')}</option></select></label>
    {prefs?.last_workspace_export&&<small>{L('Ekspor terakhir dimulai','Last export initiated')}: {new Date(prefs.last_workspace_export).toLocaleString()} · {L('Pastikan file benar-benar tersimpan di luar browser.','Verify the file was actually saved outside the browser.')}</small>}
    {counts?.catalog&&<label className="check-label"><input type="checkbox" checked={includeCatalog} onChange={e=>setIncludeCatalog(e.target.checked)}/>{L('Sertakan katalog lokal','Include local catalog')}</label>}<button type="button" className="primary" disabled={op.busy||reading||!counts||(!includeCatalog&&!counts.profiles)||(!counts.catalog&&!counts.profiles)} onClick={download}>{L('Ekspor ZIP seluruh data','Export all game data ZIP')}</button>
    <label>{L('Pulihkan ZIP atau JSON lama (payload maks. 50 MiB)','Restore ZIP or legacy JSON (50 MiB payload cap)')}<input type="file" accept=".zip,.json,application/zip,application/json" disabled={op.busy} onChange={e=>{void pick(e.currentTarget.files?.[0]);e.currentTarget.value=''}}/></label>
    {reading&&<p role="status">{L('Memeriksa file…','Checking file…')}</p>}{invalid&&<LocalError L={L}>{L('File backup seluruh data tidak valid. Tidak ada perubahan.','Invalid all-game-data backup. No changes made.')}</LocalError>}
    {bundle&&<div className="preview"><h3>{L('Tinjau pemulihan','Review restore')}</h3><p>{bundle.profiles.length} {L('profil baru','new profiles')} · {bundle.profiles.reduce((n,p)=>n+p.entities.length,0)} {L('resource','resources')}</p><p>{L('Setiap profil dibuat sebagai salinan baru; profil yang sudah ada tidak ditimpa. Katalog hanya dipulihkan jika perangkat belum memiliki katalog.','Every profile is created as a new copy; existing profiles are not overwritten. Catalog is restored only if the device has no catalog.')}</p>{bundle.catalog&&<label className="check-label"><input type="checkbox" checked={restoreCatalog&&!counts?.catalog} disabled={op.busy||!!counts?.catalog} onChange={e=>setRestoreCatalog(e.target.checked)}/>{L('Pulihkan katalog','Restore catalog')}: {bundle.catalog.dataset_version}{counts?.catalog?' · '+L('katalog aktif dipertahankan','existing catalog retained'):''}</label>}<div className="actions"><button type="button" className="primary" disabled={op.busy||reading||!counts||(!bundle.profiles.length&&(!bundle.catalog||!restoreCatalog||counts.catalog))} onClick={()=>void op.run(async()=>{const r=await db.importWorkspace(raw,restoreCatalog);setBundle(null);setRaw('');setNotice(L(r.profiles+' profil baru dipulihkan. '+(r.catalogRestored?'Katalog dipulihkan.':r.catalogSkipped?'Katalog tidak ditimpa.':''),r.profiles+' new profiles restored. '+(r.catalogRestored?'Catalog restored.':r.catalogSkipped?'Catalog not overwritten.':'')))})}>{L('Konfirmasi pemulihan','Confirm restore')}</button><button type="button" disabled={op.busy} onClick={()=>{setBundle(null);setRaw('')}}>{L('Batal','Cancel')}</button></div></div>}
    {op.error&&<LocalError L={L}>{L('Operasi gagal. File mungkin terlalu besar, profil melebihi batas, atau penyimpanan tidak cukup.','Operation failed. File may exceed limits, profile count may exceed the limit, or storage may be full.')}</LocalError>}{notice&&<p role="status" className="positive">{notice}</p>}
  </section>
}
