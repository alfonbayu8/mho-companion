import {useEffect,useId,useRef,useState,type ReactNode} from 'react'
import type {Lang} from './collectionPresentation'
import {hasHorizontalOverflow} from './uxAccessibility'

// Preserve real table semantics; scroll just the table rather than the page.
export function ScrollTable({label,L,children}:{label:string;L:Lang;children:ReactNode}){
 const ref=useRef<HTMLDivElement>(null),hint=useId(),[overflow,setOverflow]=useState(false)
 useEffect(()=>{
  const el=ref.current;if(!el)return
  const measure=()=>setOverflow(hasHorizontalOverflow(el.clientWidth,el.scrollWidth))
  measure()
  const observer=typeof ResizeObserver==='undefined'?undefined:new ResizeObserver(measure)
  observer?.observe(el)
  const table=el.querySelector('table');if(table)observer?.observe(table)
  window.addEventListener('resize',measure)
  return()=>{observer?.disconnect();window.removeEventListener('resize',measure)}
 },[children])
 return <div className="responsive-table">
  {overflow&&<p id={hint} className="table-scroll-hint">{L('Geser tabel ke samping untuk melihat kolom lainnya.','Scroll the table sideways to see the remaining columns.')}</p>}
  <div ref={ref} className="wiki-table-scroll" role="region" aria-label={label} aria-describedby={overflow?hint:undefined} tabIndex={overflow?0:undefined}>{children}</div>
 </div>
}
