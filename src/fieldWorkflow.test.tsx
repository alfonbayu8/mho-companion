import 'fake-indexeddb/auto'
import {afterEach,beforeEach,expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {AvenorDB} from './storage'
import {fieldNeeds,needState,NeedOverview,HunterOverview,QueueFocus,CollectionWikiLinks,PlannerOverview} from './FieldWorkflow'
import {allocateTargets} from './planner'
import {ResourceTile,ResourceScreen} from './ResourceScreen'
import {FarmingScreen} from './ActivityScreens'
let db:AvenorDB
const L=(id:string)=>id,fmt=(n:number)=>String(n),render=(node:React.ReactNode)=>renderToStaticMarkup(<MemoryRouter>{node}</MemoryRouter>)
beforeEach(()=>{db=new AvenorDB('field-'+crypto.randomUUID())})
afterEach(async()=>{await db.delete()})
async function fixture(){
 const p=await db.createProfile('Synthetic hunter'),gem=await db.addEntity(p.id,'Synthetic gem','material'),z=await db.addEntity(p.id,'Synthetic coin','currency'),unknown=await db.addEntity(p.id,'Synthetic unknown','item')
 await db.adjust(p.id,gem.id,'set',0);await db.adjust(p.id,z.id,'set',100)
 await db.saveTarget(p.id,{name:'First target',from_stage:0,to_stage:1,multiplier:1,priority:1,status:'active',costs_complete:true,costs:[{stage:1,entity_id:gem.id,quantity:4},{stage:1,entity_id:z.id,quantity:100}],notes:''})
 await db.saveTarget(p.id,{name:'Second target',from_stage:0,to_stage:1,multiplier:1,priority:2,status:'active',costs_complete:true,costs:[{stage:1,entity_id:unknown.id,quantity:5},{stage:1,entity_id:z.id,quantity:30}],notes:''})
 return {p,gem,z,unknown,s:await db.getSnapshot(p.id)}
}
test('scope counts resource types, maintains full priority allocation, distinguishes a recorded zero and unknown stock',async()=>{
 const {s,gem,z,unknown}=await fixture()
 const m=fieldNeeds(s.targets,s.balances,s.entities)
 expect(m.counts).toEqual({missing:2,unknown:1,covered:0})
 expect(m.rows.find(r=>r.entity_id===z.id)).toMatchObject({needed:130,deficit:30})
 expect(m.rows.find(r=>r.entity_id===gem.id)).toMatchObject({needed:4,deficit:4})
 expect(m.rows.find(r=>r.entity_id===unknown.id)).toMatchObject({deficit:null})
 const scoped=fieldNeeds(s.targets,s.balances,s.entities.filter(e=>e.kind!=='currency'))
 expect(scoped.counts).toEqual({missing:1,unknown:1,covered:0})
 expect(scoped.active).toBe(2)
})
test('unfinished costs without rows never imply all resources covered',async()=>{
 const p=await db.createProfile('Synthetic')
 await db.saveTarget(p.id,{name:'Unknown recipe',from_stage:0,to_stage:1,multiplier:1,priority:1,status:'active',costs_complete:false,costs:[],notes:''})
 const s=await db.getSnapshot(p.id),m=fieldNeeds(s.targets,s.balances,s.entities)
 expect(m.uncertain).toBe(true);expect(m.rows).toHaveLength(0)
 expect(render(<NeedOverview targets={s.targets} balances={s.balances} entities={s.entities} L={L} fmt={fmt} selected={false} onSelect={()=>{}}/>)).toContain('kebutuhan lain mungkin belum tercatat')
 expect(needState({entity_id:'x',needed:1,allocated:1,deficit:0,unknown:true})).toBe('unknown')
})
test('guest and local Hunter panels use only real profile progress and direct guide links',async()=>{
 const {s}=await fixture()
 const guest=render(<HunterOverview L={L}/>)
 expect(guest).toContain('Buat profil');expect(guest).not.toContain('Synthetic hunter')
 const hunter=render(<HunterOverview snapshot={s} L={L}/>)
 expect(hunter).toContain('Synthetic hunter');expect(hunter).toContain('EXP belum dicatat')
 expect(hunter).toContain('/database/wiki/armor')
 expect(render(<CollectionWikiLinks kinds={['character']} L={L}/>)).toContain('/database/wiki/engraving?view=calculator')
})
test('resource and farming components connect shortages, uncertainty and sources to existing tools',async()=>{
 const {s,gem,unknown}=await fixture(),m=fieldNeeds(s.targets,s.balances,s.entities)
 const a=render(<ResourceTile entity={gem} balance={s.balances.find(b=>b.entity_id===gem.id)} need={m.rows.find(r=>r.entity_id===gem.id)} L={L} fmt={fmt} onOpen={()=>{}}/>)
 expect(a).toContain('Kurang 4');expect(a).toContain('Tercatat');expect(a).toContain('aria-describedby=')
 const b=render(<ResourceTile entity={unknown} need={m.rows.find(r=>r.entity_id===unknown.id)} L={L} fmt={fmt} onOpen={()=>{}}/>)
 expect(b).toContain('Belum diketahui');expect(b).toContain('Belum pasti')
 const inventory=render(<ResourceScreen snapshot={s} inventory L={L} fmt={fmt}/>)
 expect(inventory).not.toContain('Synthetic coin');expect(inventory).toContain('Filter kebutuhan upgrade')
 const farm=render(<FarmingScreen snapshot={s} L={L}/>)
 expect(farm).toContain('Cara mendapatkan');expect(farm).toContain('jumlah tidak dijamin')
 expect(farm).toContain('Buat semua target')
 const q=render(<QueueFocus queue={allocateTargets(s.targets,s.balances)} L={L} filter="missing" onFilter={()=>{}}/>)
 expect(q).toContain('First target');expect(q).toContain('aria-pressed="true"')
})

test('planner hub links the four preparation steps and daily activities',async()=>{
 const {s}=await fixture(),html=render(<PlannerOverview snapshot={s} L={L}/>)
 for(const path of ['/database/wiki','/planner/upgrades','/resources','/planner/farming','/planner/tasks','/planner/events','/planner/shops'])expect(html).toContain(path)
 expect(html).toContain('2 jenis resource kurang')
})
