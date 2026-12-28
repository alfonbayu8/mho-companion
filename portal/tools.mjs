import {upgradeEstimate,energyEstimate,shopEstimate,parseUtcInput} from './calculators.mjs'
import {labels,errorText} from './tool-labels.mjs'
const lang=document.documentElement.lang==='en'?'en':'id',l=labels[lang], locale=lang==='en'?'en-US':'id-ID'
const fmt=n=>n===null?l.unknown:n.toLocaleString(locale)
const num=(form,name,optional=false)=>{const raw=form.elements.namedItem(name).value.trim();if(!raw&&optional)return null;if(!/^\d+$/.test(raw))throw Error(l.invalid);return Number(raw)}
for(const f of document.querySelectorAll('form[data-tool]')){
 const out=f.parentElement.querySelector('output')
 function render(items,message){
  out.replaceChildren()
  for(const [label,v] of items){const row=document.createElement('div'),value=document.createElement('strong');row.append(document.createTextNode(label+': '));value.textContent=fmt(v);row.append(value);out.append(row)}
  if(message){const p=document.createElement('p');p.textContent=message;out.append(p)}
 }
 f.addEventListener('submit',e=>{e.preventDefault();try{
  if(f.dataset.tool==='upgrade'){const r=upgradeEstimate({stock:num(f,'stock'),reserved:num(f,'reserved'),cost:num(f,'cost'),perRun:num(f,'per_run',true)});render([[l.free,r.free],[l.deficit,r.deficit],[l.runs,r.runs]],l.upgradeNote)}
  else if(f.dataset.tool==='energy'){const r=energyEstimate({stock:num(f,'stock'),target:num(f,'target'),available:num(f,'available'),runCost:num(f,'run_cost'),reward:num(f,'reward')});render([[l.need,r.need],[l.required,r.required],[l.available,r.runs],[l.gain,r.gain],[l.remaining,r.remaining]],l.energyNote)}
  else if(f.dataset.tool==='shop'){const r=shopEstimate({budget:num(f,'budget'),price:num(f,'price'),packSize:num(f,'pack_size'),limit:num(f,'limit'),desired:num(f,'desired')});render([[l.affordable,r.affordable],[l.packs,r.packs],[l.items,r.items],[l.spent,r.spent],[l.balance,r.balance],[l.itemDeficit,r.deficit]],l.shopNote)}
  else if(f.dataset.tool==='time'){const at=parseUtcInput(f.elements.namedItem('utc').value),format=zone=>new Intl.DateTimeFormat(locale,{dateStyle:'full',timeStyle:'short',...(zone?{timeZone:zone}:{})}).format(at);out.replaceChildren();for(const [label,value] of [['WIB',format('Asia/Jakarta')],['WITA',format('Asia/Makassar')],['WIT',format('Asia/Jayapura')],[l.local,format()]]){const div=document.createElement('div');div.textContent=label+': '+value;out.append(div)}}
 }catch(err){render([],errorText(err instanceof Error?err.message:'',lang))}})
 f.addEventListener('input',()=>out.replaceChildren())
}
const checks=document.querySelectorAll('[data-checklist] input[type="checkbox"]'),progress=document.querySelector('[data-progress]')
if(progress){const update=()=>{progress.textContent=l.session(Array.from(checks).filter(c=>c.checked).length,checks.length)};checks.forEach(c=>c.addEventListener('change',update));update()}
