// Minimal, deliberately strict ZIP store-only format. No decompression, path
// extraction, remote uploads or third-party archive dependency.
export type ArchiveKind='profile'|'workspace'
const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true})
const LOCAL=0x04034b50,CENTRAL=0x02014b50,END=0x06054b50,MANIFEST='manifest.json',PAYLOAD='backup.json'
const overhead=8192
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0})
const crc32=(data:Uint8Array)=>{let c=0xffffffff;for(const v of data)c=(c>>>8)^crcTable[(c^v)&255];return (c^0xffffffff)>>>0}
const fail=():never=>{throw Error('INVALID_BACKUP_ARCHIVE')}
const digest=async(data:Uint8Array<ArrayBuffer>)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('')
const states=(data:Uint8Array)=>{const v=new DataView(data.buffer,data.byteOffset,data.byteLength);return {u16:(p:number)=>v.getUint16(p,true),u32:(p:number)=>v.getUint32(p,true),s16:(p:number,n:number)=>v.setUint16(p,n,true),s32:(p:number,n:number)=>v.setUint32(p,n,true)}}
export async function createBackupArchive(raw:string,kind:ArchiveKind,maxBytes:number):Promise<Uint8Array<ArrayBuffer>>{
 const payload=encoder.encode(raw)
 if(payload.length>maxBytes)throw Error('BACKUP_TOO_LARGE')
 const manifest=encoder.encode(JSON.stringify({format:'mho-companion-backup',archive_version:1,kind,payload:PAYLOAD,bytes:payload.length,sha256:await digest(payload)}))
 const files=[{name:encoder.encode(MANIFEST),data:manifest},{name:encoder.encode(PAYLOAD),data:payload}]
 const localSize=files.reduce((n,f)=>n+30+f.name.length+f.data.length,0),centralSize=files.reduce((n,f)=>n+46+f.name.length,0),out=new Uint8Array(localSize+centralSize+22),{s16,s32}=states(out)
 let p=0,q=localSize
 for(const f of files){const crc=crc32(f.data),size=f.data.length
  s32(p,LOCAL);s16(p+4,20);s16(p+12,33);s32(p+14,crc);s32(p+18,size);s32(p+22,size);s16(p+26,f.name.length);out.set(f.name,p+30);out.set(f.data,p+30+f.name.length)
  s32(q,CENTRAL);s16(q+4,20);s16(q+6,20);s16(q+14,33);s32(q+16,crc);s32(q+20,size);s32(q+24,size);s16(q+28,f.name.length);s32(q+42,p);out.set(f.name,q+46)
  p+=30+f.name.length+size;q+=46+f.name.length
 }
 s32(q,END);s16(q+8,2);s16(q+10,2);s32(q+12,centralSize);s32(q+16,localSize)
 return out
}
export async function readBackupArchive(bytes:Uint8Array<ArrayBuffer>,kind:ArchiveKind,maxBytes:number):Promise<string>{
 if(bytes.length>maxBytes+overhead||bytes.length<22)fail()
 const {u16,u32}=states(bytes),end=bytes.length-22
 if(u32(end)!==END||u16(end+4)!==0||u16(end+6)!==0||u16(end+8)!==2||u16(end+10)!==2||u16(end+20)!==0)fail()
 const central=u32(end+16),centralSize=u32(end+12)
 if(central+centralSize!==end||central===0)fail()
 const entries=new Map<string,Uint8Array<ArrayBuffer>>()
 let q=central,p=0
 for(const expected of [MANIFEST,PAYLOAD]){
  if(q+46>end||p+30>central||u32(q)!==CENTRAL||u32(p)!==LOCAL)fail()
  const crc=u32(q+16),size=u32(q+24),nameLen=u16(q+28)
  // No flags, compression, extra fields, comments, multiple disks, or path aliases.
  if(u16(q+8)!==0||u16(q+10)!==0||u32(q+20)!==size||u16(q+30)!==0||u16(q+32)!==0||u16(q+34)!==0||u32(q+42)!==p||q+46+nameLen>end)fail()
  if(u16(p+6)!==0||u16(p+8)!==0||u32(p+14)!==crc||u32(p+18)!==size||u32(p+22)!==size||u16(p+26)!==nameLen||u16(p+28)!==0||p+30+nameLen+size>central)fail()
  if(size>(expected===MANIFEST?4096:maxBytes))fail()
  if(decoder.decode(bytes.subarray(q+46,q+46+nameLen))!==expected||decoder.decode(bytes.subarray(p+30,p+30+nameLen))!==expected)fail()
  const data=bytes.subarray(p+30+nameLen,p+30+nameLen+size)
  if(crc32(data)!==crc)fail()
  entries.set(expected,data);q+=46+nameLen;p+=30+nameLen+size
 }
 if(p!==central||q!==end)fail()
 const meta=JSON.parse(decoder.decode(entries.get(MANIFEST)!)),payload=entries.get(PAYLOAD)!
 if(!meta||Object.keys(meta).sort().join(',')!=='archive_version,bytes,format,kind,payload,sha256'||meta.format!=='mho-companion-backup'||meta.archive_version!==1||meta.kind!==kind||meta.payload!==PAYLOAD||meta.bytes!==payload.length||typeof meta.sha256!=='string'||meta.sha256!==await digest(payload))fail()
 return decoder.decode(payload)
}
export async function readBackupFile(file:Blob,kind:ArchiveKind,maxBytes:number){
 if(file.size>maxBytes+overhead)throw Error('BACKUP_TOO_LARGE')
 const bytes=new Uint8Array(await file.arrayBuffer())
 if(bytes[0]===0x50&&bytes[1]===0x4b)return readBackupArchive(bytes,kind,maxBytes)
 // Legacy JSON files are allowed; schema and ownership are still checked downstream.
 if(bytes.length>maxBytes)throw Error('BACKUP_TOO_LARGE')
 return decoder.decode(bytes)
}
export async function downloadBackupArchive(raw:string,kind:ArchiveKind,maxBytes:number){
 const bytes=await createBackupArchive(raw,kind,maxBytes),url=URL.createObjectURL(new Blob([bytes],{type:'application/zip'})),a=document.createElement('a')
 a.href=url;a.download='mho-companion-'+kind+'-'+new Date().toISOString().slice(0,10)+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
