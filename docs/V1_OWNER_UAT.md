# V1 — Uji penerimaan pengguna (Pon)
2026-12-29 · Tidak perlu akun game, login Admin online, instalasi Node, atau data asli. Gunakan profil uji, bukan profil utama. Hasil asli pengguna belum dicatat; semua kotak di bawah memang belum dicentang.

## 1. Persiapan aman
- Buka ZIP Web Suite dari Library dan ekstrak ke folder terpisah. Windows: jalankan START_MHO.cmd (Companion), START_STUDIO.cmd (Studio), START_PORTAL.cmd (portal). Python 3.8+ harus sudah terpasang; jangan install di laptop kerja tanpa izin.
- Pastikan Companion membuka http://127.0.0.1:8765, Studio http://127.0.0.1:8766, portal http://127.0.0.1:8767. Gunakan profile browser yang sama; jangan membuka port ke LAN/Internet.
- Jika ada profil lama, Settings → Backup/Restore → ekspor workspace; ekspor katalog sendiri jika sudah mengimpor. Jangan reset storage atau mengganti origin sembarangan.
- Buat profil **UJI V1**. Semua angka berikut adalah data sintetis untuk menguji fungsi, bukan fakta game. Jangan gunakan pada profil akun asli.

## 2. Uji laptop (sekitar 15 menit)
| Uji | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|
| U01 | Buka Dashboard, lihat menu semua modul dan global search, buka Wiki, Planner, Calendar/Events. | Halaman terbuka, navigasi kembali berfungsi, tidak ada halaman kosong. | Belum |
| U02 | Buat profil UJI V1, buat satu item uji dan isi stok 100. | Hanya profil uji berubah; reload tetap menyimpan data. | Belum |
| U03 | Buat target manual 125 unit item uji dengan stok 100 lalu lihat farming deficit. | Defisit 25; tidak ada pengurangan stok otomatis. | Belum |
| U04 | Buka Weapon/Apex, Armor, Keepsake, Buddy, Engraving, Visage Wiki & kalkulator. Pilih satu target, periksa biaya yang belum lengkap. | Unknown dan kandidat jelas; target dapat disimpan tanpa mengarang total. | Belum |
| U05 | Buka kegiatan harian/mingguan, Energy, shop/event, uji filter. | Data dengan status kandidat tetap ditandai; klaim manual tidak mengklaim hadiah game. | Belum |
| U06 | Ubah tema, bahasa, wallpaper dan ukuran window; pakai keyboard Tab/Enter/Escape. | Teks terbaca dan kontrol tidak keluar layar; pilihan bertahan setelah reload. | Belum |
| U07 | Ekspor backup profil uji, coba impor restore-as-new (atau workspace ke profil baru), cek saldo uji. | Profil asli tetap ada; versi copy terpisah. | Belum |
| U08 | Setelah halaman awal selesai dimuat, putuskan internet (jangan hentikan launcher), reload. | Fungsi inti lokal dan data tersimpan masih bisa dipakai. | Belum |
| U09 | Portal: gunakan kalkulator upgrade (cost 100, stock 80, reserved 10, per run 10) dan cek bahasa EN/ID. | Defisit 30, 3 run; tautan menuju app pada origin yang benar. Tidak ada iklan. | Belum |

## 3. Studio (sekitar 5 menit)
| Uji | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|
| S01 | Game Database: Unduh referensi untuk Studio atau ekspor katalog lokal sebelumnya. Buka Studio, import JSON tersebut, validasi preview dan konfirmasi. | Jumlah entri sesuai file; import bukan login game. | Belum |
| S02 | Edit catatan entri sementara (mis. tulis “UJI V1 — bukan data game”), simpan dan export katalog lokal dengan versi UJI V1. | Hanya draft sintetis berubah. | Belum |
| S03 | Riwayat draft lokal → Pulihkan draft sebelumnya, ekspor bila perlu. | Draft baru dari riwayat; tidak menghapus file cadangan. | Belum |
| S04 | Rilis website → Periksa koneksi admin pada Studio lokal. | Admin online belum terhubung, tidak pernah ada tombol publikasi aktif. | Belum |
| S05 | Bila ingin mencoba import katalog sintetis ke Companion, gunakan **browser profile terpisah** (katalog lokal dapat bersifat workspace-wide, bukan sekadar satu profil). Ekspor, verifikasi isi dan kembalikan katalog awal. | Profil/saldo pemain tetap; data uji tidak digunakan untuk main game. | Belum |

## 4. HP dan Xiaomi Pad 6
Uji RC fisik kini dapat menggunakan private HTTPS suite yang telah disiapkan (lihat V1_PRIVATE_UAT.md dan URL di percakapan pribadi). URL Pages lama bukan RC V1; jangan catat hasil lama sebagai penerimaan RC baru. Uji menu sentuh, keyboard virtual, scroll, orientasi layar, PWA install/offline/update, backup dan aksesibilitas. Checklist belum lulus hingga diuji di perangkat asli.

## 5. Admin online (lanjut hanya setelah otorisasi terpisah)
Studio private sudah tersedia dengan Access OTP, tetapi backend Admin API belum dipasang dan branch data-release belum dibuat. Sebelum live, pemilik menyiapkan origin privat, Access policy, credential server least privilege, branch dan write gate tetap OFF. Uji login pemilik, akun tanpa izin, preview bypass, token kedaluwarsa, stale SHA, hak publikasi, backup/recovery rilis pertama. Gunakan mock/synthetic catalog pada lingkungan terpisah; jangan mengunggah data uji ke production. Hanya rilis yang memang disetujui dapat dipublikasikan.

Kirim hasil simpel: "U01–U09 OK; S01–S05 OK" atau kode yang gagal + penjelasan singkat. Tidak perlu screenshot atau data akun pribadi. Kaka yang memperbaiki bug yang bisa direproduksi. Ini bukan permintaan untuk mengumpulkan data game baru.

## 6. Audit hosting read-only, 2026-12-29
Cloudflare Pages API mengonfirmasi:
- player `mho-companion-app.pages.dev`: branch `feat/phase-3-foundation`, commit `aa65955fe7024a05943b0ae9593d3f4053c63d10`, deployment success.
- portal `mho-companion-portal.pages.dev`: branch dan commit yang sama, deployment success.
- preview branch builds disetel none; automatic production builds enabled. Tidak mengubah branch, variables, deployment, billing atau Access policy. Build status bukan live HTTP/device QA.
- GET project `mho-companion-admin` menghasilkan 404; tidak mengasumsikan tidak ada admin dengan nama berbeda. GitHub compare terhadap `data-release` juga 404; tidak membuat branch atau credential.
- RC baseline `af30daad7d0be9e56242bc903a602c873ef223fb` lulus kedua CI sebelumnya. UAT hardening menambah recovery ke historical null slot dengan konfirmasi berbeda, preview yang terikat SHA, admin asset protection test, dan mock UI. Hasil kandidat baru harus dicek di CI exact commit. Hak distribusi, acceptance fisik, live Access dan go-live masih terpisah.


**Later checkpoint 2026-12-29:** [private hosting setup and Access validation](V1_PRIVATE_UAT.md) supersedes the initial read-only audit for private UAT; both public sites remain unchanged. Actual user login and physical testing are pending.
