import { readFile,readdir } from 'node:fs/promises'
import { relative,join } from 'node:path'
import { Script,createContext } from 'node:vm'
import assert from 'node:assert/strict'
const expected=(await readdir('dist',{recursive:true,withFileTypes:true})).filter(x=>x.isFile()).map(p=>'/'+relative('dist',join(p.parentPath,p.name))).filter(x=>x!=='/sw.js').sort()
const script=await readFile('dist/sw.js','utf8')
const handler={},entries=new Map(),deleted=[]
let fail=false
const fakeCache={addAll:async req=>{if(fail)throw Error('network');for(const r of req)entries.set(r.url,'cached:'+r.url)},match:async path=>entries.get(path)}
const context=createContext({URL,Request:class {constructor(url,options){this.url=url;this.options=options}},self:{location:{origin:'https://example.invalid'},addEventListener:(type,fn)=>handler[type]=fn},caches:{open:async()=>fakeCache,delete:async(name)=>deleted.push(name)},fetch:async()=>{throw Error('offline')}})
new Script(script).runInContext(context)
let pending
await handler.install({waitUntil:p=>pending=p});await pending
assert.deepEqual([...entries.keys()].sort(),expected)
handler.activate({waitUntil:p=>pending=p});await pending;assert.equal(deleted.length,0)
let response
handler.fetch({request:{url:'https://example.invalid/',mode:'navigate',method:'GET'},respondWith:p=>response=p});assert.equal(await response,'cached:/index.html')
const asset=expected.find(x=>x.endsWith('.js'));handler.fetch({request:{url:'https://example.invalid'+asset,method:'GET'},respondWith:p=>response=p});assert.equal(await response,'cached:'+asset)
for(const req of [{url:'https://example.invalid/api/private',method:'GET'},{url:'https://example.invalid/index.html',method:'POST'},{url:'https://elsewhere.invalid/index.html',method:'GET'},{url:'https://example.invalid/index.html?personal=1',method:'GET'}]){
 let handled=false;handler.fetch({request:req,respondWith:()=>{handled=true}});assert.equal(handled,false)
}
fail=true;handler.install({waitUntil:p=>pending=p});await assert.rejects(pending,/network/);assert.equal(deleted.length,1)
console.log('Service worker VM smoke: precache coverage, offline navigation/asset, excluded requests, activation and failed install checks passed. Not a native browser test.')
