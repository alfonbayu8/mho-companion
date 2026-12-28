import {ownedS1ResetPreview} from './seasonalEquipment'
import {Link} from 'react-router-dom'
import {skillState,skillSummary} from './buildPlanning'
import type {Owned,Build} from './hunter'
import {describeBuild,elementTone,ownedKindName,type Lang} from './collectionPresentation'
const art=(kind:Owned['kind'])=>kind==='character'?'hunter':kind==='weapon'||kind==='equipment'?'weapon':'monster'
const value=(v:number|null)=>v===null?'—':v.toLocaleString()
export function OwnedCard({item,linked,duplicate=false,L,disabled=false,onEdit}:{item:Owned;linked?:Owned;duplicate?:boolean;L:Lang;disabled?:boolean;onEdit:()=>void}){
 const meta=[item.type,item.element].filter(Boolean),reset=ownedS1ResetPreview(item)
 return <button data-kind={item.kind} className={'owned-card owned-'+item.kind} type="button" disabled={disabled} onClick={onEdit} aria-label={L('Edit ','Edit ')+item.name+' · '+(item.element||ownedKindName(item.kind,L))+' · '+item.id.slice(0,6)}>
  <div className="owned-art"><img src={'/art/'+art(item.kind)+'.webp'} alt="" loading="lazy" decoding="async"/><div className="owned-art-label"><span>{ownedKindName(item.kind,L)}</span><span>{item.status==='archived'?L('Arsip','Archived'):L('Milik','Owned')}</span></div></div>
  <div className="owned-content"><div className="owned-title"><h3>{item.name}</h3><span className="arrow" aria-hidden="true">›</span></div>
   <div className="owned-meta">{item.type&&<small>{item.type}</small>}{item.element&&<span className={'element-tag element-'+elementTone(item.element)}>{item.element}</span>}{!meta.length&&<small>{L('Tipe / elemen belum dicatat','Type / element not recorded')}</small>}</div>
   <div className="owned-values">{([['Lv',item.level],['Rarity',item.rarity],['Power',item.power],['Stage',item.stage]] as const).map(([label,v])=><div key={label}><small>{label}</small><strong>{value(v)}</strong></div>)}</div>
   {reset&&<small className="warning">{L('Jika gear S1: reset R','If S1 gear: reset R')}{reset.before} → R{reset.after} · {L('kompensasi belum diketahui','compensation unknown')}</small>}
   {linked&&<small className="owned-linked">{L('Karakter terkait','Linked character')}: {linked.name}{linked.status==='archived'?' · '+L('Arsip','Archived'):''}</small>}
   {duplicate&&<small className="owned-linked">ID: {item.id.slice(0,6)}</small>}{item.catalog_ref&&<small className="owned-linked">{L('Referensi katalog','Catalog reference')}</small>}
  </div>
 </button>
}
export function BuildCard({build,owned,L,disabled=false,onEdit,onCopy}:{build:Build;owned:readonly Owned[];L:Lang;disabled?:boolean;onEdit:()=>void;onCopy:()=>void}){
 const model=describeBuild(build,owned),skills=build.skills??[],summary=skillSummary(skills)
 const stateLabel=(state:string)=>state==='owned'?L('Dimiliki','Owned'):state==='planned'?L('Target','Planned'):state==='archived'?L('Arsip','Archived'):state==='empty'?L('Kosong','Empty'):L('Referensi tidak ditemukan','Missing reference')
 return <article className="loadout-card">
  <div className="loadout-head"><div><small>{build.status==='archived'?L('Build diarsipkan','Archived build'):L('Build aktif','Active build')}</small><h2>{build.name}</h2><p>{model.total} {L('slot tercatat','recorded slots')}</p></div><div className="actions loadout-actions"><button type="button" disabled={disabled} onClick={onEdit}>Edit</button><button type="button" disabled={disabled} onClick={onCopy}>{L('Duplikat','Duplicate')}</button></div></div>
  {model.total>0?<div className="loadout-coverage"><div className="spread"><small>{L('Slot dengan koleksi aktif','Slots linked to active collection')}</small><strong>{model.owned}/{model.total}</strong></div><progress value={model.owned} max={model.total} aria-label={L('Slot dengan koleksi aktif','Slots linked to active collection')}/><div className="loadout-legend"><span>{model.owned} {L('dimiliki','owned')}</span><span>{model.planned} {L('target','planned')}</span>{model.empty>0&&<span>{model.empty} {L('kosong','empty')}</span>}{model.archived>0&&<span className="warning">{model.archived} {L('arsip','archived')}</span>}{model.missing>0&&<span className="warning">{model.missing} {L('referensi hilang','missing refs')}</span>}</div></div>:<p className="muted">{L('Belum ada slot. Edit build untuk menambahkan koleksi atau target.','No slots yet. Edit the build to add collection items or targets.')}</p>}
  <div className="loadout-slots">{model.slots.map(({slot,name,state,item})=><div className={'loadout-slot slot-'+state} key={slot.id}>
   <img className="art" src={'/art/'+art(slot.kind)+'.webp'} alt="" loading="lazy" decoding="async"/>
   <div><small>{slot.label||ownedKindName(slot.kind,L)}</small><strong>{name}</strong>{item&&<small>{[item.type,item.element].filter(Boolean).join(' · ')||L('Tipe belum dicatat','Type not recorded')}</small>}{item&&ownedS1ResetPreview(item)&&<small className="warning">{L('Jika gear S1: reset ke R14','If S1 gear: resets to R14')}</small>}<span className={'slot-label '+(state==='archived'||state==='missing'?'warning':'')}>{stateLabel(state)}</span>{slot.reference.mode==='planned'&&slot.reference.catalog_ref&&<Link to={'/database?entry='+encodeURIComponent(slot.reference.catalog_ref.id)}>{L('Detail katalog','Catalog detail')}</Link>}</div>
  </div>)}</div>
  {skills.length>0&&<section className="build-skill-summary"><div className="spread"><h3>{L('Target skill','Skill goals')}</h3><strong>{summary.met}/{summary.targeted} {L('tercapai','met')}</strong></div>{summary.targeted>0&&<progress value={summary.met} max={summary.targeted} aria-label={L('Target skill tercapai','Skill goals met')}/>}<div className="build-skill-list">{skills.slice(0,6).map(s=><div key={s.id} className={'build-skill-chip skill-'+skillState(s)}><div><strong>{s.name}</strong><small>{skillState(s)==='met'?L('Tercapai','Met'):skillState(s)==='missing'?L('Belum tercapai','Not met'):skillState(s)==='unknown'?L('Aktual belum dicatat','Actual unknown'):L('Tanpa target','No goal')}</small></div><strong>{value(s.current_level)} / {value(s.target_level)}</strong></div>)}</div>{skills.length>6&&<small>{L('Skill lainnya dapat dilihat di Edit.','More skills are available in Edit.')} (+{skills.length-6})</small>}</section>}
  {build.notes&&<p className="loadout-notes">{build.notes}</p>}
 </article>
}
