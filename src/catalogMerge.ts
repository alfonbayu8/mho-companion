import {parseCatalog,type Catalog} from './catalog'
import {payloadIntegrity} from './catalogRelease'
import {asV3,mergeCatalog} from './studioModel'

// A local supplement is additive only. Identical rows are skipped, while
// changed IDs, names, relationships, schedules or source assertions conflict.
export async function prepareCatalogMerge(base:Catalog,incoming:Catalog){
 const result=mergeCatalog(asV3(base),incoming)
 if(!result.added)return {catalog:base,added:0,skipped:result.skipped}
 const draft={...result.catalog,dataset_version:'local-merge'}
 const {digest}=await payloadIntegrity(draft)
 const catalog=parseCatalog(JSON.stringify({...draft,dataset_version:'local-merge-'+digest.slice(0,24)}))
 return {catalog,added:result.added,skipped:result.skipped}
}
export function catalogMergeIssue(error:unknown){
 const message=error instanceof Error?error.message:''
 if(message.startsWith('CONFLICT '))return 'changed-id'
 if(message.includes('DUPLICATE_'))return 'duplicate'
 if(message.includes('TOO_LARGE'))return 'size'
 return 'invalid'
}
