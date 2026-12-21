import type {Catalog} from './catalog'
import {skillNameKey,type BuildSkill,type BuildSlot,type OwnedKind} from './hunter'
import type {Lang} from './collectionPresentation'

export function basicLoadoutSlots(L:Lang):BuildSlot[]{
 const labels:[OwnedKind,string][]=[['character',L('Karakter','Character')],['weapon',L('Senjata','Weapon')],['equipment',L('Kepala','Head')],['equipment',L('Dada','Chest')],['equipment',L('Lengan','Arms')],['equipment',L('Pinggang','Waist')],['equipment',L('Kaki','Legs')],['buddy','Buddy'],['visage','Visage']]
 return labels.map(([kind,label])=>({id:crypto.randomUUID(),kind,label,reference:{mode:'empty'}}))
}
export function skillState(skill:BuildSkill){
 if(skill.target_level===null)return 'no_target' as const
 if(skill.current_level===null)return 'unknown' as const
 return skill.current_level>=skill.target_level?'met' as const:'missing' as const
}
export function skillSummary(skills:readonly BuildSkill[]){
 const targeted=skills.filter(s=>s.target_level!==null)
 return {total:skills.length,targeted:targeted.length,met:targeted.filter(s=>skillState(s)==='met').length,unknown:targeted.filter(s=>skillState(s)==='unknown').length}
}
export function selectableEntries(catalog:Catalog|null|undefined,kind:OwnedKind|'skill',skills:readonly BuildSkill[]=[]){
 if(!catalog)return []
 const blocked=(s:string|undefined)=>!s||s==='conflicting'||s==='deprecated'
 const sources=new Map(catalog.sources.map(s=>[s.id,s]))
 const names=new Set(skills.map(s=>skillNameKey(s.name))),refs=new Set(skills.map(s=>s.catalog_ref?.id))
 return catalog.entities.filter(e=>e.kind===kind&&e.original_name.trim().length<=100&&e.original_name.trim()&&!blocked(e.verification_status)&&!blocked(sources.get(e.source_id)?.verification_status)&&!names.has(skillNameKey(e.original_name))&&!refs.has(e.id)).sort((a,b)=>a.original_name.localeCompare(b.original_name)||a.id.localeCompare(b.id))
}
