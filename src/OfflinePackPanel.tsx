import {useEffect,useState} from 'react'
import {readPack,hasPack,downloadPack,removePack,type WallpaperPack} from './offlinePack'
import {useBusy,LocalError} from './LocalUI'
import type {Lang} from './collectionPresentation'
export function OfflinePackPanel({L}:{L:Lang}){
 const [pack,setPack]=useState<WallpaperPack>(),[installed,setInstalled]=useState<boolean>(),[unavailable,setUnavailable]=useState(false),op=useBusy()
 const supported=typeof caches!=='undefined'&&typeof crypto!=='undefined'&&!!crypto.subtle
 useEffect(()=>{let alive=true;if(supported)void readPack().then(async p=>{const value=await hasPack(p);if(alive){setPack(p);setInstalled(value)}}).catch(()=>{if(alive)setUnavailable(true)});return()=>{alive=false}},[supported])
 return <section className="panel"><h2>{L('Paket offline opsional','Optional offline pack')}</h2>
 <p>{L('Wallpaper Wilderness dapat disimpan terpisah untuk offline. Data, kalkulator dan inventaris tidak ikut dihapus. Jika paket tidak ada saat offline, aplikasi tetap dapat digunakan tanpa wallpaper.','Wilderness wallpaper can be stored separately for offline use. Data, calculators and inventory are not removed. Without the pack offline, the app remains usable without wallpaper.')}</p>
 {!supported||unavailable?<small>{L('Paket belum tersedia di browser/build ini.','Pack is unavailable in this browser/build.')}</small>:!pack?<small>{L('Memeriksa paket…','Checking pack…')}</small>:<>
 <div className="spread"><strong>Wilderness · {Math.ceil(pack.bytes/1024)} KiB</strong><span className="chip">{installed?L('Tersimpan','Cached'):L('Belum disimpan','Not cached')}</span></div>
 <div className="actions"><button type="button" disabled={op.busy||installed} onClick={()=>void op.run(async()=>{await downloadPack(pack);setInstalled(await hasPack(pack))})}>{L('Unduh paket','Download pack')}</button><button type="button" disabled={op.busy||!installed} onClick={()=>void op.run(async()=>{await removePack(pack);setInstalled(await hasPack(pack))})}>{L('Hapus paket','Remove pack')}</button></div>
 <small>{L('Ukuran file mentah; cache HTTP browser dan cache versi aplikasi lama dikelola terpisah.','Raw file size; browser HTTP cache and older app-version caches are separate.')}</small>
 </>}{op.error&&<LocalError L={L}>{L('Operasi paket gagal. Data profil tidak berubah.','Pack operation failed. Profile data is unchanged.')}</LocalError>}</section>
}
