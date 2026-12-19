# AVENOR — MHO Companion | Architecture v1.0

Tanggal: 19 Desember 2026. Usulan arsitektur untuk review, bukan bukti teknologi/provider sudah dipilih, dipasang, diuji, atau terhubung.

## 1. Sasaran rancangan

PWA mobile-first, offline core setelah first load yang berhasil, dark/light, Bahasa Indonesia/Inggris, biaya berjalan serendah mungkin, dapat digunakan tanpa AI runtime; data pribadi terisolasi, katalog MHO bersama, sinkronisasi lintas perangkat jika aman dan layak, ekspor/restore tetap tersedia. Rancangan public-ready tidak memerlukan infrastruktur publik besar sejak hari pertama.

## 2. Pilihan teknologi

| Bagian | Usulan awal | Alternatif / keputusan |
| --- | --- | --- |
| UI | React + TypeScript + Vite; CSS variables/design tokens | Vanilla TS lebih ringan untuk skala kecil; React diusulkan untuk 18 modul dan komponen yang dapat digunakan ulang |
| Routing | Router client dengan route yang kompatibel hosting statis | Hash routing bila host tidak mendukung fallback; jangan memilih sebelum host smoke test |
| Storage personal | IndexedDB melalui adapter repository; library wrapper seperti Dexie jika disetujui | LocalStorage hanya untuk preferensi kecil, bukan ledger utama; cek transaksi, migrasi, quota/storage error |
| Validasi runtime | Schema validator TypeScript-compatible (mis. Zod) untuk input/import | Validasi manual bila dependensi lebih tepat; type compile-time saja tidak cukup |
| Katalog game | JSON berversi, validasi saat build/impor, cache hasil lokal | Data dinamis melalui endpoint read-only kemudian bila perlu |
| Offline/PWA | Web App Manifest, service worker, app shell + cache dataset versi terakhir | Gunakan plugin build bila cocok, uji update dan offline; jangan klaim semua fitur online dapat offline |
| Sync opsional | Adapter cloud dengan auth dan database otorisasi per pengguna; kandidat Supabase/Postgres + row-level security atau layanan sekelas | Pilih setelah verifikasi dokumentasi aktual, syarat gratis, kapasitas, retensi, account, auth, dan pengujian; tanpa cloud, ekspor/impor masih ada |
| Hosting | Static PWA host yang mendukung HTTPS, preview dan private repository integration | Kandidat Cloudflare Pages atau host setara. Verifikasi paket/terms dan akses private berbeda dari repo private; tidak ada deploy tanpa izin |
| Testing | Unit test domain dan storage (mis. Vitest), test browser end-to-end (mis. Playwright) | Tool final sesuai lingkungan; tidak perlu install di laptop kerja bila build/test berjalan di lingkungan cloud |
| Git | Private repo `avenor-mho-companion`, main stabil, branch pendek per fitur, PR, CI | Branch develop jangka panjang tidak wajib; issue/PR dan perlindungan branch tergantung fitur yang tersedia |
| AI | Bantuan development/dokumentasi saja | Runtime 0 API AI dan tidak perlu Plus |

Belum dilakukan riset dokumentasi provider/versi resmi dalam tahap desain ini. Nama produk adalah kandidat, tanpa klaim paket gratis, batas kuota, atau jaminan ketersediaan. Verifikasi sebelum setup. Jangan membuat akun, menambah billing, atau menyalakan sinkronisasi tanpa konfirmasi pemilik. Pilih dependency versi kompatibel dan kunci lockfile; catat kebutuhan build.

## 3. Arsitektur logis

```text
Web/PWA (ID/EN, responsive)
  ├─ Home / Hunter / Planner / Database / Settings
  ├─ Shared UI / input validation / state
  └─ Application use cases
         ├─ Domain: ledger, costs, allocation, schedules, analytics
         ├─ CatalogRepository ── versioned dataset + provenance
         ├─ PlayerRepository ── IndexedDB (profile-scoped transactions)
         ├─ BackupService ── validated JSON
         └─ SyncAdapter (optional)
                 └─ Auth + cloud persistence with server-enforced ownership
```

Domain layer murni/pure functions agar formula dapat diuji tanpa jaringan. UI memanggil use case; jangan akses database langsung dari setiap halaman. Repository interface memisahkan IndexedDB dan cloud, memudahkan pergantian storage/provider. Katalog immutable per release, record personal dapat berubah, derived state dihitung ulang.

## 4. Struktur repository yang diusulkan

```text
avenor-mho-companion/
  README.md
  docs/                             # 5 dokumen master + ADR, testing, data updates
  src/
    app/                            # shell, routes, providers, settings / locale
    components/                     # reusable fields, cards, states
    features/
      dashboard/ account/ resources/ inventory/
      characters/ weapons/ visages/ equipment/
      builds/ upgrades/ farming/ tasks/
      events/ shops/ catalog/ map/ analytics/ settings/
    domain/                         # types, validation, calculators, invariants
    data/                           # interfaces, indexeddb, migrations, fixtures
    services/                       # backup, catalog import, optional sync
    i18n/                           # ID/EN
    styles/
  data/catalog/                     # versioned non-private distributable dataset
  public/                           # original icons, manifest; permitted assets only
  tests/                            # unit, integration, browser tests
  scripts/                          # validate dataset, build helpers
  .gitignore                        # private backups, screenshot, .env, generated files
  package.json / lockfile
  CHANGELOG.md
```
Folder ini belum dibuat. Jangan komit secrets, backup, screenshot akun, data profil Apon, atau katalog yang distribusinya belum diizinkan. Repository private tidak berarti hosting URL otomatis private. Jika preview/deploy terpublikasi, pastikan tidak memuat data pribadi atau aset tidak berizin. Jika pemilik ingin benar-benar private, gunakan akses terbatas yang telah diverifikasi atau dev preview sementara; jangan menerbitkan diam-diam.

## 5. Local-first, offline, update

- Saat first load online, app shell dan katalog yang sesuai schema diunduh. Service worker cache app shell dan versi data yang telah tervalidasi. Uji penutupan/reopen PWA offline.
- Semua perubahan personal dilakukan dalam transaksi lokal; UI mencerminkan hasil setelah berhasil commit. Tampilkan status error storage dengan tindakan ekspor.
- Gunakan strategi refresh katalog yang tidak mencampur cache schema berbeda; notifikasi update, aktifkan setelah simpan perubahan. Jangan paksa reload saat pengguna mengisi data. App version dan catalog version tampil di Settings.
- Penyimpanan browser dapat dihapus oleh sistem, user atau uninstall; cache bukan backup. Bantu user membuat backup berkala; offline hanya jika sebelumnya berhasil mengunduh app dan data.
- Data pribadi tetap terpisah per profile; ekspor berisi satu profil yang dipilih. Menghapus profil tidak menghapus katalog.

## 6. Sinkronisasi lintas perangkat (desain, belum implementasi)

Mode default local-only tanpa registrasi. Tombol sync opsional meminta persetujuan untuk menyimpan data personal di cloud. Pengguna yang sama dapat memakai dua perangkat melalui metode login yang dipilih setelah provider diverifikasi. Backup/restore manual bekerja terlepas dari login.

Jika sync dibangun:
1. Auth provider mengeluarkan identitas user; server policy menegakkan ownership pada setiap record (user_id/profile_id), termasuk baca/tulis/delete; katalog read-only bagi pengguna umum.
2. Client mendaftarkan/menautkan profil lokal ke user tanpa mencampur profil. Tampilkan preview sebelum upload pertama.
3. Local mutations disimpan pada outbox dengan idempotency key, revision, timestamp dan tombstone; retry dapat dilakukan tanpa menggandakan transaksi.
4. Push hanya terhadap server revision yang cocok; pull incremental dan deduplikasi. Ledger append-only merge per transaction ID, revalidasi saldo; perubahan field yang konflik tidak boleh silent last-write-wins. Simpan conflict record dan minta pilih/rekonsiliasi. Pengeluaran gabungan yang menghasilkan saldo negatif ditahan sebagai konflik tanpa menerapkan sebagian.
5. UI menampilkan local-only, pending, synced, conflict, offline, atau error; status synced hanya ketika server mengonfirmasi.
6. Logout memutus akses cloud dan menjelaskan apakah data lokal dipertahankan atau dihapus; pilihan eksplisit.
7. Security test dengan dua user, multi-device, koneksi putus, replay, konflik, dan restore. Tidak menyimpan credential game, tidak memakai secret admin pada frontend.

**Gate:** jangan melabel sync siap sebelum uji antarperangkat dan isolasi lolos. Bila waktu/provider/biaya menghalangi, gunakan transfer backup JSON manual dahulu dan laporkan sync belum terpenuhi. Tidak berkompromi pada privasi demi tenggat. Pemilik memutuskan apakah menerima batasan tersebut atau menunda versi lengkap.

## 7. UX security dan data disclosure

- HTTPS untuk hosting/sync; login memakai auth yang sudah matang, bukan merancang password sendiri.
- Validasi input client dan server. Render data teks sebagai teks; hindari HTML tak tepercaya, script injection, akses file tanpa izin.
- Tidak ada telemetry/iklan di Alpha. Jangan menyertakan secret dalam source/log/export. Data storage dan backup tidak boleh dianggap terenkripsi tanpa implementasi yang nyata.
- Profil local-only tidak melindungi dari orang lain yang memakai browser/OS yang sama. Jelaskan privasi saat setup.
- Gunakan antarmuka asli dan nama/metadata game seperlunya secara faktual. Sebelum berbagi, verifikasi kebijakan publisher, penggunaan nama/mark, data, gambar, peta, hak redistribusi, dan privasi. Jangan menjadikan screenshot pribadi atau materi tidak berizin sebagai aset publik.
- Sebelum public release: review dependency keamanan, server ownership, rate/capacity/quota, deletion/export mechanism, notice privasi, mekanisme melaporkan kesalahan katalog, dan persetujuan pemilik.

## 8. Kontrol kualitas dan build

- CI (jika tersedia): install dari lockfile, lint/typecheck, unit tests, build produksi, validasi schema/data; browser smoke test bila layak.
- Acceptance tests di FEATURES.md menjadi issue. Domain tests harus meliputi null/unknown, batas angka, duplikasi, expired event, perhitungan multi-stage, multi-priority, timezone, konversi dan rollback.
- Uji backup/restore di browser kosong, migrasi versi storage lama, aplikasi offline, dua profil, tampilan HP/tablet/laptop, keyboard.
- Preview hanya pada data fixture/tes tanpa saldo nyata. Hasil tes, bug known, dan perubahan dicatat. Tidak menggabungkan branch dengan tes kritis gagal.
- Main merupakan versi dapat dipakai; tag rilis (mis. v1.0.0-alpha) setelah kriteria selesai, jangan tag release palsu.

## 9. Pekerjaan operasional setelah Plus

1. Buka aplikasi, input progres, backup pribadi secara berkala.
2. Saat patch MHO berubah, kumpulkan data terkait; isi template dataset baru; jalankan validasi melalui CI atau alat import aplikasi. Tandai data lama deprecated; pertahankan ID untuk referensi.
3. Restore backup ke perangkat baru bila tidak memakai sync. Jika sync bermasalah, tetap dapat bekerja lokal dan ekspor.
4. Gunakan dokumentasi README, panduan dataset, backup/restore, troubleshooting dan changelog. Jika perlu perubahan kode tanpa Plus, gunakan layanan/free tool yang tersedia atau editing manual, tanpa kewajiban membeli langganan.
5. Periksa utilisasi hosting/cloud gratis secara berkala jika digunakan; jangan aktifkan auto-billing tanpa keputusan pemilik.

## 10. ADR yang harus disetujui saat implementasi

- ADR-01: stack final + dependency policy; lakukan smoke test.
- ADR-02: actual repository setup/akses dan jalur build tanpa instalasi lokal.
- ADR-03: local storage schema & migration strategy; cek restore.
- ADR-04: sync provider, auth, isolation, quota, konflik; gate terpisah.
- ADR-05: host, akses publik/privat, HTTPS, offline update, biaya.
- ADR-06: aturan dataset/provenance, izin redistribusi dan kategori incomplete.

Tidak ada keputusan provider yang irreversible di tahap perencanaan.
