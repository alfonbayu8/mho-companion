import {test,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {CatalogCategoryStrip,CatalogResultCard,artFor,orderedCategoryChoices,catalogResultId} from './CatalogCards'
import {parseCatalog,catalogKinds} from './catalog'
const L=(i:string)=>i
const catalog=parseCatalog(JSON.stringify({catalog_schema_version:1,dataset_version:'synthetic',sources:[{id:'s',title:'Synthetic source',url:null,observed_at:'2026-12-20T00:00:00Z',region:null,patch:null,verification_status:'unverified',redistribution_status:'unknown'}],entities:catalogKinds.map(kind=>({id:kind+':synthetic',kind,original_name:'Synthetic '+kind,aliases:[],description:null,source_id:'s',verification_status:'unverified'})),relations:[]}))
test('category expansion retains every nonempty category, compact strip retains selected category',()=>{
 expect(orderedCategoryChoices(catalog,'all',true).visible).toHaveLength(catalogKinds.length)
 const visible=orderedCategoryChoices(catalog,'shop',false).visible
 expect(visible).toContain('shop');expect(visible).toHaveLength(4)
 const html=renderToStaticMarkup(<CatalogCategoryStrip catalog={catalog} kind="shop" L={L} onSelect={()=>{}}/>)
 expect(html).toContain('Shop');expect(html).toContain('Lihat semua kategori');expect(html).toContain('aria-expanded="false"')
 expect(artFor('currency')).not.toBe(artFor('material'))
 expect(artFor('material')).not.toBe(artFor('item'))
})
test('catalog result has a stable focus-return anchor and preserves declared verification',()=>{
 const entry=catalog.entities[0]
 const html=renderToStaticMarkup(<CatalogResultCard entity={entry} L={L} selected onOpen={()=>{}}/>)
 expect(html).toContain('id="'+catalogResultId(entry.id)+'"')
 expect(html).toContain('aria-pressed="true"')
 expect(html).toContain('data-kind="'+entry.kind+'"')
 expect(html).toContain('Belum terverifikasi')
})
