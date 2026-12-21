import {Link} from 'react-router-dom'
import type {Lang} from './collectionPresentation'
import {aggregate,quantityFor,type Plan,type Stock} from './wikiEngine'
import {kindArt,kindLabel,groupResources} from './resourceKinds'
import {progressionBoundaries,progressionLabels} from './wikiData'
import type {Entity} from './storage'

// Signature is scoped to a profile and the exact calculated requirements. Its
// purpose is preventing unintentional repeated clicks, not database identity.
export const draftSignature=(profile:string|undefined,plans:readonly Plan[])=>JSON.stringify([profile??null,plans])
export function requirementState(row:ReturnType<typeof aggregate>[number],stock:Stock,complete:boolean,queueUncertain:boolean){
 const have=quantityFor(stock,row),missing=have===undefined?undefined:Math.max(0,row.known-have)
 return {have,missing,state:have===undefined?'unknown':missing!>0?'short':!complete||row.unknown||queueUncertain?'partial':'covered'} as const
}
export function RequirementsBoard({plans,stock,complete,queueUncertain,entities=[],fmt,L}:{plans:Plan[];stock:Stock;complete:boolean;queueUncertain:boolean;entities?:Entity[];fmt:(n:number)=>string;L:Lang}){
 const totals=aggregate(plans),groups=groupResources(totals,r=>r.kind).filter(g=>g.rows.length)
 if(!totals.length)return <div className="wiki-ingredients-empty"><img src="/art/forge-cover.webp" alt=""/><div><strong>{L('Resep belum tercatat','Recipe not recorded')}</strong><p>{L('Tahap tetap ditampilkan di rincian. Biaya yang belum diketahui tidak dianggap nol.','Stages remain in the breakdown. Unknown costs are not treated as zero.')}</p></div></div>
 return <div className="wiki-ingredients">{groups.map(group=><section key={group.kind} className="wiki-ingredient-group" data-kind={group.kind}><div className="wiki-section-head"><h4>{kindLabel(group.kind,L)}</h4><small>{group.rows.length} {L('jenis','types')}</small></div><div className="wiki-ingredient-grid">{group.rows.map(row=>{
 const {have,missing,state}=requirementState(row,stock,complete,queueUncertain),matches=entities.filter(e=>e.kind===row.kind&&e.original_name.trim().normalize('NFKC').toLowerCase()===row.name.trim().normalize('NFKC').toLowerCase()),source='/database/wiki/farming?kind='+row.kind+'&q='+encodeURIComponent(row.name)
 const label=state==='unknown'?L('Stok belum dicatat','Stock unrecorded'):state==='short'?L('Kekurangan minimum','Minimum shortage'):state==='partial'?L('Cakupan belum pasti','Coverage uncertain'):L('Stok mencukupi','Stock sufficient')
 return <article key={row.name} className={'wiki-ingredient wiki-ingredient-'+state}><div className="wiki-ingredient-head"><img src={'/art/'+kindArt[row.kind]+'.webp'} alt="" loading="lazy"/><div><strong className={'wiki-resource-'+row.kind}>{row.name}</strong><small>{label}</small></div></div><dl className="wiki-ingredient-metrics"><div><dt>{L('Butuh','Required')}</dt><dd>{fmt(row.known)}{row.unknown?' + ?':''}</dd></div><div><dt>{L('Stok tersisa','Stock left')}</dt><dd>{have===undefined?'—':fmt(have)}</dd></div><div><dt>{L('Kurang min.','Min. deficit')}</dt><dd className={state==='short'?'warning':''}>{missing===undefined?'—':fmt(missing)+(row.unknown?' + ?':'')}</dd></div></dl>{have!==undefined&&row.known>0&&<progress max={row.known} value={Math.min(row.known,have)} aria-label={L('Cakupan kebutuhan tercatat','Recorded requirement coverage')+' '+row.name}/>}<small className="wiki-ingredient-source">{row.sources?.join(' · ')||L('Sumber belum tercatat','Source not recorded')}</small><div className="wiki-ingredient-actions"><Link to={source} target="_blank" rel="noopener noreferrer" aria-label={row.name+' · '+L('Cara mendapatkan (tab baru)','How to obtain (new tab)')}>{L('Cara mendapatkan','How to obtain')} ↗</Link>{matches.length===1&&<Link to={'/resources?item='+encodeURIComponent(matches[0].id)} target="_blank" rel="noopener noreferrer" aria-label={row.name+' · '+L('Saldo (tab baru)','Balance (new tab)')}>{L('Saldo','Balance')} ↗</Link>}</div></article>
 })}</div></section>)}</div>
}
export function ProgressTrail({from,to,L}:{from:number;to:number;L:Lang}){
 return <section className="wiki-progression"><div className="wiki-section-head"><div><h3>{L('Jalur upgrade','Upgrade path')}</h3><small>{progressionBoundaries[from]} → {progressionBoundaries[to]}</small></div><strong>{to-from} / 13 {L('tahap','stages')}</strong></div><ol className="wiki-trail">{progressionLabels.map((label,index)=>{const state=index<from?'done':index<to?'planned':'later';return <li className={'wiki-trail-'+state} key={label}><span className="wiki-trail-dot" aria-hidden="true">{state==='done'?'✓':index%2?'◇':'↑'}</span><div><strong>{label}</strong><small>{state==='done'?L('Sudah lewat','Already passed'):state==='planned'?L('Dihitung','Included'):L('Di luar target','Beyond target')}</small></div></li>})}</ol></section>
}
