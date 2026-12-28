import {test,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {ReleaseScope} from './ReleaseScope'
test('scope and provenance limitations are visible in both locales',()=>{
 const en=renderToStaticMarkup(<ReleaseScope L={(_,en)=>en}/>)
 const id=renderToStaticMarkup(<ReleaseScope L={(id)=>id}/>)
 expect(en).toContain('18 local companion modules')
 expect(en).toContain('Unknown values and community references')
 expect(en).toContain('not bundled')
 expect(en).toContain('Cloud sync is outside')
 expect(id).toContain('18 modul')
 expect(id).toContain('belum diketahui')
 expect(id).toContain('backup ZIP')
})
