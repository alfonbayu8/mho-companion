import type {ResourceKind} from './storage'
import type {Lang} from './collectionPresentation'
import type {Art} from './modules'

export const resourceKinds=['currency','material','item'] as const
export type ResourceFilter=ResourceKind|'all'
export const availableKinds=(inventory:boolean)=>resourceKinds.filter(k=>!inventory||k!=='currency')
export const parseResourceFilter=(value:string|null|undefined,inventory=false):ResourceFilter=>availableKinds(inventory).some(k=>k===value)?value as ResourceKind:'all'
export const kindLabel=(k:ResourceKind,L:Lang)=>k==='currency'?L('Mata uang','Currencies'):k==='material'?L('Material','Materials'):L('Item & lainnya','Items & other')
export const kindDescription=(k:ResourceKind,L:Lang)=>k==='currency'
  ?L('Alat pembayaran atau penukaran, misalnya Zenny dan coin toko.','Payment or exchange units, such as Zenny and shop coins.')
  :k==='material'?L('Bahan yang dipakai untuk crafting atau upgrade, misalnya Engraved Gem dan bagian monster.','Crafting or upgrade ingredients, such as Engraved Gems and monster parts.')
  :L('Tiket penggunaan, item habis pakai, energi, atau entri lain yang bukan mata uang atau bahan.','Use tickets, consumables, energy, or other entries that are neither money nor ingredients.')
export const kindArt:Record<ResourceKind,Art>={currency:'market-cover',material:'material',item:'supply-cover'}
// Bucket by the recorded kind, never infer from name or add unlike quantities.
export function groupResources<T>(rows:readonly T[],getKind:(row:T)=>ResourceKind,inventory=false){
  const groups=availableKinds(inventory).map(kind=>({kind,rows:[] as T[]}))
  for(const row of rows){const group=groups.find(g=>g.kind===getKind(row));if(group)group.rows.push(row)}
  return groups
}
