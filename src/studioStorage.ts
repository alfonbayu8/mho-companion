import Dexie,{type Table} from 'dexie'
import {blankCatalog,checked,type CatalogV2} from './studioModel'
export type StudioWorkspace={id:'draft';revision:number;catalog:CatalogV2}
export class StudioDB extends Dexie{
 workspace!:Table<StudioWorkspace,'draft'>
 constructor(name='mho-catalog-studio-v1'){super(name);this.version(1).stores({workspace:'id'})}
 async read():Promise<StudioWorkspace>{const saved=await this.workspace.get('draft');return saved?{...saved,catalog:checked(saved.catalog)}:{id:'draft',revision:0,catalog:blankCatalog()}}
 async save(expected:number,catalog:CatalogV2){
  const next=checked(catalog)
  return this.transaction('rw',this.workspace,async()=>{
   const current=await this.read()
   if(current.revision!==expected)throw Error('STALE_DRAFT')
   const result:StudioWorkspace={id:'draft',revision:expected+1,catalog:next}
   await this.workspace.put(result);return result
  })
 }
}
export const studioDb=new StudioDB()
