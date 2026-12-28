// Shared release policy: no draft, private workbook, or unverified assertion may enter the release slot.
import {parseCatalog,type Catalog} from './catalog'
import {asV3,assertNames,publicBlockers,type CatalogV3} from './studioModel'
import {catalogDiff,sameCatalog} from './catalogUpdate'
export const RELEASE_FILE='src/adminPublishedCatalog.json'
export const RELEASE_BRANCH='data-release'
export function checkedPublic(value:unknown):CatalogV3{
 const c=assertNames(asV3(parseCatalog(JSON.stringify(value))))
 if(publicBlockers(c).length)throw Error('PUBLIC_EXPORT_BLOCKED')
 return c
}
export function releaseDiff(base:Catalog,next:Catalog,allowRemoval=false){
 const d=catalogDiff(base,next)
 if(d.kindChanges.length)throw Error('KIND_LOCKED')
 if(!allowRemoval&&[d.entities,d.sources,d.relations,d.templates,d.events].some(x=>x.removed))throw Error('REMOVAL_BLOCKED')
 return d
}
export function selectPublishedCatalog(builtin:Catalog,value:unknown):Catalog{
 if(value===null)return builtin
 const c=checkedPublic(value)
 releaseDiff(builtin,c)
 return c
}
export function validateNextRelease(builtin:Catalog,current:Catalog|null,value:unknown,rollback=false){
 const c=checkedPublic(value)
 releaseDiff(builtin,c)
 if(current){
  releaseDiff(current,c,rollback)
  if(sameCatalog(current,c))throw Error('NO_CHANGE')
  if(!rollback&&current.dataset_version===c.dataset_version)throw Error('VERSION_REUSED')
 }
 return c
}
