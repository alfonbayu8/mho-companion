import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { relative, join } from 'node:path'
// Preserve upstream notices for distributed runtime dependencies.
const lock=JSON.parse(await readFile('package-lock.json','utf8'))
const notices=['MHO Companion — third-party runtime notices', 'Upstream license and notice texts follow.']
for(const [path,pkg] of Object.entries(lock.packages)){
 if(!path||pkg.dev)continue
 const names=(await readdir(path)).filter(n=>/^(license|licence|notice|copying)(\..+)?$/i.test(n)).sort()
 if(!names.some(n=>/^(license|licence|copying)/i.test(n)))throw new Error('Missing runtime license: '+path)
 const name=path.split('node_modules/').at(-1)
 notices.push('\n===== '+name+'@'+pkg.version+' =====')
 for(const n of names)notices.push('\n--- '+n+' ---\n'+await readFile(join(path,n),'utf8'))
}
await writeFile('dist/third-party-notices.txt',notices.join('\n')+'\n')
// Only decorative wallpaper is optional. Keep executable and essential artwork in core.
const optionalPath='/art/wilderness-wallpaper.webp'
const wallpaper=await readFile('dist'+optionalPath)
const sha256=createHash('sha256').update(wallpaper).digest('hex')
const pack={id:'wilderness-wallpaper',path:optionalPath,bytes:wallpaper.length,sha256}
await writeFile('dist/offline-packs.json',JSON.stringify({version:1,pack}))
const files=(await readdir('dist',{recursive:true,withFileTypes:true})).filter(p=>p.isFile()).map(p=>relative('dist',join(p.parentPath,p.name)).replaceAll('\\','/')).filter(p=>p!=='sw.js').sort()
const hash=createHash('sha256')
for(const file of files)hash.update(file).update(await readFile(join('dist',file)))
const build=hash.digest('hex').slice(0,20)
const paths=files.map(f=>'/'+f).filter(p=>p!==optionalPath)
const code=`// Auto-generated. Root-scope deployment only; review ADR before hosting.
const NAME='avenor-app-${build}';
const ASSETS=${JSON.stringify(paths)};
const PATHS=new Set(ASSETS);
const OPTIONAL_PATH=${JSON.stringify(optionalPath)};
const OPTIONAL_CACHE='mho-optional-wallpaper-${sha256}';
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
 if(u.pathname===OPTIONAL_PATH){
  e.respondWith(caches.open(OPTIONAL_CACHE).then(c=>c.match(OPTIONAL_PATH)).then(hit=>hit||fetch(e.request)));return;
 }
 if(PATHS.has(u.pathname))e.respondWith(caches.open(NAME).then(c=>c.match(u.pathname)).then(hit=>hit||fetch(e.request)));
});`;
await writeFile('dist/sw.js',code)
console.log('MHO Companion precache:',build,paths.length,'core assets; optional wallpaper:',wallpaper.length,'bytes')
