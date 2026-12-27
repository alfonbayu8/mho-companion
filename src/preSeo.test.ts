import 'fake-indexeddb/auto'
import {afterEach,beforeEach,expect,test} from 'vitest'
import {AvenorDB,parseBackup} from './storage'
import {defaultWidgets,moveWidget,visibleWidgets} from './dashboardPreferences'
import {s1ChallengeMaximum,s1Journey} from './season1Challenges'

let db:AvenorDB
beforeEach(()=>{db=new AvenorDB('pre-seo-'+crypto.randomUUID())})
afterEach(async()=>{await db.delete()})
test('widget settings are profile-isolated, reorder DOM list, retain through restore',async()=>{
 const a=await db.createProfile('A'),b=await db.createProfile('B')
 const layout=moveWidget(defaultWidgets(),4,-1).map(w=>({...w,visible:w.id!=='stock'}))
 await db.setDashboardWidgets(a.id,layout)
 expect(visibleWidgets((await db.getSnapshot(a.id)).profile.dashboard_widgets)).toEqual(['checklist','target','events','farming'])
 expect((await db.getSnapshot(b.id)).profile.dashboard_widgets).toBeUndefined()
 const raw=await db.exportProfile(a.id),restored=await db.importProfile(raw)
 expect(restored.dashboard_widgets).toEqual(layout)
 expect(parseBackup(raw).profile.dashboard_widgets).toEqual(layout)
 await expect(db.setDashboardWidgets(a.id,layout.map(r=>({...r,id:'stock'})))).rejects.toThrow()
 expect((await db.getSnapshot(a.id)).profile.dashboard_widgets).toEqual(layout)
})
test('visual quality is device preference, persists and rejects invalid values',async()=>{
 await db.setPreferences({visual_quality:'data-saver'})
 await db.createProfile('A')
 await db.setPreferences({locale:'en'})
 expect(await db.preferences.get('device')).toMatchObject({visual_quality:'data-saver',locale:'en'})
 await expect(db.setPreferences({visual_quality:'invalid' as never})).rejects.toThrow()
})
test('recovery is bounded, restores a clone without touching current balances',async()=>{
 const a=await db.createProfile('A'),e=await db.addEntity(a.id,'Zenny','currency')
 await db.adjust(a.id,e.id,'set',100)
 const checkpoint=await db.createRecovery(a.id)
 await db.adjust(a.id,e.id,'set',200)
 await db.createRecovery(a.id);await db.createRecovery(a.id)
 await expect(db.createRecovery(a.id)).rejects.toThrow('RECOVERY_LIMIT')
 const restored=await db.restoreRecovery(checkpoint)
 expect(restored.id).not.toBe(a.id)
 expect((await db.getSnapshot(restored.id)).balances[0].quantity).toBe(100)
 expect((await db.getSnapshot(a.id)).balances[0].quantity).toBe(200)
 await db.deleteRecovery(checkpoint)
 expect(await db.recovery.count()).toBe(2)
 await expect(db.restoreRecovery(checkpoint)).rejects.toThrow('RECOVERY_NOT_FOUND')
})
test('Season 1 cumulative grade totals preserve the separate master order reward',()=>{
 expect(s1ChallengeMaximum('Master','S')).toEqual({'Cerulean Light Coin':1600,'Apex Challenge Order':2,Rutacoin:1200})
 expect(s1ChallengeMaximum('Master','A')['Cerulean Light Coin']).toBe(1200)
 expect(s1ChallengeMaximum('Normal','S')['Cerulean Light Coin']).toBe(2400)
 expect(s1Journey.map(row=>row.completed)).toEqual([330,360,390,420,450])
})
