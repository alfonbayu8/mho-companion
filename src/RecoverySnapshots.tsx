import {useState} from 'react'
import {useLiveQuery} from 'dexie-react-hooks'
import {db,type Profile} from './storage'
import {LocalError,useBusy} from './LocalUI'
import type {Lang} from './dashboard'
export function RecoverySnapshots({profile,L}:{profile?:Profile;L:Lang}){
 const rows=useLiveQuery(()=>db.recovery.orderBy('created_at').reverse().toArray(),[],undefined)
 const op=useBusy(),[confirm,setConfirm]=useState<{id:string;action:'restore'|'delete'}>(),[notice,setNotice]=useState('')
 const act=async()=>{if(!confirm)return;const selected=confirm;setNotice('')
  if(selected.action==='restore'){await db.restoreRecovery(selected.id);setNotice(L('Checkpoint dipulihkan sebagai profil baru.','Checkpoint restored as a new profile.'))}
  else {await db.deleteRecovery(selected.id);setNotice(L('Checkpoint dihapus.','Checkpoint deleted.'))}
  setConfirm(undefined)
 }
 return <section className="panel"><h2>{L('Checkpoint pemulihan lokal','Local recovery checkpoints')}</h2>
 <p>{L('Simpan hingga tiga checkpoint profil di browser ini. Pulihkan sebagai profil baru, tanpa menimpa data yang ada. Checkpoint ikut hilang jika penyimpanan browser dihapus; tetap ekspor ZIP terpisah.','Keep up to three profile checkpoints in this browser. Restore as a new profile, never overwrite existing data. Browser storage deletion also removes checkpoints; keep a separate ZIP export.')}</p>
 <button disabled={!profile||!rows||rows.length>=3||op.busy} onClick={()=>profile&&void op.run(async()=>{await db.createRecovery(profile.id);setNotice(L('Checkpoint disimpan.','Checkpoint saved.'))})}>{L('Simpan checkpoint profil aktif','Save active profile checkpoint')}</button>
 {rows?.map(row=><div key={row.id} className="spread"><div><strong>{row.nickname}</strong><p className="muted">{new Date(row.created_at).toLocaleString()} · {(row.bytes/1024).toFixed(1)} KiB</p></div><div className="actions"><button disabled={op.busy} onClick={()=>setConfirm({id:row.id,action:'restore'})}>{L('Pulihkan','Restore')}</button><button disabled={op.busy} onClick={()=>setConfirm({id:row.id,action:'delete'})}>{L('Hapus checkpoint','Delete checkpoint')}</button></div></div>)}
 {confirm&&<div className="preview"><p>{confirm.action==='restore'?L('Buat profil baru dari checkpoint ini? Profil lama tetap utuh.','Create a new profile from this checkpoint? Old profiles stay intact.'):L('Hapus hanya checkpoint ini? Profil asli tidak berubah.','Delete only this checkpoint? Original profiles are unchanged.')}</p><div className="actions"><button className="primary" disabled={op.busy} onClick={()=>void op.run(act)}>{L('Konfirmasi','Confirm')}</button><button disabled={op.busy} onClick={()=>setConfirm(undefined)}>{L('Batal','Cancel')}</button></div></div>}
 {op.error&&<LocalError L={L}/>} {notice&&<p role="status">{notice}</p>}</section>
}
