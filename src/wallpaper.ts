import Dexie, {type Table} from 'dexie'

export type WallpaperMode='wilderness'|'custom'|'none'
export type WallpaperStrength='soft'|'balanced'|'vivid'
export type Appearance={id:'device';mode:WallpaperMode;strength:WallpaperStrength;image?:Blob}
export const DEFAULT_WALLPAPER='/art/wilderness-wallpaper.webp'
export const defaultAppearance:Appearance={id:'device',mode:'wilderness',strength:'balanced'}
export const MAX_SOURCE=10*1024*1024
export const MAX_WALLPAPER=2*1024*1024
const mimeTypes=['image/png','image/jpeg','image/webp']
const modes:WallpaperMode[]=['wilderness','custom','none']
export const opacity={soft:{dark:.14,light:.06},balanced:{dark:.22,light:.08},vivid:{dark:.25,light:.10}} as const
const validImage=(image:unknown):image is Blob=>image instanceof Blob&&image.size>0&&image.size<=MAX_WALLPAPER&&mimeTypes.includes(image.type)
function normalize(value?:Appearance):Appearance{
  const image=validImage(value?.image)?value.image:undefined
  const mode=value&&modes.includes(value.mode)&&(value.mode!=='custom'||image)?value.mode:defaultAppearance.mode
  const strength=value&&Object.hasOwn(opacity,value.strength)?value.strength:defaultAppearance.strength
  return {id:'device',mode,strength,...(image?{image}:{})}
}
// Separate, device-local database: does not change player schema or backup format.
export class WallpaperDB extends Dexie{
  appearance!:Table<Appearance,'device'>
  constructor(name='avenor-mho-appearance'){super(name);this.version(1).stores({appearance:'id'})}
  async getAppearance(){return normalize(await this.appearance.get('device'))}
  private async update(transform:(record:Appearance)=>Appearance){
    await this.transaction('rw',this.appearance,async()=>{await this.appearance.put(normalize(transform(await this.getAppearance())))})
  }
  async setMode(mode:WallpaperMode){
    if(!modes.includes(mode))throw new Error('wallpaper mode')
    await this.update(record=>{if(mode==='custom'&&!record.image)throw new Error('no image');return {...record,mode}})
  }
  async setStrength(strength:WallpaperStrength){
    if(!Object.hasOwn(opacity,strength))throw new Error('wallpaper strength')
    await this.update(record=>({...record,strength}))
  }
  async setImage(image:Blob){
    if(!validImage(image))throw new Error('wallpaper image')
    await this.update(record=>({...record,image,mode:'custom'}))
  }
  async removeImage(){await this.update(({image:_,...record})=>({...record,mode:record.mode==='custom'?'wilderness':record.mode}))}
}
export const wallpaperDb=new WallpaperDB()
export function validateSource(file:Blob){
  if(!mimeTypes.includes(file.type)||file.size<=0||file.size>MAX_SOURCE)throw new Error('unsupported wallpaper')
}
async function decode(file:Blob):Promise<{image:CanvasImageSource;width:number;height:number;dispose:()=>void}>{
  if(typeof createImageBitmap==='function'){
    try{const bitmap=await createImageBitmap(file);return {image:bitmap,width:bitmap.width,height:bitmap.height,dispose:()=>bitmap.close()}}catch{ /* alternate browser decoder */ }
  }
  const url=URL.createObjectURL(file)
  try{const image=new Image();image.src=url;await image.decode();return {image,width:image.naturalWidth,height:image.naturalHeight,dispose:()=>URL.revokeObjectURL(url)}}
  catch(error){URL.revokeObjectURL(url);throw error}
}
// Decode/re-encode locally: no upload, remote URL, third-party script or original metadata.
export async function prepareWallpaper(file:Blob):Promise<Blob>{
  validateSource(file)
  const decoded=await decode(file)
  try{
    if(!decoded.width||!decoded.height||decoded.width*decoded.height>40_000_000)throw new Error('wallpaper dimensions')
    const scale=Math.min(1,1920/Math.max(decoded.width,decoded.height))
    const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(decoded.width*scale));canvas.height=Math.max(1,Math.round(decoded.height*scale))
    const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw new Error('canvas unavailable')
    ctx.drawImage(decoded.image,0,0,canvas.width,canvas.height)
    for(const [format,quality] of [['image/webp',.82],['image/jpeg',.78],['image/jpeg',.58]] as const){
      const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,format,quality))
      if(validImage(blob))return blob
    }
    throw new Error('wallpaper too large')
  }finally{decoded.dispose()}
}
