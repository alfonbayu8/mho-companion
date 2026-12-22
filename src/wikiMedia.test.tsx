import 'fake-indexeddb/auto'
import {expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {AvenorDB} from './storage'
import {emptyWiki,type WikiVisage} from './wikiDataset'
import {makeWikiBundle,parseWikiImport,photoURL,type WikiPhoto} from './wikiMedia'
import {VisageCard,VisageGallery,VisageLoadoutBoard,VisageSetDirectory,filterVisages} from './WikiVisage'
import {groupVisages,groupSets} from './visageGroups'
const L=(id:string)=>id
const v:WikiVisage={id:'test-visage',name:'Synthetic Visage',quality:'Superior',set:'Ink of Flames',cost:3,core_effect:'Synthetic effect',sources:['Synthetic hunt'],sketch_stats:[],source:'Synthetic fixture',verification:'observed',patch:null}
const dataset={...emptyWiki(),dataset_version:'test-1',visages:[v]}
const photo:WikiPhoto={visage_id:v.id,mime:'image/png',data:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jrN0AAAAASUVORK5CYII=',source:'Synthetic 1px test image'}
test('illustrated bundle round trip and legacy text import',()=>{
 const b=makeWikiBundle(dataset,[photo])
 expect(parseWikiImport(JSON.stringify(b))).toEqual({dataset,photos:[photo]})
 expect(parseWikiImport(JSON.stringify(dataset))).toEqual({dataset,photos:null})
 expect(photoURL(photo)).toMatch(/^data:image\/png;base64,/)
})
test('illustrated package rejects orphan IDs, duplicate images, SVG, remote links and disguised base64',()=>{
 for(const p of [[{...photo,visage_id:'missing'}],[photo,photo],[{...photo,mime:'image/svg+xml'}],[{...photo,data:'https://example.test/image.png'}],[{...photo,data:btoa('<svg onload="alert(1)"></svg>')}],[{...photo,mime:'image/webp'}],[{...photo,data:'A'.repeat(250000)}]]){
  expect(()=>parseWikiImport(JSON.stringify({format:'mho-wiki-illustrated',schema_version:1,dataset,photos:p}))).toThrow()
 }
})
test('media and dataset are atomic; existing profile, catalog and balances unaffected',async()=>{
 const d=new AvenorDB('illustrated-wiki-'+crypto.randomUUID())
 try{
  const profile=await d.createProfile('Synthetic profile'),e=await d.addEntity(profile.id,'Zenny','currency');await d.adjust(profile.id,e.id,'set',10)
  await d.installWiki(dataset,null,[photo],null)
  expect(await d.exportWiki()).toEqual(makeWikiBundle(dataset,[photo]))
  const row=await d.wikiCatalog.get('active')
  await expect(d.installWiki({...dataset,dataset_version:'bad'},dataset,[{...photo,visage_id:'orphan'}],row?.revision??null)).rejects.toThrow()
  expect(await d.exportWiki()).toEqual(makeWikiBundle(dataset,[photo]))
  await expect(d.installWiki(dataset,dataset,[],null)).rejects.toThrow('STALE_WIKI')
  expect(await d.wikiMedia.count()).toBe(1)
  await d.installWiki({...dataset,dataset_version:'next'},dataset,null,row?.revision??null)
  expect(await d.wikiMedia.get(v.id)).toEqual(photo)
  const next=(await d.wikiCatalog.get('active'))!
  await d.installWiki({...next.data,dataset_version:'changed',visages:[{...v,name:'Different synthetic identity'}]},next.data,null,next.revision??null)
  expect(await d.wikiMedia.count()).toBe(0)
  expect((await d.getSnapshot(profile.id)).balances[0].quantity).toBe(10)
  expect(await d.catalog.get('active')).toBeUndefined()
 }finally{await d.delete()}
})
test('full package replacement removes old photos and persists newly imported ones after reopening',async()=>{
 const key='wiki-reopen-'+crypto.randomUUID(),d=new AvenorDB(key)
 try{
  await d.installWiki(dataset,null,[photo],null)
  d.close();await d.open()
  expect((await d.exportWiki())?.photos).toEqual([photo])
  const r=(await d.wikiCatalog.get('active'))!
  await d.installWiki(dataset,r.data,[],r.revision??null)
  expect((await d.exportWiki())?.photos).toEqual([])
 }finally{await d.delete()}
})
test('Visage search uses normalized name, set, core and source; quality and cost filter together',()=>{
 const rows=[v,{...v,id:'another',name:'Synthetic second',quality:'Rare' as const,cost:1 as const}]
 expect(filterVisages(rows,'  synthetic effect  ','Ink of Flames','Superior','3')).toEqual([v])
 expect(filterVisages(rows,'SYNTHETIC HUNT','all','Rare','1')).toHaveLength(1)
 expect(filterVisages(rows,'not present','all','all','all')).toEqual([])
 expect(filterVisages(rows,'','all','Superior','1')).toEqual([])
})
test('gallery cards render actual imported image only for matching ID, honest placeholder otherwise',()=>{
 const full=renderToStaticMarkup(<VisageCard entry={v} photo={photo} L={L} open={()=>{}}/>)
 expect(full).toContain('data:image/png;base64,');expect(full).toContain('Synthetic Visage');expect(full).toContain('Cost 3')
 expect(full).not.toContain('Photo unavailable')
 const empty=renderToStaticMarkup(<VisageCard entry={v} photo={{...photo,visage_id:'wrong'}} L={L} open={()=>{}}/>)
 expect(empty).toContain('Foto belum tersedia');expect(empty).not.toContain('data:image/png;base64,')
})
test('visual loadout renders five slots and 12-unit budget, set directory labels all normal/special tiers',()=>{
 const board=renderToStaticMarkup(<VisageLoadoutBoard data={dataset} L={L}/>)
 expect(board.match(/class="visage-slot(?: |")/g)).toHaveLength(5)
 expect(board).toContain('aria-valuemax="12"');expect(board).toContain('Sisa cost: 12')
 const sets=renderToStaticMarkup(<VisageSetDirectory data={dataset} L={L}/>)
 expect(sets).toContain('2 / 4');expect(sets).toContain('1 / 2');expect(sets).toContain('Kushala Daora')
})

test('one gallery card per name and quality, all set memberships retained and variant conflicts visible',()=>{
 const other:WikiVisage={...v,id:'test-visage-water',set:'Ink of Water',cost:4,core_effect:'Other effect'}
 const rare:WikiVisage={...v,id:'test-visage-rare',quality:'Rare'}
 const rows=[v,other,rare]
 const groups=groupVisages(rows)
 expect(groups).toHaveLength(2)
 expect(groupSets(groups.find(g=>g.entry.quality==='Superior')!.variants)).toEqual(['Ink of Flames','Ink of Water'])
 expect(groupVisages(filterVisages(rows,'','Ink of Water','all','all'))).toHaveLength(1)
 expect(groupVisages(filterVisages(rows,'','Ink of Water','all','3'))).toHaveLength(0)
 const gallery=renderToStaticMarkup(<VisageGallery data={{...dataset,visages:rows}} L={L} onCalculate={()=>{}} onImport={()=>{}}/>)
 expect(gallery.match(/class="visage-card"/g)).toHaveLength(2)
 expect(gallery).toContain('2 Visage ditemukan')
 expect(gallery).toContain('Cost 3 / 4')
 expect(gallery).toContain('Core Effect berbeda menurut set')
 expect(gallery).toContain('Ink of Water')
 const board=renderToStaticMarkup(<VisageLoadoutBoard data={{...dataset,visages:rows}} L={L}/>)
 expect(board.match(/Synthetic Visage · Superior<\/option>/g)).toHaveLength(5)
})
