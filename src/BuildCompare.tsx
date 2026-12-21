import {useState} from 'react'
import type {Build,BuildSkill,Owned} from './hunter'
import {describeBuild,ownedKindName,type Lang} from './collectionPresentation'
import {compareSkillRows,skillSummary,skillState} from './buildPlanning'

function BuildOverview({build,owned,L}:{build:Build;owned:Owned[];L:Lang}){
 const slots=describeBuild(build,owned),skills=skillSummary(build.skills??[])
 return <div className="compare-overview"><img src="/art/loadout-cover.webp" alt="" loading="lazy"/><div><h3>{build.name}</h3><small>{build.status==='archived'?L('Arsip','Archived'):L('Aktif','Active')}</small></div><div className="compare-metrics"><div><small>{L('Slot aktif','Active slots')}</small><strong>{slots.owned}/{slots.total}</strong></div><div><small>{L('Target skill tercapai','Skill goals met')}</small><strong>{skills.met}/{skills.targeted}</strong></div></div><small>{slots.planned} {L('target','planned')} · {slots.empty} {L('kosong','empty')}{slots.archived>0?' · '+slots.archived+' '+L('arsip','archived'):''}{slots.missing>0?' · '+slots.missing+' '+L('referensi hilang','missing references'):''}</small><details className="compare-slot-details"><summary>{L('Lihat susunan slot','View slot layout')}</summary>{slots.slots.map(s=><div key={s.slot.id}><small>{s.slot.label||ownedKindName(s.slot.kind,L)}</small><strong>{s.name}</strong><small>{s.state==='owned'?L('Dimiliki','Owned'):s.state==='planned'?L('Target','Planned'):s.state==='empty'?L('Kosong','Empty'):s.state==='archived'?L('Arsip','Archived'):L('Referensi hilang','Missing reference')}</small></div>)}</details></div>
}
function SkillCell({skill,L}:{skill?:BuildSkill;L:Lang}){
 if(!skill)return <small className="muted">{L('Tidak tercatat','Not recorded')}</small>
 const state=skillState(skill)
 return <div className="compare-skill-cell"><strong>{skill.current_level??'—'} / {skill.target_level??'—'}</strong><small>{state==='met'?L('Tercapai','Met'):state==='missing'?L('Belum tercapai','Not met'):state==='unknown'?L('Aktual belum diketahui','Actual unknown'):L('Tanpa target','No goal')}</small></div>
}
export function BuildCompare({builds,owned,L}:{builds:Build[];owned:Owned[];L:Lang}){
 const [open,setOpen]=useState(false),[first,setFirst]=useState(''),[second,setSecond]=useState('')
 const sorted=[...builds].sort((a,b)=>a.status.localeCompare(b.status)||a.name.localeCompare(b.name)||a.id.localeCompare(b.id))
 const a=sorted.find(b=>b.id===first),b=sorted.find(b=>b.id===second)
 const choose=()=>{setOpen(true);if(!a)setFirst('');if(!b)setSecond('')}
 const choices=(selected:string,other:string,onChange:(s:string)=>void,label:string)=><label>{label}<select value={selected} onChange={e=>onChange(e.target.value)}><option value="">{L('Pilih build…','Choose a build…')}</option>{sorted.map(x=><option key={x.id} value={x.id} disabled={x.id===other}>{x.name}{x.status==='archived'?' · '+L('Arsip','Archived'):''} · {x.id.slice(0,6)}</option>)}</select></label>
 if(builds.length<2)return null
 const rows=a&&b&&a.id!==b.id?compareSkillRows(a.skills??[],b.skills??[]):[]
 return <section className="panel build-compare"><div className="spread"><div><h2>{L('Bandingkan build','Compare builds')}</h2><small>{L('Lihat perbedaan slot dan target skill tanpa simulasi damage.','Review slot and skill goal differences without damage simulation.')}</small></div><button type="button" aria-expanded={open} onClick={()=>open?setOpen(false):choose()}>{open?L('Tutup','Close'):L('Bandingkan','Compare')}</button></div>
 {open&&<><div className="detail-grid">{choices(first,second,setFirst,L('Build pertama','First build'))}{choices(second,first,setSecond,L('Build kedua','Second build'))}</div>
 {a&&b&&a.id!==b.id?<><div className="compare-overviews"><BuildOverview build={a} owned={owned} L={L}/><BuildOverview build={b} owned={owned} L={L}/></div><h3>{L('Level skill aktual / target','Actual / target skill levels')}</h3>{rows.length?<div className="compare-skill-table"><div className="compare-skill-row compare-skill-head"><strong>Skill</strong><strong>{a.name}</strong><strong>{b.name}</strong></div>{rows.map(r=><div className="compare-skill-row" key={r.id}><div><strong>{r.name}</strong><small>{r.linked?L('Referensi katalog','Catalog reference'):L('Nama manual','Manual name')}</small>{r.first&&r.second&&r.first.name!==r.second.name&&<small>{r.second.name}</small>}</div><SkillCell skill={r.first} L={L}/><SkillCell skill={r.second} L={L}/></div>)}</div>:<p className="muted">{L('Belum ada skill yang dicatat pada kedua build.','Neither build has recorded skills.')}</p>}<small>{L('Skill ditandingkan melalui ID katalog yang sama atau nama manual yang sama. Entri manual dan katalog tidak digabung otomatis.','Skills match by identical catalog ID or identical manual name. Manual and catalog entries are not automatically merged.')}</small></>:<p className="muted">{L('Pilih dua build yang berbeda.','Choose two different builds.')}</p>}</>}
 </section>
}
