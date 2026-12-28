import {useEffect,useState} from 'react'
import {catalogDiff} from '../src/catalogUpdate'
import {publicBlockers,type CatalogV3} from '../src/studioModel'
import {studioDb,type StudioRevision} from '../src/studioStorage'
type Session={email:string;releaseEnabled:boolean}
type Remote={sha:string;catalog:CatalogV3|null;history:{sha:string;date:string;message:string}[]}
type Previous={sha:string;catalog:CatalogV3|null;baselinePreview?:{fromSha:string;version:string;diff:ReturnType<typeof catalogDiff>}|null}
async function api(path:string,body?:unknown){
 const r=await fetch('/api/'+path,{cache:'no-store',credentials:'same-origin',...(body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})})
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Admin online belum terhubung.')
 const data=await r.json();if(!r.ok)throw Error(data.error??'Permintaan gagal');return data
}
export function RevisionPanel({revision,busy,restore}:{revision:number;busy:boolean;restore:(value:StudioRevision)=>Promise<void>}){
 const [rows,setRows]=useState<StudioRevision[]>([]),[error,setError]=useState('')
 useEffect(()=>{let alive=true;studioDb.history().then(v=>{if(alive)setRows(v)}).catch(()=>{if(alive)setError('Riwayat belum bisa dibaca.')});return()=>{alive=false}},[revision])
 return <section className="panel"><h2>Riwayat draft lokal</h2><p>5 versi sebelumnya disimpan otomatis. Pulihkan sebagai revisi baru; ekspor JSON untuk cadangan di luar browser.</p>{error&&<p role="alert">{error}</p>}{rows.length===0?<p className="muted">Belum ada revisi sebelumnya.</p>:rows.map(r=><article className="record" key={r.revision}><div><strong>Revisi {r.revision} · {r.catalog.dataset_version}</strong><small>{r.catalog.entities.length} entri · {new Date(r.saved_at).toLocaleString()}</small></div><button disabled={busy} onClick={()=>{if(window.confirm('Pulihkan revisi '+r.revision+' sebagai draft baru?'))void restore(r)}}>Pulihkan draft</button></article>)}</section>
}
export function ReleasePanel({catalog,version,loadDraft}:{catalog:CatalogV3;version:string;loadDraft:(c:CatalogV3)=>Promise<void>}){
 const [session,setSession]=useState<Session|null>(null),[remote,setRemote]=useState<Remote|null>(null),[previous,setPrevious]=useState<Previous|null>(null),[previousRef,setPreviousRef]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[error,setError]=useState(''),[ack,setAck]=useState(false)
 const candidate={...catalog,dataset_version:version.trim()}
 const blockers=publicBlockers(candidate)
 const next=previousRef?previous?.catalog:candidate
 const restoreBaseline=!!previousRef&&!!previous&&previous.catalog===null
 const baselinePreview=restoreBaseline&&remote&&previous.baselinePreview?.fromSha===remote.sha?previous.baselinePreview:null
 const diff=restoreBaseline?baselinePreview?.diff??null:remote&&next?catalogDiff(remote.catalog,next):null
 const removed=diff&&[diff.entities,diff.sources,diff.relations,diff.templates,diff.events].some(d=>d.removed)
 const canPublish=!!session?.releaseEnabled&&!!remote&&!!next&&!!diff&&!blockers.length&&!previousRef&&!!version.trim()&&!removed&&!diff.kindChanges.length
 const canRollback=!!session?.releaseEnabled&&!!remote&&!!previousRef&&!!diff&&!diff.kindChanges.length&&(restoreBaseline?!!remote.catalog&&!!baselinePreview:!!previous?.catalog)
 async function run(fn:()=>Promise<void>){if(busy)return;setBusy(true);setError('');setNotice('');try{await fn()}catch(e){setError(e instanceof Error?e.message:'Permintaan gagal')}finally{setBusy(false);setAck(false)}}
 async function connect(){setSession(null);setRemote(null);setPrevious(null);setPreviousRef('');const s=await api('session') as Session;setSession(s);const r=await api('release') as Remote;setRemote(r)}
 async function publish(){
  if(!ack||!(canPublish||canRollback)||!remote)return
  if(!window.confirm(restoreBaseline?'Kembali ke referensi bawaan? Seluruh override katalog admin akan dilepas melalui commit baru; profil pemain tidak berubah.':previousRef?'Kembalikan versi lama melalui commit baru?':'Simpan rilis katalog ke branch data-release?'))return
  await run(async()=>{
   const result=await api('release',{confirm:restoreBaseline?'RESTORE_BASELINE':'PUBLISH',expectedSha:remote.sha,...(previousRef?{rollbackSha:previousRef}:{catalog:candidate})})
   setNotice('Commit rilis tersimpan: '+String(result.commit)+'. Status website berbeda; tunggu hasil build/deployment yang telah diotorisasi.')
   setRemote(null);setPrevious(null);setPreviousRef('')
  })
 }
 return <section className="panel"><h2>Rilis website</h2><p>Admin online menggunakan login Cloudflare Access. Data disimpan lewat GitHub di cabang <code>data-release</code>; tidak otomatis membuktikan website telah diperbarui. Mode lokal tetap bisa digunakan tanpa login.</p><div className="actions"><button disabled={busy} onClick={()=>void run(connect)}>Periksa koneksi admin</button></div>
 {session&&<p className="success">Login: {session.email} · {session.releaseEnabled?'Izin menulis aktif':'Publikasi terkunci'}</p>}{error&&<p role="alert" className="alert">{error}</p>}{notice&&<p role="status" className="success">{notice}</p>}
 {blockers.length>0&&<p className="muted">Draft belum layak publikasi: {blockers.join(' · ')}. Jangan mengubah status tanpa bukti.</p>}
 {remote&&<><div className="preview"><h3>Rilis tersimpan: {remote.catalog?.dataset_version??'Belum ada rilis admin'}</h3>{remote.catalog&&<button disabled={busy} onClick={()=>{if(window.confirm('Muat rilis ini sebagai draft baru? Draft lama dicadangkan.'))void run(()=>loadDraft(remote.catalog!))}}>Muat rilis ke draft</button>}<p>Versi draft: {version||'Belum diisi'}</p></div>
 <label>Pilih aksi<select value={previousRef} disabled={busy} onChange={e=>{const sha=e.target.value;setPreviousRef(sha);setPrevious(null);setAck(false);if(sha)void run(async()=>setPrevious(await api('history?sha='+encodeURIComponent(sha)) as Previous))}}><option value="">Rilis draft saat ini</option>{remote.history.map(r=><option key={r.sha} value={r.sha}>{r.date.slice(0,10)} · {r.message} · {r.sha.slice(0,7)}</option>)}</select></label>
 {previousRef&&previous?.catalog&&<p>Pulihkan: {previous.catalog.dataset_version}</p>}
 {restoreBaseline&&<><p className="alert">Kembali ke referensi bawaan{baselinePreview?' · '+baselinePreview.version:''}: seluruh override katalog admin dilepas (bukan penghapusan profil atau saldo pemain). Referensi bawaan tetap kandidat, bukan katalog yang diverifikasi.</p>{!baselinePreview&&<p className="muted">Tidak ada rilis admin atau preview sudah kedaluwarsa. Periksa koneksi lagi.</p>}</>}
 {diff&&<div className="preview"><h3>Preview perubahan</h3>{([['Entri',diff.entities],['Sumber',diff.sources],['Relasi',diff.relations],['Upgrade',diff.templates],['Event',diff.events]] as const).map(([label,d])=><p key={label}>{label}: +{d.added} · diubah {d.changed} · dihapus {d.removed}</p>)}{removed&&!previousRef&&<p className="alert">Penghapusan diblokir pada publikasi biasa.</p>}{diff.kindChanges.length>0&&<p className="alert">Kategori ID lama berubah; rilis diblokir.</p>}</div>}
 <label className="check"><input type="checkbox" checked={ack} disabled={busy||!(canPublish||canRollback)} onChange={e=>setAck(e.target.checked)}/>Saya sudah memeriksa bukti, hak distribusi, dan preview; setuju menyimpan rilis.</label><button className="primary" disabled={busy||!ack||!(canPublish||canRollback)} onClick={()=>void publish()}>{restoreBaseline?'Pulihkan referensi bawaan':previousRef?'Rollback rilis':'Publish katalog'}</button>
 </>}
 </section>
}
