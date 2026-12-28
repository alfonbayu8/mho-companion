// Local-only full Companion → Studio → Companion transfer. No production data writes.
import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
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
 const eventId='bulletin:schedule:hunting-invitation'
 assert.ok(extracted.data.event_schedules.some(s=>s.id===eventId))
 await app.goto(appURL+'/#/planner/events?source=public&event='+encodeURIComponent(eventId))
 await app.locator('.catalog-event-card h3').filter({hasText:'Hunting Invitation'}).waitFor()
 assert.ok(await app.getByRole('button',{name:'Referensi publik',exact:true,pressed:true}).isVisible())
 await app.goto(appURL+'/#/database?source=public')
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
 await studio.getByRole('button',{name:'Jadwal event',exact:true}).click()
 await studio.getByLabel('Cari event atau region').fill('Hunting Invitation')
 await studio.locator('.record').filter({hasText:'Hunting Invitation'}).getByRole('button',{name:'Edit',exact:true}).click()
 const eventMarker='Synthetic calendar local QA only'
 await studio.locator('form textarea').fill(eventMarker)
 await studio.getByRole('button',{name:'Simpan jadwal',exact:true}).click()
 await studio.getByText('Jadwal tersimpan.',{exact:true}).waitFor()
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
 assert.equal(installed.data.event_schedules.find(s=>s.id===eventId).notes,eventMarker)
 await app.goto(appURL+'/#/planner/events?source=local&event='+encodeURIComponent(eventId))
 await app.getByText(eventMarker,{exact:true}).waitFor()
 assert.ok(await app.getByRole('button',{name:'Katalog lokal',exact:true,pressed:true}).isVisible())
 await app.goto(appURL+'/#/planner/events?source=public&event='+encodeURIComponent(eventId))
 await app.locator('.catalog-event-card h3').filter({hasText:'Hunting Invitation'}).waitFor()
 assert.equal(await app.getByText(eventMarker,{exact:true}).count(),0)
 console.log('Calendar QA: public event, Studio schedule edit, local reimport displayed; public unchanged.')
 // Native Excel regression using a tiny synthetic XLSX, not game data.
 const xlsx=execFileSync('python3',['-c',`import sys,zipfile,io
b=io.BytesIO()
with zipfile.ZipFile(b,'w',zipfile.ZIP_DEFLATED) as z:
 z.writestr('xl/workbook.xml','<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="QA" sheetId="1" r:id="rId1"/></sheets></workbook>')
 z.writestr('xl/_rels/workbook.xml.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>')
 z.writestr('xl/worksheets/sheet1.xml','<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>kind</t></is></c><c r="B1" t="inlineStr"><is><t>name</t></is></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>item</t></is></c><c r="B2" t="inlineStr"><is><t>Synthetic XLSX QA Item</t></is></c></row></sheetData></worksheet>')
sys.stdout.buffer.write(b.getvalue())`])
 await studio.getByRole('button',{name:'Import massal',exact:true}).click()
 await studio.locator('.form-grid select').first().selectOption('csv')
 await studio.locator('.form-grid select').nth(1).selectOption(extracted.data.sources[0].id)
 await studio.locator('input[type=file]').setInputFiles({name:'synthetic.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:xlsx})
 await studio.getByRole('button',{name:'Validasi & preview',exact:true}).click()
 await studio.getByRole('button',{name:'Konfirmasi simpan',exact:true}).click()
 await studio.getByText('Batch tersimpan secara atomik.',{exact:true}).waitFor()
 await studio.getByRole('button',{name:'Entri',exact:true}).click()
 await studio.getByLabel('Cari',{exact:true}).fill('Synthetic XLSX QA Item')
 await studio.getByText('Synthetic XLSX QA Item',{exact:true}).waitFor()
 await studio.getByRole('button',{name:'Riwayat',exact:true}).click()
 await studio.getByRole('button',{name:'Pulihkan draft',exact:true}).first().waitFor()
 studio.once('dialog',d=>d.accept())
 await studio.getByRole('button',{name:'Pulihkan draft',exact:true}).first().click()
 await studio.getByText('Draft dipulihkan sebagai revisi baru.',{exact:true}).waitFor()
 await studio.getByRole('button',{name:'Rilis website',exact:true}).click()
 await studio.getByRole('button',{name:'Periksa koneksi admin',exact:true}).click()
 await studio.getByText('Admin online belum terhubung.',{exact:true}).waitFor()
 console.log('Admin browser QA: XLSX values imported, local rollback restored, offline publication unavailable.')
 assert.deepEqual(errors,[])
 console.log('Studio browser roundtrip passed:',extracted.data.entities.length,'entries; local edit, export/import, public gate.')
}finally{await browser.close()}
