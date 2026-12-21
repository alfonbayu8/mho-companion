import 'fake-indexeddb/auto'
import {test,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {globalSearch,searchScore} from './globalSearch'
import {SearchResults} from './GlobalSearch'
import {CollectionScreen} from './HunterScreens'
import {AvenorDB} from './storage'
import {blankHunter,type Owned} from './hunter'
import {parseCatalog} from './catalog'
const L=(id:string)=>id,fmt=(n:number)=>String(n),date='2026-12-20T00:00:00Z'
const source={id:'s:demo',title:'Synthetic',url:null,observed_at:date,patch:null,region:null,verification_status:'unverified',redistribution_status:'unknown'}
const catalog=parseCatalog(JSON.stringify({catalog_schema_version:2,dataset_version:'demo',sources:[source],entities:[{id:'weapon:one',kind:'weapon',original_name:'Example bow',aliases:['EB'],description:null,source_id:source.id,verification_status:'unverified'}],relations:[],upgrade_templates:[{id:'template:one',name:'Example forge',subject_id:'weapon:one',source_id:source.id,verification_status:'unverified',from_stage:0,steps:[{stage:1,costs_complete:false,costs:[]}]}]}))
const own=(kind:Owned['kind'],name:string):Owned=>({id:crypto.randomUUID(),kind,name,element:'Fire',type:'Example',level:null,rarity:null,power:null,stage:null,character_id:null,status:'active',notes:'',created_at:date})
test('search ranks name matches before aliases, normalizes width, and matches multiword metadata',()=>{
 expect(searchScore('Example bow',['fire'],'Ｅxample bow')).toBe(0)
 expect(searchScore('Example bow',['EB'],'ex')).toBe(1)
 expect(searchScore('Example bow',['EB'],'eb')).toBe(3)
 expect(searchScore('Example bow',['fire'],'fire bow')).toBe(5)
 expect(searchScore('Example bow',['fire'],'ice bow')).toBeNull()
 expect(globalSearch('',undefined,catalog,L,fmt).every(g=>g.id==='modules')).toBe(true)
})
test('search results use precise local links and only the active profile; unknown balances remain unknown',async()=>{
 const db=new AvenorDB('search-'+crypto.randomUUID())
 try{
  const p=await db.createProfile('A'),q=await db.createProfile('B'),known=await db.addEntity(p.id,'Example coin','currency'),unknown=await db.addEntity(p.id,'Example ore','material'),other=await db.addEntity(q.id,'Example secret','material'),item=own('weapon','Example bow')
  await db.adjust(p.id,known.id,'set',0)
  await db.saveHunter(p.id,{...blankHunter(p.id),owned:[item]},0)
  const snap=await db.getSnapshot(p.id),groups=globalSearch('example',{...snap,entities:[...snap.entities,other]},catalog,L,fmt)
  const resources=groups.find(g=>g.id==='resources')!.results
  expect(resources).toHaveLength(2)
  expect(resources.find(r=>r.title==='Example coin')).toMatchObject({detail:'Mata uang · 0',to:'/resources?item='+known.id})
  expect(resources.find(r=>r.title==='Example ore')).toMatchObject({detail:'Material · Saldo belum diketahui',to:'/resources?item='+unknown.id})
  const collection=groups.find(g=>g.id==='collection')!.results
  expect(collection[0].to).toBe('/hunter/weapons?owned='+item.id)
  const data=groups.find(g=>g.id==='database')!.results
  expect(data.find(r=>r.title==='Example bow')?.to).toBe('/database?entry=weapon%3Aone')
  expect(data.find(r=>r.title==='Example forge')?.to).toBe('/planner/upgrades?template=template%3Aone')
  expect(globalSearch('example',undefined,catalog,L,fmt).find(g=>g.id==='collection')).toBeUndefined()
  expect(globalSearch('example forge',undefined,catalog,L,fmt).find(g=>g.id==='database')?.results[0].to).toBe('/database?entry=weapon%3Aone')
  expect(globalSearch('eb',snap,catalog,L,fmt).find(g=>g.id==='database')?.results[0].title).toBe('Example bow')
  const html=renderToStaticMarkup(<MemoryRouter><SearchResults groups={groups} L={L} close={()=>{}}/></MemoryRouter>)
  expect(html).toContain('Resource pribadi');expect(html).toContain('Game Database');expect(html).not.toContain('Example secret')
 }finally{await db.delete()}
})
test('search caps group results, preserving total; owned focus includes archived only in the correct collection',()=>{
 const a=own('weapon','Focused weapon'),b=own('weapon','Other weapon'),c=own('character','Focused character'),state={...blankHunter(crypto.randomUUID()),owned:[{...a,status:'archived' as const},b,c]}
 const html=renderToStaticMarkup(<MemoryRouter initialEntries={['/hunter/weapons?owned='+a.id]}><CollectionScreen state={state} L={L} kinds={['weapon']}/></MemoryRouter>)
 expect(html).toContain('Focused weapon');expect(html).not.toContain('Other weapon');expect(html).toContain('Lihat semua koleksi')
 const wrong=renderToStaticMarkup(<MemoryRouter initialEntries={['/hunter/weapons?owned='+c.id]}><CollectionScreen state={state} L={L} kinds={['weapon']}/></MemoryRouter>)
 expect(wrong).toContain('Instansi tidak ditemukan di profil ini');expect(wrong).not.toContain('Focused character')
 const large=parseCatalog(JSON.stringify({...catalog,entities:[...Array.from({length:12},(_,i)=>({...catalog.entities[0],id:'weapon:'+i,original_name:'Example '+i})),...catalog.entities]}))
 const group=globalSearch('example',undefined,large,L,fmt).find(g=>g.id==='database')!
 expect(group.total).toBe(14);expect(group.results).toHaveLength(8)
})
