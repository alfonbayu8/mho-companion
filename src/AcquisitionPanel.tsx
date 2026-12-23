import {Link} from 'react-router-dom'
import {acquisitionRows} from './catalogAcquisition'
import type {Catalog} from './catalog'
import type {Lang} from './dashboard'
import {artFor} from './CatalogCards'
import {monsterDropRows} from './monsterReference'
export function AcquisitionPanel({catalog,entryId,L}:{catalog:Catalog|null|undefined;entryId:string;L:Lang}){
 const rows=acquisitionRows(catalog,entryId)
 const target=catalog?.entities.find(e=>e.id===entryId)
 const drops=entryId.startsWith('ref:')&&target?monsterDropRows(target.original_name):[]
 if(!rows.length&&!drops.length)return null
 return <section className="acquisition-panel"><h3>{L('Referensi cara memperoleh','Acquisition references')}</h3><p className="muted">{L('Berdasarkan relasi yang tercatat. Bukan jaminan ketersediaan, harga, atau drop rate.','Based on recorded relationships. Not a guarantee of availability, price, or drop rate.')}</p>{!!drops.length&&<details><summary>{L('Rank & metode drop monster','Monster drop ranks & methods')} ({drops.length})</summary>{drops.map(({monster:m,drop:d},i)=><div className="cost-row" key={i}><Link to={'/database/wiki/monster?monster='+encodeURIComponent(m.name)}>{m.name} · {d.rank??L('Rank belum diketahui','Rank unknown')}</Link><small>{[['Carve',d.carve],['Capture',d.capture],['Quest',d.quest],['Part break',d.part]].filter(x=>x[1]).map(x=>x.join(': ')).join(' · ')||L('Metode belum tersedia','Method unavailable')}{d.workbookCell?' · '+L('Teramati pemain (material/rank)','Player observed (material/rank)'):''}</small></div>)}</details>}{rows.slice(0,12).map(r=><article className="acquisition-row" key={r.relation.id}><img src={'/art/'+artFor(r.entry.kind)+'.webp'} alt="" loading="lazy"/><div><Link to={'/database?entry='+encodeURIComponent(r.entry.id)}>{r.entry.original_name} ↗</Link><small className={r.verified?'positive':'warning'}>{r.unusable?L('Konflik / tidak berlaku','Conflicting / obsolete'):r.verified?L('Ditandai terverifikasi','Marked verified'):L('Kandidat','Candidate')} · {r.relation.relation_type}</small>{r.entry.description&&<small>{r.entry.description}</small>}<small>{r.source.title}{r.source.patch?' · '+r.source.patch:''}</small>{r.source.url&&<a href={r.source.url} target="_blank" rel="noreferrer noopener">{L('Buka sumber','Open source')}</a>}</div></article>)}{rows.length>12&&<small>{L('12 referensi pertama. Buka entri Game Database untuk seluruh relasi.','First 12 references. See Game Database entry for all relationships.')}</small>}</section>
}
