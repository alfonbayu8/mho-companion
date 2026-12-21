import 'fake-indexeddb/auto'
import {test,expect} from 'vitest'
import {renderToStaticMarkup} from 'react-dom/server'
import {TimezoneField,timezoneChoices,isSupportedTimezone} from './TimezoneField'
import {AvenorDB} from './storage'
import {blankHunter,infoSchema} from './hunter'
const L=(id:string)=>id
test('common Indonesian choices are valid IANA IDs and friendly labels',()=>{
 const {primary,other}=timezoneChoices('','Asia/Jakarta',['Asia/Jakarta','America/New_York','invalid'])
 expect(primary.map(z=>z.value)).toEqual(expect.arrayContaining(['Asia/Jakarta','Asia/Makassar','Asia/Jayapura','UTC']))
 expect(primary.every(z=>isSupportedTimezone(z.value))).toBe(true)
 expect(other).toEqual(['America/New_York'])
 expect(infoSchema.safeParse({guild:'',region:'',timezone:'Jakarta'}).success).toBe(false)
 expect(infoSchema.safeParse({guild:'',region:'',timezone:'Asia/Jakarta'}).success).toBe(true)
})
test('unsupported browsers retain common zones and any valid selected or device zone',()=>{
 const {primary,other}=timezoneChoices('Europe/London','America/Los_Angeles',[])
 expect(primary.some(z=>z.value==='Asia/Jakarta')).toBe(true)
 expect(other).toEqual(['America/Los_Angeles','Europe/London'])
 const html=renderToStaticMarkup(<TimezoneField value="Asia/Jakarta" onChange={()=>{}} L={L}/>)
 expect(html).toContain('WIB — Jakarta (UTC+7)')
 expect(html).toContain('value="Asia/Jakarta" selected=""')
 expect(html).toContain('Belum ditentukan')
})
test('choosing Jakarta zone saves rank and EXP, rejects invalid timezone without losing profile',async()=>{
 const db=new AvenorDB('timezone-'+crypto.randomUUID())
 try{
  const p=await db.createProfile('Synthetic'),h=blankHunter(p.id),stats=[{id:crypto.randomUUID(),adventure_rank:12,adventure_progress:1500,adventure_required:2000,ecological_rank:3,research_level:8,observed_at:new Date().toISOString()}]
  const base={...h,stats,info:{guild:'Test',region:'SEA',timezone:'Jakarta'}}
  await expect(db.saveHunter(p.id,base,0)).rejects.toThrow()
  const saved=await db.saveHunter(p.id,{...base,info:{...base.info,timezone:'Asia/Jakarta'}},0)
  expect(saved.info.timezone).toBe('Asia/Jakarta')
  expect((await db.getSnapshot(p.id)).hunter.stats[0]).toEqual(stats[0])
 }finally{await db.delete()}
})
