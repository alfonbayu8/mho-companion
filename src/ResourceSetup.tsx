import {useMemo,useState} from 'react'
import {useLiveQuery} from 'dexie-react-hooks'
import {Link} from 'react-router-dom'
import {db,type Entity} from './storage'
import {catalogRows,starterRows,scopedCatalogRows,type CatalogSetupScope,type SetupRow} from './resourceSetup'
import {groupResources,kindArt,kindLabel,type ResourceFilter,parseResourceFilter} from './resourceKinds'
import {LocalModal,LocalError,useBusy} from './LocalUI'
import type {Lang} from './collectionPresentation'

export function ResourceSetup({profileId,entities,inventory,initialKind,L,close,onSaved,scope}:{profileId:string;entities:Entity[];inventory:boolean;initialKind:ResourceFilter;L:Lang;close:()=>void;onSaved:(created:number,linked:number)=>void;scope?:CatalogSetupScope}){
  const catalog=useLiveQuery(()=>db.catalog.get('active').then(x=>x?.data??null),[],undefined)
  const [source,setSource]=useState<'starter'|'catalog'>(scope?'catalog':'starter'),[category,setCategory]=useState<ResourceFilter>(parseResourceFilter(initialKind,inventory)),[q,setQ]=useState(''),[selected,setSelected]=useState<Record<string,{row:SetupRow;version:string|null}>>({}),[limit,setLimit]=useState(40)
  const op=useBusy(),version=source==='catalog'?(catalog?.dataset_version??null):null
  const rows=useMemo(()=>source==='catalog'?(catalog?(scope?scopedCatalogRows(catalog,entities,scope):catalogRows(catalog,entities)):[]):starterRows(entities),[catalog,entities,source,scope])
  const eligibleRows=rows.filter(r=>!inventory||r.kind!=='currency'),visible=eligibleRows.filter(r=>(category==='all'||category===r.kind)&&r.name.toLowerCase().includes(q.trim().toLowerCase()))
  const chosen=Object.values(selected),stateById=new Map(rows.map(r=>[r.id,r]))
  const scopeStale=!!scope&&catalog!==undefined&&catalog?.dataset_version!==scope.version
  const stale=scopeStale||chosen.some(s=>{const live=stateById.get(s.row.id);return s.version!==version||!live||live.name!==s.row.name||live.kind!==s.row.kind||live.state!==s.row.state||live.existingId!==s.row.existingId||live.verification!==s.row.verification})
  const reset=()=>{setSelected({});setQ('');setLimit(40)}
  const switchSource=(next:'starter'|'catalog')=>{if(source!==next&&(!chosen.length||window.confirm(L('Ganti sumber dan kosongkan pilihan?','Switch source and clear selections?')))){setSource(next);reset()}}
  const toggle=(row:SetupRow,checked:boolean)=>setSelected(old=>{const next={...old};if(checked&&Object.keys(old).length<100)next[row.id]={row,version};else if(!checked)delete next[row.id];return next})
  const suggested=eligibleRows.filter(r=>r.state==='create'||r.state==='link')
  const selectEligible=()=>setSelected(Object.fromEntries(suggested.slice(0,100).map(row=>[row.id,{row,version}])))
  const save=()=>{if(!chosen.length||stale)return;void op.run(async()=>{
    if(source==='starter'){const r=await db.setupManualResources(profileId,chosen.map(s=>({name:s.row.name,kind:s.row.kind})));onSaved(r.created,0)}
    else if(version){const r=await db.setupCatalogResources(profileId,version,chosen.map(s=>({catalogId:s.row.id,name:s.row.name,kind:s.row.kind,...s.row.existingId?{existingId:s.row.existingId}:{}})));onSaved(r.created,r.linked)}
  })}
  return <LocalModal title={scope?L('Siapkan resource upgrade','Set up upgrade resources'):L('Siapkan daftar resource','Set up resources')} L={L} className="quick-capture-dialog" close={()=>{if(!op.busy&&(!chosen.length||window.confirm(L('Buang pilihan yang belum disimpan?','Discard unsaved selection?'))))close()}}>
    <p className="muted">{L('Pilih nama sesuai game. Resource baru dimulai dengan saldo belum diketahui, bukan nol.','Choose names that match the game. New resources start with unknown balances, not zero.')}</p>
    {scope?<div className="template-scope-intro"><strong>{L('Kebutuhan tahap yang dipilih','Selected stage requirements')}</strong><p>{L('Tinjau resource yang belum terhubung. Pemilihan massal tidak mengisi saldo atau menyimpan target upgrade.','Review unlinked resources. Bulk selection does not enter balances or save an upgrade target.')}</p><button type="button" disabled={op.busy||scopeStale||!suggested.length} onClick={selectEligible}>{L('Pilih semua yang tersedia','Select all eligible')} ({Math.min(100,suggested.length)}/{suggested.length})</button></div>:<div className="actions"><button type="button" disabled={op.busy} aria-pressed={source==='starter'} className={source==='starter'?'selected':''} onClick={()=>switchSource('starter')}>{L('Daftar awal','Starter list')}</button><button type="button" disabled={op.busy||!catalog} aria-pressed={source==='catalog'} className={source==='catalog'?'selected':''} onClick={()=>switchSource('catalog')}>{L('Katalog lokal','Local catalog')}</button></div>}
    {source==='starter'?<p className="muted">{L('Nama contoh dari pembahasan MHO sebelumnya, bukan database resmi. Pastikan nama dan kategori di game sebelum memilih.','Example names from prior MHO discussions, not an official database. Check in-game names and categories before selecting.')}</p>:<p className="muted">{L('Sumber: ','Source: ')}{version} · {L('Cek status verifikasi. Resource yang cocok dapat dihubungkan tanpa menggandakan saldo.','Check verification status. Matching resources can be linked without duplicating balances.')}</p>}
    {!catalog&&<Link to="/database">{L('Impor katalog sendiri di Game Database','Import your own catalog in Game Database')} →</Link>}
    <div className="collection-filters"><label>{L('Cari nama','Search names')}<input value={q} onChange={e=>{setQ(e.target.value);setLimit(40)}} type="search"/></label><label>{L('Kategori','Category')}<select value={category} onChange={e=>{setCategory(parseResourceFilter(e.target.value,inventory));setLimit(40)}}><option value="all">{L('Semua','All')}</option>{(['currency','material','item'] as const).filter(k=>!inventory||k!=='currency').map(k=><option value={k} key={k}>{kindLabel(k,L)}</option>)}</select></label></div>
    <div className="setup-groups">{groupResources(visible,r=>r.kind,inventory).filter(g=>g.rows.length).map(g=><section className="capture-kind-group" data-kind={g.kind} key={g.kind}><div className="category-title"><img className="art" src={'/art/'+kindArt[g.kind]+'.webp'} alt=""/><h3>{kindLabel(g.kind,L)}</h3></div>{g.rows.slice(0,limit).map(r=><label key={r.id} className="setup-row"><input type="checkbox" checked={Object.hasOwn(selected,r.id)} disabled={op.busy||scopeStale||!['create','link'].includes(r.state)||(!Object.hasOwn(selected,r.id)&&chosen.length>=100)} onChange={e=>toggle(r,e.target.checked)}/><span><strong>{r.name}</strong><small>{r.state==='create'?L('Tambah · saldo belum diketahui','Add · unknown balance'):r.state==='link'?L('Hubungkan · saldo tetap','Link · balance retained'):r.state==='existing'?L('Sudah tercatat','Already recorded'):L('Konflik kategori/nama atau status','Category/name or status conflict')}{r.verification?' · '+r.verification:''}</small></span></label>)}{g.rows.length>limit&&<button type="button" onClick={()=>setLimit(n=>n+40)}>{L('Tampilkan lebih banyak','Show more')}</button>}</section>)}</div>
    {!visible.length&&<p className="empty">{L('Tidak ada nama yang cocok.','No matching names.')}</p>}
    <div className="capture-footer">
      {stale&&<LocalError L={L}>{scopeStale?L('Versi katalog berubah. Tutup dan buka kembali dari Planner.','Catalog version changed. Close and reopen from Planner.'):L('Daftar berubah. Kosongkan pilihan dan tinjau ulang.','List changed. Clear selection and review again.')}</LocalError>}
      {op.error&&<LocalError L={L}>{L('Tidak ada perubahan yang disimpan. Periksa duplikat atau data katalog yang berubah.','Nothing was saved. Check duplicates or catalog changes.')}</LocalError>}
      <div className="spread"><strong>{chosen.length} {L('dipilih','selected')}</strong><div className="actions"><button type="button" disabled={op.busy||!chosen.length} onClick={()=>setSelected({})}>{L('Kosongkan','Clear')}</button><button type="button" className="primary" disabled={op.busy||stale||!chosen.length} onClick={save}>{L('Simpan pilihan','Save selection')}</button></div></div>
    </div>
  </LocalModal>
}
