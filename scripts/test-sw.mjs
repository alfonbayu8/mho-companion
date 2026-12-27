import { readFile,readdir } from 'node:fs/promises'
import { relative,join } from 'node:path'
import { Script,createContext } from 'node:vm'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {pack}=JSON.parse(await readFile('dist/offline-packs.json','utf8'))
const file=await readFile('dist'+pack.path)
assert.equal(file.length,pack.bytes);assert.equal(createHash('sha256').update(file).digest('hex'),pack.sha256)
const expected=(await readdir('dist',{recursive:true,withFileTypes:true})).filter(x=>x.isFile()).map(p=>'/'+relative('dist',join(p.parentPath,p.name))).filter(x=>x!=='/sw.js'&&x!==pack.path).sort()
const script=await readFile('dist/sw.js','utf8')
const handler={},stores=new Map(),deleted=[]
let fail=false
const open=async name=>{
 if(!stores.has(name))stores.set(name,new Map())
 const entries=stores.get(name)
 return {addAll:async req=>{if(fail)throw Error('network');for(const r of req)entries.set(r.url,'cached:'+r.url)},match:async path=>entries.get(path)}
}
const context=createContext({URL,Request:class {constructor(url,options){this.url=url;this.options=options}},self:{location:{origin:'https://example.invalid'},addEventListener:(type,fn)=>handler[type]=fn},caches:{open,delete:async(name)=>{deleted.push(name);stores.delete(name)}},fetch:async()=>{throw Error('offline')}})
new Script(script).runInContext(context)
let pending
await handler.install({waitUntil:p=>pending=p});await pending
const core=[...stores.keys()][0],entries=stores.get(core)
assert.deepEqual([...entries.keys()].sort(),expected)
handler.activate({waitUntil:p=>pending=p});await pending;assert.equal(deleted.length,0)
let response
handler.fetch({request:{url:'https://example.invalid/',mode:'navigate',method:'GET'},respondWith:p=>response=p});assert.equal(await response,'cached:/index.html')
const asset=expected.find(x=>x.endsWith('.js'));handler.fetch({request:{url:'https://example.invalid'+asset,method:'GET'},respondWith:p=>response=p});assert.equal(await response,'cached:'+asset)
// Optional wallpaper missing offline should not invalidate core; explicitly installed cache is read.
const optional='mho-optional-wallpaper-'+pack.sha256
handler.fetch({request:{url:'https://example.invalid'+pack.path,method:'GET'},respondWith:p=>response=p});await assert.rejects(response,/offline/)
stores.get(optional).set(pack.path,'optional-wallpaper')
handler.fetch({request:{url:'https://example.invalid'+pack.path,method:'GET'},respondWith:p=>response=p});assert.equal(await response,'optional-wallpaper')
assert.equal(entries.has(pack.path),false)
for(const req of [{url:'https://example.invalid/api/private',method:'GET'},{url:'https://example.invalid/index.html',method:'POST'},{url:'https://elsewhere.invalid/index.html',method:'GET'},{url:'https://example.invalid/index.html?personal=1',method:'GET'}]){
 let handled=false;handler.fetch({request:req,respondWith:()=>{handled=true}});assert.equal(handled,false)
}
fail=true;handler.install({waitUntil:p=>pending=p});await assert.rejects(pending,/network/);assert.deepEqual(deleted,[core]);assert(stores.has(optional))
console.log('Service worker VM smoke: core precache, optional pack fallback/isolation, offline navigation/asset, excluded requests, activation and failed install passed. Not a native browser test.')
