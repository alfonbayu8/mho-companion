import 'fake-indexeddb/auto'
import {expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {blankHunter,type Build,type Owned} from './hunter'
import {parseCatalog} from './catalog'
import {availableElements,catalogCounts,collectionCounts,describeBuild,filterCatalog,filterCollection,type CollectionFilters} from './collectionPresentation'
import {CollectionScreen,BuildScreen} from './HunterScreens'
import {OwnedCard,BuildCard} from './CollectionCards'
import {CatalogCategoryStrip,CatalogResultCard} from './CatalogCards'
const L=(id:string)=>id, date='2026-12-20T00:00:00Z'
const uid=()=>crypto.randomUUID()
const owned=(patch:Partial<Owned>={}):Owned=>({id:uid(),kind:'weapon',name:'Synthetic weapon',type:'Synthetic type',element:'',level:null,rarity:null,power:null,stage:null,character_id:null,notes:'',status:'active',created_at:date,...patch})
const defaults:CollectionFilters={kinds:['weapon'],kind:'all',query:'',element:'*',showArchived:false,sort:'level'}
test('collection filters respect category, instance identity, unknown vs zero, archive, element cases and sort',()=>{
 const zero=owned({level:0,element:'Fire'}),unknown=owned({element:' fire ',notes:'Farming plan'}),power=owned({level:10,element:'Water'}),archived=owned({status:'archived',level:99,element:'Ice'}),other=owned({kind:'character',level:100}),literal=owned({element:'?',level:5})
 const list=[zero,unknown,power,archived,other,literal]
 expect(collectionCounts(list,['weapon'])).toEqual({active:4,archived:1})
 expect(availableElements(list,['weapon'],'all',false).map(([k])=>k)).toEqual(['?','fire','water'])
 expect(filterCollection(list,defaults).map(o=>o.id)).toEqual([power.id,literal.id,zero.id,unknown.id])
 expect(filterCollection(list,{...defaults,element:'value:fire'}).map(o=>o.id)).toEqual([zero.id,unknown.id])
 expect(filterCollection(list,{...defaults,element:'value:?'}).map(o=>o.id)).toEqual([literal.id])
 expect(filterCollection([...list,owned({element:''})],{...defaults,element:'?'})).toHaveLength(1)
 expect(filterCollection(list,{...defaults,query:' FARMING PLAN '})).toEqual([unknown])
 expect(filterCollection(list,{...defaults,showArchived:true})[0]).toEqual(archived)
})
test('loadout coverage counts active owned references, not targets or archived gear; missing refs defensive',()=>{
 const active=owned({name:'Active owned'}),archived=owned({name:'Archived weapon',status:'archived'})
 const build:Build={id:uid(),name:'Synthetic loadout',notes:'',status:'active',created_at:date,slots:[
  {id:uid(),kind:'weapon',label:'Main',reference:{mode:'owned',owned_id:active.id}},
  {id:uid(),kind:'weapon',label:'Secondary',reference:{mode:'owned',owned_id:archived.id}},
  {id:uid(),kind:'character',label:'Target',reference:{mode:'planned',name:'Planned character'}},
  {id:uid(),kind:'equipment',label:'Invalid reference defense',reference:{mode:'owned',owned_id:uid()}}]}
 const model=describeBuild(build,[active,archived])
 expect([model.owned,model.archived,model.planned,model.missing,model.total]).toEqual([1,1,1,1,4])
 expect(model.slots.map(s=>s.state)).toEqual(['owned','archived','planned','missing'])
 const html=renderToStaticMarkup(<BuildCard build={build} owned={[active,archived]} L={L} onEdit={()=>{}} onCopy={()=>{}}/>)
 expect(html).toContain('Slot dengan koleksi aktif')
 expect(html).toContain('value="1" max="4"')
 expect(html).toContain('Planned character')
 expect(html).toContain('Referensi tidak ditemukan')
})
test('collection and build server rendering preserves manual entries, duplicate labels, contextual cover and empty state',()=>{
 const first=owned({name:'Same name',level:0}),second=owned({name:'Same name'})
 const state={...blankHunter(uid()),owned:[first,second]}
 const markup=renderToStaticMarkup(<MemoryRouter><CollectionScreen state={state} L={L} kinds={['weapon']}/></MemoryRouter>)
 expect(markup).toContain('/art/armory-cover.webp')
 expect(markup).toContain('ID: '+first.id.slice(0,6))
 expect(markup).toContain('ID: '+second.id.slice(0,6))
 expect(markup).toContain('Galeri')
 expect(markup).toContain('Daftar')
 const card=renderToStaticMarkup(<OwnedCard item={first} L={L} onEdit={()=>{}}/>)
 expect(card).toContain('<strong>0</strong>')
 expect(card).toContain('<strong>—</strong>')
 const build=renderToStaticMarkup(<MemoryRouter><BuildScreen state={state} L={L}/></MemoryRouter>)
 expect(build).toContain('/art/loadout-cover.webp')
 expect(build).toContain('Belum ada build')
 expect(build).not.toContain('<progress')
})
test('catalog filters declared verification independently and category counts reflect actual dataset',()=>{
 const raw={catalog_schema_version:1,dataset_version:'synthetic',sources:[{id:'s',title:'Synthetic source',url:null,observed_at:date,patch:null,region:null,redistribution_status:'unknown',verification_status:'unverified'}],entities:[
  {id:'w',kind:'weapon',original_name:'Synthetic bow',aliases:['Alias'],description:null,source_id:'s',verification_status:'verified'},
  {id:'c',kind:'character',original_name:'Synthetic character',aliases:[],description:null,source_id:'s',verification_status:'unverified'},
  {id:'d',kind:'weapon',original_name:'Other',aliases:['Alias'],description:null,source_id:'s',verification_status:'conflicting'}],relations:[]}
 const cat=parseCatalog(JSON.stringify(raw))
 expect(catalogCounts(cat).get('weapon')).toBe(2)
 expect(filterCatalog(cat,' alias ','weapon','verified').map(e=>e.id)).toEqual(['w'])
 expect(filterCatalog(cat,'','all','conflicting').map(e=>e.id)).toEqual(['d'])
 expect(filterCatalog(cat,'','character','verified')).toEqual([])
 const categories=renderToStaticMarkup(<CatalogCategoryStrip catalog={cat} kind="weapon" L={L} onSelect={()=>{}}/>)
 expect(categories).toContain('Senjata')
 expect(categories).toContain('Karakter')
 expect(categories).not.toContain('Monster')
 const result=renderToStaticMarkup(<CatalogResultCard entity={cat.entities[0]} source={cat.sources[0]} L={L} selected={false} onOpen={()=>{}}/>)
 expect(result).toContain('Terverifikasi*')
 expect(result).toContain('Synthetic source')
 expect(result).not.toContain('http')
})
