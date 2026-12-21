import {useState} from 'react'
import {Link} from 'react-router-dom'
import {completeTaskForPeriod} from './activities'
import {db} from './storage'
import {type DashboardSnapshot,type Lang,dashboardModel} from './dashboard'
import {useBusy,LocalError} from './LocalUI'
import {kindArt} from './resourceKinds'

type Model=ReturnType<typeof dashboardModel>
type Props={model:Model;L:Lang}
const frequencyLabel=(f:string,L:Lang)=>f==='daily'?L('Harian','Daily'):f==='weekly'?L('Mingguan','Weekly'):L('Sekali','Once')

export function HuntChecklist({snapshot,model,L}:Props&{snapshot:DashboardSnapshot}){
 const op=useBusy(),[notice,setNotice]=useState('')
 return <section className="focus-check hunt-checklist atlas-column">
   <div className="atlas-section-heading"><h2>{L('Agenda hari ini','Today’s agenda')}</h2><Link className="field-link" to="/planner/tasks">{L('Kelola','Manage')} →</Link></div>
   <div className="check-number"><strong>{model.completed}/{model.tasks}</strong> {L('selesai','complete')}</div>
   {model.tasks>0?<progress value={model.completed} max={model.tasks} aria-label={L('Checklist selesai','Completed checklists')}/>:<Link to="/planner/tasks" className="button">{L('Siapkan checklist','Set up checklist')}</Link>}
   {model.completedTasks.length>0&&<ul className="hunt-mini-list atlas-completed">{model.completedTasks.slice(0,3).map(task=><li key={task.id}><div className="hunt-mini-copy"><strong>{task.name}</strong><small>{frequencyLabel(task.frequency,L)} · {L('Selesai','Complete')}</small></div></li>)}</ul>}
   {model.pendingTasks.length>0?<ul className="hunt-mini-list">{model.pendingTasks.slice(0,6).map(({task,period})=><li key={task.id}>
    <div className="hunt-mini-copy"><strong>{task.name}</strong><small>{frequencyLabel(task.frequency,L)} · {period==='once'?L('Tanpa reset','No reset'):period}</small></div>
    <button type="button" className="hunt-complete" disabled={op.busy} aria-label={L('Tandai selesai: ','Mark complete: ')+task.name} onClick={()=>{setNotice('');void op.run(async()=>{
      const now=new Date()
      let next
      try{next=completeTaskForPeriod(snapshot.activity,task.id,period,now)}catch(e){if(e instanceof Error&&e.message==='RESET_PERIOD_CHANGED'){setNotice(L('Periode reset berubah. Tunggu daftar diperbarui.','Reset period changed. Wait for the list to refresh.'));return}throw e}
      await db.saveActivity(snapshot.profile.id,next,snapshot.activity.revision)
      setNotice(L('Tugas selesai. Undo tersedia di Daily & Weekly.','Task completed. Undo is available in Daily & Weekly.'))
    })}}>✓ <span>{L('Selesai','Done')}</span></button>
   </li>)}</ul>:model.tasks>0?<p className="positive">{L('Semua tugas periode ini selesai.','All current-period tasks are complete.')}</p>:null}
   {model.pendingTasks.length>6&&<Link className="field-link" to="/planner/tasks">{model.pendingTasks.length-6} {L('tugas lain','more tasks')} →</Link>}
   {notice&&<small role="status">{notice}</small>}{op.error&&<LocalError L={L}>{L('Checklist belum tersimpan. Periksa perubahan terbaru dan coba lagi.','Checklist not saved. Check the latest changes and retry.')}</LocalError>}
 </section>
}
export function HuntFarming({model,L,fmt}:Props&{fmt:(n:number)=>string}){
 const status=(state:Model['farmGoals'][number]['state'])=>state==='missing'?L('Kurang','Missing'):state==='covered'?L('Tercukupi','Covered'):L('Belum pasti','Uncertain')
 return <section className="focus-farm hunt-farming">
   <div className="focus-check-heading"><img className="art" src="/art/material.webp" alt="" loading="lazy"/><div><h3>Farming Planner</h3><small>{model.farms} {L('target aktif','active goals')}</small></div><Link className="field-link" to="/planner/farming">{L('Kelola','Manage')} →</Link></div>
   {model.farms>0?<><div className="hunt-farm-counts">{(['missing','unknown','covered'] as const).map(state=><div key={state} data-state={state}><strong>{model.farmCounts[state]}</strong><small>{status(state)}</small></div>)}</div>
    <ul className="hunt-mini-list">{model.farmGoals.slice(0,3).map(({goal,entity,balance,desired,estimate,state,partial})=><li key={goal.id} className="hunt-farm-row">
      <img className="art" src={'/art/'+kindArt[entity?.kind??'material']+'.webp'} alt="" loading="lazy"/>
      <div className="hunt-mini-copy"><strong>{goal.name}</strong><small>{entity?.original_name??'—'} · {goal.goal_mode==='upgrade_queue'?L('Antrean upgrade','Upgrade queue'):L('Manual','Manual')}</small>
      <small>{status(state)}{estimate.deficit!==null&&state!=='covered'?' · '+fmt(estimate.deficit)+(partial?' + ?':''):''}</small>
      {state!=='unknown'&&balance!==undefined&&desired>0&&<progress value={Math.min(balance,desired)} max={desired} aria-label={L('Progres stok: ','Stock progress: ')+goal.name}/>}</div>
      <Link className="button hunt-complete" to={'/resources?item='+encodeURIComponent(goal.resource_id)} aria-label={L('Catat stok: ','Record stock: ')+(entity?.original_name??goal.name)}>{L('Catat','Record')} →</Link>
    </li>)}</ul>{model.farms>3&&<Link className="field-link" to="/planner/farming">{model.farms-3} {L('target lain','more goals')} →</Link>}
   </>:<Link className="button" to="/planner/farming">{L('Siapkan target','Set up goals')}</Link>}
 </section>
}
