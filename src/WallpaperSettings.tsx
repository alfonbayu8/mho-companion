import {useState} from 'react'
import type {Lang} from './collectionPresentation'
import {useBusy,LocalError} from './LocalUI'
import {useAppearance,useWallpaperSource,wallpaperStyle} from './WallpaperLayer'
import {prepareWallpaper,wallpaperDb,type WallpaperMode,type WallpaperStrength} from './wallpaper'

export function WallpaperSettings({L}:{L:Lang}){
  const appearance=useAppearance(),src=useWallpaperSource(appearance),op=useBusy(),[notice,setNotice]=useState('')
  const save=async(action:()=>Promise<void>,message:string)=>{
    setNotice('')
    await op.run(async()=>{await action();setNotice(message)})
  }
  if(!appearance)return <section className="panel"><h2>Wallpaper</h2><p className="muted">{L('Memuat tampilan…','Loading appearance…')}</p></section>
  return <section className="panel wallpaper-settings">
    <h2>Wallpaper</h2>
    <div className="wallpaper-preview" style={wallpaperStyle(appearance)}>
      {src&&<img key={src} src={src} alt="" aria-hidden="true" decoding="async" onError={e=>{e.currentTarget.style.visibility='hidden'}}/>}
      <div className="wallpaper-preview-content">
        <h3>{L('Pratinjau tampilan','Appearance preview')}</h3>
        <p className="muted">{L('Informasi tetap terbaca','Information stays readable')}</p>
        <div className="wallpaper-mini-card"><span>{L('Contoh kartu','Example card')}</span><strong>12,345</strong></div>
      </div>
    </div>
    <label>{L('Sumber gambar','Image source')}
      <select value={appearance.mode} disabled={op.busy} onChange={e=>{const mode=e.target.value as WallpaperMode;void save(()=>wallpaperDb.setMode(mode),L('Wallpaper disimpan.','Wallpaper saved.'))}}>
        <option value="wilderness">{L('Wilderness — bawaan','Wilderness — built-in')}</option>
        <option value="custom" disabled={!appearance.image}>{L('Screenshot sendiri','Your own screenshot')}</option>
        <option value="none">{L('Tanpa wallpaper','No wallpaper')}</option>
      </select>
    </label>
    <label>{L('Intensitas wallpaper','Wallpaper intensity')}
      <select value={appearance.strength} disabled={op.busy||appearance.mode==='none'} onChange={e=>{const strength=e.target.value as WallpaperStrength;void save(()=>wallpaperDb.setStrength(strength),L('Intensitas disimpan.','Intensity saved.'))}}>
        <option value="soft">{L('Halus','Soft')}</option><option value="balanced">{L('Seimbang','Balanced')}</option><option value="vivid">{L('Lebih terlihat','More visible')}</option>
      </select>
    </label>
    <label>{L('Pilih screenshot dari perangkat','Choose a screenshot from this device')}
      <input type="file" accept="image/png,image/jpeg,image/webp" disabled={op.busy} onChange={e=>{const file=e.currentTarget.files?.[0];e.currentTarget.value='';if(file)void save(async()=>{await wallpaperDb.setImage(await prepareWallpaper(file))},L('Screenshot disimpan di perangkat.','Screenshot saved on this device.'))}}/>
    </label>
    <p className="muted">{L('PNG, JPG, atau WebP (maks. 10 MB). Gambar tidak diunggah dan tidak termasuk backup profil.','PNG, JPG or WebP (max. 10 MB). Images are not uploaded or included in profile backups.')}</p>
    {appearance.image&&<button disabled={op.busy} onClick={()=>void save(()=>wallpaperDb.removeImage(),L('Screenshot dihapus.','Screenshot removed.'))}>{L('Hapus screenshot tersimpan','Remove saved screenshot')}</button>}
    {op.error?<LocalError L={L}>{L('Wallpaper belum tersimpan. Pastikan gambar valid, ukurannya sesuai, dan penyimpanan tersedia.','Wallpaper not saved. Check image format, size and available storage.')}</LocalError>:<p className="muted" role="status">{op.busy?L('Menyimpan…','Saving…'):notice}</p>}
  </section>
}
