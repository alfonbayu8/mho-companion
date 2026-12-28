import {expect,test} from 'vitest'
import {blankCatalog,type CatalogV3} from './studioModel'
import {selectPublishedCatalog,validateNextRelease} from './adminPublication'
import {bundledReferenceCatalog,referenceCatalog} from './referenceCatalog'
import {handleAdminApi,authenticateAdmin,protectAdminAsset,type AdminEnv} from './adminServer'
import {cellsToTsv} from './adminExcel'
import {parseDelimited} from './studioModel'
const src={id:'source:test',title:'Synthetic QA',url:null,observed_at:'2026-12-28T00:00:00Z',patch:null,region:null,redistribution_status:'permitted' as const,verification_status:'verified' as const}
const base:CatalogV3={...blankCatalog(),dataset_version:'base',sources:[src],entities:[{id:'item:qa',kind:'item',original_name:'Synthetic QA',aliases:[],description:null,source_id:src.id,verification_status:'verified'}]}
const next={...base,dataset_version:'v2',entities:base.entities.map(e=>({...e,description:'Synthetic edit'}))}
test('release slot defaults to bundled catalogue and fails closed on unsafe or destructive release',()=>{
 expect(selectPublishedCatalog(base,null)).toBe(base)
 expect(selectPublishedCatalog(base,next)).toEqual(next)
 expect(referenceCatalog.entities.length).toBeGreaterThanOrEqual(bundledReferenceCatalog.entities.length)
 expect(()=>selectPublishedCatalog(base,{...next,sources:[{...src,redistribution_status:'unknown'}]})).toThrow('PUBLIC_EXPORT_BLOCKED')
 expect(()=>validateNextRelease(base,next,{...next,dataset_version:'v3',entities:[{...next.entities[0],kind:'material'}]})).toThrow('KIND_LOCKED')
 expect(()=>validateNextRelease(base,next,{...next,dataset_version:'v2',entities:base.entities})).toThrow('VERSION_REUSED')
 expect(()=>selectPublishedCatalog(base,{...next,entities:[{...next.entities[0],id:'item:other'}]})).toThrow('REMOVAL_BLOCKED')
 expect(validateNextRelease(base,next,base,true)).toEqual(base)
})
test('Excel values remain exact, blanks and quotes preserved; ragged extra columns fail',()=>{
 const rows=[['kind','name','aliases'],['item','A "quoted" item',''],['item','Multiline\ntext','a|b']]
 expect(parseDelimited(cellsToTsv(rows),'\t')).toEqual(rows)
 expect(()=>cellsToTsv([['kind'],['item','too many']])).toThrow()
})
const origin='https://admin.example.com',issuer='https://mho-test.cloudflareaccess.com',sha='a'.repeat(40),commit='b'.repeat(40)
const env:AdminEnv={ACCESS_ISSUER:issuer,ACCESS_AUD:'test-aud',ADMIN_EMAIL:'owner@example.com',ADMIN_ORIGIN:origin,GITHUB_RELEASE_TOKEN:'synthetic-secret',MHO_RELEASE_ENABLED:'true'}
const raw64=(data:Uint8Array)=>btoa(String.fromCharCode(...data))
const b64=(data:Uint8Array)=>raw64(data).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
async function fixture(options:{current?:CatalogV3|null;previous?:CatalogV3|null}={}){
 const pair=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify'])
 const jwk={...await crypto.subtle.exportKey('jwk',pair.publicKey),kid:'test-key',alg:'RS256'}
 const sign=async(overrides:Record<string,unknown>={})=>{
  const enc=new TextEncoder(),h=b64(enc.encode(JSON.stringify({alg:'RS256',kid:'test-key'}))),p=b64(enc.encode(JSON.stringify({iss:issuer,aud:['test-aud'],exp:Date.now()/1000+300,iat:Date.now()/1000-60,email:'owner@example.com',...overrides})))
  return h+'.'+p+'.'+b64(new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',pair.privateKey,enc.encode(h+'.'+p))))
 }
 const calls:{url:string;method:string;body?:any}[]=[]
 const historyBlob='d'.repeat(40),current=options.current===undefined?base:options.current,previous=options.previous===undefined?base:options.previous
 const fetcher:typeof fetch=async(input,init)=>{
  const url=String(input),method=init?.method??'GET',body=init?.body?JSON.parse(String(init.body)):undefined;calls.push({url,method,body})
  if(url===issuer+'/cdn-cgi/access/certs')return Response.json({keys:[jwk]})
  if(!url.startsWith('https://api.github.com/repos/alfonbayu8/mho-companion/'))throw Error('Unexpected endpoint')
  if(method==='PUT')return Response.json({commit:{sha:commit}})
  if(url.includes('/contents/'))return Response.json({type:'file',sha:url.endsWith('ref='+commit)?historyBlob:sha})
  if(url.includes('/git/blobs/'))return Response.json({encoding:'base64',content:raw64(new TextEncoder().encode(JSON.stringify(url.endsWith(historyBlob)?previous:current)))})
  if(url.includes('/commits?'))return Response.json([{sha:commit,commit:{committer:{date:'2026-12-28'},message:'Synthetic history'}}])
  throw Error('Unexpected endpoint')
 }
 const token=await sign()
 const req=(path:string,body?:unknown,headerToken=token,requestOrigin=origin)=>new Request(origin+path,{method:body===undefined?'GET':'POST',headers:{'Cf-Access-Jwt-Assertion':headerToken,Origin:requestOrigin,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})})
 return {sign,fetcher,calls,req,token}
}
test('admin authentication fails closed: missing config, wrong JWT claim, tampering and wrong host',async()=>{
 const f=await fixture()
 expect(await authenticateAdmin(f.req('/api/session'),env,f.fetcher)).toBe('owner@example.com')
 for(const claims of [{aud:['other']},{email:'intruder@example.com'},{exp:1},{iss:'https://evil.example'}]){
  const tok=await f.sign(claims)
  expect((await handleAdminApi(f.req('/api/session',undefined,tok),env,base,f.fetcher)).status).toBe(401)
 }
 const [h,p,s]=f.token.split('.');const bad=h+'.'+p+'.'+(s[0]==='A'?'B':'A')+s.slice(1)
 expect((await handleAdminApi(f.req('/api/session',undefined,bad),env,base,f.fetcher)).status).toBe(401)
 expect((await handleAdminApi(new Request(origin+'/api/session'),env,base,f.fetcher)).status).toBe(401)
 expect((await handleAdminApi(f.req('/api/session'),{},base,f.fetcher)).status).toBe(503)
 expect(f.calls.every(c=>c.url===issuer+'/cdn-cgi/access/certs')).toBe(true)
})
test('API uses only fixed slot and branch, blocks cross-origin, stale, disabled, unverified, and accepts reviewed data',async()=>{
 const f=await fixture(),payload={confirm:'PUBLISH',expectedSha:sha,catalog:next}
 expect((await handleAdminApi(f.req('/api/release',payload),{...env,MHO_RELEASE_ENABLED:'false'},base,f.fetcher)).status).toBe(403)
 expect((await handleAdminApi(f.req('/api/release',payload,f.token,'https://evil.example'),env,base,f.fetcher)).status).toBe(403)
 expect((await handleAdminApi(f.req('/api/release',{...payload,expectedSha:'c'.repeat(40)}),env,base,f.fetcher)).status).toBe(409)
 expect((await handleAdminApi(f.req('/api/release',{...payload,catalog:{...next,sources:[{...src,redistribution_status:'unknown'}]}}),env,base,f.fetcher)).status).toBe(400)
 expect(f.calls.filter(c=>c.method==='PUT')).toHaveLength(0)
 const result=await handleAdminApi(f.req('/api/release',payload),env,base,f.fetcher)
 expect(result.status).toBe(200);expect(await result.json()).toMatchObject({commit,branch:'data-release',version:'v2'})
 const writes=f.calls.filter(c=>c.method==='PUT');expect(writes).toHaveLength(1)
 expect(writes[0].url).toBe('https://api.github.com/repos/alfonbayu8/mho-companion/contents/src/adminPublishedCatalog.json')
 expect(writes[0].body.branch).toBe('data-release')
 expect(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(writes[0].body.content),c=>c.charCodeAt(0))))).toEqual(next)
 expect(result.headers.get('cache-control')).toBe('no-store')
})

test('first release recovery: historical null only, explicit confirmation, fresh SHA, no direct null publication',async()=>{
 const f=await fixture({current:next,previous:null})
 const payload={confirm:'RESTORE_BASELINE',expectedSha:sha,rollbackSha:commit}
 const preview=await handleAdminApi(f.req('/api/history?sha='+commit),env,base,f.fetcher)
 expect(preview.status).toBe(200)
 expect(await preview.json()).toMatchObject({catalog:null,baselinePreview:{fromSha:sha,version:'base',diff:{entities:{added:0,removed:0,changed:1}}}})
 const rejects=[{...payload,confirm:'PUBLISH'},{...payload,catalog:null},{confirm:'PUBLISH',expectedSha:sha,catalog:null},{...payload,rollbackSha:'e'.repeat(40)},{...payload,expectedSha:'c'.repeat(40)}]
 for(const p of rejects)expect((await handleAdminApi(f.req('/api/release',p),env,base,f.fetcher)).status).not.toBe(200)
 expect((await handleAdminApi(f.req('/api/release',payload),{...env,MHO_RELEASE_ENABLED:'false'},base,f.fetcher)).status).toBe(403)
 expect(f.calls.filter(x=>x.method==='PUT')).toHaveLength(0)
 const res=await handleAdminApi(f.req('/api/release',payload),env,base,f.fetcher)
 expect(res.status).toBe(200)
 expect(await res.json()).toMatchObject({commit,version:'base',restoredBaseline:true,branch:'data-release'})
 const [write]=f.calls.filter(x=>x.method==='PUT')
 expect(write.body.sha).toBe(sha)
 expect(write.body.branch).toBe('data-release')
 expect(atob(write.body.content)).toBe('null')
 expect(write.url).toContain('/contents/src/adminPublishedCatalog.json')
})
test('baseline restoration cannot be a no-op or restore non-null history using the baseline confirmation',async()=>{
 const f=await fixture({current:null,previous:null})
 const p={confirm:'RESTORE_BASELINE',expectedSha:sha,rollbackSha:commit}
 expect(await (await handleAdminApi(f.req('/api/release',p),env,base,f.fetcher)).json()).toEqual({error:'NO_CHANGE'})
 expect(await (await handleAdminApi(f.req('/api/history?sha='+commit),env,base,f.fetcher)).json()).toMatchObject({baselinePreview:null})
 expect(f.calls.some(x=>x.method==='PUT')).toBe(false)
 const g=await fixture({current:next,previous:base})
 expect(await (await handleAdminApi(g.req('/api/release',p),env,base,g.fetcher)).json()).toEqual({error:'CONFIRMATION_REQUIRED'})
 expect(g.calls.some(x=>x.method==='PUT')).toBe(false)
 const r=await handleAdminApi(g.req('/api/release',{...p,confirm:'PUBLISH'}),env,base,g.fetcher)
 expect(r.status).toBe(200)
 expect(await r.json()).toMatchObject({version:'base'})
})
test('hosted admin assets fail closed and valid owner gets security headers (mock identity)',async()=>{
 const f=await fixture()
 let served=0
 const asset=async()=>{served++;return new Response('synthetic admin JS',{headers:{'content-type':'text/javascript'}})}
 const wrong=new Request('https://preview.example.com/assets/main.js',{headers:{'Cf-Access-Jwt-Assertion':f.token}})
 expect((await protectAdminAsset(wrong,env,asset,f.fetcher)).status).toBe(403)
 expect((await protectAdminAsset(new Request(origin+'/assets/main.js'),env,asset,f.fetcher)).status).toBe(401)
 expect(served).toBe(0)
 const result=await protectAdminAsset(f.req('/assets/main.js'),env,asset,f.fetcher)
 expect(served).toBe(1)
 expect(result.status).toBe(200)
 expect(result.headers.get('x-robots-tag')).toBe('noindex, nofollow')
 expect(result.headers.get('cache-control')).toBe('no-store')
 expect(result.headers.get('content-type')).toBe('text/javascript')
})
