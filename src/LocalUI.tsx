import {useEffect,useRef,useState,type ReactNode} from 'react'
import type {Lang} from './collectionPresentation'
export function useBusy(){
  const guard=useRef(false),[busy,setBusy]=useState(false),[error,setError]=useState(false)
  const run=async(fn:()=>Promise<void>)=>{if(guard.current)return;guard.current=true;setBusy(true);setError(false);try{await fn()}catch(e){console.warn('MHO Companion local operation failed');setError(true)}finally{guard.current=false;setBusy(false)}}
  return {busy,error,run}
}
export function LocalError({children,L}:{children?:ReactNode;L:Lang}){return <p className="error" role="alert">{children??L('Perubahan belum tersimpan. Periksa data, ruang penyimpanan, dan coba lagi.','Change not saved. Check the data and available storage, then retry.')}</p>}
export function LocalModal({title,close,children,L,className}:{title:string;close:()=>void;children:ReactNode;L:Lang;className?:string}){
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const el=ref.current;el?.showModal();return()=>el?.close()},[])
  return <dialog ref={ref} className={className} onCancel={e=>{e.preventDefault();close()}} aria-label={title}><div className="spread dialog-head"><h2>{title}</h2><button type="button" className="icon-btn" aria-label={L('Tutup','Close')} onClick={close}>×</button></div>{children}</dialog>
}
