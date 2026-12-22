# AVENOR — MHO Companion | Roadmap v1.0

Tanggal penyusunan: 19 Desember 2026 (zona waktu pengguna).  
Periode target: 20 Desember 2026 – 18 Januari 2027 (30 hari kalender).  
Fokus: Personal Alpha yang dapat digunakan; semua 18 modul merupakan target, bukan janji bahwa database lengkap atau rilis publik selesai pada tenggat.

## 1. Hari ini: review rencana dan keputusan awal

Dokumen MASTER_PLAN, FEATURES, DATABASE_SCHEMA, ARCHITECTURE, ROADMAP siap ditinjau. Apon cukup menyetujui atau mengoreksi konsep, prioritas, dan batasan. Tidak perlu install Node/Python, mengumpulkan semua screenshot, atau membuat akun layanan tambahan. Belum ada tindakan pada GitHub atau hosting. Setelah persetujuan tahap dokumen, minta izin untuk pemeriksaan akses dan pembuatan repo private jika diperlukan.

## 2. Jadwal dan deliverables

| Tanggal | Fase | Pekerjaan / output | Gate |
| --- | --- | --- | --- |
| 20–22 Des | Planning & foundation | Finalisasi master plan, verifikasi konektor GitHub dan izin, buat repo private setelah izin, ADR stack/hosting/sync, spike build + storage | Repo dan build smoke test terkonfirmasi; scope disetujui |
| 23–25 Des | UI/UX | Rancang design tokens, navigasi, tampilan HP, tablet/laptop, state kosong/error; prototype flow dashboard → resource → target | Apon menilai tampilan dan alur utama; revisi lebih awal |
| 26–28 Des | Core | App shell, routing, i18n, storage/migrasi, profile isolation, PWA awal, M02, M03, M04, M18 backup | Input saldo bertahan setelah reload; restore roundtrip, dua profil terpisah |
| 29–31 Des | Vertical slice | M01, M10, M15: katalog berversi, kalkulator, dashboard, data awal terverifikasi; tests domain | Apon dapat menyelesaikan alur upgrade dengan data nyata/manual |
| 1–3 Jan | Hunter modules | M05, M06, M07, M08, M09, hubungan kepemilikan dan loadout | Build planner dapat dipakai dan simpan/ubah instansi |
| 4–6 Jan | Activities | M11, M12, M13, M14, farming source, reset, event/shop plan | Alur target → farming → tugas/pembelian berfungsi tanpa saldo ganda |
| 7–8 Jan | Reference & insight | M16 Interactive Map, M17 Analytics, filter/pencarian; periksa kelengkapan minimum semua 18 modul | Lokasi nyata dan histori tampil bila data ada; no empty-shell modules |
| 9–11 Jan | Sync / data | Validasi kandidat provider, auth, multi-device isolation/conflict jika feasible; perluasan dataset, migrasi/backup tests | Sync lolos atau dinonaktifkan transparan dengan fallback manual |
| 12–13 Jan | QA | User acceptance HP/tablet/laptop, online/offline, data verification, kritis regression | Catatan bugs dan status data; tidak ada critical known untuk alur inti |
| 14–15 Jan | Deployment | Verifikasi host, HTTPS, akses/visibility, build produksi, no secrets/assets unauthorized; deployment pribadi dengan izin | Apon dapat membuka aplikasi pada perangkat tujuan; riwayat rollback tersedia |
| 16–17 Jan | Handover | Perbaikan bug, backup final, dokumen README/panduan input data/sync/restore/troubleshooting, release checklist | Walkthrough Apon, seluruh dokumen dan kode dapat diakses tanpa Plus |
| 18 Jan | Personal Alpha | Review definisi selesai, tag bila lulus, serah terima dan freeze stabilized version | Laporan fakta fitur yang siap/belum; rilis publik tidak dilakukan |

Zona waktu untuk jadwal project: Asia/Bangkok (UTC+7); reset MHO ditentukan terpisah dari bukti region/server atau konfigurasi pengguna, bukan dari asumsi timezone project.

Jadwal merupakan usulan; tanggal dapat digeser oleh ketersediaan Apon/AI, waktu pengujian, dan data. Siapkan rilis paling lambat 17 Januari bila mungkin untuk menghindari ketergantungan pada waktu persis berakhirnya Plus pada tanggal 18.

## 3. Prioritas tanpa membuang modul

P0 fondasi kritis: M02 profil/isolasi, M03/M04 ledger, M15 katalog, M10 planner, M01 dashboard, M18 backup/restore.  
P1 sistem Hunter dan aktivitas: M05–M09, M11–M14.  
P1 tetap wajib minimum: M16/M17.  
Sync adalah target M18 namun memiliki gate keamanan terpisah; fitur depth/polish ditingkatkan setelah minimum seluruh modul lulus.

Jangan mengurangi scope All-in-One tanpa persetujuan. Bila terlambat, kurangi kedalaman katalog/polish terlebih dahulu, dokumentasikan gap. Jika sync atau fungsi lain belum siap, pemilik memilih menerima Alpha terbatas atau menunda bagian tersebut — bukan menandai selesai palsu.

## 4. Backlog issue yang dapat dibuat setelah repo disetujui

| Milestone | Issue |
| --- | --- |
| Planning | Review docs; akses GitHub; ADR stack; ADR storage; ADR privacy/deploy |
| Core | App shell/i18n; create/switch profile; IDB schema migrations; ledger transaction; import/export restore; PWA smoke test |
| Planner | Catalog validation/import; M10 costs allocation/unknowns; Dashboard data integration |
| Hunter | M05 character; M06 weapon; M07 visage/buddy; M08 equipment; M09 build references |
| Activity | M11 farming; M12 reset; M13 events; M14 shops; task/expiry verification |
| Reference | M15 search/provenance; M16 marker/list; M17 analytics |
| Sync/Release | ADR sync; ownership test; conflict/idempotency; device QA; hosting; docs; tag/release |

Tiap issue: ID, tujuan, kriteria penerimaan, dependency, status, test evidence, known limitation. Gunakan milestone mingguan dan PR pendek; main stabil. Tidak banyak perubahan paralel pada schema tanpa koordinasi.

## 5. Tugas Apon — ringan dan sesuai kebutuhan

- Saat perencanaan selesai: konfirmasi rancangan, bukan mengumpulkan screenshot massal.
- Saat diminta pada fase data: screenshot/catatan hanya terkait fitur sedang dibangun; misal profil saat ini, saldo resource, detail upgrade, toko/event, reset. Samarkan identifier yang sensitif. Jangan memberikan password atau token.
- Saat ada preview: coba 3–5 tindakan singkat (input resource, buat target, edit build, tutup lalu buka kembali, restore backup). Laporkan apa yang berbeda dari game atau sulit digunakan.
- Saat final: simpan backup dan dokumen; pastikan akses GitHub dan PWA dapat dibuka. Tidak ada kewajiban memasarkan atau membagikan.

## 6. Uji penerimaan sebelum serah terima

- [ ] Route ke M01–M18 berfungsi dan masing-masing memenuhi minimum FEATURES.md; gap ditulis jelas.
- [ ] Profil baru kosong dan terisolasi dari profil lain.
- [ ] Ledger, inventory, kalkulator, build, farming, reset, event/shop, analytics saling konsisten.
- [ ] Data unknown/konflik/patch lama tidak diklaim valid; tidak ada data MHO fiktif.
- [ ] Data tersimpan setelah reload, diuji offline setelah first load, PWA sesuai perangkat.
- [ ] Backup valid dipulihkan pada profil baru; backup rusak ditolak; migration diuji.
- [ ] Sync lulus dua perangkat dan isolasi dua user, atau tidak diaktifkan dan fallback manual dijelaskan.
- [ ] Repo tidak memiliki rahasia, data pemain, atau aset tak berizin; hosting visibility diketahui dan disetujui.
- [ ] Build/tes penting lulus; bug kritis diperbaiki.
- [ ] README menjelaskan cara open, install PWA, maintain catalog, backup/restore, troubleshooting, versi dan biaya.
- [ ] Apon menerima aplikasi serta kode dan dokumentasi; tidak perlu Plus/AI API untuk menjalankan runtime.

## 7. Penanganan hambatan dan keputusan tertunda

| Hambatan | Tindakan |
| --- | --- |
| Konektor tidak dapat menulis repo | Jelaskan izin dan gunakan jalur manual/alternatif yang disetujui; jangan mengklaim repo dibuat |
| Dataset tidak lengkap | UI input manual dengan status dan sumber; katalog minimum; tidak mengarang |
| Sync atau host free-tier tidak memenuhi keamanan/biaya | Tetap local-first, backup transfer, preview/deploy yang disetujui; catat fitur tertunda |
| Jadwal tertekan | Bekukan scope, utamakan alur yang terintegrasi, sisihkan 4–5 hari uji/serah terima; keputusan pemilik atas gap |
| Game update | Simpan versi dan provenance; revalidasi fitur yang terdampak, pertahankan histori pemain |
| Plus berakhir | Serah terima stabil lebih awal; jangan menjadikan AI runtime atau API berbayar dependency |

## 8. Sesudah Alpha (opsional, tidak dijadwalkan)

Apon dapat memakai dan memperbarui katalog game sesuai patch. Jika ingin membagikan kepada guild, review private beta lebih dulu: privasi/ownership, izin data/aset, akses dan kapasitas, profil baru, feedback. Rilis publik, dukungan game lain, dan monetisasi dievaluasi hanya atas keputusan Apon.

**Next action:** minta Apon review rencana; setelah persetujuan, masuk Phase 1 dan verifikasi GitHub sebelum membuat repo atau menulis kode.


---

## 9. Roadmap aktif — revisi 22 Desember 2026 (Batch 9)

Bagian ini memperbarui urutan kerja; bagian 1–8 tetap sebagai snapshot historis. Target Personal Alpha 18 Januari tetap tentatif, bukan deadline wajib.

| Tahap kerja | Status | Deliverable / sisa pekerjaan |
| --- | --- | --- |
| 1. Planning & Foundation | Selesai | Konsep, 18 modul, ADR, repo |
| 2. Core Application | Fondasi selesai | App shell, profil, IndexedDB, PWA, deployment; QA akhir tetap terbuka |
| 3. UI/UX Design | Desain utama selesai | Hunter Expedition Atlas; polish setelah integrasi |
| 4. Reference Database | Aktif | Verifikasi Season 1, Weapon/Armor/Apex, Visage, Character, Buddy, Monster, Material, Skill, Engraving, Currency/Shop |
| 5. Feature Integration | Belum final | Kalkulator, build/farming/upgrade planner, map, analytics, backup/restore; audit seluruh 18 modul |
| 6. Automatic Event & Notice Sync | Direncanakan | Sinkronisasi pengumuman publik otomatis, tanpa AI API berbayar |
| 7. Testing & Optimization | Menunggu | QA perangkat, offline, akurasi, keamanan, performa, regresi |
| 8. Personal Alpha | Menunggu | Pemakaian rutin, bug fixes, dokumentasi dan tag stabil |
| 9. Public Release Preparation | Opsional setelah Alpha | Review hak aset, privasi, lisensi, kapasitas, domain, monetisasi opsional |
| 10. Public Release & Maintenance | Menunggu persetujuan | Rilis dan pemeliharaan patch |

### Database: status dan prioritas

- Weapon: 231/243 jalur referensi lengkap. Pemain melaporkan 12 jalur tersisa tidak terlihat di Forge; ketersediaan belum terverifikasi. Jangan mengklaim 100% atau menghapus identitas sebelum audit Season 1. 52 tahap resep masih belum diketahui.
- Armor: 245/245 jalur grouped tercatat; verifikasi skill/set dan perubahan patch tetap terbuka. Apex: 48 varian indeks Season 0, revalidasi biaya Season 1.
- Visage: 56 identitas Superior, 91 memberships, 12 sets, 24 effects; detail Rare/Epic, rekomendasi dan sumber khusus belum final.
- Character, Buddy, Monster, Monster Material: input pemain bertahap; tidak perlu menghabiskan resource untuk verifikasi. Skill, Engraving, Gathering Material: riset dan audit; Currency/Shop bersama.
- Season 1: verifikasi perubahan resep dan kebutuhan Radiant Crystal, jangan menerapkan perubahan berdasarkan dugaan.

### Automatic Event & Notice Sync — scope disetujui

Saat ini Event Center masih berupa snapshot editorial manual. Usulan Cloudflare Worker + Cron Trigger (interval awal 30 menit) + KV, subject to feasibility, source permissions and free-tier limits. Belum diimplementasikan.

Acceptance criteria:
- Identifikasi feed/endpoint resmi yang stabil dan diizinkan; fallback manual bila tidak tersedia. Jangan bypass pembatasan atau menyalin aset/artikel tanpa izin.
- Deteksi notice/event baru dan perubahan jadwal, deduplikasi berdasarkan ID/URL sumber, simpan timestamp dan provenance.
- Countdown/status/archive dan maintenance alert hanya berdasarkan jadwal terverifikasi; zona waktu lokal, status unknown bila tidak lengkap.
- Last successful sync, stale/error state, retry/backoff, last-known-good cache, manual correction dan offline fallback.
- Uji fixture, duplikasi, perubahan jadwal, kegagalan sumber dan batas biaya; tidak menyentuh data profil pribadi. Tidak ada layanan berbayar tanpa persetujuan.

Cloud sync profil tetap opsional dan terpisah dari sinkronisasi katalog publik. Monetisasi/domain juga belum merupakan komitmen. Validasi terakhir tercatat: 189 unit tests lulus pada Batch 9; device QA batch tersebut belum dilakukan.


### Batch 10 — progres aktual (22 Desember 2026)

- Character Atlas: 16 identitas, 18 konfigurasi class, 68 ringkasan skill/trait; angka skill per level/Engraving, stat dasar, dan cara memperoleh masih perlu verifikasi.
- Weapon: 12 kandidat yang tidak muncul di Forge dipisahkan dari pilihan kalkulator default; data tetap tersimpan dan dapat ditampilkan untuk audit. Season 1 belum diverifikasi.
- Investigation Notes Completion Tracker masuk Phase 5: 39 monster × 25 notes (975 target menurut pemain); kebutuhan masing-masing belum dicatat. Simpan progres lokal per profil, gunakan template hanya bila pola dikonfirmasi.
- 191 unit test lulus, build dan preview sukses. Device QA tetap terbuka. Production tidak berubah.
