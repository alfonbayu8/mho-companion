# MHO Companion Personal Alpha — uji web lokal Windows

## Mulai
1. Ekstrak seluruh ZIP ke satu folder (boleh di HDD eksternal). Jangan jalankan langsung dari ZIP.
2. Buka `START_MHO.cmd`. Launcher menggunakan Python 3.8+ yang **sudah ada** di laptop, tanpa pip, Node, Git, atau instalasi dependency. Jika Python tidak terdeteksi atau kebijakan laptop kerja melarangnya, berhenti dan beri tahu pembuat proyek.
3. Browser default akan terbuka; jika tidak, buka **http://127.0.0.1:8765/#/** di Chrome atau Edge. Jangan buka `dist/index.html` langsung. Biarkan jendela launcher terbuka saat menggunakan aplikasi.
4. Opsional: Settings → Backup & Restore → pilih `DEMO_PROFILE.json` → Konfirmasi impor. Profil DEMO berisi data dummy fiktif, bukan data game atau akun pribadi. Untuk akun sendiri, buat profil baru atau pulihkan backup sendiri.
5. Gunakan tab laptop untuk companion; game tetap di tablet. Seluruh 18 rute V1 tersedia. Game Database memiliki referensi kandidat bawaan (bukan katalog publik terverifikasi); ekspor referensi ke Studio atau impor katalog lokal yang valid. Tidak ada profil pemain atau workbook privat disertakan.
6. Tutup browser tab dan Ctrl+C pada jendela launcher untuk berhenti. Tidak perlu uninstall.

## Update versi (Phase 6.4 dan setelahnya)
1. Sebelum update, ekspor backup profil dari versi sebelumnya. Tutup semua tab MHO Companion dan hentikan launcher lama dengan Ctrl+C.
2. Ekstrak ZIP baru ke folder berbeda, lalu buka START_MHO.cmd di folder baru. Gunakan browser/profil yang sama dan alamat http://127.0.0.1:8765/#/.
3. Jika tampilan lama masih muncul, tunggu sebentar agar browser menemukan service worker baru. Tutup semua tab/jendela MHO Companion, buka kembali pada alamat yang sama. Ulangi bila perlu; jangan hapus data situs atau impor ulang demo.
4. Buka Settings → Wallpaper. Pilih Wilderness bawaan, screenshot sendiri (PNG/JPG/WebP, maksimal 10 MB), atau tanpa wallpaper. Pilih Halus, Seimbang, atau Lebih terlihat. Panel data tetap solid; gambar otomatis diproses lokal dan tidak diunggah.
5. Screenshot dan pilihan wallpaper bersifat per perangkat/browser, bukan per profil. Screenshot dipisahkan dari backup profil; simpan file aslinya sendiri jika ingin memindahkan wallpaper ke perangkat lain.

## Catat cepat (Phase 7.1)
- Dashboard → Persediaan → Catat cepat, atau Resource Manager / Inventory → Catat cepat.
- Masukkan **total terbaru** pada item yang ingin diperbarui. Kolom kosong dilewati; angka 0 adalah saldo nol yang benar-benar diketahui. Angka harus bilangan bulat, tanpa singkatan seperti 1k atau 1.2M.
- Gunakan Tambah baris untuk mendaftarkan resource baru, isi nama dan kategori sesuai game; total opsional. Centang favorit bila ingin tampil lebih dulu.
- Pilih Tinjau perubahan lalu Simpan semua. Maksimal 100 perubahan per simpan. Nama/kategori duplikat atau konflik saldo ditolak; tidak ada setengah batch tersimpan. Perubahan akan digunakan oleh planner dan riwayat.
- Input masih draf sebelum simpan. Jangan pindah profil/menutup browser ketika mengisi. Data tidak diambil otomatis dari akun game.

## Kelompok resource (Phase 7.2)
- Mata uang: alat pembayaran atau penukaran, misalnya Zenny dan coin toko. Material: bahan crafting/upgrade seperti Engraved Gem. Item & lainnya: tiket penggunaan, barang konsumsi, energi atau entri lain. Kategori ditentukan sesuai fungsi di game, bukan hanya kata pada nama.
- Dashboard, Resource Manager, Inventory dan Catat Cepat menampilkan kelompok terpisah. Inventory tidak mencampur mata uang dengan barang. Pilih kategori untuk memfilter daftar dan riwayat.
- Untuk memperbaiki kategori entri manual, buka saldo resource, buka bagian Kategori, pilih yang benar → Simpan kategori. ID, saldo, riwayat, target dan farming tetap sama. Resource terkait katalog atau mata uang dengan referensi toko dikunci agar tautan tidak rusak; duplikat kategori/nama ditolak. Tidak ada pemindahan otomatis atau asumsi saldo.
- Jika baru menambah resource, periksa kategori yang dipilih. Label contoh hanyalah panduan input, bukan data resmi lengkap MHO.

## Phase 7.3 — siapkan resource, farming, dan backup
- Buka Resource Manager → Siapkan daftar resource. Pilih nama contoh yang benar-benar kamu lihat di game atau pilih dari katalog lokal yang sudah diimpor. Pilihan tidak otomatis dicentang. Saldo resource baru belum diketahui; resource manual yang cocok dapat ditautkan ke katalog tanpa menggandakan stok. Gunakan Catat Cepat untuk mencatat angka nyata.
- Upgrade Planner → Rencanakan farming membuka resource yang relevan. Farming Planner → Buat semua target membuat target terhubung dari kekurangan aktif yang belum memiliki target. Rate dan saldo tetap manual. Resource yang telah tercukupi tidak dibuat ulang secara otomatis.
- Game Database → Ekspor katalog untuk menyimpan katalog aktif terpisah. Katalog kandidat historis ada pada branch pengembangan repository (data/private-reference); hak redistribusinya belum dipastikan, tidak disertakan dalam paket atau aset web; statusnya kandidat dan perlu diperiksa di game.
- Settings → Backup seluruh data game → Ekspor seluruh data. Satu JSON mencakup semua profil dan katalog aktif jika ada. Batas 50 profil dan 50 MiB; backup per profil sebelumnya tetap tersedia. Wallpaper, tema dan preferensi perangkat tidak termasuk. Simpan file privat di HDD.
- Pemulihan seluruh data membuat salinan profil baru secara atomik; tidak menimpa profil atau katalog yang sudah ada. Jika ada katalog aktif, tautan yang dipulihkan mungkin merujuk versi katalog berbeda, sehingga periksa sumber. Tidak ada auto-sync.
- Settings → Status aplikasi & penyimpanan → Periksa pembaruan. Jika versi baru siap, simpan draf, tutup semua tab MHO Companion dan buka lagi. Jangan hapus data situs.

## Penyimpanan
- Gunakan browser, profil browser, dan URL **yang sama** setiap kali; port 8765 sengaja tetap. Browser menyimpan data lokal (bukan dalam ZIP/HDD proyek). Mode incognito, pembersihan data browser, atau URL/port/profil browser yang berbeda dapat membuat data tidak terlihat atau hilang.
- Ekspor backup JSON dari Settings secara rutin dan simpan ke HDD eksternal. Jangan bagikan backup pribadi. Profil DEMO terpisah dari data pribadi dan tidak perlu diimpor ulang setiap kali.
- Tidak ada unggahan atau koneksi ke akun MHO. Server hanya menyediakan berkas hasil build di alamat loopback laptop; tidak dapat dipakai dari tablet atau perangkat lain melalui jaringan. Link sumber katalog hanya dikunjungi saat dipilih pengguna.

## Jika tidak terbuka
- Periksa apakah file ZIP sudah diekstrak semua dan launcher tidak tertutup.
- Jika port 8765 digunakan, tutup instance MHO Companion lokal sebelumnya; jangan ubah port, agar penyimpanan browser tetap sama.
- Jangan menonaktifkan antivirus, kebijakan IT, atau memasang Python tanpa izin. Bila Python tidak ada, beri tahu Miku.
- Ini Personal Alpha untuk review. Tes otomatis dan server HTTP lokal sudah dilakukan pada lingkungan pengembangan, tetapi launcher Windows dan penggunaan browser nyata pada laptopmu belum diuji.

## Pembuatan ulang (developer)
`npm test && npm run build && npm run test:sw && npm run test:release`
Lalu jalankan `python3 scripts/package-local-preview.py --output <path.zip> --source-commit <verified-sha>`.
Verifikasi ZIP dengan `python3 scripts/test-local-preview.py <path.zip>`. Hasil ZIP hanya berisi dist yang diperiksa, server standar Python, launcher, panduan, demo fiktif terpisah dan identitas build. Tidak menyertakan source, node_modules, katalog private-reference, atau backup pengguna.

## Phase 7.4 — ringkasan berburu
- Dashboard menampilkan Fokus perburuan sebelum Persediaan, sehingga tugas dan farming lebih cepat diakses.
- Daily & Weekly: tandai hingga tiga tugas teratas langsung dari ringkasan; pembatalan tersedia di modul Daily & Weekly. Periode reset dan perubahan dari tab lain diperiksa.
- Farming Planner: target kurang, belum pasti, dan tercukupi dipisahkan. Tombol Catat membuka editor stok resource yang sama. Tidak ada pengeluaran resource otomatis.
- Jelajahi modul → Semua 18 modul untuk melihat seluruh rute tanpa pencarian.

## Phase 7.5 — nama MHO Companion
- Aplikasi yang sebelumnya bernama AVENOR kini bernama MHO Companion (aplikasi pendamping tidak resmi).
- Launcher baru: START_MHO.cmd. Data lama tetap berada pada browser, origin 127.0.0.1:8765, database internal dan format backup yang sama. Jangan hapus penyimpanan browser. Nama profil Hunter tidak berubah.
- Backup lama tetap dapat diimpor; ekspor baru memakai nama file MHO Companion. Ikon/judul instalasi PWA dapat menunggu pembaruan browser.

## Phase 8.3 — katalog dan kalender event
- Event Center menampilkan kalender katalog bersama tanpa harus membuka profil; catatan klaim hadiah pribadi tetap terpisah. Filter region, status dan nama. Kandidat belum terverifikasi tetap diberi label; tanggal kosong tidak ditebak.
- Jadwal menampilkan UTC dan waktu perangkat. Pengingat dapat diunduh (.ics) untuk jadwal mendatang dan batas penggunaan mata uang yang sudah tercatat; impor ke aplikasi kalender sendiri. Alarm satu jam sebelumnya bergantung pada aplikasi kalender. Tidak ada push notification, server sinkronisasi, atau pengambilan event otomatis.
- Game Database: impor katalog versi 1–3. Tinjau jumlah entri, sumber, relasi, template dan jadwal yang berubah; penghapusan memerlukan persetujuan. Ekspor katalog lama dan backup sebelum mengganti dataset. Saldo dan klaim pemain tidak diubah.
- Studio terpisah di 8766 dapat mengelola entri, sumber, relasi, biaya upgrade, dan jadwal dalam format katalog v3. Kandidat terpisah untuk penggunaan lokal saja; jangan publikasikan sebelum memeriksa bukti dan hak redistribusi.

## Web-only checkpoint
- START_PORTAL.cmd opens the separate public-guide preview on 127.0.0.1:8767. Companion (8765) and Studio (8766) retain existing origin/data. Portal has original guides and calculators, no ads or analytics yet; local preview is noindex. Open Companion via its own launcher before using the portal app link.
- Companion accepts both plain catalog JSON and SHA-256 release envelopes. Up to three previous local catalog versions appear under Game Database → Riwayat katalog, restore only via normal comparison and confirmation. Internal history is not included in the workspace backup; export important releases separately. Private and public data remain separate.
- When moved to the eventual new HTTPS origin, import a backup from the old local origin; browser data does not transfer automatically. No EXE/APK workflow planned.
