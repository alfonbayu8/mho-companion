import { expect,test } from 'vitest'
import { modules,groupFor,tabs } from './modules'
test('18 modules have unique route and ID, five navigation groups',()=>{
 expect(modules).toHaveLength(18)
 expect(new Set(modules.map(m=>m.id)).size).toBe(18)
 expect(new Set(modules.map(m=>m.path)).size).toBe(18)
 expect(tabs).toHaveLength(5)
 for(const m of modules)expect(groupFor(m.path)).toBe(m.group)
 expect(modules.filter(m=>m.ready).map(m=>m.id)).toEqual(['M01','M02','M03','M04','M05','M06','M07','M08','M09','M10','M15','M18'])
})
