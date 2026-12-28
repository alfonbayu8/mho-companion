import Dexie,{type Table} from 'dexie'
import {blankCatalog,checked,type CatalogV3} from './studioModel'
export type StudioWorkspace={id:'draft';revision:number;catalog:CatalogV3}
export type StudioRevision={revision:number;saved_at:string;catalog:CatalogV3}
export class StudioDB extends Dexie{
 workspace!:Table<StudioWorkspace,'draft'>
 revisions!:Table<StudioRevision,number>
 constructor(name='mho-catalog-studio-v1'){super(name);this.version(1).stores({workspace:'id'});this.version(2).stores({workspace:'id',revisions:'revision'})}
 async read():Promise<StudioWorkspace>{const saved=await this.workspace.get('draft');return saved?{...saved,catalog:checked(saved.catalog)}:{id:'draft',revision:0,catalog:blankCatalog()}}
 async history(){return this.revisions.orderBy('revision').reverse().toArray()}
 async save(expected:number,catalog:CatalogV3){
  const next=checked(catalog)
  return this.transaction('rw',[this.workspace,this.revisions],async()=>{
   const current=await this.read()
   if(current.revision!==expected)throw Error('STALE_DRAFT')
   const result:StudioWorkspace={id:'draft',revision:expected+1,catalog:next}
   // Snapshot the previous draft; never overwrite an existing version or the player DB.
   await this.revisions.put({revision:current.revision,saved_at:new Date().toISOString(),catalog:current.catalog})
   const old=await this.revisions.orderBy('revision').reverse().offset(5).primaryKeys()
   if(old.length)await this.revisions.bulkDelete(old)
   await this.workspace.put(result);return result
  })
 }
 async restore(expected:number,revision:number){
  const old=await this.revisions.get(revision)
  if(!old)throw Error('REVISION_NOT_FOUND')
  return this.save(expected,old.catalog)
 }
}
export const studioDb=new StudioDB()
