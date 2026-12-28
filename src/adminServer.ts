// Hosted-only API. No credential or privileged endpoint is bundled in the public app.
import {RELEASE_BRANCH,RELEASE_FILE,checkedPublic,validateNextRelease} from './adminPublication'
import type {Catalog} from './catalog'
import {catalogDiff} from './catalogUpdate'
export type AdminEnv={ACCESS_ISSUER?:string;ACCESS_AUD?:string;ADMIN_EMAIL?:string;ADMIN_ORIGIN?:string;GITHUB_RELEASE_TOKEN?:string;MHO_RELEASE_ENABLED?:string}
type Requester=typeof fetch
const MAX=5*1024*1024, repo='alfonbayu8/mho-companion'
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'",'Permissions-Policy':'camera=(), microphone=(), geolocation=()'}
const json=(data:unknown,status=200)=>Response.json(data,{status,headers})
class Problem extends Error{constructor(readonly status:number,message:string){super(message)}}
const fail=(status:number,code:string):never=>{throw new Problem(status,code)}
function configured(e:AdminEnv){
 if(!e.ACCESS_ISSUER||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(e.ACCESS_ISSUER)||!e.ACCESS_AUD||!e.ADMIN_EMAIL||!e.ADMIN_ORIGIN||!/^https:\/\/[^/?#]+$/.test(e.ADMIN_ORIGIN))fail(503,'ADMIN_NOT_CONFIGURED')
}
function bytes64(s:string){if(!/^[A-Za-z0-9_-]+$/.test(s))throw Error('JWT');return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))}
const decodePart=(p:string)=>JSON.parse(new TextDecoder().decode(bytes64(p)))
export async function authenticateAdmin(req:Request,e:AdminEnv,fetcher:Requester=fetch,now=Date.now()/1000){
 configured(e)
 if(new URL(req.url).origin!==e.ADMIN_ORIGIN)fail(403,'WRONG_ORIGIN')
 const token=req.headers.get('Cf-Access-Jwt-Assertion')
 if(!token||token.length>16000)fail(401,'LOGIN_REQUIRED')
 try{
  const parts=token!.split('.');if(parts.length!==3)throw Error('JWT')
  const [h,p,s]=parts,head=decodePart(h),claims=decodePart(p)
  if(head.alg!=='RS256'||typeof head.kid!=='string'||claims.iss!==e.ACCESS_ISSUER||
   !Array.isArray(claims.aud)||!claims.aud.includes(e.ACCESS_AUD)||typeof claims.exp!=='number'||claims.exp<=now||
   typeof claims.iat!=='number'||claims.iat>now+30||(claims.nbf!==undefined&&(typeof claims.nbf!=='number'||claims.nbf>now))||
   typeof claims.email!=='string'||claims.email.toLowerCase()!==e.ADMIN_EMAIL!.toLowerCase())throw Error('JWT')
  const res=await fetcher(e.ACCESS_ISSUER+'/cdn-cgi/access/certs',{redirect:'error'})
  if(!res.ok)throw Error('JWKS')
  const body=await res.json() as {keys?:Array<JsonWebKey&{kid?:string;alg?:string}>}
  const jwk=body.keys?.find(k=>k.kid===head.kid&&k.kty==='RSA'&&(!k.alg||k.alg==='RS256'))
  if(!jwk)throw Error('JWKS')
  const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify'])
  if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,bytes64(s),new TextEncoder().encode(h+'.'+p)))throw Error('JWT')
  return claims.email as string
 }catch{fail(401,'LOGIN_REQUIRED')}
}
async function boundedText(req:Request|Response,limit:number){
 const n=Number(req.headers.get('content-length')??0)
 if(n>limit)fail(413,'TOO_LARGE')
 if(!req.body)return ''
 const reader=req.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let total=0,raw=''
 try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>limit){await reader.cancel();fail(413,'TOO_LARGE')}raw+=decoder.decode(value,{stream:true})}return raw+decoder.decode()}finally{reader.releaseLock()}
}
const validSha=(x:unknown):x is string=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x)
const encode64=(str:string)=>{const bytes=new TextEncoder().encode(str);let raw='';for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(raw)}
function decode64(s:string){const b=Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0));if(b.length>MAX)fail(413,'TOO_LARGE');return new TextDecoder('utf-8',{fatal:true}).decode(b)}
function github(e:AdminEnv,fetcher:Requester){
 if(!e.GITHUB_RELEASE_TOKEN)fail(503,'RELEASE_TOKEN_NOT_CONFIGURED')
 return async(path:string,method='GET',data?:unknown)=>{
  const r=await fetcher('https://api.github.com/repos/'+repo+path,{method,redirect:'error',headers:{Authorization:'Bearer '+e.GITHUB_RELEASE_TOKEN,Accept:'application/vnd.github+json','Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28'},...(data===undefined?{}:{body:JSON.stringify(data)})})
  if(r.status===409||r.status===422)fail(409,'RELEASE_CONFLICT')
  if(!r.ok)fail(502,'GITHUB_UNAVAILABLE')
  return JSON.parse(await boundedText(r,8*1024*1024))
 }
}
async function readRelease(call:ReturnType<typeof github>,ref:string){
 const meta=await call('/contents/'+RELEASE_FILE+'?ref='+encodeURIComponent(ref))
 if(meta.type!=='file'||!validSha(meta.sha))fail(502,'INVALID_RELEASE_SLOT')
 const blob=await call('/git/blobs/'+meta.sha)
 if(blob.encoding!=='base64'||typeof blob.content!=='string')fail(502,'INVALID_RELEASE_SLOT')
 const c=JSON.parse(decode64(blob.content))
 return {sha:meta.sha as string,catalog:c===null?null:checkedPublic(c)}
}
async function history(call:ReturnType<typeof github>):Promise<{sha:string;date:string;message:string}[]>{
 const data=await call('/commits?sha='+RELEASE_BRANCH+'&path='+encodeURIComponent(RELEASE_FILE)+'&per_page=20')
 if(!Array.isArray(data))fail(502,'INVALID_HISTORY')
 return (data as Array<{sha:unknown;commit?:{committer?:{date?:unknown};message?:unknown}}>).filter(x=>validSha(x.sha)).map(x=>({sha:x.sha as string,date:String(x.commit?.committer?.date??''),message:String(x.commit?.message??'').slice(0,160)}))
}
export async function handleAdminApi(req:Request,e:AdminEnv,builtin:Catalog,fetcher:Requester=fetch):Promise<Response>{
 try{
  const email=await authenticateAdmin(req,e,fetcher)
  const u=new URL(req.url),path=u.pathname
  if(req.method==='GET'&&path==='/api/session')return json({email,releaseEnabled:e.MHO_RELEASE_ENABLED==='true'&&!!e.GITHUB_RELEASE_TOKEN})
  if(path==='/api/release'&&req.method==='GET'){
   const call=github(e,fetcher),current=await readRelease(call,RELEASE_BRANCH)
   return json({...current,history:await history(call)})
  }
  if(req.method==='GET'&&path==='/api/history'){
   const call=github(e,fetcher),ref=u.searchParams.get('sha')
   if(!validSha(ref)||!(await history(call)).some(x=>x.sha===ref))fail(404,'REVISION_NOT_FOUND')
   const previous=await readRelease(call,ref!)
   if(previous.catalog!==null)return json(previous)
   const current=await readRelease(call,RELEASE_BRANCH)
   return json({...previous,baselinePreview:current.catalog===null?null:{fromSha:current.sha,version:builtin.dataset_version,diff:catalogDiff(current.catalog,builtin)}})
  }
  if(path==='/api/release'&&req.method==='POST'){
   if(e.MHO_RELEASE_ENABLED!=='true')fail(403,'PUBLICATION_DISABLED')
   if(req.headers.get('origin')!==e.ADMIN_ORIGIN||req.headers.get('content-type')?.split(';')[0].trim()!=='application/json')fail(403,'CSRF_BLOCKED')
   const body=JSON.parse(await boundedText(req,MAX+8192))
   if(!body||!['PUBLISH','RESTORE_BASELINE'].includes(body.confirm)||!validSha(body.expectedSha))fail(400,'CONFIRMATION_REQUIRED')
   const call=github(e,fetcher),current=await readRelease(call,RELEASE_BRANCH)
   if(body.expectedSha!==current.sha)fail(409,'STALE_RELEASE')
   let value=body.catalog,rollback=false
   if(body.rollbackSha!==undefined){
    if(!validSha(body.rollbackSha)||!(await history(call)).some(x=>x.sha===body.rollbackSha))fail(404,'REVISION_NOT_FOUND')
    const previous=await readRelease(call,body.rollbackSha)
    if(previous.catalog===null){
     // Only an explicitly confirmed, historical null slot can restore the
     // existing bundled fallback. Never accept a client-supplied null publish.
     if(body.confirm!=='RESTORE_BASELINE'||body.catalog!==undefined)fail(400,'CONFIRMATION_REQUIRED')
     if(current.catalog===null)fail(400,'NO_CHANGE')
     const result=await call('/contents/'+RELEASE_FILE,'PUT',{message:'Rollback catalogue to bundled reference',content:encode64('null'),sha:current.sha,branch:RELEASE_BRANCH})
     if(!validSha(result.commit?.sha))fail(502,'INVALID_COMMIT')
     return json({commit:result.commit.sha,version:builtin.dataset_version,branch:RELEASE_BRANCH,restoredBaseline:true})
    }
    value=previous.catalog;rollback=true
   }
   if(body.confirm!=='PUBLISH')fail(400,'CONFIRMATION_REQUIRED')
   const c=validateNextRelease(builtin,current.catalog,value,rollback)
   const raw=JSON.stringify(c)
   if(new TextEncoder().encode(raw).length>MAX)fail(413,'TOO_LARGE')
   const result=await call('/contents/'+RELEASE_FILE,'PUT',{message:(rollback?'Rollback':'Publish')+' catalogue '+c.dataset_version,content:encode64(raw),sha:current.sha,branch:RELEASE_BRANCH})
   if(!validSha(result.commit?.sha))fail(502,'INVALID_COMMIT')
   return json({commit:result.commit.sha,version:c.dataset_version,branch:RELEASE_BRANCH})
  }
  return json({error:'NOT_FOUND'},404)
 }catch(err){return err instanceof Problem?json({error:err.message},err.status):json({error:err instanceof Error&&['PUBLIC_EXPORT_BLOCKED','KIND_LOCKED','REMOVAL_BLOCKED','NO_CHANGE','VERSION_REUSED'].includes(err.message)?err.message:'INVALID_REQUEST'},400)}
}
export async function protectAdminAsset(req:Request,e:AdminEnv,next:()=>Promise<Response>,fetcher:Requester=fetch){
 try{await authenticateAdmin(req,e,fetcher);const res=await next();const h=new Headers(res.headers);for(const [k,v] of Object.entries(headers))h.set(k,v);return new Response(res.body,{status:res.status,headers:h})}
 catch(err){return json({error:err instanceof Problem?err.message:'LOGIN_REQUIRED'},err instanceof Problem?err.status:401)}
}
