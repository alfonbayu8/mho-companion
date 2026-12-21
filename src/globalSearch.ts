import type {Catalog} from './catalog'
import {referenceCatalog,referenceEntryPath} from './referenceCatalog'
import type {DashboardSnapshot} from './dashboard'
import type {Art} from './modules'
import {modules} from './modules'
import {topics} from './wikiData'
import {catalogKindLabel,ownedKindName,verificationLabel,type Lang} from './collectionPresentation'
import {kindArt,kindLabel} from './resourceKinds'
import {collectionRoute} from './collectionCatalog'
import {templatePath} from './templateNavigation'

export type SearchResult={key:string;title:string;detail:string;art:Art;to:string;score:number}
export type SearchGroup={id:'modules'|'resources'|'collection'|'builds'|'database';label:string;total:number;results:SearchResult[]}
export type SearchSnapshot=Pick<DashboardSnapshot,'profile'|'entities'|'balances'|'hunter'>
const normalize=(s:string)=>s.trim().normalize('NFKC').toLowerCase().replace(/\s+/g,' ')
export function searchScore(title:string,other:readonly string[],query:string):number|null{
 const q=normalize(query),name=normalize(title)
 if(!q)return null
 if(name===q)return 0
 if(name.startsWith(q))return 1
 if(name.includes(q))return 2
 const fields=other.map(normalize)
 if(fields.some(s=>s===q))return 3
 if(fields.some(s=>s.startsWith(q)))return 4
 if(q.split(' ').every(token=>[name,...fields].some(s=>s.includes(token))))return 5
 return null
}
const catalogArt=(kind:string):Art=>kind==='monster'||kind==='visage'||kind==='buddy'?'monster':kind==='weapon'||kind==='equipment'?'armory-cover':kind==='character'?'collection-cover':kind==='currency'?'market-cover':kind==='material'?'material':kind==='item'?'supply-cover':kind==='location'||kind==='farming'?'expedition':kind==='event'?'agenda-cover':'archive-cover'
export function globalSearch(query:string,snapshot:SearchSnapshot|undefined,catalog:Catalog|null|undefined,L:Lang,fmt:(n:number)=>string):SearchGroup[]{
 const groups:SearchGroup[]=[]
 const scores=(items:Omit<SearchResult,'score'> & {terms:string[]}):SearchResult[]=>{const {terms,...result}=items,score=searchScore(result.title,terms,query);return score===null?[]:[{...result,score}]}
 const add=(id:SearchGroup['id'],label:string,rows:SearchResult[])=>{if(rows.length)groups.push({id,label,total:rows.length,results:rows.sort((a,b)=>a.score-b.score||a.title.localeCompare(b.title)||a.key.localeCompare(b.key)).slice(0,8)})}
 if(!normalize(query)){
  const quick=['M03','M06','M10','M12','M13','M15']
  add('modules',L('Akses cepat','Quick access'),quick.map((id,i)=>{const m=modules.find(m=>m.id===id)!;return {key:m.id,title:L(m.label,m.en),detail:L(...m.desc),art:m.art,to:m.path,score:i}}))
  return groups
 }
 add('modules',L('Modul','Modules'),[...modules.flatMap(m=>scores({key:m.id,title:L(m.label,m.en),detail:L(...m.desc),terms:[m.label,m.en,m.group,...m.desc],art:m.art,to:m.path})),...topics.flatMap(t=>scores({key:'wiki:'+t.id,title:t.title+' Wiki',detail:L(...t.desc),terms:[t.title,t.id,'wiki','calculator','kalkulator',...t.desc],art:t.art,to:'/database/wiki/'+t.id}))])
 if(snapshot){
  const balances=new Map(snapshot.balances.filter(b=>b.profile_id===snapshot.profile.id).map(b=>[b.entity_id,b.quantity]))
  add('resources',L('Resource pribadi','Personal resources'),snapshot.entities.filter(e=>e.profile_id===snapshot.profile.id).flatMap(e=>scores({key:e.id,title:e.original_name,detail:kindLabel(e.kind,L)+' · '+(balances.has(e.id)?fmt(balances.get(e.id)!):L('Saldo belum diketahui','Unknown balance')),terms:[kindLabel(e.kind,L),e.kind],art:kindArt[e.kind],to:'/resources?'+new URLSearchParams({item:e.id})})))
  if(snapshot.hunter.profile_id===snapshot.profile.id)add('collection',L('Koleksi pribadi','Personal collection'),snapshot.hunter.owned.flatMap(o=>scores({key:o.id,title:o.name,detail:[ownedKindName(o.kind,L),o.element,o.type,o.status==='archived'?L('Arsip','Archived'):L('Aktif','Active'),o.id.slice(0,6)].filter(Boolean).join(' · '),terms:[ownedKindName(o.kind,L),o.kind,o.element,o.type,o.notes],art:catalogArt(o.kind),to:collectionRoute(o.kind)+'?'+new URLSearchParams({owned:o.id})})))
  if(snapshot.hunter.profile_id===snapshot.profile.id){
   const owned=new Map(snapshot.hunter.owned.map(o=>[o.id,o.name]))
   add('builds',L('Build pribadi','Personal builds'),snapshot.hunter.builds.flatMap(b=>scores({key:'build:'+b.id,title:b.name,detail:L('Build','Build')+' · '+(b.status==='archived'?L('Arsip','Archived'):L('Aktif','Active')),terms:[b.notes,...(b.skills??[]).map(s=>s.name),...b.slots.flatMap(s=>[s.label,s.reference.mode==='planned'?s.reference.name:s.reference.mode==='owned'?owned.get(s.reference.owned_id)??'':''])],art:'loadout-cover',to:'/hunter/builds?'+new URLSearchParams({build:b.id})})))
  }
 }
 {
  const rows=(catalog?.entities??[]).flatMap(e=>scores({key:'entry:'+e.id,title:e.original_name,detail:catalogKindLabel(e.kind,L)+' · '+verificationLabel(e.verification_status,L),terms:[...e.aliases,catalogKindLabel(e.kind,L),e.kind],art:catalogArt(e.kind),to:'/database?'+new URLSearchParams({entry:e.id})}))
  if(catalog&&catalog.catalog_schema_version!==1)rows.push(...catalog.upgrade_templates.flatMap(t=>scores({key:'upgrade-template:'+t.id,title:t.name,detail:L('Template upgrade','Upgrade template')+' · '+verificationLabel(t.verification_status,L),terms:['upgrade','template',catalog.entities.find(e=>e.id===t.subject_id)?.original_name??''],art:'forge-cover',to:snapshot?templatePath(t.id):'/database?'+new URLSearchParams({entry:t.subject_id})})))
  const installed=new Set((catalog?.entities??[]).map(e=>e.kind+':'+normalize(e.original_name)))
  rows.push(...referenceCatalog.entities.filter(e=>!installed.has(e.kind+':'+normalize(e.original_name))).flatMap(e=>scores({key:'public:'+e.id,title:e.original_name,detail:catalogKindLabel(e.kind,L)+' · '+L('Referensi publik','Public reference')+' · '+verificationLabel(e.verification_status,L),terms:[...e.aliases,catalogKindLabel(e.kind,L),e.kind],art:catalogArt(e.kind),to:referenceEntryPath(e.id)}).map(r=>({...r,score:r.score+(catalog?10:0)}))))
  add('database','Game Database',rows)
 }
 return groups
}
