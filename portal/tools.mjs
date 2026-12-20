import {upgradeEstimate,energyEstimate,shopEstimate,parseUtcInput} from './calculators.mjs'
const fmt=n=>n===null?'Belum diketahui':n.toLocaleString('id-ID')
const num=(form,name,optional=false)=>{const raw=form.elements.namedItem(name).value.trim();if(!raw&&optional)return null;if(!/^\d+$/.test(raw))throw Error('Isi semua angka yang diwajibkan.');return Number(raw)}
for(const f of document.querySelectorAll('form[data-tool]')){
 const out=f.parentElement.querySelector('output')
 function render(items,message){
  out.replaceChildren()
  for(const [label,v] of items){const row=document.createElement('div'),value=document.createElement('strong');row.append(document.createTextNode(label+': '));value.textContent=fmt(v);row.append(value);out.append(row)}
  if(message){const p=document.createElement('p');p.textContent=message;out.append(p)}
 }
 f.addEventListener('submit',e=>{e.preventDefault();try{
  if(f.dataset.tool==='upgrade'){const r=upgradeEstimate({stock:num(f,'stock'),reserved:num(f,'reserved'),cost:num(f,'cost'),perRun:num(f,'per_run',true)});render([['Stok bebas',r.free],['Kekurangan minimum',r.deficit],['Perkiraan sesi',r.runs]],'Hanya untuk satu resource. Biaya belum diketahui dan variasi drop tidak termasuk.')}
  else if(f.dataset.tool==='energy'){const r=energyEstimate({stock:num(f,'stock'),target:num(f,'target'),available:num(f,'available'),runCost:num(f,'run_cost'),reward:num(f,'reward')});render([['Kekurangan Zenny',r.need],['Run yang dibutuhkan',r.required],['Run dari Energy tersedia',r.runs],['Potensi Zenny',r.gain],['Kekurangan setelah run',r.remaining]],'Perkiraan mengasumsikan hasil per run tetap dan tidak menghitung batas harian.')}
  else if(f.dataset.tool==='shop'){const r=shopEstimate({budget:num(f,'budget'),price:num(f,'price'),packSize:num(f,'pack_size'),limit:num(f,'limit'),desired:num(f,'desired')});render([['Paket yang mampu dibeli',r.affordable],['Paket untuk target',r.packs],['Barang diperoleh',r.items],['Currency digunakan',r.spent],['Sisa currency',r.balance],['Kekurangan barang',r.deficit]],'Hanya satu penawaran dan mata uang. Tidak ada transaksi game.')}
  else if(f.dataset.tool==='time'){const at=parseUtcInput(f.elements.namedItem('utc').value),format=zone=>new Intl.DateTimeFormat('id-ID',{dateStyle:'full',timeStyle:'short',...(zone?{timeZone:zone}:{})}).format(at);out.replaceChildren();for(const [label,value] of [['WIB',format('Asia/Jakarta')],['WITA',format('Asia/Makassar')],['WIT',format('Asia/Jayapura')],['Waktu perangkat',format()]]){const div=document.createElement('div');div.textContent=label+': '+value;out.append(div)}}
 }catch(err){render([],err instanceof Error?err.message:'Periksa input.')}})
 f.addEventListener('input',()=>out.replaceChildren())
}
const checks=document.querySelectorAll('[data-checklist] input[type="checkbox"]'),progress=document.querySelector('[data-progress]')
if(progress){const update=()=>{progress.textContent=Array.from(checks).filter(c=>c.checked).length+' dari '+checks.length+' selesai · hanya sesi ini.'};checks.forEach(c=>c.addEventListener('change',update));update()}
