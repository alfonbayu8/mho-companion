import {Link} from 'react-router-dom'
import {acquisitionRows} from './catalogAcquisition'
import type {Catalog} from './catalog'
import type {Lang} from './dashboard'
import {artFor} from './CatalogCards'
export function AcquisitionPanel({catalog,entryId,L}:{catalog:Catalog|null|undefined;entryId:string;L:Lang}){
 const rows=acquisitionRows(catalog,entryId)
 if(!rows.length)return null
 return <section className="acquisition-panel"><h3>{L('Referensi cara memperoleh','Acquisition references')}</h3><p className="muted">{L('Berdasarkan relasi yang tercatat. Bukan jaminan ketersediaan, harga, atau drop rate.','Based on recorded relationships. Not a guarantee of availability, price, or drop rate.')}</p>{rows.slice(0,12).map(r=><article className="acquisition-row" key={r.relation.id}><img src={'/art/'+artFor(r.entry.kind)+'.webp'} alt="" loading="lazy"/><div><Link to={'/database?entry='+encodeURIComponent(r.entry.id)}>{r.entry.original_name} ↗</Link><small className={r.verified?'positive':'warning'}>{r.unusable?L('Konflik / tidak berlaku','Conflicting / obsolete'):r.verified?L('Ditandai terverifikasi','Marked verified'):L('Kandidat','Candidate')} · {r.relation.relation_type}</small>{r.entry.description&&<small>{r.entry.description}</small>}<small>{r.source.title}{r.source.patch?' · '+r.source.patch:''}</small>{r.source.url&&<a href={r.source.url} target="_blank" rel="noreferrer noopener">{L('Buka sumber','Open source')}</a>}</div></article>)}{rows.length>12&&<small>{L('12 referensi pertama. Buka entri Game Database untuk seluruh relasi.','First 12 references. See Game Database entry for all relationships.')}</small>}</section>
}
