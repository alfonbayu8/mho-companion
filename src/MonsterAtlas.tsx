import {useState,useRef} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {db} from './storage'
import {season1RosterLeads} from './gameModes'
import type {Activity} from './activities'
import {LocalModal} from './LocalUI'
import {monsterReference,monsterDataCoverage,studiesFor,type MonsterReference,type DropReference,type StudyObjective} from './monsterReference'
import type {Lang} from './collectionPresentation'

export function DropMethod({drop,L}:{drop:DropReference;L:Lang}){
 const methods=[['Carve',drop.carve],['Capture',drop.capture],['Quest',drop.quest],['Part break',drop.part]].filter(x=>x[1])
 return <span>{methods.length?methods.map(([k,v])=>k+': '+v).join(' · '):L('Metode belum tersedia','Method not available')}</span>
}
const human=(s:string)=>s.replaceAll('_',' ')
const requirement=(o:StudyObjective,L:Lang)=>typeof o.criteria.requirement==='string'?o.criteria.requirement:[human(o.kind),...Object.entries(o.criteria).map(([k,v])=>human(k)+': '+(v===null?L('belum diketahui','unknown'):Array.isArray(v)?v.join(', '):String(v)))].join(' · ')
function MonsterDetail({monster:m,L,close,activity}:{monster:MonsterReference;L:Lang;close:()=>void;activity?:Activity}){
 const studies=studiesFor(m.name),unknown=L('Belum tersedia','Not available'),[filter,setFilter]=useState('all'),[search,setSearch]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),guard=useRef(false)
 const progress=new Map((activity?.study_progress??[]).map(r=>[r.objective_id,r])),objectives=studies?.objectives??[],done=objectives.filter(o=>progress.get(o.id)?.done).length
 const visible=objectives.filter(o=>(filter==='all'||!!progress.get(o.id)?.done===(filter==='done'))&&requirement(o,L).toLowerCase().includes(search.trim().toLowerCase()))
 async function record(rows:{objective_id:string;count:number|null;done:boolean}[]){
  if(!activity||guard.current)return;guard.current=true;setBusy(true);setNotice('')
  try{const next=new Map(progress);for(const row of rows)next.set(row.objective_id,row);await db.saveActivity(activity.profile_id,{...activity,study_progress:[...next.values()]},activity.revision)}catch{setNotice(L('Data berubah atau gagal tersimpan. Coba lagi.','Data changed or could not be saved. Try again.'))}finally{guard.current=false;setBusy(false)}
 }

 return <LocalModal title={m.name} L={L} close={close} className="visage-dialog">
  <p>{[m.species,m.size,m.rank,m.patch].filter(Boolean).join(' · ')}</p>
  <p><strong>{L('Habitat','Habitat')}:</strong> {m.habitats??unknown}</p>
  <p><strong>{L('Kelemahan utama','Main weakness')}:</strong> {m.weakest??unknown}</p>
  <p><strong>{L('Bagian yang dapat dihancurkan','Breakable parts')}:</strong> {m.breakable??unknown}</p>
  {!!m.weak.length&&<details><summary>{L('Rating elemen & status','Element and status ratings')}</summary><ul>{m.weak.map(w=><li key={w.type}>{w.type}: {w.ratings.map(r=>(r.state?r.state+': ':'')+r.value).join(' · ')}</li>)}</ul><small>{L('Rating ordinal sumber; bukan pengali damage.','Source ordinal ratings, not damage multipliers.')}</small></details>}
  {!!m.weakPoints.length&&<details><summary>{L('Rating titik lemah','Weak point ratings')}</summary><ul>{m.weakPoints.map(p=><li key={p.part}>{p.part}: Sever {p.sever} · Blunt {p.blunt} · Ammo {p.ammo}</li>)}</ul></details>}
  <h3>Material Drops · {m.drops.length}</h3>
  <p className="muted">{L('Kategori High/Medium/Low dari sumber komunitas, bukan probabilitas numerik atau jumlah pasti. Rank kosong berarti belum diketahui.','High/Medium/Low are community categories, not numeric probabilities or guaranteed quantities. Missing rank is unknown.')}</p>
  {m.drops.length?<div className="wiki-table-scroll" tabIndex={0}><table className="wiki-table"><thead><tr><th>Material</th><th>Rank</th><th>{L('Metode','Method')}</th></tr></thead><tbody>{m.drops.map((d,i)=><tr key={i}><td><Link onClick={close} to={'/database/wiki/farming?q='+encodeURIComponent(d.material)}>{d.material}</Link>{d.workbookCell&&<small> · {L('Teramati pemain','Player observed')}</small>}</td><td>{d.rank??unknown}</td><td><DropMethod drop={d} L={L}/></td></tr>)}</tbody></table></div>:<p>{m.dropStatus==='event_no_carve'?L('Sumber melaporkan event sebelumnya tidak menyediakan material carve; bukan pernyataan untuk event mendatang.','The past event reportedly had no carving materials; this does not establish future event rewards.'):m.dropStatus==='reported_no_drops'?L('Sumber komunitas melaporkan tidak ada drop.','Community source reports no drops.'):unknown}{m.dropStatusSource&&<> · <a href={m.dropStatusSource} target="_blank" rel="noreferrer noopener">{L('Sumber','Source')}</a></>}</p>}
  <p><a href={m.url} target="_blank" rel="noreferrer noopener">{L('Sumber data monster','Monster data source')} ↗</a></p>
  {m.workbookSheet&&<p className="muted">Player workbook · {m.workbookSheet} (material/rank)</p>}
  <h3>Investigation Notes · {studies?.objectives.length??0}</h3>{activity&&objectives.length>0&&<><div className="spread"><strong>{done}/{objectives.length} {L('objektif tercatat selesai','known objectives complete')}</strong><button type="button" disabled={busy||done===objectives.length} onClick={()=>{if(window.confirm(L('Konfirmasi semua objektif yang tercatat selesai? Ini bukan jaminan 100% game.','Confirm every recorded objective complete? This is not guaranteed game-wide 100%.')))void record(objectives.map(o=>({objective_id:o.id,count:progress.get(o.id)?.count??null,done:true})))}}>{L('Tandai semua tercatat','Mark all recorded')}</button></div><progress value={done} max={objectives.length}/><div className="wiki-fields"><label>{L('Cari objektif','Search objective')}<input value={search} onChange={e=>setSearch(e.target.value)}/></label><label>{L('Status','Status')}<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">{L('Semua','All')}</option><option value="done">{L('Selesai','Done')}</option><option value="pending">{L('Belum selesai','Incomplete')}</option></select></label></div>{notice&&<p role="alert">{notice}</p>}</>}
  {studies?.objectives.length?<><p className="muted">{studies.coverage==='player_workbook'?L('Persyaratan, difficulty dan hadiah dari workbook pemain.','Requirements, difficulty and rewards from the player workbook.'):L('Definisi objektif komunitas; urutan bukan slot/difficulty. Hadiah belum diketahui.','Community objective definitions; order is not slot/difficulty. Rewards are unknown.')}</p><div className="wiki-table-scroll" tabIndex={0}><table className="wiki-table"><thead><tr><th>{L('Persyaratan','Requirement')}</th><th>{L('Mode / Difficulty','Mode / Difficulty')}</th><th>{L('Hadiah','Reward')}</th>{activity&&<th>{L('Progres manual','Manual progress')}</th>}</tr></thead><tbody>{visible.map(o=><tr key={o.id}><td>{requirement(o,L)}</td><td>{human(o.scope)}{o.difficulty?' '+o.difficulty:o.scope==='unspecified'?' · '+unknown:''}</td><td>{o.reward?o.reward.quantity.toLocaleString()+' '+o.reward.name:unknown}</td>{activity&&<td><label className="check-label"><input type="checkbox" checked={!!progress.get(o.id)?.done} disabled={busy} onChange={e=>void record([{objective_id:o.id,count:progress.get(o.id)?.count??null,done:e.target.checked}])}/>{L('Selesai','Done')}</label><div className="actions"><button type="button" disabled={busy||(progress.get(o.id)?.count??0)===0} onClick={()=>void record([{objective_id:o.id,count:Math.max(0,(progress.get(o.id)?.count??0)-1),done:!!progress.get(o.id)?.done}])}>−</button><span>{progress.get(o.id)?.count??'—'}</span><button type="button" disabled={busy} onClick={()=>void record([{objective_id:o.id,count:(progress.get(o.id)?.count??0)+1,done:!!progress.get(o.id)?.done}])}>+</button></div></td>}</tr>)}</tbody></table></div>{studies.coverage!=='player_workbook'&&<a href={studies.source_url} target="_blank" rel="noreferrer noopener">{L('Sumber objektif','Objective source')} ↗</a>}</>:<p>{unknown}</p>}
 </LocalModal>
}
export function MonsterAtlas({L,activity}:{L:Lang;activity?:Activity}){
 const [params]=useSearchParams(),[query,setQuery]=useState(params.get('q')??''),[size,setSize]=useState('all'),[selected,setSelected]=useState(params.get('monster')??'')
 const q=query.trim().toLowerCase(),results=monsterReference.filter(m=>(size==='all'||m.size===size)&&(!q||[m.name,m.species,m.habitats,m.weakest,...m.drops.map(d=>d.material)].some(v=>v?.toLowerCase().includes(q))))
 const entry=monsterReference.find(m=>m.name===selected)
 return <section className="panel wiki-guide">
  <div className="wiki-section-head"><h2>Monster Atlas</h2><span className="muted">{results.length} / {monsterReference.length}</span></div>
  <p>{monsterDataCoverage.materials} {L('nama material unik','unique material names')} · {monsterDataCoverage.dropRows} {L('catatan drop','drop records')} · {monsterDataCoverage.exactStudyRows+monsterDataCoverage.communityStudyRows} {L('objektif penelitian','study objectives')}</p>
  <p className="muted">{L('Jumlah di atas adalah cakupan referensi, bukan roster resmi atau total notes game.','Counts above are reference coverage, not the official roster or game-wide study total.')}</p><details><summary>Season 1 · {L('Petunjuk roster','Roster leads')}</summary><p>{L('Terlihat pada Investigative Journey pemain:','Seen in player Investigative Journey:')} {season1RosterLeads.ownerJourney.join(', ')}.</p><p>{L('Hipotesis varian, bukan konfirmasi:','Variant hypothesis, not confirmed:')} {season1RosterLeads.inferredVariants.join(', ')}.</p></details><div className="wiki-fields"><label>{L('Cari monster, habitat, elemen atau material','Search monster, habitat, element or material')}<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Great Jagras, Iron Ore…"/></label><label>{L('Ukuran','Size')}<select value={size} onChange={e=>setSize(e.target.value)}><option value="all">{L('Semua','All')}</option><option>Large Monster</option><option>Small Monster</option></select></label></div>
  <div className="character-gallery">{results.map(m=><button type="button" className="character-card" key={m.name} onClick={()=>setSelected(m.name)}><div className="character-card-info"><strong>{m.name}</strong><span>{m.size??L('Belum diketahui','Unknown')} · {m.rank??'—'}</span><small>{m.drops.length} drops · {studiesFor(m.name)?.objectives.length??0} studies</small>{m.patch&&<small>{m.patch} · {L('Kandidat','Candidate')}</small>}</div></button>)}</div>
  {!results.length&&<p>{L('Tidak ada hasil.','No results.')}</p>}
  {entry&&<MonsterDetail monster={entry} activity={activity} L={L} close={()=>setSelected('')}/>}
 </section>
}
