import {z} from 'zod'
import {catalogReferenceSchema} from './catalog'
const id=z.string().uuid(), name=z.string().trim().min(1).max(100), optionalText=z.string().trim().max(100), notes=z.string().max(500), time=z.string().datetime()
const number=z.number().int().min(0).max(1_000_000_000).nullable()
export const ownedKinds=['character','weapon','visage','buddy','equipment'] as const
export type OwnedKind=typeof ownedKinds[number]
export const ownedSchema=z.object({
  id,kind:z.enum(ownedKinds),name,element:optionalText,type:optionalText,level:number,rarity:number,power:number,stage:number,
  catalog_ref:catalogReferenceSchema.optional(),character_id:id.nullable(),status:z.enum(['active','archived']),notes,created_at:time
}).strict()
export type Owned=z.infer<typeof ownedSchema>
const slotSchema=z.object({id,kind:z.enum(ownedKinds),label:optionalText,reference:z.discriminatedUnion('mode',[
  z.object({mode:z.literal('owned'),owned_id:id}).strict(),
  z.object({mode:z.literal('planned'),name,catalog_ref:catalogReferenceSchema.optional()}).strict(),
  z.object({mode:z.literal('empty')}).strict()
])}).strict()
export type BuildSlot=z.infer<typeof slotSchema>
export const skillNameKey=(value:string)=>value.trim().normalize('NFKC').toLowerCase()
export const buildSkillSchema=z.object({id,name,current_level:number,target_level:number,catalog_ref:catalogReferenceSchema.optional()}).strict()
export type BuildSkill=z.infer<typeof buildSkillSchema>
export const buildSchema=z.object({id,name,notes,slots:z.array(slotSchema).max(30),skills:z.array(buildSkillSchema).max(100).optional(),status:z.enum(['active','archived']),created_at:time}).strict().superRefine((b,ctx)=>{
  const skills=b.skills??[],refs=skills.flatMap(s=>s.catalog_ref?[s.catalog_ref.id]:[])
  if(new Set(skills.map(s=>s.id)).size!==skills.length||new Set(skills.map(s=>skillNameKey(s.name))).size!==skills.length||new Set(refs).size!==refs.length)ctx.addIssue({code:'custom',message:'DUPLICATE_BUILD_SKILL'})
})
export type Build=z.infer<typeof buildSchema>
const statFields={adventure_rank:number,adventure_progress:number,adventure_required:number,ecological_rank:number,research_level:number}
export const statsSchema=z.object({...statFields,observed_at:time,id}).strict().refine(s=>s.adventure_progress===null||s.adventure_required===null||s.adventure_progress<=s.adventure_required,'PROGRESS_EXCEEDS_REQUIRED')
export type Stats=z.infer<typeof statsSchema>
export const infoSchema=z.object({guild:optionalText,region:optionalText,timezone:optionalText}).strict().refine(x=>{if(!x.timezone)return true;try{new Intl.DateTimeFormat('en',{timeZone:x.timezone});return true}catch{return false}},'INVALID_TIMEZONE')
export type HunterInfo=z.infer<typeof infoSchema>
export const hunterSchema=z.object({profile_id:id,revision:z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),info:infoSchema,stats:z.array(statsSchema).max(1000),owned:z.array(ownedSchema).max(1000),builds:z.array(buildSchema).max(200)}).strict().superRefine((state,ctx)=>{
  const unique=(items:{id:string}[])=>new Set(items.map(x=>x.id)).size===items.length
  const map=new Map(state.owned.map(x=>[x.id,x]))
  if(!unique(state.stats)||!unique(state.owned)||!unique(state.builds)||state.owned.some(x=>x.character_id!==null&&(x.kind!=='weapon'||map.get(x.character_id)?.kind!=='character'))||state.builds.some(b=>!unique(b.slots)||b.slots.some(s=>s.reference.mode==='owned'&&map.get(s.reference.owned_id)?.kind!==s.kind)))
    ctx.addIssue({code:'custom',message:'INVALID_HUNTER_REFERENCE'})
})
export type Hunter=z.infer<typeof hunterSchema>
export const blankHunter=(profile_id:string):Hunter=>({profile_id,revision:0,info:{guild:'',region:'',timezone:''},stats:[],owned:[],builds:[]})
export function latestStats(hunter:Hunter){return hunter.stats.at(-1)}
export function remapHunter(h:Hunter,pid:string):Hunter{
  const ids=new Map(h.owned.map(o=>[o.id,crypto.randomUUID()]))
  return hunterSchema.parse({...h,profile_id:pid,revision:0,stats:h.stats.map(s=>({...s,id:crypto.randomUUID()})),owned:h.owned.map(o=>({...o,id:ids.get(o.id),character_id:o.character_id?ids.get(o.character_id):null})),builds:h.builds.map(b=>({...b,id:crypto.randomUUID(),...(b.skills?{skills:b.skills.map(s=>({...s,id:crypto.randomUUID()}))}:{}),slots:b.slots.map(s=>({...s,id:crypto.randomUUID(),reference:s.reference.mode==='owned'?{mode:'owned',owned_id:ids.get(s.reference.owned_id)}:s.reference}))}))})
}
