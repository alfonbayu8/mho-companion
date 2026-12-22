import raw from './visageReference.json'
import portraits from './visageReferencePhotos.json'
import {wikiDatasetSchema,type WikiDataset,type WikiVisage} from './wikiDataset'
import type {WikiPhoto} from './wikiMedia'

// The player's workbook records Superior set memberships, not each quality.
// Distinct set variants share a portrait, but never imply duplicate Album EXP.
export const referenceVisages=wikiDatasetSchema.parse({format:'mho-wiki',schema_version:1,dataset_version:'visage-workbook-season0',visages:raw.visages.flatMap(({memberships,...common})=>memberships.map(m=>({...common,...m}))),set_effects:raw.set_effects,recommendations:[],gear:[],builds:[]})
const norm=(s:string)=>s.trim().toLowerCase().replace(/^visage:\s*/,'')
const identity=(v:WikiVisage)=>[norm(v.name),v.quality,v.set].join('|')
const refIdentities=new Set(referenceVisages.visages.map(identity))
const photos:Record<string,string>=portraits
export function referencePortrait(v:WikiVisage):WikiPhoto|undefined{
 if(!refIdentities.has(identity(v)))return undefined
 const key=Object.keys(photos).find(k=>norm(k)===norm(v.name))
 const data=key?photos[key]:undefined
 return data?{visage_id:v.id,mime:'image/webp',data,source:'Player workbook · in-game reference screenshot (Season 0)'}:undefined
}
export function withReferenceVisages(data:WikiDataset):WikiDataset{
 const local=new Set(data.visages.map(identity)),effects=new Set(data.set_effects.map(e=>e.set+'|'+e.pieces))
 const ids=new Set(data.visages.map(v=>v.id))
 return {...data,visages:[...data.visages,...referenceVisages.visages.filter(v=>!local.has(identity(v))&&!ids.has(v.id))],set_effects:[...data.set_effects,...referenceVisages.set_effects.filter(e=>!effects.has(e.set+'|'+e.pieces))]}
}
