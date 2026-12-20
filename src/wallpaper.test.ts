import 'fake-indexeddb/auto'
import {afterEach,beforeEach,expect,test} from 'vitest'
import {WallpaperDB,defaultAppearance,MAX_SOURCE,MAX_WALLPAPER,opacity,validateSource} from './wallpaper'
import {AvenorDB} from './storage'

let db:WallpaperDB
beforeEach(()=>{db=new WallpaperDB('wallpaper-test-'+crypto.randomUUID())})
afterEach(async()=>{await db.delete()})
test('default wallpaper and independent device preferences survive reopening',async()=>{
  expect(await db.getAppearance()).toEqual(defaultAppearance)
  await db.setStrength('vivid');await db.setMode('none')
  db.close();await db.open()
  expect(await db.getAppearance()).toMatchObject({mode:'none',strength:'vivid'})
})
test('local image is kept when disabled, removed explicitly, and cannot select missing image',async()=>{
  await expect(db.setMode('custom')).rejects.toThrow()
  const image=new Blob(['test-only bytes'],{type:'image/png'})
  await db.setImage(image);await db.setStrength('soft')
  db.close();await db.open()
  expect(await db.getAppearance()).toMatchObject({mode:'custom',strength:'soft',image:{size:image.size,type:image.type}})
  await db.setMode('none');expect((await db.getAppearance()).image?.size).toBe(image.size)
  await db.setMode('custom');await db.removeImage()
  expect(await db.getAppearance()).toEqual({...defaultAppearance,strength:'soft'})
})
test('reject unsupported types, empty or large inputs without changing saved image',async()=>{
  const good=new Blob(['good'],{type:'image/webp'})
  await db.setImage(good)
  for(const bad of [new Blob(['x'],{type:'image/svg+xml'}),new Blob([],{type:'image/png'}),new Blob([new Uint8Array(MAX_WALLPAPER+1)],{type:'image/png'})]){
    await expect(db.setImage(bad)).rejects.toThrow()
  }
  expect(()=>validateSource(new Blob([new Uint8Array(MAX_SOURCE+1)],{type:'image/png'}))).toThrow()
  expect(()=>validateSource(new Blob(['x'],{type:'image/svg+xml'}))).toThrow()
  expect((await db.getAppearance()).image?.size).toBe(good.size)
})
test('appearance changes do not alter player records, profile backup or version',async()=>{
  const players=new AvenorDB('wallpaper-player-test-'+crypto.randomUUID())
  try{
    const p=await players.createProfile('Synthetic hunter'),entity=await players.addEntity(p.id,'Synthetic gem','material')
    await players.adjust(p.id,entity.id,'set',42)
    const before=JSON.parse(await players.exportProfile(p.id));const version=players.verno
    await db.setImage(new Blob(['test-private-image'],{type:'image/png'}))
    await db.setMode('none')
    const after=JSON.parse(await players.exportProfile(p.id))
    delete before.created_at;delete after.created_at
    expect(after).toEqual(before);expect(players.verno).toBe(version)
    expect(JSON.stringify(after)).not.toContain('test-private-image')
  }finally{await players.delete()}
})
test('conservative contrast: even full-white/full-black images retain 4.5:1 primary and secondary text',()=>{
  const rgb=(hex:string)=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16))
  const lum=(rgb:number[])=>rgb.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,b,i)=>a+b*[.2126,.7152,.0722][i],0)
  for(const strength of Object.values(opacity)){
    for(const [background,foregrounds,alpha,extreme] of [
      ['101815',['f5f2e8','bccabf','c1dc9e'],strength.dark,255],
      ['f4f5ef',['203025','536458','336544'],strength.light,0]
    ] as const){
      const bg=lum(rgb(background).map(x=>x*(1-alpha)+extreme*alpha))
      for(const color of foregrounds){const fg=lum(rgb(color));expect((Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05)).toBeGreaterThanOrEqual(4.5)}
    }
  }
})
