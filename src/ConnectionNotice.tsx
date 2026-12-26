import {useEffect,useState} from 'react'
import type {Lang} from './collectionPresentation'

export function ConnectionNotice({L}:{L:Lang}){
 const [offline,setOffline]=useState(false)
 useEffect(()=>{
  const check=()=>setOffline(navigator.onLine===false)
  check();window.addEventListener('online',check);window.addEventListener('offline',check)
  return()=>{window.removeEventListener('online',check);window.removeEventListener('offline',check)}
 },[])
 return offline?<div className="banner" role="status"><strong>{L('Offline','Offline')}</strong><span className="grow">{L('Browser melaporkan tidak ada koneksi. Data lokal tetap tersedia jika sudah tersimpan; pengumuman atau event mungkin tidak terbaru.','The browser reports no connection. Previously saved local data remains available; notices or events may be outdated.')}</span></div>:null
}
