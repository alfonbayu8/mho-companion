import {Link} from 'react-router-dom'
import type {Catalog} from './catalog'
import type {Lang} from './collectionPresentation'
import {templatesForEntry,templatePath} from './templateNavigation'
import {verificationLabel} from './collectionPresentation'
export function CatalogTemplateLinks({catalog,entryId,hasProfile,L}:{catalog:Catalog;entryId:string;hasProfile:boolean;L:Lang}){
 const rows=templatesForEntry(catalog,entryId)
 if(!rows.length)return null
 return <section className="catalog-template-links"><h3>{L('Template upgrade terkait','Related upgrade templates')}</h3><p className="muted">{L('Buka tahap yang relevan di Planner. Biaya katalog tetap perlu ditinjau di game.','Open relevant stages in the Planner. Catalog costs still need in-game review.')}</p>{rows.map(({template:t,subject,stages})=><div className="template-link-row" key={t.id}><img src="/art/forge-cover.webp" alt="" loading="lazy"/><div><strong>{t.name}</strong><small>{subject?L('Subjek upgrade','Upgrade subject'):L('Diperlukan pada tahap ','Required in stages ')+stages.join(', ')}</small><small>{verificationLabel(t.verification_status,L)}</small></div><Link className="button" to={hasProfile?templatePath(t.id,subject?undefined:Math.min(...stages)-1,subject?undefined:Math.max(...stages)):'/hunter/account'}>{hasProfile?L('Buka Planner','Open Planner'):L('Buat profil','Create profile')} →</Link></div>)}</section>
}
