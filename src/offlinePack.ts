export type WallpaperPack={id:'wilderness-wallpaper';path:'/art/wilderness-wallpaper.webp';bytes:number;sha256:string}
export function parsePack(raw:unknown):WallpaperPack{
 if(!raw||typeof raw!=='object')throw Error('PACK_MANIFEST')
 const {version,pack}=raw as {version?:unknown;pack?:Partial<WallpaperPack>}
 if(version!==1||pack?.id!=='wilderness-wallpaper'||pack.path!=='/art/wilderness-wallpaper.webp'||typeof pack.bytes!=='number'||!Number.isInteger(pack.bytes)||pack.bytes<1||pack.bytes>2*1024*1024||typeof pack.sha256!=='string'||!/^[a-f0-9]{64}$/.test(pack.sha256))throw Error('PACK_MANIFEST')
 return pack as WallpaperPack
}
export const packCacheName=(pack:WallpaperPack)=>'mho-optional-wallpaper-'+pack.sha256
export async function readPack(){
 const response=await fetch('/offline-packs.json')
 if(!response.ok)throw Error('PACK_MANIFEST')
 return parsePack(await response.json())
}
export async function hasPack(pack:WallpaperPack,storage:CacheStorage=caches){
 if(!await storage.has(packCacheName(pack)))return false
 const cache=await storage.open(packCacheName(pack))
 return !!await cache.match(pack.path)
}
export async function downloadPack(pack:WallpaperPack,storage:CacheStorage=caches,request:typeof fetch=fetch){
 const response=await request(pack.path,{cache:'reload',redirect:'error'})
 if(!response.ok||response.headers.get('content-type')?.split(';')[0]!=='image/webp')throw Error('PACK_DOWNLOAD')
 const buffer=await response.arrayBuffer()
 if(buffer.byteLength!==pack.bytes)throw Error('PACK_SIZE')
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer)),b=>b.toString(16).padStart(2,'0')).join('')
 if(digest!==pack.sha256)throw Error('PACK_INTEGRITY')
 const cache=await storage.open(packCacheName(pack))
 await cache.put(pack.path,new Response(buffer,{headers:{'Content-Type':'image/webp'}}))
}
export async function removePack(pack:WallpaperPack,storage:CacheStorage=caches){
 return storage.delete(packCacheName(pack))
}
