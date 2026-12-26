import {describe,it,expect} from 'vitest'
import {createBackupArchive,readBackupArchive,readBackupFile} from './backupArchive'

describe('versioned ZIP backup archive',()=>{
 const raw=JSON.stringify({nickname:'Pon 🎮',stock:42})
 it('roundtrips Unicode profile and workspace payloads',async()=>{
   for(const kind of ['profile','workspace'] as const){
     const zip=await createBackupArchive(raw,kind,2048)
     expect(Array.from(zip.slice(0,4))).toEqual([80,75,3,4])
     expect(await readBackupArchive(zip,kind,2048)).toBe(raw)
     expect(await readBackupFile(new Blob([zip]),kind,2048)).toBe(raw)
   }
 })
 it('rejects wrong archive kind and payload limit',async()=>{
   const zip=await createBackupArchive(raw,'profile',2048)
   await expect(readBackupArchive(zip,'workspace',2048)).rejects.toThrow()
   await expect(readBackupArchive(zip,'profile',5)).rejects.toThrow()
   await expect(createBackupArchive(raw,'workspace',5)).rejects.toThrow()
 })
 it('rejects altered payload and archive with extra/truncated bytes',async()=>{
   const zip=await createBackupArchive(raw,'workspace',2048),m=zip.slice()
   const offset=new TextDecoder().decode(m).indexOf('nickname')
   // Flip a byte inside the backup.json payload, invalidating CRC.
   const idx=m.findIndex((x,i)=>x===110&&m[i+1]===105&&m[i+2]===99&&m[i+3]===107)
   expect(offset).toBeGreaterThan(0);expect(idx).toBeGreaterThan(0);m[idx]^=1
   await expect(readBackupArchive(m,'workspace',2048)).rejects.toThrow()
   await expect(readBackupArchive(zip.slice(0,-1),'workspace',2048)).rejects.toThrow()
   const appended=new Uint8Array(zip.length+1);appended.set(zip)
   await expect(readBackupArchive(appended,'workspace',2048)).rejects.toThrow()
 })
 it('rejects path rewriting, compression flags and central-directory tampering',async()=>{
   const zip=await createBackupArchive(raw,'profile',2048),path=zip.slice();path.set(new TextEncoder().encode('../evil.json!'),30)
   await expect(readBackupArchive(path,'profile',2048)).rejects.toThrow()
   const compressed=zip.slice();compressed[8]=8
   await expect(readBackupArchive(compressed,'profile',2048)).rejects.toThrow()
   const bad=zip.slice(),v=new DataView(bad.buffer),end=bad.length-22;v.setUint32(end+16,0xffffffff,true)
   await expect(readBackupArchive(bad,'profile',2048)).rejects.toThrow()
 })
 it('supports legacy JSON with size limits',async()=>{
   expect(await readBackupFile(new Blob([raw]),'profile',2048)).toBe(raw)
   await expect(readBackupFile(new Blob([raw]),'profile',4)).rejects.toThrow()
 })
})

import {backupReminderDue} from './backupReminder'
it('defaults to weekly reminders and does not fabricate a successful export',()=>{
 const at=new Date('2026-12-26T00:00:00Z')
 expect(backupReminderDue({},at)).toBe(true)
 expect(backupReminderDue({backup_reminder:'off'},at)).toBe(false)
 expect(backupReminderDue({last_workspace_export:'2026-12-20T00:00:00Z'},at)).toBe(false)
 expect(backupReminderDue({last_workspace_export:'2026-12-19T00:00:00Z'},at)).toBe(true)
 expect(backupReminderDue({backup_reminder:'daily',last_workspace_export:'2026-12-25T00:00:00Z'},at)).toBe(true)
 expect(backupReminderDue({backup_reminder:'monthly',last_workspace_export:'2026-12-19T00:00:00Z'},at)).toBe(false)
})

import 'fake-indexeddb/auto'
import {AvenorDB,parseWorkspaceBackup} from './storage'
it('restores a staged target through a ZIP without merging or double-spending the original profile',async()=>{
 const d=new AvenorDB('zip-integration-'+crypto.randomUUID())
 try{
  const profile=await d.createProfile('QA local'),e=await d.addEntity(profile.id,'Zenny','currency')
  await d.adjust(profile.id,e.id,'set',100)
  const t=await d.saveTarget(profile.id,{name:'Target',from_stage:0,to_stage:2,multiplier:1,priority:1,status:'active',costs_complete:true,costs:[{stage:1,entity_id:e.id,quantity:20},{stage:2,entity_id:e.id,quantity:30}],notes:''})
  await d.advanceTarget(profile.id,t.id,0,1,false,[{entity_id:e.id,quantity:20,expected:100}],t)
  const raw=await d.exportWorkspace(false),zip=await createBackupArchive(raw,'workspace',1024*1024)
  const restore=await readBackupArchive(zip,'workspace',1024*1024),parsed=parseWorkspaceBackup(restore)
  expect(parsed.catalog).toBeNull()
  await d.importWorkspace(restore,false)
  const profiles=await d.profiles.toArray()
  expect(profiles).toHaveLength(2)
  const clone=await d.getSnapshot(profiles.find(x=>x.id!==profile.id)!.id),original=await d.getSnapshot(profile.id)
  expect(clone.balances[0].quantity).toBe(80);expect(original.balances[0].quantity).toBe(80)
  expect(clone.targets[0].progress_stage).toBe(1)
  expect(clone.targets[0].progress_history?.[0].consumption).toEqual([{name:'Zenny',quantity:20}])
  expect(clone.targets[0].costs[0].entity_id).toBe(clone.entities[0].id)
  expect(clone.entities[0].id).not.toBe(e.id)
 }finally{await d.delete()}
})
