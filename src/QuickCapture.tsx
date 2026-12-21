import {useMemo,useState} from 'react'
import {db} from './storage'
import {buildCapture,MAX_BATCH,type NewResourceDraft,type ExistingDraft,type CaptureIssue} from './quickCapture'
import {LocalModal,LocalError,useBusy} from './LocalUI'
import type {Lang} from './collectionPresentation'
import {kindLabel,kindArt,groupResources,parseResourceFilter,type ResourceFilter} from './resourceKinds'
import {ResourceCategoryNav,ResourceKindSelect} from './ResourceCategories'
type Snapshot=Awaited<ReturnType<typeof db.getSnapshot>>
function issueLabel(issue:CaptureIssue,L:Lang){
  switch(issue){
    case 'invalid':return L('Isi nama yang valid dan jumlah bulat nonnegatif.','Enter a valid name and nonnegative whole number.')
    case 'duplicate':return L('Nama dan kategori sudah ada. Gunakan saldo resource tersebut.','Name and category already exist. Update that resource instead.')
    case 'stale':return L('Saldo telah berubah. Hapus input ini atau gunakan saldo terbaru.','Balance has changed. Clear this entry or use the latest balance.')
    case 'limit':return L('Maksimal 100 perubahan sekali simpan.','At most 100 changes per save.')
  }
}
export function QuickCapture({snapshot,L,fmt,inventory,initialKind='all',close,onSaved}:{snapshot:Snapshot;L:Lang;fmt:(n:number)=>string;inventory:boolean;initialKind?:ResourceFilter;close:()=>void;onSaved:(count:number,created:number)=>void}){
  const [drafts,setDrafts]=useState<Record<string,ExistingDraft>>({}),[created,setCreated]=useState<NewResourceDraft[]>([]),[search,setSearch]=useState(''),[favorites,setFavorites]=useState(false),[editedOnly,setEditedOnly]=useState(false),[limit,setLimit]=useState(25),[review,setReview]=useState(false),[category,setCategory]=useState<ResourceFilter>(()=>parseResourceFilter(initialKind,inventory))
  const op=useBusy()
  const entities=useMemo(()=>snapshot.entities.filter(e=>!inventory||e.kind!=='currency').sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||a.original_name.localeCompare(b.original_name)||a.id.localeCompare(b.id)),[snapshot,inventory])
  const balances=useMemo(()=>new Map(snapshot.balances.map(b=>[b.entity_id,b])),[snapshot])
  const filtered=entities.filter(e=>(category==='all'||e.kind===category)&&(!favorites||e.pinned)&&(!editedOnly||!!drafts[e.id])&&e.original_name.toLowerCase().includes(search.trim().toLowerCase()))
  const result=buildCapture(Object.values(drafts),created,snapshot.entities,snapshot.balances)
  const blocked=result.issues.size>0||result.preview.length===0
  const changed=result.preview.length
  const save=()=>{if(!review||blocked)return;void op.run(async()=>{const saved=await db.recordBatch(snapshot.profile.id,result.payload);onSaved(saved.recorded,saved.created)})}
  const cancel=()=>{if(!op.busy&&(!Object.keys(drafts).length&&!created.length||window.confirm(L('Buang input yang belum disimpan?','Discard unsaved input?'))))close()}
  const addRow=()=>setCreated(rows=>[...rows,{key:crypto.randomUUID(),name:'',amount:'',kind:category==='all'?'material':category,pinned:false}])
  const patchRow=(key:string,patch:Partial<NewResourceDraft>)=>setCreated(rows=>rows.map(r=>r.key===key?{...r,...patch}:r))
  const clearDraft=(id:string)=>setDrafts(old=>{const next={...old};delete next[id];return next})
  const format=(n:number|null)=>n===null?L('Belum diketahui','Unknown'):fmt(n)
  return <LocalModal L={L} title={L('Catat cepat','Quick capture')} close={cancel} className="quick-capture-dialog">
    <div className="capture-header"><img className="art" src="/art/supply-cover.webp" alt=""/><div className="grow"><strong>{snapshot.profile.nickname}</strong><p className="muted">{review?L('Periksa perubahan sebelum menyimpan.','Review changes before saving.'):L('Isi total terbaru sesuai angka di game, bukan jumlah yang bertambah. Kosong berarti tidak diubah.','Enter latest in-game totals, not gains. Blank means unchanged.')}</p></div></div>
    {!review?<div className="capture-body">
      <section className="capture-section">
        <div className="spread"><h3>{L('Resource yang sudah ada','Existing resources')}</h3><small>{entities.length} {L('resource','resources')}</small></div>
        {entities.length>0?<><ResourceCategoryNav entities={entities} inventory={inventory} L={L} selected={category} onSelect={k=>{setCategory(k);setLimit(25)}} compact/><div className="capture-filter"><label>{L('Cari resource','Find resources')}<input type="search" value={search} onChange={e=>{setSearch(e.target.value);setLimit(25)}} placeholder={L('Nama resource…','Resource name…')}/></label><label className="check-label"><input type="checkbox" checked={favorites} onChange={e=>{setFavorites(e.target.checked);setLimit(25)}}/>{L('★ Favorit saja','★ Favorites only')}</label><button type="button" aria-pressed={editedOnly} className={editedOnly?'selected':''} onClick={()=>{setEditedOnly(v=>!v);setSearch('');setFavorites(false);setCategory('all');setLimit(25)}}>{editedOnly?L('Semua resource','All resources'):L('Yang diisi saja','Edited only')}</button></div>
        <div className="capture-list">{groupResources(filtered,e=>e.kind,inventory).filter(g=>g.rows.length).map(g=><section key={g.kind} className="capture-kind-group" data-kind={g.kind} aria-label={kindLabel(g.kind,L)}><div className="category-title"><img className="art" src={'/art/'+kindArt[g.kind]+'.webp'} alt=""/><div><h3>{kindLabel(g.kind,L)}</h3><small>{g.rows.length} {L('jenis','types')}</small></div></div>{g.rows.slice(0,limit).map(e=>{
          const old=drafts[e.id],balance=old?old.balance:balances.get(e.id),issue=result.issues.get(e.id)
          return <div className="capture-row" key={e.id}><div><strong>{e.pinned?'★ ':''}{e.original_name}</strong><small>{kindLabel(e.kind,L)} · {e.id.slice(0,6)}</small><small>{L('Saat ini: ','Current: ')}{format(balance?.quantity??null)}</small></div><label>{L('Total baru','New total')}<input type="text" inputMode="numeric" autoComplete="off" maxLength={16} aria-label={L('Total baru ','New total ')+e.original_name+' '+e.id.slice(0,6)} value={old?.amount??''} placeholder="—" aria-invalid={!!issue} onChange={event=>{const amount=event.target.value;if(!amount.trim()){clearDraft(e.id);return}setDrafts(d=>({...d,[e.id]:{entity:e,balance:d[e.id]?d[e.id].balance:balances.get(e.id),amount}}))}}/></label>{issue&&<div className="capture-error"><LocalError L={L}>{issueLabel(issue,L)}</LocalError>{issue==='stale'&&<button type="button" onClick={()=>clearDraft(e.id)}>{L('Gunakan saldo terbaru','Use latest balance')}</button>}</div>}</div>
        })}{g.rows.length>limit&&<button type="button" onClick={()=>setLimit(n=>n+25)}>{L('Tampilkan lebih banyak','Show more')} ({Math.min(limit,g.rows.length)}/{g.rows.length})</button>}</section>)}</div>{!filtered.length&&<p className="empty">{L('Tidak ada resource yang cocok.','No matching resources.')}</p>}</>:<p className="muted">{L('Belum ada resource. Tambahkan di bawah.','No resources yet. Add them below.')}</p>}
      </section>
      <section className="capture-section">
        <div className="spread"><h3>{L('Resource baru','New resources')}</h3><button type="button" disabled={created.length>=MAX_BATCH} onClick={addRow}>+ {L('Tambah baris','Add row')}</button></div>
        {created.map((r,i)=><div className="capture-new" key={r.key}><div className="spread"><strong>{L('Resource baru','New resource')} {i+1}</strong><button type="button" className="capture-remove" aria-label={L('Hapus baris ','Remove row ')+(i+1)} onClick={()=>setCreated(rows=>rows.filter(row=>row.key!==r.key))}>×</button></div><label>{L('Nama','Name')}<input value={r.name} maxLength={100} onChange={e=>patchRow(r.key,{name:e.target.value})} placeholder={L('Nama sesuai game','In-game name')}/></label><ResourceKindSelect value={r.kind} onChange={kind=>patchRow(r.key,{kind})} inventory={inventory} L={L}/><div className="capture-new-grid"><label>{L('Total (opsional)','Total (optional)')}<input inputMode="numeric" type="text" maxLength={16} value={r.amount} onChange={e=>patchRow(r.key,{amount:e.target.value})} placeholder="—"/></label></div><label className="check-label"><input type="checkbox" checked={r.pinned} onChange={e=>patchRow(r.key,{pinned:e.target.checked})}/>{L('★ Sematkan di favorit','★ Pin to favorites')}</label>{result.issues.has(r.key)&&<LocalError L={L}>{issueLabel(result.issues.get(r.key)!,L)}</LocalError>}</div>)}
        <small>{L('Kosongkan total resource baru jika belum diketahui. Nama dan kategori tidak boleh duplikat.','Leave a new total blank if unknown. Name and category must not duplicate an existing resource.')}</small>
      </section>
    </div>:<div className="capture-review"><p className="muted">{L('Catatan set total akan memperbarui planner dan riwayat saldo.','Set-total records update the planner and balance history.')}</p>{groupResources(result.preview,r=>r.kind,inventory).filter(g=>g.rows.length).map(g=><section className="capture-kind-group" data-kind={g.kind} key={g.kind}><div className="category-title"><img className="art" src={'/art/'+kindArt[g.kind]+'.webp'} alt=""/><h3>{kindLabel(g.kind,L)}</h3></div>{g.rows.map(r=><div className="capture-review-row" key={r.id}><div><strong>{r.pinned?'★ ':''}{r.label}</strong><small>{kindLabel(r.kind,L)} · {r.isNew?L('Baru','New'):r.id.slice(0,6)}</small></div><div><small>{r.isNew?L('Baru','New'):format(r.before)} →</small><strong>{format(r.after)}</strong></div></div>)}</section>)}</div>}
    <div className="capture-footer">
      {result.issues.size>0&&<LocalError L={L}>{result.issues.has('batch')?issueLabel('limit',L):L('Ada input yang perlu diperbaiki. Periksa juga baris yang tersembunyi oleh filter.','Some entries need attention, including any hidden by filters.')}</LocalError>}
      {op.error&&<LocalError L={L}>{L('Tidak ada perubahan yang disimpan. Saldo mungkin berubah atau ada nama duplikat; periksa lagi.','No changes saved. Balances may have changed or a name is duplicated; review again.')}</LocalError>}
      <div className="spread"><strong aria-live="polite">{changed} {L('perubahan siap','changes ready')}</strong><div className="actions">{review?<><button type="button" disabled={op.busy} onClick={()=>setReview(false)}>{L('Kembali','Back')}</button><button type="button" className="primary" disabled={blocked||op.busy} onClick={save}>{op.busy?L('Menyimpan…','Saving…'):L('Simpan semua','Save all')}</button></>:<><button type="button" onClick={cancel}>{L('Batal','Cancel')}</button><button type="button" className="primary" disabled={blocked} onClick={()=>setReview(true)}>{L('Tinjau perubahan','Review changes')}</button></>}</div></div>
    </div>
  </LocalModal>
}
