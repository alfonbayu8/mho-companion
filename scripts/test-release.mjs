// Dependency-free artifact and local HTTP smoke test. Never publishes or binds external interfaces.
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile,readdir} from 'node:fs/promises'
import {join,relative,extname} from 'node:path'
const dist='dist'
const files=(await readdir(dist,{recursive:true,withFileTypes:true})).filter(x=>x.isFile()).map(p=>relative(dist,join(p.parentPath,p.name))).sort()
assert(files.includes('index.html'));assert(files.includes('sw.js'))
assert(!files.some(f=>f.startsWith('data/')||f.endsWith('.map')||/backup|private-reference/i.test(f)))
// Check actual payload bytes, not just filenames: the original photos were bundled as base64.
const privatePortraits=(await Promise.all(['characterReferencePhotos','visageReferencePhotos'].map(async name=>Object.values(JSON.parse(await readFile('src/'+name+'.json','utf8')))))).flat()
const privateSignatures=privatePortraits.map(p=>p.replace(/^data:[^,]+,/, '').slice(0,160))
assert(privateSignatures.length>0&&privateSignatures.every(s=>s.length===160))
assert(!files.some(f=>f.includes('wiki-portraits')), 'Private portrait chunk leaked')
for(const f of files.filter(f=>/\.(js|html|css|json)$/.test(f))){
 const body=await readFile(join(dist,f),'utf8')
 for(const signature of privateSignatures)assert(!body.includes(signature), 'Private portrait leaked in '+f)
}
const notices=await readFile(join(dist,'third-party-notices.txt'),'utf8')
const lock=JSON.parse(await readFile('package-lock.json','utf8'))
for(const [path,pkg] of Object.entries(lock.packages))if(path&&!pkg.dev)assert(notices.includes('===== '+path.split('node_modules/').at(-1)+'@'+pkg.version+' ====='),path)
const manifest=JSON.parse(await readFile(join(dist,'manifest.webmanifest'),'utf8'))
assert.equal(manifest.name,'MHO Companion');assert.equal(manifest.short_name,'MHO');assert.equal(manifest.id,'/');assert.equal(manifest.start_url,'/#/');assert.equal(manifest.scope,'/');assert.equal(manifest.display,'standalone')
for(const i of manifest.icons){
  const png=await readFile(join(dist,i.src.slice(1))),[w,h]=i.sizes.split('x').map(Number)
  assert.equal(png.readUInt32BE(16),w);assert.equal(png.readUInt32BE(20),h)
}
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8'}
const allowed=new Set(files)
const server=createServer(async(req,res)=>{
  try{
    const path=new URL(req.url,'http://127.0.0.1').pathname
    const file=path==='/'?'index.html':path.slice(1)
    if(req.method!=='GET'||!allowed.has(file)){res.writeHead(404).end();return}
    res.writeHead(200,{'Content-Type':mime[extname(file)]??'application/octet-stream'}).end(await readFile(join(dist,file)))
  }catch{res.writeHead(500).end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
try{
 const base='http://127.0.0.1:'+server.address().port
 const root=await fetch(base+'/');assert.equal(root.status,200)
 const html=await root.text();assert(html.includes('<title>MHO Companion</title>'));assert(html.includes('name="robots" content="noindex,nofollow"'));assert(html.includes('manifest.webmanifest'));assert(html.includes('id="root"'));assert(html.includes('Content-Security-Policy'));for(const directive of ["script-src 'self'","connect-src 'self'","object-src 'none'","base-uri 'none'"])assert(html.replaceAll("&#39;","'").includes(directive),directive)
 for(const f of files){
   const response=await fetch(base+'/'+f)
   assert.equal(response.status,200,f)
   const actual=Buffer.from(await response.arrayBuffer()),expected=await readFile(join(dist,f))
   assert(actual.equals(expected),f)
   if(f.endsWith('.js')||f.endsWith('.html')){assert(!actual.includes('2026-12-20-private-starter-v'));assert(!actual.includes('source:core-costs'));assert(!actual.includes('DEMO - Contoh Fiktif'))}
 }
 assert.equal((await fetch(base+'/data/private-reference/catalog-2026-12-20-v2.json')).status,404)
 console.log('Release artifact + loopback HTTP smoke passed:',files.length,'files; manifest icons; byte-for-byte assets; private dataset and uncleared embedded portraits excluded. Not browser or deployment QA.')
}finally{await new Promise(resolve=>server.close(resolve))}
