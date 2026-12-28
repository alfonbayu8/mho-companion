import {test,expect} from 'vitest'
import {referenceCatalog} from './referenceCatalog'
import {parseCatalog} from './catalog'
import {replaceCatalog,publicBlockers,blankCatalog,mergeCatalog,serializeCatalog} from './studioModel'
import {sameCatalog} from './catalogUpdate'
test('current bundled reference is a portable Studio draft, not a player backup or approved release',()=>{
 const raw=JSON.stringify(referenceCatalog)
 expect(new TextEncoder().encode(raw).byteLength).toBeLessThan(5*1024*1024)
 const draft=replaceCatalog(raw)
 const merged=mergeCatalog(blankCatalog(),draft).catalog
 expect(merged.entities).toEqual(draft.entities)
 expect(sameCatalog(draft,referenceCatalog)).toBe(true)
 expect(sameCatalog(parseCatalog(serializeCatalog(draft,draft.dataset_version)),referenceCatalog)).toBe(true)
 expect(publicBlockers(draft).length).toBeGreaterThan(0)
 expect(()=>serializeCatalog(draft,'public-test',true)).toThrow('PUBLIC_EXPORT_BLOCKED')
})
