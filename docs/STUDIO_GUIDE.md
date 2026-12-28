# MHO Database Studio — Phase 8.3 Alpha

A separate, local-only developer tool. It starts with an empty catalog and does not communicate with the game or the player's MHO Companion profile. No scraped dataset, player data or proprietary game assets are bundled.

## Open on Windows
1. Extract the Studio ZIP to a folder on your external HDD.
2. Run START_STUDIO.cmd. It uses Python 3.8+ already installed; no pip, Node or other install is required. Do not install anything on a work PC without authorization.
3. Open http://127.0.0.1:8766/ in the same browser profile every time. Companion stays at 127.0.0.1:8765. The Studio server only serves built static assets on loopback.
4. Keep the launcher open. Ctrl+C to stop. Export the draft regularly: browser storage is not a guaranteed backup.

## Workflow
- Sources: record source ID, title, HTTPS link, observation date, patch and server/region when known. Default rights and verification are unknown/unverified. Do not claim permission or verification without evidence.
- Bulk import: pick a source, load a CSV/TSV or paste a table. Header: kind,name (optional id,aliases). Kind must be a catalog category. Aliases separated by |. New rows start unverified; ID is stable; identical repeated rows are skipped. Different content at same ID or same normalized category/name blocks the whole batch. Explicit review before committing. No source auto-collection yet; use permitted exports only.
- Structured batches: select Relations, Costs or Events; copy the provided synthetic CSV/TSV example. Use existing entity IDs and one source per batch. Costs aggregate by template/stage; quantities may be blank (unknown), not zero. Events use UTC ISO-8601; rewards/expiry can be added in the schedule editor. Batches are atomic and conflict-aware.
- JSON: import a schema 1, 2 or 3 (older drafts migrate in memory) catalog. Merge preserves existing records and blocks conflicting IDs; replace is explicitly confirmed. Unknown references and wrong resource kinds for templates are rejected. Import/private drafts stay on this device; keep originals separately.
- Entries: correct names and aliases, add original descriptions or change reviewed assertions. Existing IDs/kinds are locked to preserve relationships. Relations, upgrade templates and event schedules have dedicated editors. Existing subjects/endpoints are locked; unknown values remain blank. Schedule timestamps must be UTC ISO-8601; region and end time may be unknown. Reward and currency expiry references must be the correct catalog kind.
- Export: choose dataset version. Local export is compatible with current MHO Companion: Game Database → Import dataset JSON → preview/confirm. An existing Companion catalog is replaced, so export the old catalog first. Player records and balances are not rewritten; stable IDs are important.
- Public candidate export is blocked for unknown/restricted source rights, unverified/conflicting/deprecated assertions, incomplete costs, empty datasets and duplicate names. This is only a structural gate, not a legal or factual certification. Review evidence before publishing. Nothing is uploaded or published automatically.

## Source acquisition
The source directory contains links only, not copied content. Official announcements for event schedules and regional news are the first choice. Third-party sources are discovery/verification candidates; no automated fetching without permission/API/license confirmation. No Game8 scraping. Next work: authorized structured feed adapters, richer evidence/review workflow, separate dataset releases, OCR/video feasibility. No screenshots or manual entry requested from Pon now.

## Dev
npm run build:studio (no new dependency)
python3 scripts/package-studio.py --output <path.zip> --source-commit <verified-SHA>
python3 scripts/test-studio-release.py <path.zip>

Regression tests use synthetic data only. Windows launcher and actual browser UI remain manual QA gates.

## Review and release
- Review data: filter the issue queue by category and priority; open the source or editor and export a CSV checklist. A cleared queue is not proof of accuracy or licensing. Status changes still require evidence.
- Structured batch references may be an existing stable ID, `name:kind:Exact name or alias` (resolve existing only), or `new:kind:Exact name` (explicitly create an unverified candidate if missing). Ambiguity, wrong kinds and existing conflicts block the full batch. New rows use the selected source and do not alter existing assertions. Use the correct category; no guessing.
- Export release lokal (SHA-256) wraps a validated v3 catalog in an integrity envelope. Import plain catalog or release JSON back into Studio/Companion. An intact hash does not verify source rights or authenticity and is not a digital signature.


## Panduan Pon — update seperti mengisi tabel (Desember 2026)

**Bedakan 3 kotak:** Referensi game bawaan = buku yang dibagikan pengembang; katalog lokal = buku salinanmu; profil hunter = catatan pribadi (saldo, build, koleksi). Studio hanya mengedit salinan, tidak mengubah buku semua pengunjung atau akun game. Tidak ada akun baru, server berbayar, atau sinkronisasi otomatis.

1. Di Companion, buka **Game Database → Referensi game → Unduh referensi untuk Studio**. File JSON adalah salinan daftar entri, sumber, relasi, template dan jadwal yang dikatalogkan; bukan seluruh rumus dan data khusus Wiki. Jangan ubah file backup profil.
2. Buka Studio di Windows dengan START_STUDIO.cmd (Python 3.8+ yang sudah terpasang). Dari Ringkasan klik **Buka JSON referensi game**. Pilih file tadi. Mode **Gabung aman** cocok untuk draft kosong atau tambahan identik; jika ada konflik, jangan paksa. Ekspor draft lama sebelum memilih **Ganti seluruh draft**. Klik **Validasi & preview**, cek jumlah, lalu **Konfirmasi simpan**.
3. Untuk mengoreksi nama/alias/deskripsi: **Entri → Cari → Edit → Simpan entri**. Untuk menambah item: isi sumber di menu Sumber dahulu, kemudian **Entri → Entri baru**. Pilih kategori dan sumber. Tidak perlu mengisi ID entri baru; biarkan otomatis. ID yang sudah ada jangan diubah. Untuk drop gunakan Relasi; untuk biaya per stage gunakan Biaya upgrade; untuk jadwal gunakan Jadwal event. Angka belum tahu = kosong, bukan 0. Jangan pakai data latihan sebagai data asli.
4. **Review data:** cek peringatan. Simpan bukti sendiri dan pilih unverified/unknown jika belum yakin; jangan mengubah status hanya agar lolos gate publik. Tambahkan keterangan patch dan region saat diketahui.
5. **Ekspor → Versi dataset** (mis. pon-s1-2026-12-28-v1) → **Ekspor katalog lokal**. Simpan JSON lama dan baru di HDD. Di Companion, ekspor katalog lokal sebelumnya jika sudah ada, lalu **Game Database → Impor dataset**. Pilih file baru. Untuk tambahan gunakan Gabung; untuk hasil edit lengkap yang menggantikan salinan lama gunakan Ganti hanya setelah preview dan cadangan. Klik konfirmasi. Pilih Katalog lokal untuk melihat hasil.
6. Kalau salah, impor kembali JSON lama atau gunakan Riwayat katalog (maksimal tiga versi). Browser storage bukan backup; jangan hapus data browser. Saldo dan koleksi pribadi tidak ditulis oleh impor katalog.

**Agar semua pengunjung mendapat update:** saat ini Studio bukan editor langsung website publik. Setelah data diverifikasi dan hak distribusi jelas, simpan JSON hasil edit sebagai berkas untuk maintainer proyek (jangan unggah kandidat/privat ke repo publik). Maintainer meninjau perubahan dan menyesuaikan sumber khusus di src (mis. monsterReference/season1Reference, gameModes, atau wikiEngine untuk kalkulator), menjalankan tes, membuat commit/pull request, lalu rilis setelah pemilik menyetujui. Cloudflare hanya menerima build yang disetujui. Tombol Ekspor kandidat publik tetap diblokir untuk bukti/izin yang belum lengkap; bukan cara memaksa deployment. Mengganti tanggal event, angka reward atau resep pada katalog lokal tidak otomatis mengganti kalkulator yang memakai referensi khusus. Jangan edit main atau pengaturan hosting secara coba-coba.

Gunakan cabang pengembangan saat ini dan catat sumber. Setelah launch proses yang sama berlaku; untuk update lokal tidak perlu menunggu launch. Panduan ini tidak mengasumsikan bahwa Python terpasang di laptop kerja atau bahwa website terbaru sudah dideploy.

## Admin Panel V1 (calon implementasi)
Lihat [V1_ADMIN_PANEL.md](V1_ADMIN_PANEL.md). Impor Excel .xlsx satu worksheet tanpa rumus/macro/external link; cocokkan header contoh dan pilih sumber. Tab Riwayat menyimpan lima draft sebelumnya. Rilis website hanya pada Admin online berizin Cloudflare Access dan konfigurasi GitHub server; lokal tidak dapat publish. Belum dihosting. Riwayat publik dan rollback melalui commit baru, website tidak dianggap berubah sebelum build/deployment resmi. Wiki dan kalkulator khusus tetap terpisah.
