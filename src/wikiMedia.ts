import {z} from 'zod'
import {wikiDatasetSchema,parseWiki,type WikiDataset,type WikiVisage} from './wikiDataset'

// Illustrated bundles contain only imported local raster photos, never remote URLs or executable SVG.
export const MAX_WIKI_BUNDLE=40*1024*1024
export const MAX_WIKI_PHOTO=180*1024
const mime=z.enum(['image/jpeg','image/png','image/webp'])
function rasterHeader(type:string,data:string){
 if(!/^[A-Za-z0-9+/]+={0,2}$/.test(data)||data.length%4!==0||data.length>Math.ceil(MAX_WIKI_PHOTO/3)*4)return false
 try{
  const bytes=atob(data.slice(0,Math.min(48,data.length)))
  const size=data.length/4*3-(data.endsWith('==')?2:data.endsWith('=')?1:0)
  if(size>MAX_WIKI_PHOTO||bytes.length<12)return false
  return type==='image/jpeg'?bytes.charCodeAt(0)===255&&bytes.charCodeAt(1)===216&&bytes.charCodeAt(2)===255:
    type==='image/png'?bytes.slice(0,8)==='\x89PNG\r\n\x1a\n'&&bytes.slice(12,16)==='IHDR':
    bytes.slice(0,4)==='RIFF'&&bytes.slice(8,12)==='WEBP'
 }catch{return false}
}
export const wikiPhotoSchema=z.object({visage_id:z.string().trim().min(1).max(100),mime,data:z.string().min(16).max(Math.ceil(MAX_WIKI_PHOTO/3)*4),source:z.string().trim().min(1).max(200)}).strict().refine(p=>rasterHeader(p.mime,p.data),{message:'INVALID_RASTER_PHOTO'})
export type WikiPhoto=z.infer<typeof wikiPhotoSchema>
export const wikiBundleSchema=z.object({format:z.literal('mho-wiki-illustrated'),schema_version:z.literal(1),dataset:wikiDatasetSchema,photos:z.array(wikiPhotoSchema).max(1000)}).strict().superRefine((b,c)=>{
 const ids=new Set(b.dataset.visages.map(v=>v.id))
 if(b.photos.some(p=>!ids.has(p.visage_id))||new Set(b.photos.map(p=>p.visage_id)).size!==b.photos.length||b.photos.reduce((n,p)=>n+p.data.length,0)>MAX_WIKI_BUNDLE-5*1024*1024)c.addIssue({code:'custom',message:'INVALID_WIKI_PHOTOS'})
})
export type WikiBundle=z.infer<typeof wikiBundleSchema>
export type WikiImport={dataset:WikiDataset;photos:WikiPhoto[]|null}
export function parseWikiImport(raw:string):WikiImport{
 if(new Blob([raw]).size>MAX_WIKI_BUNDLE)throw Error('WIKI_BUNDLE_TOO_LARGE')
 const parsed=JSON.parse(raw)
 if(parsed?.format==='mho-wiki-illustrated'){const b=wikiBundleSchema.parse(parsed);return {dataset:b.dataset,photos:b.photos}}
 return {dataset:parseWiki(raw),photos:null}
}
export function makeWikiBundle(dataset:WikiDataset,photos:WikiPhoto[]):WikiBundle{return wikiBundleSchema.parse({format:'mho-wiki-illustrated',schema_version:1,dataset,photos})}
export const photoURL=(p:WikiPhoto)=>'data:'+p.mime+';base64,'+p.data
// Text-only updates preserve a photograph only when its exact identity matches.
export function sameVisage(a:WikiVisage|undefined,b:WikiVisage|undefined){return !!a&&!!b&&a.id===b.id&&a.name===b.name&&a.quality===b.quality&&a.set===b.set}
