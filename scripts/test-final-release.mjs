// Genuine Chromium release checks; local production artifacts only.
// The second release is a synthetic version of the actual generated SW, not a deployment.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile,readdir,mkdir,writeFile,stat } from 'node:fs/promises'
import {relative,join,extname} from 'node:path'
import {performance} from 'node:perf_hooks'
const output='qa-release'
await mkdir(output,{recursive:true})
const files=(await readdir('dist',{recursive:true,withFileTypes:true})).filter(f=>f.isFile()).map(f=>relative('dist',join(f.parentPath,f.name)).replaceAll('\\','/'))
const allowed=new Set(files),bodies=new Map(await Promise.all(files.map(async f=>[f,await readFile(join('dist',f))])))
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.json':'application/json','.txt':'text/plain; charset=utf-8','.webmanifest':'application/manifest+json'}
const sw=bodies.get('sw.js').toString(),nameMatch=sw.match(/const NAME='([^']+)'/),coreMatch=sw.match(/const ASSETS=(\[[^\n]+\]);/)
assert.ok(nameMatch&&coreMatch)
const original=nameMatch[1],updated=original+'-qa-update',core=JSON.parse(coreMatch[1])
let version=1
const server=createServer((req,res)=>{
 const path=new URL(req.url,'http://127.0.0.1').pathname
 const file=path==='/'?'index.html':path.slice(1)
 if(!allowed.has(file)||req.method!=='GET'){res.writeHead(404).end();return}
 let body=bodies.get(file)
 if(version===2&&file==='sw.js')body=Buffer.from(sw.replace("const NAME='"+original+"'", "const NAME='"+updated+"'"))
 if(version===2&&file==='index.html')body=Buffer.from(body.toString().replace('</head>','<meta name="qa-release" content="2"></head>'))
 res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).end(body)
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const base='http://127.0.0.1:'+server.address().port,results=[],metrics=[],external=new Set(),violations=[]
const browser=await chromium.launch({headless:true})
const context=await browser.newContext({viewport:{width:800,height:1280},acceptDownloads:true})
const before=await context.newPage()
let page=before
function monitor(p){
 p.setDefaultTimeout(10000);p.setDefaultNavigationTimeout(25000)
 p.on('request',r=>{const url=r.url();if(/^https?:/.test(url)&&!url.startsWith(base+'/'))external.add(url)})
 p.on('console',m=>{if(/violat.*content security policy|refused to.*content security policy/i.test(m.text()))violations.push(m.text())})
}
monitor(page)
async function visit(p,route){
 await p.goto(base+'/#'+route,{waitUntil:'domcontentloaded'})
 await p.locator('main.content').waitFor()
 await p.waitForFunction(()=>!document.querySelector('.module-loading')&&!document.querySelector('.fatal'))
 await p.locator('main.content h1').first().waitFor()
}
async function step(name,fn){
 try{await fn();results.push({name,status:'pass'});console.log('PASS',name)}
 catch(e){results.push({name,status:'fail',error:String(e)});console.error('FAIL',name,String(e));await page.screenshot({path:output+'/failure-'+results.length+'.png'}).catch(()=>{})}
}
const profileSelect=()=>page.getByRole('combobox',{name:'Profil aktif'})
const originalID=()=>profileSelect().inputValue()
async function download(button,file){
 const [d]=await Promise.all([page.waitForEvent('download'),button.click()])
 await d.saveAs(file);assert.ok((await stat(file)).size>22)
}
async function assertBalance(){
 await visit(page,'/resources')
 const tile=page.getByRole('button',{name:/Catat saldo Release QA Ore/})
 await tile.waitFor();assert.match(await tile.innerText(),/123/)
}
try{
 await step('performance: 3 cold profiles and complete pre-cache budget',async()=>{
  const rawBytes=core.reduce((n,p)=>n+bodies.get(p.slice(1)).length,0)
  assert.ok(rawBytes<=5*1024*1024,'Core exceeds 5 MiB raw budget')
  for(let i=0;i<3;i++){
   const c=await browser.newContext({viewport:{width:360,height:800}})
   const p=await c.newPage();monitor(p)
   const start=performance.now()
   await visit(p,'/')
   const readyMs=Math.round(performance.now()-start)
   const nav=await p.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return {domContentLoaded:Math.round(n.domContentLoadedEventEnd),responseEnd:Math.round(n.responseEnd)}})
   const hero=p.locator('.field-hero>img')
   await hero.evaluate(el=>el.decode())
   metrics.push({scenario:'cold-unthrottled',trial:i+1,readyMs,heroDecodedMs:Math.round(performance.now()-start),...nav})
   await c.close()
  }
  const c=await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true})
  const p=await c.newPage();monitor(p)
  const cdp=await c.newCDPSession(p)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:100,downloadThroughput:200000,uploadThroughput:75000})
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
  const start=performance.now();await visit(p,'/')
  const readyMs=Math.round(performance.now()-start)
  await p.locator('.field-hero>img').evaluate(el=>el.decode())
  metrics.push({scenario:'cold-mobile-4x-1.6Mbps-100ms',readyMs,heroDecodedMs:Math.round(performance.now()-start)})
  await c.close()
  const median=metrics.filter(m=>m.scenario==='cold-unthrottled').map(m=>m.readyMs).sort((a,b)=>a-b)[1]
  console.log('METRICS',JSON.stringify({rawBytes,coreFiles:core.length,medianReadyMs:median,metrics}))
  assert.ok(median<3000,'Unthrottled median exceeds 3 s QA budget')
  assert.ok(readyMs<12000,'Throttled ready time exceeds 12 s QA budget')
 })
 await step('PWA manifest and native service worker installation/control',async()=>{
  await visit(page,'/')
  await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active,{},{timeout:25000})
  await page.reload({waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  const cached=await page.evaluate(async name=>(await (await caches.open(name)).keys()).length,original)
  assert.equal(cached,core.length)
  const manifest=await page.evaluate(async()=>await (await fetch('/manifest.webmanifest')).json())
  assert.equal(manifest.display,'standalone');assert.equal(manifest.scope,'/');assert.equal(manifest.icons.length,4)
  const cdp=await context.newCDPSession(page)
  try{console.log('INSTALLABILITY',JSON.stringify(await cdp.send('Page.getInstallabilityErrors')))}catch(e){console.log('INSTALLABILITY command unavailable',String(e))}
 })
 let profileId
 await step('synthetic profile and balance saved through UI',async()=>{
  await visit(page,'/hunter/account')
  await page.getByRole('textbox',{name:'Nickname'}).fill('Release QA Hunter')
  await page.getByRole('button',{name:'Buat profil',exact:true}).click()
  await profileSelect().waitFor();profileId=await originalID();assert.ok(profileId)
  await visit(page,'/resources')
  await page.getByRole('button',{name:/Tambah item/}).click()
  const dialog=page.locator('dialog[open]')
  await dialog.getByRole('textbox',{name:'Nama resource'}).fill('Release QA Ore')
  await dialog.getByRole('button',{name:'Tambah',exact:true}).click()
  await dialog.waitFor({state:'hidden'})
  await page.getByRole('button',{name:/Catat saldo Release QA Ore/}).click()
  await dialog.getByRole('textbox',{name:'Jumlah'}).fill('123')
  await dialog.getByRole('button',{name:'Konfirmasi',exact:true}).click()
  await dialog.waitFor({state:'hidden'})
  await assertBalance()
 })
 await step('optional wallpaper pack integrity install and removal',async()=>{
  await visit(page,'/settings')
  await page.getByRole('button',{name:'Unduh paket',exact:true}).click()
  await page.getByRole('button',{name:'Hapus paket',exact:true}).waitFor()
  await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent==='Hapus paket'&&!b.disabled))
  const present=await page.evaluate(async()=>{const {pack}=await(await fetch('/offline-packs.json')).json();const name='mho-optional-wallpaper-'+pack.sha256;const res=await(await caches.open(name)).match(pack.path);return !!res&& (await res.arrayBuffer()).byteLength===pack.bytes})
  assert.equal(present,true)
  await page.getByRole('button',{name:'Hapus paket',exact:true}).click()
  await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent==='Unduh paket'&&!b.disabled))
  assert.equal(await originalID(),profileId)
 })
 await step('offline cold reload, profile, lazy Wiki/Planner, optional pack absent',async()=>{
  const cdp=await context.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
  await context.setOffline(true)
  try{
   await page.reload({waitUntil:'domcontentloaded'});await page.locator('main.content').waitFor()
   assert.equal(await originalID(),profileId)
   await assertBalance()
   await visit(page,'/database/wiki/character?view=guide')
   await page.locator('.wiki-table-scroll:visible').first().waitFor()
   await visit(page,'/planner/tasks')
   assert.equal(await originalID(),profileId)
   await visit(page,'/settings')
   await page.getByRole('button',{name:'Unduh paket',exact:true}).waitFor()
   assert.equal(await page.getByRole('button',{name:'Hapus paket',exact:true}).isEnabled(),false)
  }finally{await context.setOffline(false)}
 })
 await step('offline pack retained and usable without network',async()=>{
  await page.getByRole('button',{name:'Unduh paket',exact:true}).click()
  await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent==='Hapus paket'&&!b.disabled))
  await context.setOffline(true)
  try{
   const got=await page.evaluate(async()=>{const {pack}=await(await fetch('/offline-packs.json')).json();const r=await fetch(pack.path);return {ok:r.ok,bytes:(await r.arrayBuffer()).byteLength,expected:pack.bytes}})
   assert.ok(got.ok&&got.bytes===got.expected)
  }finally{await context.setOffline(false)}
 })
 await step('profile ZIP export, corrupt ZIP rejected, clone restore preserves source',async()=>{
  await visit(page,'/settings')
  const file=output+'/synthetic-profile.zip'
  await download(page.getByRole('button',{name:'Ekspor ZIP',exact:true}),file)
  const input=page.getByLabel(/Pilih backup ZIP atau JSON lama/)
  await input.setInputFiles({name:'invalid.zip',mimeType:'application/zip',buffer:Buffer.from('PKinvalid')})
  await page.getByText('Backup tidak valid atau versinya tidak didukung. Tidak ada perubahan.').waitFor()
  assert.equal(await originalID(),profileId)
  assert.equal(await profileSelect().locator('option').count(),2)
  await input.setInputFiles(file)
  await page.getByRole('button',{name:'Konfirmasi impor',exact:true}).click()
  await page.waitForFunction(()=>document.querySelector('[aria-label="Profil aktif"]').options.length===3)
  const cloneId=await originalID();assert.notEqual(cloneId,profileId)
  await assertBalance()
  await profileSelect().selectOption(profileId);await page.waitForFunction(id=>document.querySelector('[aria-label="Profil aktif"]')?.value===id,profileId);await assertBalance()
 })
 await step('workspace ZIP export and clone restore preserves original profiles',async()=>{
  await visit(page,'/settings')
  const file=output+'/synthetic-workspace.zip'
  await download(page.getByRole('button',{name:'Ekspor ZIP seluruh data',exact:true}),file)
  const beforeIds=await profileSelect().locator('option').evaluateAll(es=>es.map(e=>e.value).filter(Boolean))
  await page.getByLabel(/Pulihkan ZIP atau JSON lama/).setInputFiles(file)
  await page.getByRole('button',{name:'Konfirmasi pemulihan',exact:true}).click()
  await page.getByText(/2 profil baru dipulihkan/).waitFor()
  await page.waitForFunction(()=>document.querySelector('[aria-label="Profil aktif"]').options.length===5)
  const afterIds=await profileSelect().locator('option').evaluateAll(es=>es.map(e=>e.value).filter(Boolean))
  assert.ok(beforeIds.every(id=>afterIds.includes(id)))
  await profileSelect().selectOption(profileId);await page.waitForFunction(id=>document.querySelector('[aria-label="Profil aktif"]')?.value===id,profileId);await assertBalance()
 })
 await step('language and theme persist after native reload',async()=>{
  await visit(page,'/settings')
  await page.getByLabel('Tema',{exact:true}).selectOption('light')
  await page.getByLabel('Bahasa',{exact:true}).selectOption('en')
  await page.waitForFunction(()=>document.documentElement.lang==='en'&&document.documentElement.dataset.theme==='light')
  await page.reload({waitUntil:'domcontentloaded'});await page.getByLabel('Language',{exact:true}).waitFor()
  assert.equal(await page.locator('html').getAttribute('data-theme'),'light')
  await page.getByLabel('Theme',{exact:true}).selectOption('dark')
  await page.getByLabel('Language',{exact:true}).selectOption('id')
  await page.waitForFunction(()=>document.documentElement.lang==='id')
 })
 await step('safe service worker update waits for original tab, then activates and preserves data',async()=>{
  await visit(page,'/resources');version=2
  await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()})
  await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting,{},{timeout:25000})
  await page.getByText('Pembaruan MHO Companion siap').waitFor()
  assert.equal(await page.locator('meta[name="qa-release"]').count(),0)
  // All clients close. Keep the browser context/storage, then open a new tab.
  await page.close()
  // Give the browser a client-free activation turn. Then verify the actual cache/version.
  await new Promise(resolve=>setTimeout(resolve,500))
  page=await context.newPage();monitor(page)
  await visit(page,'/resources')
  await page.waitForFunction(async()=>!(await navigator.serviceWorker.getRegistration())?.waiting,{},{timeout:25000})
  await page.reload({waitUntil:'domcontentloaded'})
  await page.locator('main.content').waitFor()
  assert.equal(await page.locator('meta[name="qa-release"]').getAttribute('content'),'2')
  assert.equal(await originalID(),profileId);await assertBalance()
  const keys=await page.evaluate(()=>caches.keys())
  assert.ok(keys.includes(original)&&keys.includes(updated))
 })
 await step('no external runtime requests or CSP violations in tested paths',async()=>{
  const notices=await page.evaluate(async()=>await(await fetch('/third-party-notices.txt')).text())
  assert.match(notices,/react@/);assert.match(notices,/MIT License/i)
  assert.deepEqual([...external],[])
  assert.deepEqual(violations,[])
  assert.match(await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content'),/connect-src 'self'/)
 })
}finally{
 await context.close();await browser.close();await new Promise(resolve=>server.close(resolve))
 await writeFile(output+'/results.json',JSON.stringify({results,metrics,coreFiles:core.length,coreBytes:core.reduce((n,p)=>n+bodies.get(p.slice(1)).length,0)},null,2))
}
const failed=results.filter(r=>r.status==='fail')
console.log('FINAL RELEASE QA',JSON.stringify({passed:results.length-failed.length,failed:failed.length,total:results.length}))
if(failed.length)process.exitCode=1
