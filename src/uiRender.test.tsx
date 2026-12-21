import 'fake-indexeddb/auto'
import {test,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {AvenorDB} from './storage'
import {DashboardScreen} from './DashboardScreen'
import {ModuleMasthead} from './ModuleMasthead'
import {ProfileStats,CollectionScreen,BuildScreen} from './HunterScreens'
import {ResourceScreen} from './ResourceScreen'
import {UpgradeScreen} from './UpgradeScreen'
import {FarmingScreen,TasksScreen,EventsScreen,ShopsScreen,MapScreen,AnalyticsScreen} from './ActivityScreens'
import {CatalogScreen} from './CatalogScreen'
const fmt=(n:number)=>String(n),L=(id:string)=>id
test('core screens render with a fresh local profile and no invented game values',async()=>{
 const db=new AvenorDB('ui-render-'+crypto.randomUUID())
 try{
  const p=await db.createProfile('Synthetic Hunter'),s=await db.getSnapshot(p.id)
  const screens=[
   ['/',<DashboardScreen snapshot={s} L={L} fmt={fmt}/>],
   ['/hunter/account',<><ModuleMasthead title="Profil Hunter" description="Progres" art="hunter"/><ProfileStats state={s.hunter} L={L}/></>],
   ['/resources',<ResourceScreen snapshot={s} L={L} fmt={fmt}/>],
   ['/inventory',<ResourceScreen snapshot={s} inventory L={L} fmt={fmt}/>],
   ['/hunter/characters',<CollectionScreen state={s.hunter} L={L} kinds={['character']}/>],
   ['/hunter/weapons',<CollectionScreen state={s.hunter} L={L} kinds={['weapon']}/>],
   ['/hunter/visage',<CollectionScreen state={s.hunter} L={L} kinds={['visage','buddy']}/>],
   ['/hunter/equipment',<CollectionScreen state={s.hunter} L={L} kinds={['equipment']}/>],
   ['/hunter/builds',<BuildScreen state={s.hunter} L={L}/>],
   ['/planner/upgrades',<UpgradeScreen profileId={p.id} entities={s.entities} balances={s.balances} targets={s.targets} L={L}/>],
   ['/planner/farming',<FarmingScreen snapshot={s} L={L}/>],
   ['/planner/tasks',<TasksScreen snapshot={s} L={L}/>],
   ['/planner/events',<EventsScreen snapshot={s} L={L}/>],
   ['/planner/shops',<ShopsScreen snapshot={s} L={L}/>],
   ['/database',<CatalogScreen profileId={p.id} L={L}/>],
   ['/database/map',<MapScreen snapshot={s} L={L}/>],
   ['/analytics',<AnalyticsScreen snapshot={s} L={L}/>]
  ] as const
  for(const [path,screen] of screens){
   const html=renderToStaticMarkup(<MemoryRouter initialEntries={[path]}>{screen}</MemoryRouter>)
   expect(html.match(/<h1[ >]/g),path).toHaveLength(1)
   expect(html,path).not.toContain('NaN')
  }
  const profile=renderToStaticMarkup(<MemoryRouter><ProfileStats state={s.hunter} L={L}/></MemoryRouter>)
  expect(profile).toContain('Progres EXP belum lengkap')
  expect(profile).toContain('Zona waktu')
  expect(profile).not.toContain('<strong>0</strong>')
  const dash=renderToStaticMarkup(<MemoryRouter><DashboardScreen snapshot={s} L={L} fmt={fmt}/></MemoryRouter>)
  expect(dash).toContain('/resources?quick=1')
  expect(dash).toContain('dashboard-top-profile')
  expect(dash).toContain('data-rank="adventure_rank"')
  expect(dash).toContain('data-group="hunter"')
  const guest=renderToStaticMarkup(<MemoryRouter><DashboardScreen L={L} fmt={fmt}/></MemoryRouter>)
  expect(guest).toContain('dashboard-top-guest')
  expect(guest).not.toContain('dashboard-top-profile')
 }finally{await db.delete()}
})
