import {useMemo,useState} from 'react'
import {useLiveQuery} from 'dexie-react-hooks'
import {Link} from 'react-router-dom'
import {db} from './storage'
import type {Catalog} from './catalog'
import type {Hunter,OwnedKind} from './hunter'
import {collectionCatalogRows,type CollectionCatalogRow} from './collectionCatalog'
import {sameCatalog} from './catalogUpdate'
import {artFor} from './CatalogCards'
import {ownedKindName,verificationLabel,normalized,type Lang} from './collectionPresentation'
import {LocalModal,LocalError,useBusy} from './LocalUI'

export function CollectionSetup({state,kinds,initialId,L,close,onSaved}:{state:Hunter;kinds:readonly OwnedKind[];initialId?:string;L:Lang;close:()=>void;onSaved:(created:number,linked:number)=>void}){
 const catalog=useLiveQuery(()=>db.catalog.get('active').then(r=>r?.data??null),[],undefined)
 const [revision]=useState(state.revision),[base,setBase]=useState<Catalog|null>(null)
 const [selected,setSelected]=useState<string[]>([]),[query,setQuery]=useState(''),[kind,setKind]=useState<OwnedKind|'all'>('all'),[scope,setScope]=useState(initialId??''),[onlyAvailable,setOnlyAvailable]=useState(false),[limit,setLimit]=useState(48)
 const op=useBusy()
 const rows=useMemo(()=>catalog?collectionCatalogRows(catalog,state.owned,kinds):[],[catalog,state.owned,kinds])
 const map=useMemo(()=>new Map(rows.map(row=>[row.id,row])),[rows])
 const chosen=selected.map(id=>map.get(id)).filter((row):row is CollectionCatalogRow=>!!row)
 const stale=state.revision!==revision||!!selected.length&&(!catalog||!base||!sameCatalog(catalog,base))
 const selectable=(row:CollectionCatalogRow)=>row.state==='create'||row.state==='link'
 const filtered=rows.filter(r=>(!scope||r.id===scope)&&(kind==='all'||kind===r.kind)&&(!onlyAvailable||selectable(r))&&[r.name,...r.aliases].some(s=>normalized(s).includes(normalized(query))))
 const toggle=(id:string,checked:boolean)=>{
  if(stale||!catalog)return
  if(!selected.length&&checked)setBase(catalog)
  setSelected(prev=>checked?[...new Set([...prev,id])].slice(0,100):prev.filter(s=>s!==id))
 }
 const save=()=>{if(!base||stale||!selected.length)return;void op.run(async()=>{const result=await db.setupCatalogOwned(state.profile_id,revision,base,selected);onSaved(result.created,result.linked)})}
 const closeSafe=()=>{if(!op.busy&&(!selected.length||window.confirm(L('Buang pilihan yang belum disimpan?','Discard unsaved selection?'))))close()}
 return <LocalModal title={L('Isi koleksi dari database','Add collection from database')} L={L} close={closeSafe} className="quick-capture-dialog collection-setup">
  <p className="muted">{L('Pilih hanya instansi yang benar-benar kamu miliki. Level, elemen, power dan rarity tidak ditebak. Nama yang sama hanya ditautkan apabila cocok secara unik.','Select only entries you actually own. Level, element, power and rarity are not guessed. Existing names are linked only on a unique match.')}</p>
  {catalog===undefined?<p role="status">{L('Memuat katalog…','Loading catalog…')}</p>:!catalog?<div className="field-empty"><div><strong>{L('Katalog lokal belum diimpor','No local catalog imported')}</strong><p>{L('Impor JSON yang sudah kamu tinjau. Koleksi manual tetap bisa digunakan.','Import a JSON catalog you reviewed. Manual collection remains available.')}</p></div><Link className="button" to="/database">{L('Buka Game Database','Open Game Database')} →</Link></div>:<>
   <div className="collection-setup-summary"><img src="/art/archive-cover.webp" alt=""/><div><strong>{catalog.dataset_version}</strong><small>{rows.length} {L('entri dalam kategori ini','entries in these categories')} · {rows.filter(selectable).length} {L('dapat dipilih','selectable')}</small></div></div>
   {scope&&<div className="spread"><small>{L('Dipilih dari detail database','Opened from database detail')}</small><button disabled={op.busy} type="button" onClick={()=>{setScope('');setLimit(48)}}>{L('Lihat semua','Show all')}</button></div>}
   <div className="collection-filters"><label>{L('Cari nama atau alias','Search name or alias')}<input type="search" value={query} onChange={e=>{setQuery(e.target.value);setLimit(48)}} placeholder={L('Cari katalog…','Search catalog…')}/></label>{kinds.length>1&&<label>{L('Kategori','Category')}<select value={kind} onChange={e=>{setKind(e.target.value as OwnedKind|'all');setLimit(48)}}><option value="all">{L('Semua','All')}</option>{kinds.map(k=><option key={k} value={k}>{ownedKindName(k,L)}</option>)}</select></label>}</div>
   <label className="check-label"><input type="checkbox" checked={onlyAvailable} onChange={e=>{setOnlyAvailable(e.target.checked);setLimit(48)}}/>{L('Hanya yang dapat ditambah atau ditautkan','Only entries available to add or link')}</label>
   <div className="setup-groups collection-setup-grid">{filtered.slice(0,limit).map(row=><label className="setup-row collection-setup-row" key={row.id}>
    <input type="checkbox" checked={selected.includes(row.id)} disabled={op.busy||stale||!selectable(row)||(!selected.includes(row.id)&&selected.length>=100)} onChange={e=>toggle(row.id,e.target.checked)}/>
    <img src={'/art/'+artFor(row.kind)+'.webp'} alt="" loading="lazy"/><span><strong>{row.name}</strong><small>{ownedKindName(row.kind,L)} · {verificationLabel(row.verification,L)}</small><small>{row.state==='create'?L('Tambah instansi','Add instance'):row.state==='link'?L('Hubungkan instansi lama · statistik tetap','Link existing instance · stats retained'):row.state==='recorded'?L('Sudah tercatat: ','Recorded: ')+row.active+' '+L('aktif','active')+' · '+row.archived+' '+L('arsip','archived'):L('Konflik nama, instansi, atau sumber · tinjau manual','Name, instance, or source conflict · review manually')}</small><small className="muted">{row.source}</small></span>
   </label>)}</div>
   {!filtered.length&&<p className="empty">{L('Tidak ada entri yang cocok.','No matching entries.')}</p>}
   {filtered.length>limit&&<button type="button" onClick={()=>setLimit(n=>n+48)}>{L('Tampilkan lebih banyak','Show more')} ({limit}/{filtered.length})</button>}
   <div className="capture-footer">{stale&&<LocalError L={L}>{L('Profil atau katalog berubah. Tutup dan buka kembali untuk meninjau ulang.','Profile or catalog changed. Close and reopen to review again.')}</LocalError>}{op.error&&<LocalError L={L}>{L('Tidak ada perubahan disimpan. Periksa konflik atau data yang berubah.','No changes saved. Check conflicts or data changes.')}</LocalError>}
    {!!chosen.length&&<details><summary>{L('Tinjau ','Review ')}{chosen.length} {L('pilihan','selections')}</summary><ul className="collection-setup-review">{chosen.map(row=><li key={row.id}>{row.name} · {row.state==='link'?L('Hubungkan','Link'):L('Tambah','Add')}</li>)}</ul></details>}
    <div className="spread"><div><strong>{selected.length} {L('dipilih','selected')}</strong><small>{chosen.filter(r=>r.state==='create').length} {L('baru','new')} · {chosen.filter(r=>r.state==='link').length} {L('tautan','links')}</small></div><div className="actions"><button type="button" disabled={op.busy||!selected.length} onClick={()=>{setSelected([]);setBase(null)}}>{L('Kosongkan','Clear')}</button><button type="button" disabled={op.busy||stale||!selected.length} className="primary" onClick={save}>{L('Simpan sebagai milik','Save as owned')}</button></div></div>
   </div>
  </>}
 </LocalModal>
}
