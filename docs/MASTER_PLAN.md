# MHO Companion — Current master plan addendum (2026-12-24)

This owner-approved direction supersedes conflicting historical statements below; the original plan is preserved for traceability. Read PROJECT_RULES.md first.

- Product name: MHO Companion, for Monster Hunter Outlanders. Repository alfonbayu8/mho-companion is public; never publish personal data, secrets or unlicensed assets.
- Web/PWA only, local-first, mobile-first (phone and Xiaomi Pad 6), minimal cost, no heavy work-laptop installs. No runtime AI dependency.
- Preserve all 18 original module IDs and minimum acceptance criteria in FEATURES.md; Wiki guides and calculators are integrated subroutes, not replacements. Include Buddy, Monster, Material, Investigation Notes, Event and Notice.
- Public web release and advertising are now planned, subject to QA, asset/privacy review and owner release approval. Reserve ad space without enabling ads prematurely. Custom domain later.
- Owner will not supply additional game data. Independently research remaining gaps; never fabricate or equate unknown with zero.
- Batch 13 is the development baseline; consult PROJECT_STATUS.md and REFERENCE_DATABASE.md for current coverage, not historical counts. Cloudflare Pages preview exists; latest branch is not confirmed deployed.
- Target personal alpha remains the historical 18 January 2027 goal, not a guaranteed delivery date. Batch 14–20 sequence in PROJECT_STATUS.md is the proposed execution order, subject to actual audit and owner decisions.
- Preserve local profile isolation, backup/restore, optional secure sync, bilingual interface and all original acceptance gates. No production release or paid service without approval.

---

## Historical master plan (19 December 2026; superseded where noted above)

# AVENOR — MHO Companion
## Project Master Plan v1.0

**Tanggal:** 19 Desember 2026  
**Target Personal Alpha v1.0:** 18 Januari 2027  
**Status:** Rancangan untuk persetujuan pemilik; belum ada repository, implementasi, hosting, atau layanan cloud yang dibuat.  
**Pemilik produk:** Apon (Avenor)  
**Prinsip:** Built for myself. Designed for everyone.

## 1. Tujuan

Membuat aplikasi pendamping Monster Hunter Outlanders (MHO) yang membantu pemain mencatat akun, mengelola resource, merencanakan upgrade dan build, menemukan aktivitas farming, serta mengawasi event. Apon adalah pengguna pertama. Produk harus dapat dipakai oleh pemain lain di masa depan tanpa membongkar fondasi atau membagikan data pribadi Apon.

Monetisasi, pemasaran, dan trafik publik bukan target versi pertama. Manfaat pribadi merupakan ukuran keberhasilan utama. Publikasi, jika diinginkan, merupakan keputusan terpisah.

## 2. Keputusan yang telah disepakati

- All-in-One Companion: seluruh 18 modul masuk target Personal Alpha.
- Personal-first, public-ready: data game universal dipisahkan dari data pemain.
- PWA mobile-first, dark mode; nyaman di HP, tablet, dan laptop.
- Bahasa Indonesia dan Inggris; nama resmi item/game tetap dapat digunakan.
- GitHub private untuk kode, tanpa menyimpan inventaris, kredensial, atau data pribadi pemain.
- Backup/restore dan sinkronisasi perangkat menjadi sasaran; aplikasi tidak kehilangan fungsi inti jika cloud tidak tersedia.
- Target tidak ada biaya bulanan dan tidak tergantung pada ChatGPT Plus atau API AI untuk beroperasi. Biaya gratis bersyarat pada batas layanan, bukan jaminan.
- Hindari instalasi berat atau penyimpanan data project di laptop kerja. Pengembangan berbasis browser/cloud apabila layak.
- Data MHO tidak boleh direkayasa; catat sumber, waktu pemeriksaan, versi game dan cakupan.
- Tidak menggunakan bot, cheat, modifikasi game, akses akun otomatis, atau scraping yang tidak diizinkan.
- 18 Januari adalah tenggat Personal Alpha, bukan kewajiban rilis publik atau seluruh database MHO sempurna.

## 3. Pengalaman pengguna utama

Apon membuka dashboard → memperbarui jumlah resource/progres → memilih target upgrade miliknya → aplikasi menghitung kekurangan → menampilkan sumber yang sudah terverifikasi → Apon memilih aktivitas dan mencatat perolehan. Build dapat disimpan per loadout. Checklist, event, dan toko membantu menentukan pekerjaan atau pembelian berikutnya.

Saat pemain lain mulai menggunakan aplikasi, profil baru kosong dibuat. Database game umum dapat digunakan bersama, tetapi data tiap profil tetap independen.

## 4. Ruang lingkup

Rincian dan kriteria penerimaan ada di FEATURES.md. Semua 18 modul harus mempunyai jalur penggunaan nyata, bukan halaman kosong. Tingkat kedalaman dibatasi oleh data, waktu, dan hasil pengujian.

| Kelompok | Modul |
| --- | --- |
| Profil dan pengelolaan | M01 Dashboard; M02 Account Manager; M03 Resource Manager; M04 Inventory Manager; M05 Character Manager; M06 Weapon Manager; M07 Visage Manager; M08 Equipment Manager |
| Perencanaan | M09 Build Planner; M10 Upgrade Planner; M11 Farming Planner; M12 Daily & Weekly Tracker; M13 Event Manager; M14 Shop Manager |
| Referensi dan sistem | M15 Game Database; M16 Interactive Map; M17 Progress Analytics; M18 Settings & Sync |

**Dikecualikan dari Personal Alpha:** sinkronisasi langsung dengan akun MHO, pengambilan kredensial game, damage simulator tanpa formula terverifikasi, peta lengkap otomatis tanpa sumber, login sosial banyak provider, multiplayer, komunitas publik, ranking antar-pemain, pembayaran, iklan, push notification yang tidak diperlukan dan AI runtime. Tidak ada kewajiban memuat setiap entitas dari MHO pada tanggal deadline.

## 5. Pendekatan implementasi (usulan untuk dikonfirmasi)

- Local-first: data pemain tersimpan pada browser dengan penyimpanan terstruktur; perangkat dapat bekerja offline setelah aset dan data relevan diunduh.
- Sinkronisasi opsional menggunakan layanan yang mendukung otorisasi per pengguna, jika layak dan teruji. Jika belum aman/layak sebelum deadline, backup/restore manual tetap berfungsi dan sinkronisasi dilabeli belum selesai. Detail keputusan pada ARCHITECTURE.md.
- Database game berbentuk kumpulan data berversi yang dapat diedit melalui antarmuka impor/validasi. Pemisahan ID stabil membuat data pemain tetap konsisten setelah data game diperbarui.
- Semua kalkulasi berbasis aturan transparan, tidak menggunakan LLM saat app dijalankan.
- Antarmuka asli, tidak menyalin UI game atau menggunakan aset pihak lain tanpa hak.

## 6. Tahapan distribusi

| Tahap | Audiens | Syarat keluar |
| --- | --- | --- |
| Personal Alpha | Apon | Semua modul minimum dapat digunakan; data inti terverifikasi; backup berhasil dipulihkan; tidak ada bug kritis yang diketahui; dokumentasi serah terima |
| Private Beta (opsional) | Teman/guild yang dipilih Apon | Profil baru bersih, isolasi data, privasi/izin, uji beberapa perangkat, mekanisme feedback |
| Public Release (opsional) | Pemain MHO | Izin distribusi data/aset/nama, keamanan dan kapasitas, kebijakan privasi, mekanisme koreksi data, dukungan pemeliharaan, persetujuan Apon |
| Expansion (opsional) | Game lain | Evaluasi manfaat dan desain modular; tidak memperlambat MHO |

Rilis publik tidak sama dengan membuka kode. Repository bisa tetap private. Isi data game yang dapat didistribusikan publik ditinjau terpisah; tidak ada publikasi otomatis.

## 7. Pengumpulan dan kualitas data

Apon dapat menyediakan screenshot yang sudah disamarkan, catatan in-game, dan hasil uji pribadi ketika dibutuhkan. Prioritaskan HBG Fire/Dragon/Water, Fated Character, biaya engraving, Zenny, event shop, serta rutinitas harian berdasarkan masalah aktual. Informasi historis akun hanya referensi; input ulang sebelum digunakan sebagai saldo/progres.

Setiap fakta memiliki ID sumber, tanggal, versi/region bila diketahui, dan status: verified (dicek dalam game/sumber tepercaya), unverified (belum dicek), conflicting (bertentangan), deprecated (tidak berlaku). Informasi konflik/tidak lengkap tidak boleh menghasilkan rekomendasi pasti. Screenshot pribadi tidak masuk repository/distribusi. Tidak perlu mengumpulkan semua screenshot sekarang.

Lihat DATABASE_SCHEMA.md untuk struktur data dan aturan validasi.

## 8. Ukuran keberhasilan Alpha

1. Pengguna dapat membuat profil sendiri dan mengubahnya.
2. Pengguna dapat mencatat resource/inventory dan membuat target upgrade; hasil matematika sesuai kasus uji dengan data terverifikasi atau data yang dimasukkan pengguna.
3. Perencanaan build, farming, tugas, event, toko, dan tampilan peta dapat digunakan meski database awal belum lengkap; keterbatasan ditampilkan jelas.
4. Perubahan bertahan setelah tab ditutup; aplikasi inti dapat dibuka kembali offline setelah pemasangan/cache awal sesuai uji perangkat.
5. Backup JSON dapat disimpan, diperiksa, dipulihkan tanpa kehilangan data, atau ditolak secara aman bila tidak kompatibel.
6. Jika sync diterapkan: dua perangkat milik pengguna terotorisasi sinkron dengan benar; akun lain tidak dapat membaca/mengubah data tersebut. Jika belum, sync bukan fitur yang diklaim selesai.
7. Bahasa, layar kecil, aksesibilitas dasar, dan alur edit cepat diuji.
8. Pemilik mempunyai kode, panduan update database, prosedur backup dan pemeliharaan yang tidak memerlukan Plus.

## 9. Pembagian tugas dan ritme kerja

- Apon: pemilik keputusan, memilih prioritas, memberikan/validasi data game, mencoba aplikasi di HP/tablet/laptop, memutuskan rilis.
- Miku/ChatGPT: menyusun desain dan arsitektur, mengembangkan kode bila disetujui dan akses tersedia, memproses data, menulis tes, memelihara dokumentasi.
- GitHub: versi kode, issue, PR, changelog. Izin akses harus diperiksa sebelum digunakan.
- Google Drive/Figma/Gemini: opsional bila benar-benar membantu; tidak ada kewajiban menghubungkan atau membayar layanan tambahan.

Tiap perubahan fitur: issue → implementasi kecil → uji → review → gabung ke main versi stabil → catat perubahan. Prioritaskan integrasi antarmodul lebih dari jumlah layar.

## 10. Risiko utama

| Risiko | Mitigasi |
| --- | --- |
| 18 modul dalam 30 hari | Definisikan minimum tiap modul, implementasi end-to-end sebelum polish, hindari scope creep |
| Update MHO mengubah biaya/reset/item | Sumber dan versi data, pembaruan terpisah dari kode, label kedaluwarsa, koreksi tanpa menghapus data pemain |
| Cache/browser terhapus | Backup rutin, restore teruji, peringatan penyimpanan lokal |
| Cloud sync/hosting gagal atau biaya naik | Local-first, ekspor mandiri, evaluasi penyedia sebelum aktivasi, tidak ada layanan berbayar tanpa keputusan Apon |
| Data tidak resmi/aset tidak berizin | Sumber legal, informasi faktual orisinal, review sebelum publikasi |
| Plus berakhir | Rilis versi stabil, dokumentasi, kode dan lokal backup sebelum tanggal tenggat |

## 11. Keputusan berikutnya sebelum coding

Apon membaca dokumen dan menyetujui/menyesuaikan ruang lingkup. Setelah itu periksa akses GitHub; buat repo private jika diperintahkan; finalisasi stack melalui pengujian kecil; susun desain navigasi; baru mulai development. Tidak ada perubahan eksternal pada tahap dokumen.

**Dokumen pasangan:** FEATURES.md, DATABASE_SCHEMA.md, ARCHITECTURE.md, ROADMAP.md (semua v1.0 rancangan).
