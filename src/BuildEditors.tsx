import {useState} from 'react'
import type {Catalog} from './catalog'
import {ownedKinds,skillNameKey,type BuildSlot,type BuildSkill,type Owned,type OwnedKind} from './hunter'
import {ownedKindName,verificationLabel,type Lang} from './collectionPresentation'
import {selectableEntries,skillState,skillSummary} from './buildPlanning'

type Entry=Catalog['entities'][number]
function CatalogPicker({catalog,kind,skills,L,onPick}:{catalog:Catalog|null|undefined;kind:OwnedKind|'skill';skills?:BuildSkill[];L:Lang;onPick:(entry:Entry,version:string)=>void}){
 const [query,setQuery]=useState('')
 const eligible=selectableEntries(catalog,kind,skills)
 const q=skillNameKey(query)
 const matches=eligible.filter(e=>[e.original_name,...e.aliases].some(n=>skillNameKey(n).includes(q)))
 if(!catalog||!eligible.length)return <small className="muted">{L('Katalog lokal belum memiliki pilihan yang tersedia. Nama manual tetap bisa digunakan.','No eligible local catalog entries. Manual names are still available.')}</small>
 return <div className="build-picker"><label>{L('Cari di katalog','Search catalog')}<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={L('Nama atau alias…','Name or alias…')}/></label><label>{L('Pilih referensi katalog','Choose catalog reference')}<select value="" onChange={e=>{const entry=matches.find(x=>x.id===e.target.value);if(entry){onPick(entry,catalog.dataset_version);setQuery('')}}}><option value="">{matches.length?L('Pilih…','Choose…'):L('Tidak ada hasil','No matches')}</option>{matches.slice(0,100).map(e=><option key={e.id} value={e.id}>{e.original_name} · {verificationLabel(e.verification_status,L)} · {e.id}</option>)}</select></label>{matches.length>100&&<small>{L('Persempit pencarian untuk melihat hasil lainnya.','Narrow your search to see more results.')}</small>}</div>
}
export function BuildSlotEditor({slot:s,owned:all,catalog,L,onChange,onRemove}:{slot:BuildSlot;owned:Owned[];catalog:Catalog|null|undefined;L:Lang;onChange:(value:Partial<BuildSlot>)=>void;onRemove:()=>void}){
 const owned=all.filter(o=>o.kind===s.kind&&(o.status==='active'||(s.reference.mode==='owned'&&o.id===s.reference.owned_id)))
 return <div className="slot-editor"><div className="detail-grid"><label>{L('Jenis','Kind')}<select value={s.kind} onChange={e=>onChange({kind:e.target.value as OwnedKind,reference:{mode:'empty'}})}>{ownedKinds.map(k=><option key={k} value={k}>{ownedKindName(k,L)}</option>)}</select></label>
 <label>{L('Label slot','Slot label')}<input maxLength={100} value={s.label} onChange={e=>onChange({label:e.target.value})}/></label><label>{L('Kepemilikan','Ownership')}<select value={s.reference.mode} onChange={e=>onChange({reference:e.target.value==='owned'?{mode:'owned',owned_id:''}:e.target.value==='planned'?{mode:'planned',name:''}:{mode:'empty'}})}><option value="empty">{L('Kosong','Empty')}</option><option value="planned">{L('Target','Planned')}</option><option disabled={!owned.length} value="owned">{L('Dimiliki','Owned')}</option></select></label>
 {s.reference.mode==='owned'&&<label>{L('Pilih koleksi','Select collection')}<select required value={s.reference.owned_id} onChange={e=>onChange({reference:{mode:'owned',owned_id:e.target.value}})}><option value="">{L('Pilih…','Choose…')}</option>{owned.map(o=><option key={o.id} value={o.id}>{o.name} · {o.element||'—'} · {o.id.slice(0,6)}{o.status==='archived'?' (Archive)':''}</option>)}</select></label>}
 {s.reference.mode==='planned'&&<label>{L('Nama target','Target name')}<input required maxLength={100} readOnly={!!s.reference.catalog_ref} value={s.reference.name} onChange={e=>onChange({reference:{mode:'planned',name:e.target.value}})}/></label>}</div>
 {s.reference.mode==='planned'&&(s.reference.catalog_ref?<div className="spread"><small>{L('Referensi katalog','Catalog reference')}: {s.reference.catalog_ref.id}</small><button type="button" onClick={()=>{if(s.reference.mode==='planned')onChange({reference:{mode:'planned',name:s.reference.name}})}}>{L('Lepas tautan','Unlink')}</button></div>:<CatalogPicker catalog={catalog} kind={s.kind} L={L} onPick={(entry,version)=>onChange({reference:{mode:'planned',name:entry.original_name,catalog_ref:{id:entry.id,dataset_version:version}}})}/>)}
 <button type="button" onClick={onRemove}>{L('Hapus slot','Remove slot')}</button></div>
}
const emptySkill=(name=''):BuildSkill=>({id:crypto.randomUUID(),name,current_level:null,target_level:null})
export function BuildSkillsEditor({skills,catalog,L,onChange}:{skills:BuildSkill[];catalog:Catalog|null|undefined;L:Lang;onChange:(skills:BuildSkill[])=>void}){
 const summary=skillSummary(skills)
 const patch=(id:string,p:Partial<BuildSkill>)=>onChange(skills.map(s=>s.id===id?{...s,...p}:s))
 const count=(key:string)=>skills.filter(s=>skillNameKey(s.name)===key).length
 return <section className="build-skill-section"><div className="spread"><h3>{L('Target skill','Skill goals')}</h3><strong>{summary.met}/{summary.targeted}</strong></div><p className="muted">{L('Catat level skill aktual dan target berdasarkan game. Tidak dihitung otomatis dari gear.','Record actual and desired skill levels from the game. Gear does not calculate these automatically.')}</p>
 {skills.map(s=><div className="slot-editor" key={s.id}><label>{L('Nama skill','Skill name')}<input required maxLength={100} readOnly={!!s.catalog_ref} value={s.name} onChange={e=>patch(s.id,{name:e.target.value})}/></label>{s.catalog_ref&&<div className="spread"><small>{s.catalog_ref.id}</small><button type="button" onClick={()=>patch(s.id,{catalog_ref:undefined})}>{L('Lepas tautan','Unlink')}</button></div>}
 {s.name.trim()&&count(skillNameKey(s.name))>1&&<small role="alert" className="error">{L('Skill ini sudah dicatat di build.','This skill is already recorded in this build.')}</small>}
 <div className="detail-grid">{(['current_level','target_level'] as const).map(k=><label key={k}>{k==='current_level'?L('Level aktual','Actual level'):L('Level target','Target level')}<input type="number" min={0} max={1e9} step={1} placeholder="—" value={s[k]??''} onChange={e=>patch(s.id,{[k]:e.target.value===''?null:Number(e.target.value)})}/></label>)}</div>
 <div className="spread"><small>{skillState(s)==='met'?L('Target tercapai','Goal met'):skillState(s)==='missing'?L('Belum tercapai','Goal not met'):skillState(s)==='unknown'?L('Level aktual belum diketahui','Actual level unknown'):L('Belum ada target','No goal set')}</small><button type="button" onClick={()=>onChange(skills.filter(x=>x.id!==s.id))}>{L('Hapus skill','Remove skill')}</button></div></div>)}
 {skills.length<100&&<><CatalogPicker catalog={catalog} kind="skill" skills={skills} L={L} onPick={(entry,version)=>onChange([...skills,{...emptySkill(entry.original_name),catalog_ref:{id:entry.id,dataset_version:version}}])}/><button type="button" onClick={()=>onChange([...skills,emptySkill()])}>+ {L('Skill manual','Manual skill')}</button></>}
 </section>
}
