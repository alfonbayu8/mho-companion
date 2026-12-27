import 'fake-indexeddb/auto'
import {afterEach,beforeEach,expect,test} from 'vitest'
import {AvenorDB} from './storage'
import {activitySchema,blankActivity} from './activities'
import {recordEnergy,energyBudget,setAPClaim,activityPeriod,activityWeek,activityPoints} from './gameModes'
let db:AvenorDB
beforeEach(()=>{db=new AvenorDB('energy-claims-'+crypto.randomUUID())})
afterEach(async()=>{await db.delete()})
test('energy snapshots persist per profile, restore safely, and preserve recorded vs simulated values',async()=>{
 const a=await db.createProfile('A'),b=await db.createProfile('B')
 const at=new Date('2026-12-28T02:00:00Z'),state=(await db.getSnapshot(a.id)).activity
 const updated=recordEnergy(state,80,330,at)
 await db.saveActivity(a.id,updated,state.revision)
 expect(energyBudget(80,330,40)).toEqual({regular:120,stored:290,maxRuns:6})
 expect((await db.getSnapshot(a.id)).activity.energy_snapshot).toEqual({regular:80,stored:330,recorded_at:at.toISOString()})
 expect((await db.getSnapshot(b.id)).activity.energy_snapshot).toBeUndefined()
 await expect(db.saveActivity(a.id,recordEnergy(state,1,1,at),state.revision)).rejects.toThrow()
 const clone=await db.importProfile(await db.exportProfile(a.id))
 expect((await db.getSnapshot(clone.id)).activity.energy_snapshot).toEqual(updated.energy_snapshot)
 expect(()=>recordEnergy(state,121,0,at)).toThrow()
 expect(()=>recordEnergy(state,0,1201,at)).toThrow()
})
test('manual AP claim flags remain independent from AP estimates, reset and do not duplicate',async()=>{
 const p=await db.createProfile('A'),old=blankActivity(p.id)
 const before=new Date('2026-12-27T20:59:59Z'),after=new Date('2026-12-27T21:00:00Z')
 const day=activityPeriod(before),week=activityWeek(before)
 let a=setAPClaim(old,'daily',120,day,true,before)
 a=setAPClaim(a,'weekly',500,week,true,before)
 expect(a.ap_claims).toHaveLength(2)
 expect(activityPoints(a,before).today).toBe(0)
 expect(activityPoints(a,before).weekly).toBe(0)
 expect(setAPClaim(a,'daily',120,day,true,before)).toBe(a)
 expect(()=>setAPClaim(a,'daily',120,day,true,after)).toThrow('RESET_PERIOD_CHANGED')
 expect(()=>setAPClaim(a,'weekly',500,week,true,after)).toThrow('RESET_PERIOD_CHANGED')
 const next=setAPClaim(a,'daily',120,activityPeriod(after),true,after)
 expect(next.ap_claims).toHaveLength(3)
 const corrected=setAPClaim(next,'daily',120,activityPeriod(after),false,after)
 expect(corrected.ap_claims).toHaveLength(2)
 expect(()=>setAPClaim(a,'daily',500,day,true,before)).toThrow()
 expect(()=>activitySchema.parse({...a,ap_claims:[...a.ap_claims!,a.ap_claims![0]]})).toThrow()
 await db.saveActivity(p.id,corrected,0)
 const clone=await db.importProfile(await db.exportProfile(p.id))
 expect((await db.getSnapshot(clone.id)).activity.ap_claims).toEqual(corrected.ap_claims)
 expect((await db.getSnapshot(p.id)).balances).toEqual([])
})
