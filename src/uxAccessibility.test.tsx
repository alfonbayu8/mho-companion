import {test,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {shellInset,shouldRestoreDialogFocus,isPlainEnter,hasHorizontalOverflow,shouldCloseOnEscape} from './uxAccessibility'
import {ScrollTable} from './ScrollTable'
import {LocalModal} from './LocalUI'
const L=(id:string,en:string)=>en
test('shell offsets follow visible measured heights, with fractional and invalid values guarded',()=>{
 expect(shellInset(122.3)).toBe(123)
 expect(shellInset(80,false)).toBe(0)
 expect(shellInset(-1)).toBe(0)
 expect(shellInset(NaN)).toBe(0)
})
test('focus fallback is only for an unclaimed focus on the same route with a usable opener',()=>{
 const state={sameLocation:true,dialogReopened:false,otherModalBlocks:false,focusIsUnclaimed:true,openerUsable:true}
 expect(shouldRestoreDialogFocus(state)).toBe(true)
 for(const key of Object.keys(state) as (keyof typeof state)[])expect(shouldRestoreDialogFocus({...state,[key]:!state[key]})).toBe(false)
})
test('search enter ignores composition, legacy IME, modifier and repeat events',()=>{
 expect(isPlainEnter({key:'Enter'})).toBe(true)
 expect(isPlainEnter({key:'Escape'})).toBe(false)
 expect(isPlainEnter({key:'Enter',keyCode:229})).toBe(false)
 for(const key of ['isComposing','altKey','ctrlKey','metaKey','shiftKey','repeat'] as const)expect(isPlainEnter({key:'Enter',[key]:true})).toBe(false)
})
test('table overflow threshold avoids hidden or rounding-only measurement',()=>{
 expect(hasHorizontalOverflow(300,302)).toBe(true)
 expect(hasHorizontalOverflow(300,301)).toBe(false)
 expect(hasHorizontalOverflow(0,400)).toBe(false)
})
test('table retains semantic headings and a named scroll region, modal references its own heading',()=>{
 const table=renderToStaticMarkup(<ScrollTable label="Rewards" L={L}><table><thead><tr><th>Item</th></tr></thead><tbody><tr><td>Zenny</td></tr></tbody></table></ScrollTable>)
 expect(table).toContain('role="region" aria-label="Rewards"')
 expect(table).toContain('<th>Item</th>')
 expect(table).not.toContain('tabindex=')
 const modal=renderToStaticMarkup(<LocalModal L={L} title="Rewards" close={()=>{}}>Zenny</LocalModal>)
 const heading=modal.match(/aria-labelledby="([^"]+)"/)?.[1]
 expect(heading).toBeTruthy()
 expect(modal).toContain('<h2 id="'+heading+'">Rewards</h2>')
 expect(modal).toContain('aria-label="Close"')
})

test('dialog Escape closes explicitly but ignores IME and repeated keys',()=>{
 expect(shouldCloseOnEscape({key:'Escape'})).toBe(true)
 expect(shouldCloseOnEscape({key:'Escape',isComposing:true})).toBe(false)
 expect(shouldCloseOnEscape({key:'Escape',keyCode:229})).toBe(false)
 expect(shouldCloseOnEscape({key:'Escape',repeat:true})).toBe(false)
 expect(shouldCloseOnEscape({key:'Enter'})).toBe(false)
})
