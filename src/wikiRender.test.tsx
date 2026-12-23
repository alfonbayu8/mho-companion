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
  expect(html.replace(/<[^>]*>/g,''),path).not.toContain('NaN')
  if(path.endsWith('/wiki'))for(const t of topics)expect(html).toContain('/database/wiki/'+t.id)
  if(path.endsWith('/visage')){expect(html).toContain('Visage Set Planner');expect(html).toContain('Visage Album');expect(html).toContain('56 Visage · 56 foto');expect(html).toContain('data:image/webp;base64,')}
  if(path.endsWith('/farming'))expect(html).toContain('Jumlah drop tidak pasti')
  if(path.endsWith('/character'))expect(html).toContain('Biaya belum lengkap')
 }
})

test('direct calculator and farming deep links render actionable requirements and selected category',()=>{
 const render=(path:string)=>renderToStaticMarkup(<MemoryRouter initialEntries={[path]}><Routes><Route path="/database/wiki" element={<WikiScreen L={L} fmt={fmt}/>}/><Route path="/database/wiki/:topic" element={<WikiScreen L={L} fmt={fmt}/>}/></Routes></MemoryRouter>)
 expect(render('/database/wiki')).toContain('/database/wiki/character?view=calculator')
 const calc=render('/database/wiki/character?view=calculator')
 expect(calc).toContain('Jalur upgrade');expect(calc).toContain('13 / 13')
 expect(calc).toContain('/database/wiki/farming?kind=material&amp;q=Verdant%20Dew')
 expect(calc).toContain('Stok belum dicatat');expect(calc).toContain('Biaya belum lengkap')
 const farming=render('/database/wiki/farming?kind=material&q=Verdant%20Dew')
 expect(farming).toContain('1 resource ditemukan');expect(farming).toContain('Verdant Dew');expect(farming).not.toContain('Shimmer Amber')
})

test('Buddy Atlas is the default view and calculator accepts a Buddy deep link',()=>{
 const render=(path:string)=>renderToStaticMarkup(<MemoryRouter initialEntries={[path]}><Routes><Route path="/database/wiki/:topic" element={<WikiScreen L={L} fmt={fmt}/>}/></Routes></MemoryRouter>)
 const atlas=render('/database/wiki/buddy')
 expect(atlas).toContain('aria-pressed="true" type="button">Buddy Atlas')
 expect(atlas).toContain('42 / 42')
 const calc=render('/database/wiki/buddy?view=calculator&buddy=Kojiro')
 expect(calc).toContain('value="Kojiro" selected=""')
 expect(calc).toContain('Kojiro · Buddy')
 expect(calc).toContain('Jumlah duplikat per tahap belum terverifikasi')
})
