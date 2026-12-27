import type {BuildSlot, Hunter} from './hunter'
export type ProgressionKind='character'|'buddy'|'visage'|'apex'
export function slotItem(slot:BuildSlot,hunter:Hunter){
 const ref=slot.reference
 if(ref.mode==='empty')return null
 if(ref.mode==='planned')return {name:ref.name,catalogId:ref.catalog_ref?.id,owned:null}
 const owned=hunter.owned.find(o=>o.id===ref.owned_id&&o.kind===slot.kind&&o.status==='active')
 return owned?{name:owned.name,catalogId:owned.catalog_ref?.id,owned}:null
}
// Keep the existing optional build_origin format backward compatible.
export function progressionKey(kind:ProgressionKind,name:string){
 return 'progression:'+kind+':'+name.trim().normalize('NFKC').toLowerCase()
}
export function progressionKind(key:string):ProgressionKind|undefined{
 return (['character','buddy','visage','apex'] as const).find(k=>key.startsWith('progression:'+k+':'))
}
