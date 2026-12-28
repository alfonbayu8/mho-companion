// Run against the production build on a loopback-only preview server.
// Playwright is installed by the dedicated QA workflow, not shipped with MHO.
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const base = process.env.MHO_QA_URL || 'http://127.0.0.1:4173'
const output = 'qa-browser'
const routes = ['/', '/hunter/account', '/resources', '/inventory', '/hunter/characters', '/hunter/weapons', '/hunter/visage', '/hunter/equipment', '/hunter/builds', '/planner/upgrades', '/planner/farming', '/planner/tasks', '/planner/events', '/planner/shops', '/database', '/database/map', '/analytics', '/settings', '/database/wiki', '/database/wiki/character']
const sizes = [{name:'phone',width:360,height:800},{name:'tablet-portrait',width:800,height:1280},{name:'tablet-landscape',width:1280,height:800},{name:'laptop',width:1366,height:768}]
await mkdir(output,{recursive:true})
const results=[]
const browser=await chromium.launch({headless:true})
try {
 for(const size of sizes){
  const context=await browser.newContext({viewport:{width:size.width,height:size.height},isMobile:size.name==='phone',hasTouch:size.name!=='laptop',deviceScaleFactor:1})
  const page=await context.newPage()
  page.setDefaultTimeout(8000)
  page.setDefaultNavigationTimeout(15000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  async function step(name,fn){
   try{await fn();results.push({size:size.name,test:name,status:'pass'});console.log('PASS',size.name,name)}
   catch(e){results.push({size:size.name,test:name,status:'fail',error:String(e)});console.error('FAIL',size.name,name,String(e));await page.screenshot({path:output+'/'+size.name+'-failure-'+results.length+'.png'}).catch(()=>{});await page.reload({waitUntil:'domcontentloaded'}).catch(()=>{})}
  }
  async function visit(route){
   await page.goto(base+'/#'+route,{waitUntil:'domcontentloaded'})
   await page.locator('main.content').waitFor({state:'visible'})
   await page.waitForFunction(()=>!document.querySelector('.module-loading')&&!document.querySelector('.fatal'))
   await page.locator('main.content h1').first().waitFor({state:'visible'})
  }
  await step('create isolated test profile',async()=>{
   await visit('/hunter/account')
   await page.getByRole('textbox',{name:'Nickname'}).fill('QA Hunter')
   await page.getByRole('button',{name:'Buat profil',exact:true}).click()
   await page.getByRole('combobox',{name:'Profil aktif'}).waitFor()
   assert.equal(await page.getByRole('combobox',{name:'Profil aktif'}).locator('option:checked').textContent(),'QA Hunter')
  })
  for(const route of routes)await step('render '+route,async()=>{
   await visit(route)
   const geometry=await page.evaluate(()=>({screen:innerWidth,document:document.documentElement.scrollWidth,header:document.querySelector('.app-header').getBoundingClientRect().height,padding:parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)}))
   assert.ok(geometry.document<=geometry.screen+2,JSON.stringify(geometry))
   assert.ok(geometry.padding>=geometry.header,JSON.stringify(geometry))
   if(['/','/planner/events','/database/wiki/character'].includes(route))await page.screenshot({path:output+'/'+size.name+'-'+(route==='/'?'dashboard':route.split('/').at(-1))+'.png',fullPage:false})
  })
  await step('module picker, search results and Escape focus',async()=>{
   await visit('/')
   const opener=page.locator('.module-picker-launch:visible').first()
   await opener.click()
   const dialog=page.locator('dialog[open]')
   await dialog.waitFor({state:'visible'})
   await dialog.getByRole('searchbox').fill('kalkulator')
   await dialog.getByRole('link',{name:/Wiki/}).waitFor()
   await page.keyboard.press('Escape')
   await dialog.waitFor({state:'hidden'})
   await page.waitForFunction(()=>document.activeElement?.classList.contains('module-picker-launch'))
  })
  await step('global search and modal keyboard close',async()=>{
   await visit('/')
   await page.locator('.topbar-search').click()
   const dialog=page.locator('dialog[open]')
   await dialog.getByRole('searchbox').fill('Zenny')
   await dialog.getByRole('status').waitFor()
   await page.keyboard.press('Escape')
   await dialog.waitFor({state:'hidden'})
   await page.waitForFunction(()=>document.activeElement?.classList.contains('topbar-search'))
  })
  await step('Wiki scroll regions and overflow hint',async()=>{
   await visit('/database/wiki/character?view=guide')
   const region=page.locator('.wiki-table-scroll:visible').first()
   await region.waitFor()
   await region.evaluate(el=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
   const measured=await region.evaluate(el=>({overflow:el.scrollWidth-el.clientWidth>1,focus:el.tabIndex,name:el.getAttribute('aria-label'),hint:el.getAttribute('aria-describedby')}))
   assert.ok(measured.name)
   if(measured.overflow){assert.equal(measured.focus,0);assert.ok(measured.hint)}
  })
  await step('seasonal Apex cost preview remains read-only',async()=>{
   await visit('/database/wiki/weapon?view=calculator')
   await page.getByRole('button',{name:'Apex Weapon',exact:true}).click()
   await page.getByLabel('Season',{exact:true}).selectOption('S1')
   await page.getByLabel('Pilih Apex weapon',{exact:true}).selectOption({index:1})
   const summary=page.getByText('R15–17: biaya musiman & simulasi reset',{exact:true})
   await summary.click()
   const panel=summary.locator('..')
   await panel.getByText('Kompensasi Zenny: belum diketahui',{exact:true}).waitFor()
   assert.ok((await panel.innerText()).includes('R17 → R14'))
  })
  await step('season talents reveal stage pairings without overflow',async()=>{
   await visit('/planner/tasks')
   const summary=page.getByText('Season 1 · Season Talents',{exact:true})
   await summary.click()
   const panel=summary.locator('..')
   await panel.getByText('Stage 5 · 3 pilihan',{exact:true}).click()
   await panel.getByText('Peningkatan stack HP penuh',{exact:true}).waitFor()
   assert.equal(await panel.getByText(/Pasangan Stage 3:/).count(),3)
   assert.ok((await panel.innerText()).includes('bukan nama resmi'))
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2))
  })
  await step('scheduled monster detail and evidence labels',async()=>{
   await visit('/database/wiki/monster?monster=Radiant%20Azure%20Rathalos')
   const dialog=page.locator('dialog[open]')
   await dialog.getByText('Radiant Azure Rathalos Tail VI',{exact:true}).waitFor()
   await dialog.getByText(/Belum terbukti tersedia saat ini/).waitFor()
   await dialog.getByText(/Bagian terkait \(bukan jaminan break\): Tail/).waitFor()
   await dialog.getByRole('button',{name:'Tutup',exact:true}).click()
   await dialog.waitFor({state:'hidden'})
  })
  await step('profile persists after reload',async()=>{
   await page.reload({waitUntil:'domcontentloaded'})
   await page.getByRole('combobox',{name:'Profil aktif'}).waitFor()
   assert.equal(await page.getByRole('combobox',{name:'Profil aktif'}).locator('option:checked').textContent(),'QA Hunter')
  })
  await step('no uncaught browser errors',async()=>assert.deepEqual(errors,[]))
  await context.close()
 }
} finally{await browser.close();await writeFile(output+'/results.json',JSON.stringify(results,null,2))}
const failures=results.filter(x=>x.status==='fail')
console.log(JSON.stringify({passed:results.length-failures.length,failed:failures.length,total:results.length}))
if(failures.length)process.exitCode=1
