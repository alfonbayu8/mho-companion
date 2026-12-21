/** Local, independently versioned reviewed Wiki supplement. No installed
 * catalog or personal data is replaced. Inspect/export before changing. */
import {z} from 'zod'
import {armorSlots,attributes,qualities,visageSets,weaponTypes} from './wikiData'
const key=z.string().trim().min(1).max(100)
const note=z.string().max(2000)
const count=z.number().int().min(0).max(100000000)
const evidence=z.enum(['observed','candidate','conflicting'])
const provenance=z.object({source:key,verification:evidence,patch:key.nullable()}).strict()
const resource=z.object({name:key,kind:z.enum(['currency','material','item']),quantity:count.nullable(),sources:z.array(key).max(20)}).strict()
const stage=z.object({source:key.optional(),label:key,rarity:z.number().int().min(1).max(14),type:z.enum(['craft','upgrade']),costs:z.array(resource).max(20),complete:z.boolean()}).strict()
const gear=z.object({zenny_free:z.boolean().optional(),id:key,name:key,type:z.enum(['weapon','armor']),weapon_type:z.enum(weaponTypes).nullable(),attribute:z.enum(attributes).nullable(),slot:z.enum(armorSlots).nullable(),set:key.nullable(),initial_rarity:z.number().int().min(1).max(14),max_rarity:z.number().int().min(1).max(14),stages:z.array(stage).max(14),skills:z.array(z.object({source:key.optional(),complete:z.boolean().optional(),rarity:z.number().int().min(1).max(14),skills:z.array(z.object({name:key,level:count,max:count}).strict()).max(30)}).strict()).max(14),set_effect:note.nullable(),set_effect_pieces:z.number().int().min(2).max(5).nullable().optional(),...provenance.shape}).strict().superRefine((g,c)=>{
 if(g.zenny_free&&g.stages.some(s=>s.costs.some(c=>c.kind==='currency'&&c.name.toLowerCase()==='zenny'&&c.quantity!==0))||g.initial_rarity>g.max_rarity||g.type==='armor'&&!g.slot||g.type==='weapon'&&!g.weapon_type||g.stages.some(s=>s.rarity<g.initial_rarity||s.rarity>g.max_rarity||s.type==='craft'&&s.rarity!==g.initial_rarity||s.type==='upgrade'&&s.rarity<=g.initial_rarity||s.complete&&(!s.costs.length||s.costs.some(r=>r.quantity===null))||new Set(s.costs.map(r=>r.kind+':'+r.name.toLowerCase())).size!==s.costs.length)||new Set(g.stages.map(s=>s.rarity)).size!==g.stages.length||new Set(g.skills.map(s=>s.rarity)).size!==g.skills.length||g.skills.some(s=>s.skills.some(k=>k.level>k.max||k.max<1)||new Set(s.skills.map(k=>k.name.toLowerCase())).size!==s.skills.length))c.addIssue({code:'custom',message:'INVALID_GEAR'})
})
const visage=z.object({id:key,name:key,quality:z.enum(qualities),set:z.enum(visageSets),cost:z.union([z.literal(1),z.literal(3),z.literal(4)]),core_effect:note.nullable(),sources:z.array(key).max(20),sketch_stats:z.array(z.object({name:key,min:z.number().nullable(),max:z.number().nullable(),unit:key.nullable()}).strict()).max(30),...provenance.shape}).strict()
const setEffect=z.object({set:z.enum(visageSets),pieces:z.union([z.literal(1),z.literal(2),z.literal(4)]),effect:note,...provenance.shape}).strict().refine(s=>s.set===visageSets[11]?[1,2].includes(s.pieces):[2,4].includes(s.pieces))
const recommendation=z.object({character:key,role:z.enum(['main','sub']),sets:z.array(z.enum(visageSets)).min(1).max(5),notes:note,...provenance.shape}).strict()
const build=z.object({id:key,name:key,weapon_type:z.enum(weaponTypes),attribute:z.union([z.enum(attributes),z.literal('General')]),weapon: key.nullable(),armor:z.array(z.object({gear_id:key,rarity:z.number().int().min(1).max(14)}).strict()).max(5),character:key.nullable(),notes:note,...provenance.shape}).strict()
export const wikiDatasetSchema=z.object({format:z.literal('mho-wiki'),schema_version:z.literal(1),dataset_version:key,visages:z.array(visage).max(1000),set_effects:z.array(setEffect).max(24),recommendations:z.array(recommendation).max(1000),gear:z.array(gear).max(2000),builds:z.array(build).max(1000)}).strict().superRefine((d,c)=>{
 const unique=(xs:string[])=>new Set(xs).size===xs.length
 if(!unique(d.visages.map(v=>v.id))||!unique(d.gear.map(v=>v.id))||!unique(d.builds.map(v=>v.id))||!unique(d.set_effects.map(v=>v.set+v.pieces))||!unique(d.recommendations.map(v=>v.character.toLowerCase()+':'+v.role))||d.builds.some(b=>{const armor=b.armor.map(x=>({gear:d.gear.find(g=>g.id===x.gear_id),rarity:x.rarity}));return armor.some(a=>!a.gear||a.gear.type!=='armor'||a.rarity<a.gear.initial_rarity||a.rarity>a.gear.max_rarity)||!unique(armor.map(a=>a.gear?.slot??''))}))c.addIssue({code:'custom',message:'INVALID_WIKI_REFERENCES'})
})
export type WikiDataset=z.infer<typeof wikiDatasetSchema>
export type WikiGear=WikiDataset['gear'][number]
export type WikiVisage=WikiDataset['visages'][number]
export const emptyWiki=():WikiDataset=>({format:'mho-wiki',schema_version:1,dataset_version:'empty',visages:[],set_effects:[],recommendations:[],gear:[],builds:[]})
export function parseWiki(raw:string){if(new Blob([raw]).size>5*1024*1024)throw Error('WIKI_TOO_LARGE');return wikiDatasetSchema.parse(JSON.parse(raw))}
