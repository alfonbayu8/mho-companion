import type {Entity,Balance} from './storage'
import {remainingCosts,targetProgress,type Target} from './planner'
import {cost,replenish,stockFromEntities,type Cost,afterReplenish,resourceKey} from './wikiEngine'
export function queueReplenish(targets:readonly Target[],entities:readonly Entity[],balances:readonly Balance[]){
 const active=targets.filter(t=>t.status==='active'&&targetProgress(t)<t.to_stage)
 const stock=stockFromEntities(entities,balances),byId=new Map(entities.map(e=>[e.id,e])),demand:Cost[]=[]
 for(const t of active)for(const r of remainingCosts(t)){const e=byId.get(r.entity_id);if(e)demand.push(cost(e.original_name,r.quantity===null?null:r.quantity*t.multiplier,e.kind))}
 const uncertain=active.some(t=>!t.costs_complete)||demand.some(r=>r.quantity===null)
 const suggestions=uncertain?[]:replenish(demand,stock)
 return {stock,demand,uncertain,suggestions,after:afterReplenish(stock,suggestions)}
}
export function conversionIdentity(entities:readonly Entity[],name:string){
 const matches=entities.filter(e=>resourceKey({name:e.original_name,kind:e.kind})===resourceKey(cost(name,0)))
 if(matches.length!==1)throw Error('AMBIGUOUS_RESOURCE')
 return matches[0]
}
