import 'fake-indexeddb/auto'
import {test,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter,Route,Routes} from 'react-router-dom'
import {WikiScreen} from './WikiScreen'
import {topics} from './wikiData'
const L=(id:string)=>id,fmt=(n:number)=>String(n)
test('Wiki hub and eight chapters render as guest with safe empty/candidate states',()=>{
 for(const path of ['/database/wiki',...topics.map(t=>'/database/wiki/'+t.id)]){
  const html=renderToStaticMarkup(<MemoryRouter initialEntries={[path]}><Routes><Route path="/database/wiki" element={<WikiScreen L={L} fmt={fmt}/>}/><Route path="/database/wiki/:topic" element={<WikiScreen L={L} fmt={fmt}/>}/></Routes></MemoryRouter>)
  expect(html.match(/<h1[ >]/g),path).toHaveLength(1)
  expect(html,path).not.toContain('NaN')
  if(path.endsWith('/wiki'))for(const t of topics)expect(html).toContain('/database/wiki/'+t.id)
  if(path.endsWith('/visage'))expect(html).toContain('Visage Set Planner')
  if(path.endsWith('/farming'))expect(html).toContain('Jumlah drop tidak pasti')
  if(path.endsWith('/character'))expect(html).toContain('Biaya belum lengkap')
 }
})
