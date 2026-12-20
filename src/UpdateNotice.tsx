import {useEffect,useState} from 'react'
import type {Lang} from './collectionPresentation'

// A waiting worker never takes over an editor. The user closes old tabs naturally.
export function UpdateNotice({L}:{L:Lang}){
  const [waiting,setWaiting]=useState(false)
  useEffect(()=>{
    const sw=navigator.serviceWorker
    if(!sw)return
    let disposed=false,registration:ServiceWorkerRegistration|undefined,worker:ServiceWorker|null=null
    const state=()=>{if(!disposed)setWaiting(!!registration?.waiting&&!!sw.controller)}
    const observeWorker=()=>{worker?.removeEventListener('statechange',state);worker=registration?.installing??null;worker?.addEventListener('statechange',state);state()}
    const attach=(reg:ServiceWorkerRegistration|undefined)=>{
      if(disposed)return
      if(registration!==reg){registration?.removeEventListener('updatefound',observeWorker);registration=reg;registration?.addEventListener('updatefound',observeWorker)}
      observeWorker()
    }
    const refresh=()=>{void sw.getRegistration().then(attach).catch(()=>{})}
    refresh();void sw.ready.then(attach).catch(()=>{})
    sw.addEventListener('controllerchange',refresh);window.addEventListener('focus',refresh)
    return()=>{disposed=true;registration?.removeEventListener('updatefound',observeWorker);worker?.removeEventListener('statechange',state);sw.removeEventListener('controllerchange',refresh);window.removeEventListener('focus',refresh)}
  },[])
  return waiting?<div className="banner update-notice" role="status"><strong>{L('Pembaruan MHO Companion siap','MHO Companion update is ready')}</strong><p>{L('Simpan pekerjaan, lalu tutup semua tab MHO Companion dan buka kembali. Jangan hapus data situs.','Save your work, then close all MHO Companion tabs and reopen. Do not clear site data.')}</p></div>:null
}
