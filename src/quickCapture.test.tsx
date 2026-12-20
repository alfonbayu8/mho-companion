import 'fake-indexeddb/auto'
import {afterEach,beforeEach,expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {AvenorDB,parseBackup,type BatchRecord,type Entity} from './storage'
import {buildCapture,parseTotal} from './quickCapture'
import {allocateTargets} from './planner'
import {DashboardScreen} from './DashboardScreen'
import {QuickCapture} from './QuickCapture'
let db:AvenorDB
beforeEach(()=>{db=new AvenorDB('batch-test-'+crypto.randomUUID())})
afterEach(async()=>{await db.delete()})
const L=(id:string)=>id,fmt=(n:number)=>String(n)
const expected=async(pid:string,eid:string)=>{const b=await db.balances.get([pid,eid]);return b?{quantity:b.quantity,updated_at:b.updated_at}:null}
const created=(name:string,quantity:number|null,kind:'currency'|'material'|'item'='material')=>({name,kind,quantity,pinned:true})

test('batch writes correct ordered set entries, preserves unknown and explicit zero, and updates planner',async()=>{
  const p=await db.createProfile('Synthetic hunter'),a=await db.addEntity(p.id,'Currency','currency'),b=await db.addEntity(p.id,'Gem','material')
  await db.adjust(p.id,a.id,'set',10)
  await db.saveTarget(p.id,{name:'Synthetic upgrade',from_stage:0,to_stage:1,multiplier:1,priority:1,status:'active',costs_complete:true,costs:[{stage:1,quantity:20,entity_id:a.id},{stage:1,quantity:5,entity_id:b.id}],notes:''})
  const data:BatchRecord={existing:[{entity_id:a.id,quantity:20,expected:await expected(p.id,a.id)},{entity_id:b.id,quantity:5,expected:null}],created:[created('Unknown',null),created('Zero',0)]}
  expect(await db.recordBatch(p.id,data)).toEqual({created:2,recorded:3})
  const s=await db.getSnapshot(p.id),unknown=s.entities.find(e=>e.original_name==='Unknown')!,zero=s.entities.find(e=>e.original_name==='Zero')!
  expect(s.balances.find(x=>x.entity_id===unknown.id)).toBeUndefined()
  expect(s.balances.find(x=>x.entity_id===zero.id)?.quantity).toBe(0)
  expect(unknown.pinned).toBe(true)
  expect(s.transactions.map(t=>[t.sequence,t.mode,t.delta])).toEqual([[1,'set',10],[2,'set',10],[3,'set',5],[4,'set',0]])
  expect(s.profile.next_sequence).toBe(5)
  expect(allocateTargets(s.targets,s.balances)[0].state).toBe('ready')
  expect(parseBackup(await db.exportProfile(p.id)).transactions).toHaveLength(4)
  const restored=await db.importProfile(await db.exportProfile(p.id),'Restored')
  expect((await db.getSnapshot(restored.id)).balances.map(x=>x.quantity).sort((a,b)=>a-b)).toEqual([0,5,20])
})
test('stale balance aborts whole batch, including earlier entries and new resources',async()=>{
  const p=await db.createProfile('A'),a=await db.addEntity(p.id,'A','material'),b=await db.addEntity(p.id,'B','material')
  await db.adjust(p.id,a.id,'set',2);await db.adjust(p.id,b.id,'set',3)
  const before=await expected(p.id,b.id)
  await db.adjust(p.id,b.id,'add',1)
  await expect(db.recordBatch(p.id,{existing:[{entity_id:a.id,quantity:10,expected:await expected(p.id,a.id)},{entity_id:b.id,quantity:7,expected:before}],created:[created('New',1)]})).rejects.toThrow('STALE_BALANCE')
  const s=await db.getSnapshot(p.id)
  expect(s.entities).toHaveLength(2);expect(s.transactions).toHaveLength(3);expect(s.balances.find(x=>x.entity_id===a.id)?.quantity).toBe(2)
})
test('cross-profile, duplicate IDs, duplicate normalized names, invalid quantities and large batch fail atomically',async()=>{
  const p=await db.createProfile('A'),q=await db.createProfile('B'),a=await db.addEntity(p.id,'Gem','material'),b=await db.addEntity(q.id,'Other','material')
  const valid={entity_id:a.id,quantity:3,expected:null}
  for(const data of [
    {existing:[valid,{entity_id:b.id,quantity:4,expected:null}],created:[]},
    {existing:[valid,valid],created:[]},
    {existing:[valid],created:[created(' Ｇｅｍ ',3)]},
    {existing:[valid],created:[created('New',null),created('new',3)]},
    {existing:[{...valid,quantity:-1}],created:[]},
    {existing:[valid],created:Array.from({length:100},(_,i)=>created('New '+i,null))}
  ])await expect(db.recordBatch(p.id,data)).rejects.toThrow()
  const s=await db.getSnapshot(p.id)
  expect(s.entities).toHaveLength(1);expect(s.balances).toEqual([]);expect(s.transactions).toEqual([])
  expect((await db.getSnapshot(q.id)).entities).toHaveLength(1)
})
test('unchanged total is not a transaction; competing batch sets serialize',async()=>{
  const p=await db.createProfile('A'),a=await db.addEntity(p.id,'A','material')
  await db.adjust(p.id,a.id,'set',5)
  expect(await db.recordBatch(p.id,{existing:[{entity_id:a.id,quantity:5,expected:await expected(p.id,a.id)}],created:[]})).toEqual({created:0,recorded:0})
  const base=await expected(p.id,a.id)
  const results=await Promise.allSettled([8,9].map(quantity=>db.recordBatch(p.id,{existing:[{entity_id:a.id,quantity,expected:base}],created:[]})))
  expect(results.filter(x=>x.status==='fulfilled')).toHaveLength(1)
  expect((await db.getSnapshot(p.id)).transactions).toHaveLength(2)
})
test('model distinguishes blank, zero, valid exact integer, shorthand and stale/duplicate rows',async()=>{
  expect(['','  ','0','012','1.5','1k','1e3','-1','9007199254740992','1,000'].map(parseTotal)).toEqual([null,null,0,12,undefined,undefined,undefined,undefined,undefined,undefined])
  const p=await db.createProfile('A'),a=await db.addEntity(p.id,'Gem','material'),b=await db.addEntity(p.id,'Unknown','item')
  await db.adjust(p.id,a.id,'set',3)
  const s=await db.getSnapshot(p.id)
  const result=buildCapture([{entity:a,balance:s.balances[0],amount:'3'},{entity:b,amount:'0'}],[{key:'x',name:'Gem',kind:'material',amount:'1',pinned:false},{key:'u',name:'New',kind:'item',amount:'',pinned:true}],s.entities,s.balances)
  expect(result.payload.existing).toEqual([{entity_id:b.id,quantity:0,expected:null}])
  expect(result.payload.created).toEqual([created('New',null,'item')])
  expect(result.issues.get('x')).toBe('duplicate')
  await db.adjust(p.id,a.id,'add',1)
  const newer=await db.getSnapshot(p.id)
  expect(buildCapture([{entity:a,balance:s.balances[0],amount:'5'}],[],s.entities,newer.balances).issues.get(a.id)).toBe('stale')
})
test('dashboard links to fast entry, quick capture exposes current totals, inventory excludes currencies',async()=>{
  const p=await db.createProfile('Synthetic'),a=await db.addEntity(p.id,'Synthetic currency','currency')
  await db.addEntity(p.id,'Synthetic gem','material');await db.adjust(p.id,a.id,'set',0)
  const s=await db.getSnapshot(p.id)
  const dashboard=renderToStaticMarkup(<MemoryRouter><DashboardScreen snapshot={s} L={L} fmt={fmt}/></MemoryRouter>)
  expect(dashboard).toContain('/resources?quick=1')
  const html=renderToStaticMarkup(<QuickCapture snapshot={s} L={L} fmt={fmt} inventory={false} close={()=>{}} onSaved={()=>{}}/>)
  expect(html).toContain('Synthetic currency');expect(html).toContain('Synthetic gem');expect(html).toContain('Saat ini: 0');expect(html).toContain('Belum diketahui');expect(html).toContain('Tinjau perubahan')
  const inventory=renderToStaticMarkup(<QuickCapture snapshot={s} L={L} fmt={fmt} inventory close={()=>{}} onSaved={()=>{}}/>)
  expect(inventory).not.toContain('Synthetic currency');expect(inventory).toContain('Synthetic gem')
})
