import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {spawnSync} from 'node:child_process'
import {upgradeEstimate,energyEstimate} from '../portal/calculators.mjs'
const env={...process.env};for(const k of ['MHO_WEB_PRODUCTION','MHO_PORTAL_ORIGIN','MHO_APP_ORIGIN','MHO_ENABLE_ADS'])delete env[k]
const run=extra=>spawnSync(process.execPath,['scripts/build-portal.mjs'],{env:{...env,...extra},encoding:'utf8'})
assert.deepEqual(upgradeEstimate({stock:100,reserved:25,cost:100,perRun:10}),{free:75,deficit:25,runs:3})
assert.equal(upgradeEstimate({stock:0,reserved:0,cost:12,perRun:null}).runs,null)
assert.equal(upgradeEstimate({stock:80,reserved:10,cost:60,perRun:null}).runs,0)
assert.throws(()=>upgradeEstimate({stock:10,reserved:11,cost:1,perRun:null}))
assert.throws(()=>upgradeEstimate({stock:1,reserved:0,cost:1,perRun:0}))
assert.deepEqual(energyEstimate({stock:50,target:100,available:45,runCost:20,reward:20}),{runs:2,need:50,required:3,gain:40,remaining:10})
assert.throws(()=>energyEstimate({stock:0,target:100,available:45,runCost:0,reward:20}))
assert.throws(()=>energyEstimate({stock:0,target:1,available:1e9,runCost:1,reward:1e9}))
assert.equal(run({MHO_WEB_PRODUCTION:'1'}).status,1)
assert.equal(run({MHO_ENABLE_ADS:'1'}).status,1)
assert.equal(run({MHO_WEB_PRODUCTION:'1',MHO_PORTAL_ORIGIN:'https://public.example.invalid',MHO_APP_ORIGIN:'https://public.example.invalid'}).status,1)
assert.equal(run({MHO_WEB_PRODUCTION:'1',MHO_PORTAL_ORIGIN:'https://public.example.invalid',MHO_APP_ORIGIN:'http://app.example.invalid'}).status,1)
const production=run({MHO_WEB_PRODUCTION:'1',MHO_PORTAL_ORIGIN:'https://public.example.invalid',MHO_APP_ORIGIN:'https://app.example.invalid'})
assert.equal(production.status,0,production.stderr)
const home=await readFile('dist-portal/index.html','utf8')
assert(home.includes('https://app.example.invalid/#/'));assert(home.includes('rel="canonical" href="https://public.example.invalid/"'));assert(home.includes('index,follow'))
assert((await readFile('dist-portal/sitemap.xml','utf8')).includes('/guides/zenny-energy/'))
const preview=run({});assert.equal(preview.status,0,preview.stderr)
const files=(await readdir('dist-portal',{recursive:true,withFileTypes:true})).filter(x=>x.isFile())
const html=files.filter(x=>x.name.endsWith('.html'));assert.equal(html.length,8)
for(const file of html){const data=await readFile(file.parentPath+'/'+file.name,'utf8');assert(data.includes('noindex,nofollow'));assert(data.includes('http://127.0.0.1:8765/#/'));assert(!data.includes('adsbygoogle'));assert(!data.includes('source:core-costs'));assert(data.includes('<main id="main"'));for(const m of data.matchAll(/(?:src|href)="(\/[^"#?]*)"/g)){let path=m[1];if(path.endsWith('/'))path+='index.html';await readFile('dist-portal'+path)}}
assert((await readFile('dist-portal/robots.txt','utf8')).includes('Disallow: /'))
assert(!(await readdir('dist-portal')).includes('sitemap.xml'))
assert((await readFile('dist-portal/_headers','utf8')).includes("connect-src 'none'"))
console.log('Public portal build, links, SEO, separation, ads-off gate and calculator tests passed.')
