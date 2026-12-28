import {useLayoutEffect,type RefObject} from 'react'
import {shellInset} from './uxAccessibility'

// Use actual rendered heights instead of static estimates when locale, zoom,
// wrapping, safe areas, or the responsive breakpoint changes.
export function useShellInsets(shell:RefObject<HTMLDivElement|null>){
 useLayoutEffect(()=>{
  const root=shell.current,header=root?.querySelector<HTMLElement>('.app-header'),bottom=root?.querySelector<HTMLElement>('.bottomnav')
  if(!root||!header||!bottom)return
  const html=document.documentElement
  let lastTop=-1,lastBottom=-1
  const update=()=>{
   const top=shellInset(header.getBoundingClientRect().height,header.getClientRects().length>0)
   const low=shellInset(bottom.getBoundingClientRect().height,bottom.getClientRects().length>0)
   if(lastTop!==top){html.style.setProperty('--shell-topbar',top+'px');lastTop=top}
   if(lastBottom!==low){html.style.setProperty('--shell-bottom',low+'px');lastBottom=low}
  }
  update()
  const observer=typeof ResizeObserver==='undefined'?undefined:new ResizeObserver(update)
  observer?.observe(header);observer?.observe(bottom)
  window.addEventListener('resize',update)
  return()=>{observer?.disconnect();window.removeEventListener('resize',update);html.style.removeProperty('--shell-topbar');html.style.removeProperty('--shell-bottom')}
 },[shell])
}
