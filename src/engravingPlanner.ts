import {characterReference} from './characterReference'
import {coreAttributeFor,engravingGroups} from './wikiData'
import {cost,type Plan,type Step} from './wikiEngine'
const ranks=['0','I','II','III','IV','V','VI','VII']
const source='https://mhobuilds.com/hunters/fated-adventurer-long-sword/kit/'
export type EngravingPath={id:string;title:string;baseline:string;nodes:{label:string;level:number;costs:Step['costs'];complete:boolean}[]}
export function engravingPaths(name:string,selectedGem:string,role='Assault'):EngravingPath[]{
 const character=characterReference.find(c=>c.name===name)
 const attr=coreAttributeFor(name)
 const elementGem:Record<string,string>={Fire:'Blazing',Water:'Torrent',Thunder:'Thunderclap',Ice:'Frostbound',Dragon:'Dragoncursed'}
 const gem=character?.element==='All'?'Primal Engraved Gem':character&&elementGem[character.element]?elementGem[character.element]+' Engraved Gem':selectedGem
 const ultimate=character?.roles.find(r=>r.role===role)?.ultimate.name??character?.roles[0]?.ultimate.name??'Ultimate'
 const names=['Skill Boost',ultimate,(character?.element??'')+' Elemental Specialization','Core Passive',attr?.attribute==='Affinity'?'Core Attribute · Crit Rate':'Core Attribute · '+(attr?.attribute??'Unknown')]
 const groups=engravingGroups.map((g,i)=>({
  id:g.name,title:names[i].trim(),baseline:g.base?'I':'—',
  nodes:g.rows.map(([z,gems,crystal],j)=>({
   label:names[i].trim()+' '+ranks[j+g.base+1],
   level:g.levels[j], costs:[cost('Zenny',z),cost(i===4?(attr?.gem??selectedGem):gem,gems),cost('Resonance Crystal',crystal)].filter(r=>r.quantity!==0),
   complete:true
  }))
 }))
 // The community table records IV and V–VII; the owner describes separate
 // level-80 tracks. Preserve them independently instead of requiring IV to
 // be completed before V; any additional ranks are not evidenced.
 const skill=groups[0]
 return [
  {...skill,id:'skill-early',nodes:skill.nodes.slice(0,3)},
  {...skill,id:'skill-80-iv',title:'Skill Boost · Lv. 80 IV',nodes:skill.nodes.slice(3,4)},
  {...skill,id:'skill-80-v',title:'Skill Boost · Lv. 80 V–VII',nodes:skill.nodes.slice(4)},
  ...groups.slice(1,4),
  {...groups[4],nodes:groups[4].nodes.slice(0,4)}
 ]
}
export function namedEngravingPlans(name:string,paths:EngravingPath[],done:number[],target:number[],level:number):Plan[]{
 if(!Number.isInteger(level)||level<1||level>80||done.length!==paths.length||target.length!==paths.length)throw Error('RANGE')
 if((done[1]>0||done[2]>0)&&done[0]<3||(target[1]>0||target[2]>0)&&target[0]<3)throw Error('PREREQUISITE')
 return paths.flatMap((path,i)=>{
  const d=done[i],t=target[i],unlocked=path.nodes.filter(n=>n.level<=level).length
  if(!Number.isInteger(d)||!Number.isInteger(t)||d<0||d>unlocked||t<d||t>path.nodes.length)throw Error('RANGE')
  const steps:Step[]=path.nodes.slice(d,t).map(n=>({label:n.label+' · Lv. '+n.level,costs:n.costs,complete:n.complete,evidence:'candidate',source:name==='Yumia'?'https://mhobuilds.com/hunters/yumia/kit/':source}))
  return steps.length?[{name:(name+' · '+path.title).slice(0,100),steps,note:'Community cost reference; owner Core Attribute cap IV conflicts with community V. Level-80 Skill Boost grouping follows owner description; additional ranks/dependencies unverified. Future level locks require leveling first.'}]:[]
 })
}
