// Bounded read-only single-sheet XLSX adapter. No execution, external links,
// macro files, formulas, extraction, or uploads. Values feed the existing CSV/TSV validator.
const LIMIT=5*1024*1024, MAX_ROWS=10001, MAX_COLS=64
const invalid=():never=>{throw Error('XLSX_INVALID_OR_UNSUPPORTED')}
export function cellsToTsv(rows:string[][]){
 if(!rows.length||rows.length>MAX_ROWS||!rows[0].length||rows[0].length>MAX_COLS)invalid()
 const width=rows[0].length
 const text=rows.map(r=>{if(r.length>width)invalid();return Array.from({length:width},(_,i)=>'"'+(r[i]??'').replace(/"/g,'""')+'"').join('\t')}).join('\n')
 if(new Blob([text]).size>LIMIT)invalid()
 return text
}
function zipEntries(bytes:Uint8Array<ArrayBuffer>){
 if(bytes.length<22||bytes.length>LIMIT)invalid()
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),u16=(p:number)=>v.getUint16(p,true),u32=(p:number)=>v.getUint32(p,true)
 let end=bytes.length-22;while(end>=Math.max(0,bytes.length-65557)&&u32(end)!==0x06054b50)end--
 if(end<0||u32(end)!==0x06054b50||end+22+u16(end+20)!==bytes.length||u16(end+4)||u16(end+6)||u16(end+8)!==u16(end+10))invalid()
 const count=u16(end+10),start=u32(end+16);if(count>256||start+u32(end+12)!==end)invalid()
 let p=start,total=0;const items=new Map<string,{compression:number;raw:Uint8Array<ArrayBuffer>;size:number}>(),dec=new TextDecoder('utf-8',{fatal:true})
 for(let i=0;i<count;i++){
  if(p+46>end||u32(p)!==0x02014b50)invalid()
  const flags=u16(p+8),compression=u16(p+10),compressed=u32(p+20),size=u32(p+24),n=u16(p+28),extra=u16(p+30),comment=u16(p+32),off=u32(p+42)
  if(flags&~0x080e||![0,8].includes(compression)||size>LIMIT||(total+=size)>12*1024*1024||p+46+n+extra+comment>end||off+30>start||u32(off)!==0x04034b50||u16(off+8)!==compression)invalid()
  const name=dec.decode(bytes.subarray(p+46,p+46+n)),localName=u16(off+26),data=off+30+localName+u16(off+28)
  if(!name||name.startsWith('/')||name.includes('\\')||name.split('/').includes('..')||items.has(name)||/vbaProject|externalLinks/i.test(name)||data+compressed>start||dec.decode(bytes.subarray(off+30,off+30+localName))!==name)invalid()
  items.set(name,{compression,raw:bytes.slice(data,data+compressed),size});p+=46+n+extra+comment
 }
 if(p!==end)invalid()
 return items
}
async function inflate(item:{compression:number;raw:Uint8Array<ArrayBuffer>;size:number}){
 if(item.compression===0){if(item.raw.length!==item.size)invalid();return item.raw}
 const stream=new Blob([item.raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
 const reader=stream.getReader(),out=new Uint8Array(item.size);let pos=0
 try{for(;;){const {done,value}=await reader.read();if(done)break;if(pos+value.length>item.size){await reader.cancel();invalid()}out.set(value,pos);pos+=value.length}}finally{reader.releaseLock()}
 if(pos!==item.size)invalid();return out
}
const nodes=(e:Document|Element,tag:string)=>Array.from(e.getElementsByTagNameNS('*',tag))
function col(ref:string){const m=/^([A-Z]{1,3})([1-9]\d{0,5})$/.exec(ref);if(!m)invalid();let n=0;for(const l of m![1])n=n*26+l.charCodeAt(0)-64;if(n>MAX_COLS)invalid();return n-1}
export async function readXlsx(file:Blob){
 if(file.size>LIMIT)invalid()
 const entries=zipEntries(new Uint8Array(await file.arrayBuffer()))
 async function xml(path:string){const item=entries.get(path);if(!item)invalid();const raw=new TextDecoder('utf-8',{fatal:true}).decode(await inflate(item!));if(/<!DOCTYPE|<!ENTITY/i.test(raw))invalid();const doc=new DOMParser().parseFromString(raw,'application/xml');if(doc.querySelector('parsererror'))invalid();return doc}
 const workbook=await xml('xl/workbook.xml'),sheets=nodes(workbook,'sheet')
 if(sheets.length!==1)throw Error('XLSX_ONE_SHEET_REQUIRED')
 const id=sheets[0].getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')
 const rels=nodes(await xml('xl/_rels/workbook.xml.rels'),'Relationship')
 const target=rels.find(r=>r.getAttribute('Id')===id&&r.getAttribute('Type')?.endsWith('/worksheet')&&r.getAttribute('TargetMode')!=='External')?.getAttribute('Target')
 if(!target)invalid()
 const path=target!.startsWith('/')?target!.slice(1):'xl/'+target
 if(!/^xl\/worksheets\/[a-zA-Z0-9_.-]+\.xml$/.test(path))invalid()
 const sheet=await xml(path);if(nodes(sheet,'f').length)throw Error('XLSX_FORMULAS_NOT_ALLOWED')
 const strings=entries.has('xl/sharedStrings.xml')?nodes(await xml('xl/sharedStrings.xml'),'si').map(si=>nodes(si,'t').map(t=>t.textContent??'').join('')):[]
 const rows:string[][]=[]
 for(const row of nodes(sheet,'row')){
  const data:string[]=[],seen=new Set<number>()
  for(const cell of nodes(row,'c')){
   const idx=col(cell.getAttribute('r')??'');if(seen.has(idx))invalid();seen.add(idx)
   const t=cell.getAttribute('t'),v=nodes(cell,'v')[0]?.textContent??''
   let text=v
   if(t==='s'){if(!/^\d+$/.test(v)||Number(v)>=strings.length)invalid();text=strings[Number(v)]}
   else if(t==='inlineStr')text=nodes(cell,'t').map(x=>x.textContent??'').join('')
   else if(t&&t!=='n'&&t!=='str')invalid()
   data[idx]=text
  }
  if(data.some(v=>v?.trim()))rows.push(data)
  if(rows.length>MAX_ROWS)invalid()
 }
 return cellsToTsv(rows)
}
