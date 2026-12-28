// Real Chromium against the loopback-only Python preview, no external requests.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {guides} from '../portal/content.mjs'
const base='http://127.0.0.1:8767'
const routes=['/','/about/','/privacy/',...guides.map(g=>'/guides/'+g.slug+'/')]
const screens=[{width:360,height:800},{width:800,height:1280},{width:1280,height:800},{width:1366,height:768}]
const browser=await chromium.launch({headless:true})
let rendered=0,tools=0
const external=[],errors=[]
try{
 for(const viewport of screens){
  const c=await browser.newContext({viewport})
  const p=await c.newPage()
  p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(base+'/'))external.push(r.url())})
  p.on('pageerror',e=>errors.push(String(e)))
  for(const lang of ['id','en']){
   const prefix=lang==='en'?'/en':''
   for(const path of routes){
    const r=await p.goto(base+prefix+path,{waitUntil:'domcontentloaded'})
    assert.equal(r.status(),200);assert.equal(await p.locator('html').getAttribute('lang'),lang)
    assert.equal(await p.locator('h1').count(),1)
    assert.equal(await p.locator('meta[name="robots"]').getAttribute('content'),'noindex,nofollow')
    assert(await p.locator('a.language').isVisible(),JSON.stringify({viewport,lang,path}))
    assert.equal(await p.locator('a.language').getAttribute('href'),lang==='en'?path:'/en'+path)
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),JSON.stringify({viewport,lang,path}))
    rendered++
   }
   await p.goto(base+prefix+'/guides/upgrade-planner/')
   const f=p.locator('form[data-tool="upgrade"]')
   for(const [name,value] of [['stock','100'],['reserved','25'],['cost','100'],['per_run','10']])await f.locator('[name="'+name+'"]').fill(value)
   await f.locator('button').click()
   const result=p.locator('output');await result.getByText(lang==='en'?'Minimum shortage:':'Kekurangan minimum:',{exact:false}).waitFor()
   assert.equal(await result.locator('strong').allTextContents().then(a=>a.join(',')),'75,25,3')
   await f.locator('[name="reserved"]').fill('101');await f.locator('button').click()
   await result.getByText(lang==='en'?'Reserved stock cannot exceed total stock.':'Cadangan tidak boleh melebihi stok.').waitFor()
   tools++
   await p.goto(base+prefix+'/guides/zenny-energy/')
   const energy=p.locator('form[data-tool="energy"]')
   for(const [name,value] of [['stock','50'],['target','100'],['available','45'],['run_cost','20'],['reward','20']])await energy.locator('[name="'+name+'"]').fill(value)
   await energy.locator('button').click();await p.locator('output strong').first().waitFor()
   assert.equal((await p.locator('output strong').allTextContents()).join(','),'50,3,2,40,10');tools++
   await p.goto(base+prefix+'/guides/season-shop/')
   const shop=p.locator('form[data-tool="shop"]')
   for(const [name,value] of [['budget','1000'],['price','50'],['pack_size','200'],['limit','10'],['desired','550']])await shop.locator('[name="'+name+'"]').fill(value)
   await shop.locator('button').click();await p.locator('output strong').first().waitFor()
   assert.equal((await p.locator('output strong').allTextContents()).join(','),'10,3,600,150,850,0');tools++
   await p.goto(base+prefix+'/guides/server-time/')
   await p.locator('[name="utc"]').fill('2026-12-24T20:00');await p.locator('form[data-tool="time"] button').click()
   await p.locator('output').getByText(lang==='en'?'Device local time:':'Waktu perangkat:',{exact:false}).waitFor()
   assert.equal(await p.locator('output div').count(),4);tools++
   await p.goto(base+prefix+'/guides/event-checklist/')
   await p.locator('[data-checklist] input').first().check()
   await p.waitForFunction(expected=>document.querySelector('[data-progress]')?.textContent===expected,lang==='en'?'1 of 5 complete · this session only.':'1 dari 5 selesai · hanya sesi ini.');tools++
   await p.locator('a.language').click();await p.waitForURL(base+(lang==='en'?'':'/en')+'/guides/event-checklist/')
   assert.equal(await p.locator('html').getAttribute('lang'),lang==='en'?'id':'en')
  }
  await c.close()
 }
 assert.deepEqual(external,[]);assert.deepEqual(errors,[])
 console.log('Bilingual Chromium QA',JSON.stringify({rendered,tools,languageSwitches:8,external:external.length,errors:errors.length}))
}finally{await browser.close()}
