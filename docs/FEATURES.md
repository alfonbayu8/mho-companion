# AVENOR — MHO Companion | Feature Specifications v1.0

Tanggal: 19 Desember 2026. Rancangan untuk Personal Alpha 18 Januari 2027. Semua 18 modul masuk target; tingkat kelengkapan data berbeda. Tidak ada data game aktual yang ditetapkan dalam dokumen ini.

## 1. Navigasi dan UX

Usulan: menu Home (dashboard), Hunter (profil/karakter/senjata/visage/equipment/build), Planner (upgrade/farming/tasks/events/shops), Database (referensi/peta), Settings (backup/sync). Resource dan inventory diakses cepat dari Home. Analytics berada pada Home/Profil. Navigasi desktop dapat memakai sidebar. Bahasa ID/EN dapat diganti; nama resmi game dan istilah pencarian dipertahankan. Gunakan ikon orisinal, label yang perlu, pencarian, filter, empty state dengan tombol untuk mengisi, dan pesan error yang dapat ditindaklanjuti.

Prinsip input: perubahan saldo cepat (+/- atau set total), validasi angka, opsi membatalkan perubahan terakhir; data yang belum diketahui tampil "Belum ada data", bukan nol palsu. Hapus data pribadi hanya dengan konfirmasi. Kalkulasi menampilkan sumber, asumsi, waktu validasi, serta ketidakpastian.

## 2. Spesifikasi per modul

| ID | Modul | Minimum Personal Alpha | Kriteria penerimaan |
| --- | --- | --- | --- |
| M01 | Dashboard | Rank, resource favorit, target upgrade aktif, tugas jatuh tempo, event aktif, shortcut; data berasal dari modul lain | Mengubah saldo/rank/target mengubah ringkasan tanpa input ulang; kosong saat profil baru |
| M02 | Account Manager | Buat/ganti profil lokal, nickname, rank dan progres, guild opsional, region/timezone opsional | Profil kedua tidak melihat data pribadi profil pertama; edit rank tanpa merusak histori |
| M03 | Resource Manager | Saldo currency/material, kategori, pencarian, pin, penyesuaian cepat, log perubahan | Perubahan +/− tercatat sekali; tidak boleh saldo negatif; jumlah konsisten dengan inventory dan analytics |
| M04 | Inventory Manager | Daftar stok item termasuk item non-currency, jumlah, filter, tambah item kustom belum diverifikasi | Referensi item stabil; saldo material menggunakan ledger M03 yang sama — tidak ganda; ekspor dan impor mempertahankan stok |
| M05 | Character Manager | Karakter yang dimiliki, tipe, elemen, level/status/atribut opsional, catatan | Tambah/edit karakter yang tersedia atau kustom; atribut belum diketahui tidak dianggap nol |
| M06 | Weapon Manager | Instansi senjata, tipe/elemen, rarity/level/upgrade/fated link yang relevan, filter | Dua senjata dengan template sama dapat disimpan terpisah; planner dapat merujuk instansi yang dipilih |
| M07 | Visage Manager | Koleksi Visage dan Buddy, level, peran/atribut yang tersedia, hubungan dengan loadout | Simpan beberapa instansi; informasi statistik kosong tidak menghalangi pencatatan |
| M08 | Equipment Manager | Gear yang dimiliki, slot/kategori, rarity/level, skill/atribut opsional | Ubah gear tanpa menggandakan item; build membedakan gear dimiliki vs rencana |
| M09 | Build Planner | Buat/edit/duplikasi loadout yang merujuk karakter, senjata, equipment, visage/buddy; catatan; tandai dimiliki/target | Build tetap tersimpan setelah reload; referensi hilang menampilkan peringatan; validasi slot hanya bila aturan terverifikasi |
| M10 | Upgrade Planner | Pilih target dan tahap awal/akhir, total biaya per item, bandingkan saldo, antrean target, prioritas manual, status | Perhitungan lintas tahap benar; tidak menghitung saldo yang sama dua kali pada mode antrean; biaya unknown menghalangi hasil "siap"; tidak mengurangi saldo otomatis |
| M11 | Farming Planner | Buat target dari M10/resource; tampilkan sumber farming terverifikasi, jumlah harian manual, estimasi hari, rute/catatan opsional | Kekurangan 0 menghasilkan 0 hari; rate kosong/0 tidak memberi estimasi; hasil terikat patch dan sumber; aktivitas dapat ditandai |
| M12 | Daily & Weekly Tracker | Template tugas, toggle completed, histori, periode reset yang dikonfigurasi, tugas manual | Reset dihitung dari aturan region/timezone yang dipilih, bukan reset universal asumsi; melewati boundary menghasilkan periode baru, histori tetap ada |
| M13 | Event Manager | Event bertanggal, status berdasarkan jadwal, daftar reward dan task, catatan progres | Tanggal yang tidak diketahui dilabeli; countdown hanya jika jam/zona jelas; event selesai tetap dapat dilihat pada histori |
| M14 | Shop Manager | Daftar toko dan penawaran, harga per pembelian, limit, expiry, saldo, rencana pembelian; catatan claim | Kalkulasi total dan limit benar; rencana pembelian tidak mengubah saldo sebelum konfirmasi; harga/limit tidak diketahui dilabeli |
| M15 | Game Database | Daftar dan pencarian monster/karakter/senjata/item/equipment/visage/buddy/skill/upgrade/sumber/event/toko; sumber, patch, status verifikasi; impor dataset | Import berkas valid secara atomik, error jelas pada data rusak, data personal tetap aman; referensi silang dapat dibuka |
| M16 | Interactive Map | Daftar lokasi berfilter, marker/pin pada skema orisinal atau peta berizin, detail lokasi terkait farming/monster | Pilih area dan marker yang datanya ada; daftar lokasi tetap berfungsi saat koordinat belum diketahui; tidak merekayasa marker/koordinat |
| M17 | Progress Analytics | Trend saldo (ledger), snapshot rank/progres, target selesai, aktivitas per periode | Angka sesuai data historis yang benar-benar dicatat; grafik menunjukkan gap saat data tidak lengkap |
| M18 | Settings & Sync | Bahasa, tema, zona reset, profile switch, backup/restore preview dan validasi; halaman sync status, serta sinkronisasi online hanya jika lolos uji | Backup → profil bersih → restore data ekuivalen; backup invalid ditolak tanpa perubahan; sync diuji isolasi/konflik atau jelas dinonaktifkan, tidak mengklaim implementasi palsu |

Data yang belum tersedia di awal tidak membuat modul gagal jika pengguna masih bisa melakukan alur minimum yang jujur (misalnya memasukkan biaya upgrade sendiri dengan status user-provided, atau mengelola daftar lokasi tanpa marker fiktif).

## 3. Aturan kalkulasi

- Kuantitas biaya total per resource = jumlah biaya tahap yang diperlukan × jumlah target. Hanya jumlahkan tahap di atas tahap saat ini sampai target inklusif; tier tidak lengkap → tampilkan biaya yang diketahui sebagai minimum, bukan total pasti.
- Kekurangan = max(0, kebutuhan − saldo yang tersedia). Pada antrean, urutkan prioritas pengguna dan alokasikan saldo tersisa satu kali; tampilkan kekurangan per target dan keseluruhan.
- Estimasi hari = pembulatan ke atas(kekurangan ÷ perolehan bersih harian) jika rate positif; untuk kekurangan 0 tampilkan 0. Tampilkan sebagai perkiraan, bukan jaminan.
- Konversi mata uang/material hanya menggunakan resep/rasio terverifikasi atau input eksplisit; jangan menganggap semua elemen 1:1.
- Shop: biaya = harga unit penawaran × jumlah pembelian; batas pembelian, unit per paket, expiry, dan saldo divalidasi secara terpisah. Jika beberapa item menggunakan mata uang sama, alokasikan rencana secara gabungan.
- Rekomendasi prioritas: berdasarkan urgensi expiry, prioritas target yang dipilih pengguna, kekurangan, serta sumber yang ada. Tidak mengklaim strategi paling optimal tanpa aturan teruji.
- Setiap aksi yang benar-benar mengurangi resource memerlukan konfirmasi pengguna dan transaksi konsisten. Planner hanya merencanakan.

## 4. Data awal dan urutan pengisian

Pertama, masukkan data yang memberi nilai langsung untuk Apon: profil terkini, daftar resource, HBG Fire/Dragon/Water dan Fated Character, engraving, event/toko aktif, rutinitas dan sumber Zenny. Berikutnya perluas data kategori lain berdasarkan bukti. Data historis yang pernah dibahas bukan saldo saat ini. Jika sumber belum tersedia, gunakan input manual bertanda belum diverifikasi; contoh fixture tes harus diberi label data sintetis.

## 5. Batasan fitur

Tidak ada damage formula atau statistik meta yang dibuat-buat. Build planner adalah perencana konfigurasi, bukan simulator damage. Peta awal dapat menggunakan marker dan daftar lokasi pada skema orisinal/berizin; peta dunia game lengkap bukan prasyarat. Notifikasi cukup in-app; push eksternal tidak wajib. Akun MHO tidak pernah diminta password/token. Tidak ada iklan ataupun publikasi tanpa persetujuan.

## 6. Pengujian lintas modul

- Buat profil P1 dan P2 → P1 ubah resource/build → P2 tetap kosong → kembali P1 data utuh.
- Uji biaya sintetis (Tahap A 100 gem + 200 Zenny, tahap B 150 gem + 300 Zenny, saldo 200 gem/400 Zenny; total 250/500, kekurangan 50/100). Tambah target lain untuk cek alokasi.
- Hapus/arsipkan item referensi game atau rename label → build/ledger tetap dapat dibaca.
- Masukkan event dengan tanggal dan mata uang, buat rencana pembelian → saldo tidak berubah sebelum konfirmasi.
- Ubah timezone/reset template dan cek pergantian periode tidak menghapus history.
- Simulasi storage kosong, tidak online, koneksi terputus, backup rusak, schema lama, dan konflik.
- Uji ukuran layar HP, tablet, laptop dan keyboard; semua tombol memiliki fungsi/label dan keadaan kosong.
- Pastikan data yang tidak valid tidak diam-diam dipakai untuk kalkulasi.
