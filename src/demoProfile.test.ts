import 'fake-indexeddb/auto'
import {expect,test} from 'vitest'
import {AvenorDB,parseBackup} from './storage'
import raw from '../data/demo/demo-profile.json?raw'
import {allocateTargets} from './planner'
test('optional fictional demo restores independently, references remapped, unknown stays unknown',async()=>{
 const expected=parseBackup(raw), db=new AvenorDB('demo-preview-'+crypto.randomUUID())
 try{
  const p=await db.createProfile('Existing personal profile')
  const demo=await db.importProfile(raw)
  const s=await db.getSnapshot(demo.id)
  expect(demo.id).not.toBe(expected.profile.id)
  expect(demo.nickname.startsWith('DEMO')).toBe(true)
  expect((await db.getSnapshot(p.id)).entities).toEqual([])
  expect(s.entities).toHaveLength(5)
  expect(s.balances).toHaveLength(4)
  expect(s.hunter.builds).toHaveLength(1)
  expect(s.hunter.builds[0].slots.filter(x=>x.reference.mode==='owned')).toHaveLength(4)
  expect(allocateTargets(s.targets,s.balances)[0].state).toBe('missing')
  expect(s.activity.farming).toHaveLength(2)
 }finally{await db.delete()}
})
