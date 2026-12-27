import {useEffect,useState,type CSSProperties} from 'react'
import {useLiveQuery} from 'dexie-react-hooks'
import {defaultAppearance,DEFAULT_WALLPAPER,opacity,wallpaperDb,type Appearance} from './wallpaper'

export function useAppearance(){
  return useLiveQuery(()=>wallpaperDb.getAppearance().catch(()=>defaultAppearance),[],undefined)
}
export function wallpaperStyle(appearance:Appearance):CSSProperties{
  return {'--wallpaper-dark':opacity[appearance.strength].dark,'--wallpaper-light':opacity[appearance.strength].light} as CSSProperties
}
export function useWallpaperSource(appearance?:Appearance){
  const blob=appearance?.mode==='custom'?appearance.image:undefined
  const [local,setLocal]=useState<{blob:Blob;url:string}>()
  useEffect(()=>{
    if(!blob){setLocal(undefined);return}
    const url=URL.createObjectURL(blob);setLocal({blob,url})
    return()=>URL.revokeObjectURL(url)
  },[blob])
  if(!appearance||appearance.mode==='none')return undefined
  return appearance.mode==='wilderness'?DEFAULT_WALLPAPER:local&&local.blob===blob?local.url:undefined
}
export function WallpaperLayer(){
  const appearance=useAppearance(),src=useWallpaperSource(appearance)
  return src&&appearance?<div className="wallpaper-layer" aria-hidden="true" style={wallpaperStyle(appearance)}><img key={src} src={src} alt="" decoding="async" onError={e=>{e.currentTarget.style.visibility='hidden'}}/></div>:null
}
