import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { relative, join } from 'node:path'
const files=(await readdir('dist',{recursive:true,withFileTypes:true})).filter(p=>p.isFile()).map(p=>relative('dist',join(p.parentPath,p.name)).replaceAll('\\','/')).filter(p=>p!=='sw.js').sort()
const hash=createHash('sha256')
for(const file of files)hash.update(file).update(await readFile(join('dist',file)))
const build=hash.digest('hex').slice(0,20)
const paths=files.map(f=>'/'+f)
const code=`// Auto-generated. Root-scope deployment only; review ADR before hosting.
const NAME='avenor-app-${build}';
const ASSETS=${JSON.stringify(paths)};
const PATHS=new Set(ASSETS);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(NAME);
 try {
  await c.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})));
  for(const path of ASSETS)if(!await c.match(path))throw new Error('Incomplete cache');
 }catch(err){await caches.delete(NAME);throw err}
})()));
// Intentionally do not skipWaiting or claim existing tabs. Activation happens
// naturally after old controlled tabs close. Keep old validated caches for rollback.
// Cache cleanup is a separate maintenance gate; do not clear player IndexedDB.
self.addEventListener('activate',e=>e.waitUntil(Promise.resolve()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==self.location.origin||u.search)return;
 if(e.request.mode==='navigate'&&(u.pathname==='/'||u.pathname==='/index.html')){
  e.respondWith(caches.open(NAME).then(c=>c.match('/index.html')).then(hit=>hit||fetch(e.request)));return;
 }
 if(PATHS.has(u.pathname))e.respondWith(caches.open(NAME).then(c=>c.match(u.pathname)).then(hit=>hit||fetch(e.request)));
});`;
await writeFile('dist/sw.js',code)
console.log('MHO Companion precache:',build,files.length,'assets')
