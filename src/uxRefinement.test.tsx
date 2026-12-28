import {test,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {modulePickerGroups,moduleIsActive,ModulePickerContent} from './ModulePicker'
import {ModuleNavigation} from './ShellNavigation'
import {QualityContext} from './VisualQuality'
const L=(id:string,en:string)=>en
test('all 18 modules plus Wiki are reachable from any group, with current group first',()=>{
 const groups=modulePickerGroups('','/planner/farming')
 expect(groups[0].group).toBe('planner')
 const paths=groups.flatMap(g=>g.items.map(m=>m.path))
 expect(paths.length).toBe(19)
 expect(new Set(paths).size).toBe(19)
 expect(paths).toContain('/settings')
 expect(paths).toContain('/database/wiki')
 expect(modulePickerGroups('kalkulator','/').flatMap(g=>g.items.map(m=>m.path))).toEqual(['/database/wiki'])
 expect(modulePickerGroups('no-such-module','/')).toEqual([])
})
test('module launcher is available on settings and Wiki subroutes mark only the Wiki as current',()=>{
 expect(moduleIsActive('/database/wiki','/database/wiki/weapon')).toBe(true)
 expect(moduleIsActive('/database','/database/wiki/weapon')).toBe(false)
 const view=renderToStaticMarkup(<MemoryRouter><ModuleNavigation mobile pathname="/settings" L={L}/></MemoryRouter>)
 expect(view).toContain('aria-haspopup="dialog"')
 expect(view).toContain('Choose a module')
 const html=renderToStaticMarkup(<MemoryRouter><QualityContext.Provider value="data-saver"><ModulePickerContent query="" pathname="/database/wiki/weapon" L={L} close={()=>{}}/></QualityContext.Provider></MemoryRouter>)
 expect(html.match(/aria-current="page"/g)?.length).toBe(1)
 expect(html).not.toContain('<img')
 expect(html).toContain('Wiki &amp; Calculators')
 expect(html).toContain('Settings')
})
