import {OfflinePackPanel} from './OfflinePackPanel'
import {useEffect,useRef,useState} from 'react'
type L=(id:string,en:string)=>string
type Health={persistent:boolean|null;usage:number|null;quota:number|null;controlled:boolean;standalone:boolean}
const initial:Health={persistent:null,usage:null,quota:null,controlled:false,standalone:false}
export function StorageHealth({L}:{L:L}){
  const [health,setHealth]=useState<Health>(initial),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),guard=useRef(false),generation=useRef(0)
  async function read(){
    const token=++generation.current
    let persistent:boolean|null=null,usage:number|null=null,quota:number|null=null
    try{if(navigator.storage?.persisted)persistent=await navigator.storage.persisted()}catch{}
    try{if(navigator.storage?.estimate){const e=await navigator.storage.estimate();usage=e.usage??null;quota=e.quota??null}}catch{}
    if(token===generation.current)setHealth({persistent,usage,quota,controlled:!!navigator.serviceWorker?.controller,standalone:window.matchMedia('(display-mode: standalone)').matches})
  }
  useEffect(()=>{
    void read()
    const sw=navigator.serviceWorker
    const onChange=()=>void read()
    sw?.addEventListener('controllerchange',onChange)
    window.addEventListener('focus',onChange)
    return()=>{generation.current++;sw?.removeEventListener('controllerchange',onChange);window.removeEventListener('focus',onChange)}
  },[])
  async function request(){
    if(guard.current||!navigator.storage?.persist)return
    guard.current=true;setBusy(true);setMessage('')
    try{
      const granted=await navigator.storage.persist()
      setMessage(granted?L('Browser memberikan izin penyimpanan persisten. Tetap simpan backup.','Browser granted persistent storage. Keep backups anyway.'):L('Browser tidak memberikan izin. Data tetap lokal; buat backup rutin.','Browser did not grant persistence. Data stays local; back up regularly.'))
      await read()
    }catch{setMessage(L('Permintaan tidak berhasil.','Request failed.'))}finally{guard.current=false;setBusy(false)}
  }
  async function checkUpdate(){
    if(guard.current||!navigator.serviceWorker)return
    guard.current=true;setBusy(true);setMessage('')
    try{
      const reg=await navigator.serviceWorker.getRegistration()
      if(!reg){setMessage(L('Service worker belum terdaftar. Buka ulang aplikasi.','Service worker is not registered. Reopen the app.'));return}
      await reg.update()
      setMessage(reg.waiting?L('Pembaruan siap. Simpan pekerjaan, tutup semua tab MHO Companion, lalu buka kembali.','Update ready. Save your work, close all MHO Companion tabs, then reopen.'):L('Pemeriksaan selesai. Jika ada versi baru, tunggu hingga siap sebelum menutup tab.','Check finished. If a new version exists, wait until it is ready before closing tabs.'))
    }catch{setMessage(L('Pemeriksaan pembaruan gagal. Pastikan launcher aktif.','Update check failed. Make sure the launcher is running.'))}finally{guard.current=false;setBusy(false)}
  }
  return <><section className="panel"><div className="spread"><h2>{L('Status aplikasi & penyimpanan','App & storage status')}</h2><small>Personal Alpha · Phase 8.3</small></div>
    <div className="health-grid">
      <div><small>{L('Mode aplikasi','App mode')}</small><strong>{health.standalone?L('Standalone','Standalone'):L('Browser','Browser')}</strong></div>
      <div><small>Service worker</small><strong>{health.controlled?L('Mengontrol halaman','Controlling page'):L('Belum mengontrol','Not controlling')}</strong></div>
      <div><small>{L('Penyimpanan persisten','Persistent storage')}</small><strong>{health.persistent===null?L('Tidak diketahui','Unknown'):health.persistent?L('Diizinkan','Granted'):L('Belum diizinkan','Not granted')}</strong></div>
      <div><small>{L('Penggunaan origin (perkiraan)','Origin usage (estimate)')}</small><strong>{health.usage===null?'—':(health.usage/1024/1024).toFixed(1)+' MiB'}</strong></div>
    </div>
    <p className="muted">{L('Service worker yang aktif tidak membuktikan semua fitur berjalan offline. Uji tanpa internet sebelum mengandalkan aplikasi. Penyimpanan persisten mengurangi risiko penghapusan otomatis, bukan pengganti backup.','An active service worker does not prove every feature works offline. Test without internet before relying on the app. Persistence reduces eviction risk, not a substitute for backup.')}</p>
    <div className="actions"><button disabled={busy||health.persistent===true||!navigator.storage?.persist} onClick={()=>void request()}>{L('Minta penyimpanan persisten','Request persistent storage')}</button><button disabled={busy} onClick={()=>void read()}>{L('Periksa ulang','Refresh status')}</button><button disabled={busy||!navigator.serviceWorker} onClick={()=>void checkUpdate()}>{L('Periksa pembaruan','Check for update')}</button></div>
    {message&&<p role="status">{message}</p>}
    <p>{L('Jika browser menyediakan opsi instalasi aplikasi, kamu dapat menambahkannya ke layar utama setelah pengujian PWA.','If your browser offers app installation, add it to the home screen after PWA testing.')}</p>
  </section><OfflinePackPanel L={L}/></>
}
