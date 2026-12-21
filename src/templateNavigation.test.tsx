import {test,expect} from 'vitest'
import {MemoryRouter} from 'react-router-dom'
import {renderToStaticMarkup} from 'react-dom/server'
import {blankCatalog,saveSource,saveEntity,saveTemplate,type Source} from './studioModel'
import {templateRequirements,templatesForEntry,templatePath,catalogResourcePath,templateRangeFromParams} from './templateNavigation'
import {CatalogTemplateLinks} from './CatalogTemplateLinks'
const source:Source={id:'source:test',title:'Synthetic only',url:null,observed_at:'2026-12-20T00:00:00Z',region:null,patch:null,verification_status:'unverified',redistribution_status:'unknown'}
let catalog=saveSource(blankCatalog(),source)
for(const [id,kind,name] of [['weapon:test','weapon','Example weapon'],['material:ore','material','Example Ore'],['currency:coin','currency','Example Coin']] as const)catalog=saveEntity(catalog,{id,kind,original_name:name,aliases:[],description:null,source_id:source.id,verification_status:'unverified'})
const template={id:'template:test',name:'Example upgrade',subject_id:'weapon:test',source_id:source.id,verification_status:'unverified' as const,from_stage:0,steps:[{stage:1,costs_complete:false,costs:[{resource_id:'material:ore',quantity:null}]},{stage:2,costs_complete:true,costs:[{resource_id:'material:ore',quantity:7},{resource_id:'currency:coin',quantity:4}]}]}
catalog=saveTemplate(catalog,template)
test('requirements are unique across selected steps, and do not infer links by name',()=>{
 const linked={id:'local-ore',kind:'material' as const,catalog_ref:{id:'material:ore',dataset_version:'test'}}
 const rows=templateRequirements(template,catalog,[linked],0,2)!
 expect(rows.map(r=>r.entry.id)).toEqual(['material:ore','currency:coin'])
 expect(rows[0].linked?.id).toBe('local-ore')
 expect(rows[1].linked).toBeUndefined()
 expect(templateRequirements(template,catalog,[],0,1)?.map(r=>r.entry.id)).toEqual(['material:ore'])
 expect(templateRequirements(template,catalog,[],1,1)).toBeNull()
 expect(template.steps[0].costs[0].quantity).toBeNull()
})
test('subject and resource relationships identify relevant stages',()=>{
 expect(templatesForEntry(catalog,'weapon:test')[0]).toMatchObject({subject:true,stages:[]})
 expect(templatesForEntry(catalog,'currency:coin')[0]).toMatchObject({subject:false,stages:[2]})
 expect(templatesForEntry(catalog,'material:ore')[0].stages).toEqual([1,2])
 expect(templatesForEntry(catalog,'missing')).toEqual([])
})
test('planner and catalog links preserve stage range and encode identifiers',()=>{
 const planner=new URL(templatePath('a+b & c',1,2),'https://example.invalid')
 expect(planner.searchParams.get('template')).toBe('a+b & c')
 expect(templateRangeFromParams(template,planner.searchParams)).toEqual({from:1,to:2})
 const resource=new URL(catalogResourcePath('currency:coin','template:test',0,1),'https://example.invalid')
 expect(resource.pathname).toBe('/database')
 expect(resource.searchParams.get('returnTemplate')).toBe('template:test')
 expect(templateRangeFromParams(template,resource.searchParams)).toEqual({from:0,to:1})
 for(const invalid of ['from=&to=1','from=1.5&to=2','from=-1&to=2','from=2&to=1','from=0&to=99','from=1',''])expect(templateRangeFromParams(template,new URLSearchParams(invalid))).toEqual({from:0,to:2})
})
test('catalog related template cards link relevant stages or profile creation',()=>{
 const render=(hasProfile:boolean)=>renderToStaticMarkup(<MemoryRouter><CatalogTemplateLinks catalog={catalog} entryId="currency:coin" hasProfile={hasProfile} L={id=>id}/></MemoryRouter>)
 expect(render(true)).toContain('/planner/upgrades?template=template%3Atest&amp;from=1&amp;to=2')
 expect(render(true)).toContain('Example upgrade')
 expect(render(false)).toContain('/hunter/account')
})
