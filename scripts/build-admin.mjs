import {cp,mkdir,rm,writeFile} from 'node:fs/promises'
const dest=new URL('../hosting/admin/dist/',import.meta.url)
await rm(dest,{recursive:true,force:true});await mkdir(dest,{recursive:true})
await cp(new URL('../dist-studio/',import.meta.url),dest,{recursive:true})
await cp(new URL('../hosting/admin/_headers',import.meta.url),new URL('_headers',dest))
await writeFile(new URL('_routes.json',dest),JSON.stringify({version:1,include:['/*'],exclude:[]}))
console.log('Admin static assets packaged separately; no deploy, credentials or live data bundled.')
