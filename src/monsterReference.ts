import {applyS1DropLeads} from './season1MonsterDrops'
import d1 from './monsterDrops-1.json'
import d2 from './monsterDrops-2.json'
import d3 from './monsterDrops-3.json'
import d4 from './monsterDrops-4.json'
import s1 from './monsterStudies-1.json'
import s2 from './monsterStudies-2.json'
import s3 from './monsterStudies-3.json'
import s4 from './monsterStudies-4.json'
export type DropReference={material:string;rank:string|null;carve:string|null;capture:string|null;quest:string|null;part:string|null;methodDetails:boolean;workbookCell?:string;relatedPart?:string}
export type MonsterReference={name:string;url:string;species:string|null;size:string|null;habitats:string|null;rank:string|null;weakest:string|null;breakable:string|null;weak:{type:string;ratings:{state:string|null;value:number}[]}[];weakPoints:{part:string;sever:number;blunt:number;ammo:number}[];drops:DropReference[];patch?:string;workbookSheet?:string;dropStatus?:'event_no_carve'|'reported_no_drops';dropStatusSource?:string;availabilityNote?:string}
export type StudyObjective={id:string;source_order:number;kind:string;scope:string;criteria:Record<string,unknown>;difficulty:number|null;reward:{quantity:number;name:string}|null;workbook?:{sheet:string;row:number}}
export type MonsterStudies={monster:string;slug:string;source_url:string;coverage:string;source_list_count:number;objectives:StudyObjective[]}
const s1FieldMonsters:MonsterReference[]=[
 ...[['Uragaan','Brute Wyvern','Water'],['Azure Rathalos','Flying Wyvern','Dragon'],['Deviljho','Brute Wyvern','Thunder / Dragon'],['Umbral Ruger Aidal','Elder Dragon','Ice / Dragon']].map(([name,species,weakest])=>({name,species,weakest,url:'https://mhfg.quest/monsters/'+name.toLowerCase().replaceAll(' ','-')+'/',size:'Large Monster',habitats:null,rank:name==='Umbral Ruger Aidal'?null:'★16 (reported Hunt)',breakable:null,weak:[],weakPoints:[],drops:[],patch:'Season 1'}))
]
export const monsterReference:MonsterReference[]=applyS1DropLeads([...d1,...d2,...d3,...d4,...s1FieldMonsters] as MonsterReference[])
export const monsterStudies:MonsterStudies[]=[...s1,...s2,...s3,...s4] as MonsterStudies[]
const normalize=(s:string)=>s.trim().toLowerCase()
export const findMonster=(name:string)=>monsterReference.find(m=>normalize(m.name)===normalize(name))
export const studiesFor=(name:string)=>monsterStudies.find(m=>normalize(m.monster)===normalize(name))
const lookup=new Map<string,{monster:MonsterReference;drop:DropReference}[]>()
for(const monster of monsterReference)for(const drop of monster.drops){const key=normalize(drop.material);const rows=lookup.get(key)??[];rows.push({monster,drop});lookup.set(key,rows)}
export const monsterDropRows=(name:string)=>lookup.get(normalize(name))??[]
export const monsterDataCoverage={monsters:monsterReference.length,dropRows:monsterReference.reduce((s,m)=>s+m.drops.length,0),materials:lookup.size,exactStudyRows:monsterStudies.flatMap(m=>m.objectives).filter(o=>o.workbook).length,communityStudyRows:monsterStudies.flatMap(m=>m.objectives).filter(o=>!o.workbook).length}

// Scope audit: source lists are not proof of existence or completeness.
export function auditStudyCoverage(){
 const objectives=monsterStudies.flatMap(m=>m.objectives),unique=new Set(objectives.map(o=>o.id))
 return {sourceLists:monsterStudies.length,nonEmptyLists:monsterStudies.filter(m=>m.objectives.length>0).length,recorded:objectives.length,unique:unique.size,duplicateIds:objectives.length-unique.size,exact:objectives.filter(o=>o.workbook).length,community:objectives.filter(o=>!o.workbook).length}
}
