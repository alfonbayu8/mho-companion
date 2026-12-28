import {SeasonalPlanCosts} from './SeasonResetPanel'
import {useState} from 'react'
import {Link} from 'react-router-dom'
import {db} from './storage'
import {useBusy,LocalError} from './LocalUI'
import {progressionRows,progressionDraft,type ProgressionRow,type ProgressionInput} from './buildProgression'
import {aggregate,ascensionLevels} from './wikiEngine'
import {apexAwakeningSlots} from './season1ApexReference'
import {qualities,type Quality} from './wikiData'
import type {Build,Hunter} from './hunter'
import type {Target} from './planner'
import type {Lang} from './collectionPresentation'
const n=(v:string)=>v.trim()===''?NaN:Number(v)
const cap=(v:string)=>(ascensionLevels as readonly number[]).includes(n(v))
function ProgressionEditor({row,build,state,L}:{row:ProgressionRow;build:Build;state:Hunter;L:Lang}){
 const actual=row.kind==='apex'?row.item.owned?.rarity:row.item.owned?.level
 const [from,setFrom]=useState(actual==null?'':String(actual)),[to,setTo]=useState(''),[before,setBefore]=useState(''),[after,setAfter]=useState('')
 const [quality,setQuality]=useState(''),[xp,setXp]=useState(''),[sketched,setSketched]=useState(''),[sketchTarget,setSketchTarget]=useState('')
 const [awakened,setAwakened]=useState(''),[desired,setDesired]=useState(''),[notice,setNotice]=useState('')
 const op=useBusy(),apex=row.kind==='apex',visage=row.kind==='visage',progress=!apex&&!visage,max=apex?(row.season==='S1'?17:14):visage?10:80
 let plan:ReturnType<typeof progressionDraft>|undefined
 try{
  let input:ProgressionInput
  if(row.kind==='apex')input={kind:'apex',current:n(from),target:n(to),awakened:n(awakened),desiredAwakening:n(desired)}
  else if(row.kind==='visage')input={kind:'visage',quality:quality as Quality,level:n(from),target:n(to),xp:n(xp),sketched:n(sketched),sketchTarget:n(sketchTarget)}
  else {
   if(cap(from)&&before===''||cap(to)&&after==='')throw Error('ASCENSION_REQUIRED')
   input={kind:row.kind,from:{level:n(from),ascended:cap(from)&&before==='yes'},to:{level:n(to),ascended:cap(to)&&after==='yes'}}
  }
  plan=progressionDraft(row,input)
 }catch{}
 const field=(label:string,value:string,onChange:(v:string)=>void,min:number,max:number,readOnly=false)=><label>{label}<input type="number" min={min} max={max} step={1} value={value} readOnly={readOnly} placeholder="—" onChange={e=>onChange(e.target.value)}/></label>
 const ascension=(label:string,value:string,onChange:(v:string)=>void)=><label>{label}<select value={value} onChange={e=>onChange(e.target.value)}><option value="">—</option><option value="no">{L('Belum ascension','Before Ascension')}</option><option value="yes">{L('Sudah ascension','After Ascension')}</option></select></label>
 return <details className="slot-editor"><summary>{row.slot.label} · {row.name}{row.season?' · '+row.season:''}</summary>
 {row.blocked?<p><Link to="/planner/upgrades">{L('Target aktif/paused sudah ada','Active/paused target exists')} · {row.blocked.name}</Link></p>:<>
 <div className="detail-grid">
 {field(apex?L('Rarity aktual (0 = belum craft)','Actual rarity (0 = uncrafted)'):L('Level aktual','Actual level'),from,v=>{setFrom(v);setBefore('')},apex?0:1,max,actual!=null)}
 {field(apex?L('Rarity target','Target rarity'):L('Level target','Target level'),to,v=>{setTo(v);setAfter('')},1,max)}
 {progress&&cap(from)&&ascension(L('Status ascension aktual','Actual Ascension status'),before,setBefore)}
 {progress&&cap(to)&&ascension(L('Status ascension target','Target Ascension status'),after,setAfter)}
 {apex&&<>{field(L('Awakening aktual','Actual Awakening'),awakened,setAwakened,0,apexAwakeningSlots(n(from),row.season!))}{field(L('Awakening target','Target Awakening'),desired,setDesired,0,apexAwakeningSlots(n(to),row.season!))}</>}
 {visage&&<><label>Quality<select value={quality} onChange={e=>setQuality(e.target.value)}><option value="">—</option>{qualities.map(q=><option key={q}>{q}</option>)}</select></label>{field(L('EXP pada level saat ini','EXP within current level'),xp,setXp,0,1000000)}{field(L('Sketch aktual','Actual Sketches'),sketched,setSketched,0,5)}{field(L('Sketch target','Target Sketches'),sketchTarget,setSketchTarget,0,5)}</>}
 </div>
 {row.kind==='buddy'&&<small>{L('Budget memakai Dewberry; tidak mengambil stok otomatis.','Budget uses Dewberry; does not automatically consume stock.')}</small>}
 {visage&&<small>{L('Budget memakai Rough Pigment; quality dan EXP wajib diisi.','Budget uses Rough Pigment; quality and EXP must be entered.')}</small>}
 {plan?<div className="preview"><strong>{plan.steps.length} {L('tahap','stages')}</strong>{aggregate([plan]).map(c=><div key={c.kind+':'+c.name} className="spread"><span>{c.name}</span><strong>{c.known.toLocaleString()}{c.unknown?' + ?':''}</strong></div>)}<small>{L('Draft kandidat: periksa biaya sebelum menggunakan stok.','Candidate draft: review costs before consuming stock.')}</small></div>:<small className="muted">{L('Isi semua nilai aktual dan target dengan rentang valid.','Enter all actual and target values in a valid range.')}</small>}
 {plan&&<SeasonalPlanCosts plans={[plan]} L={L}/>}
 <button type="button" className="primary" disabled={!plan||op.busy||build.status!=='active'} onClick={()=>void op.run(async()=>{if(!plan)throw Error('INVALID_RANGE');await db.saveWikiPlans(state.profile_id,[plan],{build:{id:build.id,revision:state.revision,rows:[{slot_id:row.slot.id,gear_id:row.key}]}});setNotice(L('Draft tersimpan.','Draft saved.'))})}>{L('Konfirmasi draft','Confirm draft')}</button>
 {op.error&&<LocalError L={L}>{L('Draft gagal disimpan. Periksa build dan target yang sudah ada.','Draft save failed. Check build and existing targets.')}</LocalError>}
 </>}{notice&&<p role="status">{notice} <Link to="/planner/upgrades">Upgrade Planner →</Link></p>}</details>
}
export function BuildProgressionBridge({build,state,targets,L}:{build:Build;state:Hunter;targets:Target[]|undefined;L:Lang}){
 if(!targets)return null
 const rows=progressionRows(build,state,targets)
 if(!rows.length)return null
 return <section className="panel"><h3>{L('Draft progresi build','Build progression drafts')}</h3><p className="muted">{L('Keepsake, Buddy, Visage dan Apex yang teridentifikasi. Tidak mengubah koleksi atau inventaris. Tier Buddy tidak dihitung; Tempering tetap di kalkulator Apex.','Keepsake, Buddy, Visage and identified Apex. Does not change collection or inventory. Buddy tiers are not calculated; Tempering remains in the Apex calculator.')}</p>{rows.map(row=><ProgressionEditor key={row.slot.id} row={row} build={build} state={state} L={L}/>)}</section>
}
