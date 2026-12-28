import {useMemo} from 'react'
import {useLiveQuery} from 'dexie-react-hooks'
import {Link} from 'react-router-dom'
import {db,type Entity} from './storage'
import type {Target} from './planner'
import type {Lang} from './collectionPresentation'
import {compareGearRecipe} from './recipeReview'
import {withReferenceGear} from './referenceCatalog'
import {emptyWiki} from './wikiDataset'
import {s1Gear} from './season1Reference'
export function RecipeReviewPanel({targets,entities,L}:{targets:Target[];entities:Entity[];L:Lang}){
 const local=useLiveQuery(()=>db.wikiCatalog.get('active').then(r=>r?.data??null),[],undefined)
 const reviews=useMemo(()=>{
  if(local===undefined)return []
  const rows=withReferenceGear(local??emptyWiki()).gear
  const gear=[...rows,...s1Gear.filter(g=>!rows.some(r=>r.id===g.id||r.name===g.name))]
  return targets.filter(t=>t.status==='active'||t.status==='paused').map(t=>({target:t,...compareGearRecipe(t,entities,gear)})).filter(r=>r.state==='historical'||r.state==='changed'||r.state==='missing'||(r.state==='untracked'&&!!r.target.wiki_ref))
 },[targets,entities,local])
 if(!reviews.length)return null
 const qty=(n:number|null|undefined)=>n===undefined?L('Tidak tercatat','Not listed'):n===null?'?':n.toLocaleString()
 return <section className="panel"><h2>{L('Tinjau resep & season target','Review target recipes & season')}</h2><p>{L('Snapshot target tidak diubah otomatis. Bandingkan resep terbaru, lalu buat target pengganti atau edit target secara sadar. Jangan hitung dua kali target lama dan baru.','Saved target snapshots never change automatically. Compare current recipes, then create a replacement or deliberately edit the target. Do not count old and new targets twice.')}</p>
 {reviews.map(r=><details key={r.target.id}><summary>{r.target.name} · {r.state==='historical'?L('Season historis','Historical season'):r.state==='missing'?L('Resep tidak tersedia','Recipe unavailable'):r.state==='untracked'?L('Tinjau manual','Manual review'):L('Resep berbeda','Recipe differs')}</summary>
 {r.state==='historical'?<p>{L('Biaya Season 0 tidak boleh otomatis dianggap berlaku pada Season 1.','Season 0 costs must not automatically apply to Season 1.')}</p>:r.state==='missing'?<p>{L('Identitas atau rentang resep tidak tersedia dalam dataset saat ini.','Recipe identity or range is not available in the current dataset.')}</p>:r.state==='untracked'?<p>{L('Resep ini tidak menyimpan semua parameter untuk dihitung ulang dengan aman. Cocokkan tahap dan biaya secara manual; angka yang belum diketahui tetap tidak diketahui.','This recipe does not retain every parameter needed for safe recalculation. Compare stages and costs manually; unknown quantities remain unknown.')}</p>:r.changes.length?<ul>{r.changes.map((c,i)=><li key={i}>{L('Tahap','Stage')} {c.stage} · {c.name}: {qty(c.before)} → {qty(c.after)}</li>)}</ul>:<p>{L('Metadata atau rentang tahap berbeda.','Stage metadata or range differs.')}</p>}
 <Link className="button" to={r.state==='untracked'?'/database/wiki':('/database/wiki/'+(r.target.wiki_ref?.gear_ref?.type??(r.target.wiki_ref?.progression_ref?.kind==='character'?'character':r.target.wiki_ref?.progression_ref?.kind==='buddy'?'buddy':'weapon'))+'?view=calculator')}>{L('Buka kalkulator','Open calculator')} →</Link></details>)}</section>
}
