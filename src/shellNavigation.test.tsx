import {test,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {Brand,CurrentLocation,ModuleNavigation,PrimaryNavigation} from './ShellNavigation'
import {modules,tabs} from './modules'
const L=(id:string)=>id
const render=(element:React.ReactNode)=>renderToStaticMarkup(<MemoryRouter>{element}</MemoryRouter>)
test('all 18 module paths remain available through the contextual or main navigation',()=>{
 for(const m of modules){
  const nav=render(<><PrimaryNavigation pathname={m.path} L={L}/><ModuleNavigation pathname={m.path} L={L}/></>)
  if(m.group==='settings')expect(nav).toContain('href="/settings"')
  else expect(nav).toContain('href="'+m.path+'"')
  expect(nav).toContain('aria-current="page"')
 }
 for(const tab of tabs){
   const mobile=render(<PrimaryNavigation pathname="/" L={L} mobile/>)
   expect(mobile).toContain('href="'+tab.path+'"')
   expect(mobile).toContain('data-icon="'+tab.group+'"')
   expect(mobile).toContain('data-group="'+tab.group+'"')
 }

})
test('context navigation only presents the relevant group, with current route and distinct accessible label',()=>{
 const desktop=render(<ModuleNavigation pathname="/hunter/builds" L={L}/>)
 const mobile=render(<ModuleNavigation pathname="/hunter/builds" L={L} mobile/>)
 for(const html of [desktop,mobile]){
  expect(html).toMatch(/<a[^>]*aria-current="page"[^>]*href="\/hunter\/builds"/)
  expect(html).toContain('href="/hunter/weapons"')
  expect(html).not.toContain('href="/planner/upgrades"')
  expect(html).toContain('aria-label="Modul Hunter"')
 }
 expect(render(<ModuleNavigation pathname="/settings" L={L} mobile/>)).toContain('aria-label="Pilih modul"')
 expect(render(<CurrentLocation pathname="/database/map" L={L}/>)).toContain('href="/database"')
 expect(render(<CurrentLocation pathname="/" L={L}/>)).toContain('Dashboard')
 expect(render(<Brand/>)).toContain('/icon192.png')
})
