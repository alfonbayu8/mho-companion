import {expect,test} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router-dom'
import {aggregate,characterPlan,cost,resourceKey,type Plan} from './wikiEngine'
import {draftSignature,requirementState,RequirementsBoard,ProgressTrail} from './WikiWorkbench'
const L=(id:string)=>id
test('requirements keep zero, unknown, short, and incomplete distinct',()=>{
 const row=aggregate([{name:'demo',steps:[{label:'Upgrade',complete:true,evidence:'observed',costs:[cost('Zenny',500)]}]}])[0],key=resourceKey(row)
 expect(requirementState(row,{},true,false).state).toBe('unknown')
 expect(requirementState(row,{[key]:0},true,false)).toEqual({have:0,missing:500,state:'short'})
 expect(requirementState(row,{[key]:500},true,false).state).toBe('covered')
 expect(requirementState(row,{[key]:500},false,false).state).toBe('partial')
 expect(requirementState(row,{[key]:500},true,true).state).toBe('partial')
 expect(requirementState({...row,unknown:true},{[key]:500},true,false).state).toBe('partial')
})
test('draft identity changes with inputs and profile; identical plans remain protected',()=>{
 const a=[characterPlan('Demo',0,1)]
 expect(draftSignature('p1',a)).toBe(draftSignature('p1',[characterPlan('Demo',0,1)]))
 expect(draftSignature('p1',a)).not.toBe(draftSignature('p1',[characterPlan('Demo',0,2)]))
 expect(draftSignature('p1',a)).not.toBe(draftSignature('p2',a))
})
test('missing recipe never appears as free and stage trail distinguishes past/planned/later',()=>{
 const plans:Plan[]=[{name:'Demo',steps:[{label:'R11',complete:false,evidence:'candidate',costs:[]}]}]
 const html=renderToStaticMarkup(<MemoryRouter><RequirementsBoard plans={plans} stock={{}} complete={false} queueUncertain={false} fmt={String} L={L}/></MemoryRouter>)
 expect(html).toContain('Resep belum tercatat')
 const trail=renderToStaticMarkup(<ProgressTrail from={3} to={7} L={L}/>)
 expect(trail.match(/wiki-trail-done/g)).toHaveLength(3);expect(trail.match(/wiki-trail-planned/g)).toHaveLength(4);expect(trail.match(/wiki-trail-later/g)).toHaveLength(6)
})
