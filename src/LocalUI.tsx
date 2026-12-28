import {useEffect,useId,useRef,useState,type ReactNode} from 'react'
import {shouldCloseOnEscape,shouldRestoreDialogFocus} from './uxAccessibility'
import type {Lang} from './collectionPresentation'
export function useBusy(){
  const guard=useRef(false),[busy,setBusy]=useState(false),[error,setError]=useState(false)
  const run=async(fn:()=>Promise<void>)=>{if(guard.current)return;guard.current=true;setBusy(true);setError(false);try{await fn()}catch(e){console.warn('MHO Companion local operation failed');setError(true)}finally{guard.current=false;setBusy(false)}}
  return {busy,error,run}
}
export function LocalError({children,L}:{children?:ReactNode;L:Lang}){return <p className="error" role="alert">{children??L('Perubahan belum tersimpan. Periksa data, ruang penyimpanan, dan coba lagi.','Change not saved. Check the data and available storage, then retry.')}</p>}
export function LocalModal({title,close,children,L,className}:{title:string;close:()=>void;children:ReactNode;L:Lang;className?:string}){
  const ref=useRef<HTMLDialogElement>(null),heading=useId()
  useEffect(()=>{
    const el=ref.current;if(!el)return
    const opener=document.activeElement instanceof HTMLElement?document.activeElement:null,location=window.location.href
    if(!el.open)el.showModal()
    return()=>{
      if(el.open)el.close()
      // Native dialog usually restores focus. Only supply a fallback when
      // the document has not moved it elsewhere; never override a new route.
      requestAnimationFrame(()=>{
        const active=document.activeElement,other=document.querySelector('dialog[open]')
        if(shouldRestoreDialogFocus({sameLocation:window.location.href===location,dialogReopened:el.open,
          otherModalBlocks:!!other&&(!opener||!other.contains(opener)),
          focusIsUnclaimed:!active||active===document.body||active===document.documentElement||el.contains(active),
          openerUsable:!!opener&&opener.isConnected&&opener.getClientRects().length>0&&!opener.matches(':disabled')}))opener?.focus({preventScroll:true})
      })
    }
  },[])
  return <dialog ref={ref} className={className} onKeyDown={e=>{if(shouldCloseOnEscape(e.nativeEvent)){e.preventDefault();e.stopPropagation();close()}}} onCancel={e=>{e.preventDefault();close()}} aria-labelledby={heading}><div className="spread dialog-head"><h2 id={heading}>{title}</h2><button type="button" className="icon-btn" aria-label={L('Tutup','Close')} onClick={close}>×</button></div>{children}</dialog>
}
