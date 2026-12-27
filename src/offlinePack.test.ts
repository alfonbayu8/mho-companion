import {expect,test} from 'vitest'
import {parsePack,packCacheName,hasPack,downloadPack,removePack} from './offlinePack'
const bytes=new Uint8Array([1,2,3]),sha256='039058c6f2c0cb492c533b0a4d14ef77cc0f78abccced5287d84a1a2011cfb81'
const pack=parsePack({version:1,pack:{id:'wilderness-wallpaper',path:'/art/wilderness-wallpaper.webp',bytes:bytes.length,sha256}})
test('optional pack rejects non-whitelisted paths, invalid sizes and digests',()=>{
 for(const p of [{...pack,path:'/index.html'},{...pack,bytes:0},{...pack,sha256:'wrong'}])expect(()=>parsePack({version:1,pack:p})).toThrow('PACK_MANIFEST')
})
test('verified download and removal touch only exact optional cache, never core',async()=>{
 const stores=new Map<string,Map<string,Response>>([['avenor-app-core',new Map()]])
 const storage={has:async(k:string)=>stores.has(k),open:async(k:string)=>{if(!stores.has(k))stores.set(k,new Map());const s=stores.get(k)!;return {match:async(p:string)=>s.get(p),put:async(p:string,r:Response)=>s.set(p,r)}},delete:async(k:string)=>stores.delete(k)} as unknown as CacheStorage
 const request=(data:Uint8Array)=>async()=>new Response(new Uint8Array(data),{headers:{'Content-Type':'image/webp'}})
 expect(await hasPack(pack,storage)).toBe(false)
 await expect(downloadPack(pack,storage,request(new Uint8Array([1,2,4])))).rejects.toThrow('PACK_INTEGRITY')
 expect(stores.has(packCacheName(pack))).toBe(false)
 await downloadPack(pack,storage,request(bytes))
 expect(await hasPack(pack,storage)).toBe(true)
 expect(await removePack(pack,storage)).toBe(true)
 expect([...stores.keys()]).toEqual(['avenor-app-core'])
})
