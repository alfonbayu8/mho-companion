import {allocateTargets,summarizeQueue,type Target} from './planner'
import type {Entity,Balance} from './storage'
import {monsterDropRows} from './monsterReference'

export function farmingGroups(targets:Target[],entities:Entity[],balances:Balance[]){
 const queue=allocateTargets(targets,balances),byId=new Map(entities.map(e=>[e.id,e]))
 const targetGroups=queue.map(q=>({id:q.target.id,name:q.target.name,urgency:q.target.urgency??'normal',uncertain:q.uncertain,rows:q.rows.filter(r=>q.uncertain||r.unknown||r.deficit===null||r.deficit>0).map(r=>({...r,unknown:r.unknown||q.uncertain,name:byId.get(r.entity_id)?.original_name??r.entity_id}))})).filter(q=>q.rows.length||q.uncertain)
 const materials=summarizeQueue(queue).filter(r=>r.deficit===null||r.deficit>0||r.unknown)
 const monsterGroups=new Map<string,{name:string;rows:Map<string,{entity_id:string;name:string;deficit:number|null;unknown:boolean;ranks:Set<string>;observed:boolean}>}>()
 const unmapped:string[]=[]
 for(const r of materials){
   const e=byId.get(r.entity_id);if(!e)continue
   const drops=monsterDropRows(e.original_name)
   if(!drops.length){unmapped.push(e.original_name);continue}
   for(const {monster,drop} of drops){
    const group=monsterGroups.get(monster.name)??{name:monster.name,rows:new Map()}
    const row=group.rows.get(e.id)??{entity_id:e.id,name:e.original_name,deficit:r.deficit,unknown:r.unknown,ranks:new Set<string>(),observed:false}
    if(drop.rank)row.ranks.add(drop.rank);row.observed ||=!!drop.workbookCell;group.rows.set(e.id,row);monsterGroups.set(monster.name,group)
   }
 }
 return {targetGroups,monsterGroups:[...monsterGroups.values()].map(g=>({name:g.name,rows:[...g.rows.values()].map(r=>({...r,ranks:[...r.ranks]}))})).sort((a,b)=>b.rows.length-a.rows.length||a.name.localeCompare(b.name)),unmapped}
}
