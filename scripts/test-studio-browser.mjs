// Local-only full Companion → Studio → Companion transfer. No production data writes.
import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const appURL='http://127.0.0.1:4173',studioURL='http://127.0.0.1:8766'
const browser=await chromium.launch({headless:true})
try{
 const context=await browser.newContext({viewport:{width:1366,height:768},acceptDownloads:true})
 const app=await context.newPage(),studio=await context.newPage()
 const errors=[]
 for(const page of [app,studio]){page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(15000)}
 async function getDownload(page,label){
  const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).click()])
  const raw=await readFile(await d.path());return {raw,name:d.suggestedFilename(),data:JSON.parse(raw.toString())}
 }
 await app.goto(appURL+'/#/database?source=public')
 const extracted=await getDownload(app,'Unduh referensi untuk Studio')
 assert.ok(extracted.data.dataset_version.startsWith('public-reference-'))
 assert.ok(extracted.data.entities.length>1000)
 assert.deepEqual(Object.keys(extracted.data).sort(),['catalog_schema_version','dataset_version','sources','entities','relations','upgrade_templates','event_schedules'].sort())
 await app.getByText('Belum ada dataset',{exact:true}).waitFor()
 await studio.goto(studioURL)
 await studio.getByRole('button',{name:'Buka JSON referensi game',exact:true}).click()
 await studio.locator('input[type=file]').setInputFiles({name:extracted.name,mimeType:'application/json',buffer:extracted.raw})
 await studio.getByRole('button',{name:'Validasi & preview',exact:true}).click()
 await studio.getByRole('button',{name:'Konfirmasi simpan',exact:true}).click()
 await studio.getByText('Batch tersimpan secara atomik.',{exact:true}).waitFor()
 await studio.getByRole('button',{name:'Entri',exact:true}).click()
 await studio.getByLabel('Cari',{exact:true}).fill('Wild Edge')
 const row=studio.locator('.record').filter({hasText:/^Wild Edge/}).first()
 await row.getByRole('button',{name:'Edit',exact:true}).click()
 const marker='QA local review only — not game data'
 // The wrapped label includes the existing textarea text in Chromium; the entity form has one textarea.
 await studio.locator('form textarea').fill(marker)
 await studio.getByRole('button',{name:'Simpan entri',exact:true}).click()
 await studio.getByText('Entri tersimpan.',{exact:true}).waitFor()
 await studio.getByRole('button',{name:'Ekspor',exact:true}).click()
 await studio.getByLabel('Versi dataset',{exact:true}).fill('qa-local-catalog-transfer')
 assert.ok(await studio.getByRole('button',{name:'Ekspor kandidat publik',exact:true}).isDisabled())
 const edited=await getDownload(studio,'Ekspor katalog lokal')
 assert.equal(edited.data.dataset_version,'qa-local-catalog-transfer')
 assert.equal(edited.data.entities.length,extracted.data.entities.length)
 assert.ok(edited.data.entities.some(e=>e.description===marker))
 assert.deepEqual(edited.data.sources,extracted.data.sources)
 await app.getByRole('button',{name:'Impor dataset',exact:true}).click()
 await app.locator('input[type=file]').setInputFiles({name:edited.name,mimeType:'application/json',buffer:edited.raw})
 // Confirm control label is localized; scope to import panel.
 const panel=app.locator('#catalog-import')
 await panel.getByRole('button',{name:/Konfirmasi|Impor sekarang|Simpan dataset/}).click()
 await app.getByRole('button',{name:'Katalog lokal',exact:true,pressed:true}).waitFor()
 const installed=await getDownload(app,'Ekspor katalog')
 assert.deepEqual(installed.data,edited.data)
 assert.deepEqual(errors,[])
 console.log('Studio browser roundtrip passed:',extracted.data.entities.length,'entries; local edit, export/import, public gate.')
}finally{await browser.close()}
