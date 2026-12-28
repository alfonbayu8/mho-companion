// Independently reviewed community references, 2026-12-28.
// A reward-preview listing is not a guaranteed drop, a part break, or live availability.
import type {DropReference,MonsterReference} from './monsterReference'
type Lead = {url:string;drops:DropReference[]; rank?:string;habitats?:string; species?:string; size?:string; availabilityNote?:string}
const listed=(material:string,rank:string|null=null,methods:('carve'|'capture'|'quest')[]=[],relatedPart?:string):DropReference=>({
 material,rank,carve:methods.includes('carve')?'Listed':null,capture:methods.includes('capture')?'Listed':null,quest:methods.includes('quest')?'Listed':null,part:null,methodDetails:methods.length>0,...(relatedPart?{relatedPart}:{})
})
const common=['carve','capture','quest'] as const
const azure=(prefix:string)=>[
 listed(prefix+'Azure Rathalos Scale+ VI','★16',[...common],'Head'),
 listed(prefix+'Azure Rathalos Carapace VI','★16',[...common],'Body'),
 listed(prefix+'Azure Rathalos Wing VI','★16',['capture'],'Wings'),
 listed(prefix+'Azure Rathalos Tail VI','★16',[],'Tail'),
 listed(prefix+'Rathalos Plate VI','★16',[...common])
]
export const s1DropLeads:Record<string,Lead>={
 'Radiant Barnos':{url:'https://gamewith.ai/monster-hunter-outlanders/en/monsters/radiant-barnos',rank:'★9',size:'Small Monster',habitats:'Magma Lake',drops:[listed('Wingdrake Hide','★9')]},
 'Radiant Gastodon':{url:'https://gamewith.ai/monster-hunter-outlanders/en/monsters/radiant-gastodon',rank:'★9',size:'Small Monster',habitats:'Magma Lake',drops:[listed('Gastodon Carapace','★9')]},
 'Uragaan':{url:'https://mhohub.com/monsters/uragaan-2eae43bed8/',drops:['Scale+','Carapace','Jaw','Marrow','Heat-Resistant Shell'].map(n=>listed('Uragaan '+n+' VI'))},
 'Azure Rathalos':{url:'https://mhohub.com/monsters/azure-rathalos/',drops:azure('')},
 'Deviljho':{url:'https://mhobuilds.com/materials/',drops:[listed('Deviljho Scalp VI','★16')]},
 'Umbral Ruger Aidal':{url:'https://mhohub.com/monsters/umbral-ruger-aidal/',rank:'★11–★15 (reported)',drops:[listed('Umbral Ruger Aidal Tangled Mane','★11–★15',['carve','quest'])],availabilityNote:'scheduled'},
 'Radiant Dodogama':{url:'https://mhohub.com/monsters/radiant-dodogama/',species:'Radiant',size:'Large Monster',rank:'★16 (reported)',habitats:'Magma Lake',availabilityNote:'scheduled',drops:[
 listed('Radiant Dodogama Scale+ VI','★16',[...common]),listed('Radiant Dodogama Hide+ VI','★16',[...common]),listed('Radiant Dodogama Jaw VI','★16',['capture'],'Head'),listed('Radiant Dodogama Claw+ VI','★16',['capture'],'Forelegs'),listed('Radiant Dodogama Tail VI','★16',[],'Tail')]},
 'Radiant Lavasioth':{url:'https://mhohub.com/monsters/radiant-lavasioth-254c807c26/',species:'Radiant',size:'Large Monster',habitats:'Magma Lake',availabilityNote:'scheduled',drops:['Scale+','Carapace','Fang+','Fin+'].map(n=>listed('Radiant Lavasioth '+n+' VI'))},
 'Radiant Azure Rathalos':{url:'https://mhohub.com/monsters/radiant-azure-rathalos/',species:'Radiant',size:'Large Monster',rank:'★16 (reported)',habitats:'Magma Lake',availabilityNote:'scheduled',drops:azure('Radiant ')}
}
export function applyS1DropLeads(monsters:readonly MonsterReference[]):MonsterReference[]{
 const result=monsters.map(m=>{
  const lead=s1DropLeads[m.name]
  // Never overwrite any player or existing named drop observations.
  if(lead&&!m.drops.length)return {...m,...lead,patch:'Season 1'}
  // Individual MHO Builds pages explicitly label these existing methods ★16.
  if(['Dodogama','Lavasioth','Zinogre'].includes(m.name))return {...m,drops:m.drops.map(d=>!d.rank&&!d.workbookCell?{...d,rank:'★16'}:d)}
  return m
 })
 for(const [name,lead] of Object.entries(s1DropLeads))if(!result.some(m=>m.name===name))result.push({name,species:null,size:null,habitats:null,rank:null,weakest:null,breakable:null,weak:[],weakPoints:[],...lead,patch:'Season 1'})
 return result
}
