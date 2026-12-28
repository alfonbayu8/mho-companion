import {savedS1ResetPreview} from './seasonalEquipment'
import {Link} from 'react-router-dom'
import type {Entity} from './storage'
import {stateLabel,targetProgress} from './planner'
import {kindArt} from './resourceKinds'
import {activityStatusLabel,deadlineInfo,deadlineText,type ActivityStatus,type QueueEntry} from './dailyPresentation'
import type {Lang} from './collectionPresentation'
type NumberFormatter=(n:number)=>string
export function DailyStatus({status,L,label}:{status:ActivityStatus;L:Lang;label?:string}){
 const tone=['ready','done','claimed','active'].includes(status)?'good':['pending','missing','expired','over_limit','ended'].includes(status)?'attention':'neutral'
 return <span className={'daily-status daily-'+tone}>{label??activityStatusLabel(status,L)}</span>
}
export function Deadline({iso,at,L,label}:{iso:string|null;at:Date;L:Lang;label:string}){
 const d=deadlineInfo(iso,at)
 return <div className={'deadline-block '+(!d?'deadline-unknown':d.expired?'deadline-past':d.days===0?'deadline-soon':'')}><small>{label}</small><strong>{deadlineText(iso,at,L)}</strong>{iso&&<small>{new Date(iso).toLocaleString(L('id-ID','en-US'))} · {L('waktu perangkat','device time')}</small>}</div>
}
export function StatStrip({values}:{values:{label:string;value:string|number;attention?:boolean}[]}){
 return <div className="daily-stat-strip">{values.map(v=><div key={v.label}><small>{v.label}</small><strong className={v.attention?'warning':''}>{v.value}</strong></div>)}</div>
}
export function UpgradeCard({entry,entities,L,fmt,onEdit,onProgress,disabled=false}:{entry:QueueEntry;entities:ReadonlyMap<string,Entity>;L:Lang;fmt:NumberFormatter;onEdit:()=>void;onProgress?:()=>void;disabled?:boolean}){
 const {target:t,rows,state,uncertain}=entry,reset=savedS1ResetPreview(t)
 return <article className={'upgrade-plan-card plan-'+state}>
  <div className="upgrade-plan-head"><div><small>{L('Prioritas','Priority')} {t.urgency??'normal'} · {t.priority} · ×{t.multiplier}</small><h3>{t.name}</h3>{t.build_origin&&<small>{L('Asal build','Build source')}: {t.build_origin.build_id?<Link to={'/hunter/builds?build='+encodeURIComponent(t.build_origin.build_id)}>{t.build_origin.build_name}</Link>:t.build_origin.build_name} · {t.build_origin.slot_label}</small>}<div className="upgrade-stage"><span>{L('Tahap','Stage')} <strong>{targetProgress(t)}</strong></span><span aria-hidden="true">→</span><span>{L('Target','Target')} <strong>{t.to_stage}</strong></span></div></div><button type="button" disabled={disabled} onClick={onEdit}>Edit</button></div>
  <div className="spread"><small>{L('Progres aktual','Actual progress')}: {targetProgress(t)-t.from_stage}/{t.to_stage-t.from_stage}</small>{onProgress&&<button type="button" disabled={disabled} onClick={onProgress}>{targetProgress(t)===t.to_stage?L('Siap diselesaikan','Ready to complete'):L('Catat progres','Record progress')}</button>}</div><meter value={targetProgress(t)-t.from_stage} min={0} max={t.to_stage-t.from_stage} aria-label={L('Progres aktual','Actual progress')}/><small>{L('Kesiapan material','Material readiness')}: {uncertain?'—':rows.length?rows.filter(r=>r.deficit===0).length+'/'+rows.length+' '+L('jenis tercukupi','types covered'):L('Tidak ada kebutuhan tersisa','No remaining needs')}</small>
  <div className="spread"><span className={'daily-status '+(state==='ready'?'daily-good':state==='missing'?'daily-attention':'daily-neutral')}>{stateLabel(state,L)}</span><small>{rows.length} {L('jenis resource','resource types')}</small></div>
  {reset&&<p className="warning">{L('Target musiman S1: R','S1 seasonal target: R')}{reset.before} → R{reset.after} {L('pada akhir season. Tinjau target secara manual; kompensasi belum diketahui.','at season end. Review target manually; compensation unknown.')}</p>}
  {uncertain&&<p className="warning">{L('Biaya atau alokasi sebelumnya belum pasti. Angka adalah kebutuhan minimum; bukan hasil final.','Costs or earlier allocation are uncertain. Numbers are minimums, not final results.')}</p>}
  {rows.length>0?<div className="requirement-list">{rows.map(r=><div className="requirement-row" key={r.entity_id}><div className="requirement-name"><img className="art" src={'/art/'+kindArt[entities.get(r.entity_id)?.kind??'material']+'.webp'} alt="" loading="lazy"/><Link to={'/resources?item='+encodeURIComponent(r.entity_id)}>{entities.get(r.entity_id)?.original_name??'—'} ↗</Link></div>
    <StatStrip values={[{label:L('Butuh','Need'),value:fmt(r.needed)+(r.unknown?' + ?':'')},{label:L('Dialokasi','Allocated'),value:r.allocated===null?'—':fmt(r.allocated)},{label:L('Kurang','Missing'),value:r.deficit===null?'—':fmt(r.deficit)+(uncertain?' + ?':''),attention:r.deficit!==null&&r.deficit>0}]}/>
    {!uncertain&&!r.unknown&&r.allocated!==null&&r.needed>0&&<progress max={r.needed} value={r.allocated} aria-label={L('Alokasi ','Allocation ')+(entities.get(r.entity_id)?.original_name??L('resource','resource'))}/>}
    {(r.deficit===null||r.deficit>0||r.unknown)&&<Link className="field-link" to={'/planner/farming?resource='+encodeURIComponent(r.entity_id)}>{L('Lihat sumber & farming','View sources & farming')} →</Link>}
  </div>)}</div>:<small>{t.costs_complete?L('Tidak ada biaya resource yang dicatat; ditandai lengkap secara manual.','No resource costs recorded; manually marked complete.'):L('Belum ada biaya lengkap.','Costs not complete yet.')}</small>}
  {t.template_ref&&<small>{L('Berdasarkan template','Based on template')}: {t.template_ref.id} · {t.template_ref.dataset_version}</small>}{t.notes&&<p className="muted plan-notes">{t.notes}</p>}
 </article>
}
