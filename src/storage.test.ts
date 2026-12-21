import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { AvenorDB, calculateBalance, parseBackup } from './storage'

let db:AvenorDB
beforeEach(()=>{db=new AvenorDB('avenor-test-'+crypto.randomUUID())})
afterEach(async()=>{await db.delete()})
describe('local profiles and ledger',()=>{
  test('new profile is empty, unknown is not zero, explicit zero is known',async()=>{
    const p=await db.createProfile('Synthetic A')
    expect((await db.getSnapshot(p.id)).entities).toEqual([])
    const e=await db.addEntity(p.id,'Synthetic gem','material')
    await expect(db.adjust(p.id,e.id,'add',5)).rejects.toThrow('UNKNOWN_BALANCE')
    expect((await db.getSnapshot(p.id)).balances).toEqual([])
    await db.adjust(p.id,e.id,'set',0)
    expect((await db.getSnapshot(p.id)).balances[0].quantity).toBe(0)
  })
  test('profile isolation includes mutation and preferences',async()=>{
    const a=await db.createProfile('A'),b=await db.createProfile('B')
    const e=await db.addEntity(a.id,'Test','currency')
    await db.adjust(a.id,e.id,'set',12)
    await expect(db.adjust(b.id,e.id,'set',9)).rejects.toThrow('PROFILE_MISMATCH')
    expect((await db.getSnapshot(b.id)).balances).toEqual([])
    await db.selectProfile(a.id)
    await db.setPreferences({locale:'en',theme:'light'})
    expect(await db.preferences.get('device')).toMatchObject({locale:'en',active_profile_id:a.id,theme:'light'})
  })
  test('transaction atomicity, invalid and duplicate entries',async()=>{
    const p=await db.createProfile('A'),e=await db.addEntity(p.id,'Test','item'),request=crypto.randomUUID()
    await db.adjust(p.id,e.id,'set',15,'fixture',request)
    await expect(db.adjust(p.id,e.id,'add',2,'duplicate',request)).rejects.toThrow('DUPLICATE')
    await expect(db.adjust(p.id,e.id,'subtract',16)).rejects.toThrow()
    await expect(db.adjust(p.id,e.id,'add',Number.MAX_SAFE_INTEGER)).rejects.toThrow()
    await expect(db.adjust(p.id,e.id,'add',1.5)).rejects.toThrow()
    await db.adjust(p.id,e.id,'subtract',5)
    const s=await db.getSnapshot(p.id)
    expect(s.balances[0].quantity).toBe(10)
    expect(s.transactions.map(t=>[t.sequence,t.delta])).toEqual([[1,15],[2,-5]])
    expect(s.profile.next_sequence).toBe(3)
  })
  test('parallel adjustments serialize and preserve ledger',async()=>{
    const p=await db.createProfile('A'), e=await db.addEntity(p.id,'Test','currency')
    await db.adjust(p.id,e.id,'set',0)
    await Promise.all([db.adjust(p.id,e.id,'add',5),db.adjust(p.id,e.id,'add',3)])
    const s=await db.getSnapshot(p.id)
    expect(s.balances[0].quantity).toBe(8)
    expect(s.transactions.map(x=>x.sequence)).toEqual([1,2,3])
  })
  test('close/reopen preserves actual IndexedDB fixture records',async()=>{
    const p=await db.createProfile('A'),e=await db.addEntity(p.id,'Test','currency')
    await db.adjust(p.id,e.id,'set',42)
    db.close()
    await db.open()
    expect((await db.getSnapshot(p.id)).balances[0].quantity).toBe(42)
  })
})
describe('versioned backup',()=>{
  test('validated import is isolated and retains known zero/unknown',async()=>{
    const a=await db.createProfile('A'),e=await db.addEntity(a.id,'Test','item')
    await db.addEntity(a.id,'Unknown','material')
    await db.adjust(a.id,e.id,'set',20)
    await db.adjust(a.id,e.id,'subtract',20)
    const raw=await db.exportProfile(a.id),copy=await db.importProfile(raw,'Copy')
    expect(copy.id).not.toBe(a.id)
    const s=await db.getSnapshot(copy.id)
    expect(s.entities.length).toBe(2);expect(s.balances[0].quantity).toBe(0)
    expect(s.balances[0].entity_id).not.toBe(e.id)
    expect(s.transactions.length).toBe(2)
    expect(parseBackup(await db.exportProfile(copy.id)).profile.nickname).toBe('Copy')
  })
  test('corrupt, future, cross-profile, negative intermediate history and duplicate IDs rejected before any write',async()=>{
    const a=await db.createProfile('A'),e=await db.addEntity(a.id,'Test','item')
    await db.adjust(a.id,e.id,'set',20)
    await db.adjust(a.id,e.id,'subtract',10)
    const raw=await db.exportProfile(a.id)
    const bad=[(x:any)=>{x.backup_schema_version=999},(x:any)=>{x.balances[0].quantity=99},(x:any)=>{x.entities[0].profile_id=crypto.randomUUID()},(x:any)=>{x.transactions[0].delta=-10;x.transactions[1].delta=20;x.transactions[1].mode='add'},(x:any)=>{x.transactions[1].id=x.transactions[0].id},(x:any)=>{x.transactions[0].sequence=2},(x:any)=>{x.balances=[]}]
    for(const mutate of bad){const x=JSON.parse(raw);mutate(x);await expect(db.importProfile(JSON.stringify(x))).rejects.toThrow()}
    expect(await db.profiles.count()).toBe(1)
    expect((await db.getSnapshot(a.id)).balances[0].quantity).toBe(10)
  })
  test('arithmetic safe integer and unknown guards',()=>{
    expect(calculateBalance(undefined,'set',0)).toEqual({quantity:0,delta:0})
    expect(()=>calculateBalance(undefined,'subtract',0)).toThrow()
    expect(()=>calculateBalance(0,'subtract',1)).toThrow()
    expect(()=>calculateBalance(Number.MAX_SAFE_INTEGER,'add',1)).toThrow()
  })
})

test('stale preview cannot silently overwrite an intervening balance change',async()=>{
 const p=await db.createProfile('A'), e=await db.addEntity(p.id,'Test','material')
 await db.adjust(p.id,e.id,'set',20)
 await db.adjust(p.id,e.id,'add',5)
 await expect(db.adjust(p.id,e.id,'set',10,'',crypto.randomUUID(),{quantity:20})).rejects.toThrow('STALE_BALANCE')
 expect((await db.getSnapshot(p.id)).balances[0].quantity).toBe(25)
})
