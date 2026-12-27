import {useVisualQuality} from './VisualQuality'
import type {ReactNode} from 'react'
type Stat={label:string;value:number|string}
export function ModuleMasthead({title,description,art,stats=[],action}:{title:string;description:string;art:string;stats?:Stat[];action?:ReactNode}){
 const quality=useVisualQuality()
 return <header className="module-masthead">
   {quality!=='data-saver'&&<img src={'/art/'+art+'.webp'} alt="" className="masthead-image" decoding="async" fetchPriority="high"/>}
   <div className="masthead-main"><div><h1>{title}</h1><p>{description}</p></div>{action&&<div className="masthead-action">{action}</div>}</div>
   {!!stats.length&&<div className="masthead-stats">{stats.map(s=><div key={s.label}><strong>{s.value}</strong><small>{s.label}</small></div>)}</div>}
 </header>
}
