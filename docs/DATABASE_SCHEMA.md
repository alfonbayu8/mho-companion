# AVENOR — MHO Companion | Database Schema v1.0 (logical)

Tanggal: 19 Desember 2026. Skema konseptual, bukan migration yang sudah dijalankan. Nama tabel/field dapat disesuaikan sebelum coding; versi kontrak data wajib dikendalikan.

## 1. Prinsip pemisahan

**Game data:** katalog yang berlaku umum, berbasis patch/region, tanpa data Apon. Dikelola melalui dataset tervalidasi.  
**Player data:** profil, inventaris, transaksi, aktivitas, loadout, target. Selalu memiliki profile_id; juga owner_id bila disimpan di cloud. Tidak dipublikasikan atau dikomit.  
**Configuration:** preferensi perangkat, state migrasi dan sync; tidak menyimpan kata sandi game.

Gunakan UUID atau ID stabil yang dibangkitkan secara lokal; ID game dapat berupa namespace permanen seperti item:<stable-key> (label bukan primary key). Jangan mengganti ID ketika nama diterjemahkan. Waktu kejadian sebagai UTC ISO 8601; timezone IANA dan aturan reset terpisah. Integer non-negatif untuk stok, biaya, limit/kuantitas sesuai game; decimals hanya pada statistik/rate yang memerlukan, dengan unit eksplisit. Field opsional null = belum diketahui, nol hanya berarti nol. Enum status terdokumentasi.

## 2. Game catalog (universal)

| Entity | Field inti | Relasi / catatan |
| --- | --- | --- |
| game_versions | id, patch_label, region?, released_at?, status | Tidak mengasumsikan patch yang berlaku |
| sources | id, type, title, url?, reference_note?, observed_at, version_id?, region?, redistribution_status, verification_status | Sumber dapat berupa observasi in-game yang direkam tanpa screenshot pribadi |
| entities | id, kind, name_id?, name_en?, original_name, description_id?, description_en?, active, valid_from_version?, valid_to_version? | kind: item, currency, material, character, weapon, equipment, visage, buddy, monster, skill, location, dll |
| entity_aliases | id, entity_id, locale, alias | Pencarian dan label lokal |
| entity_attributes | id, entity_id, attribute_key, value, value_type, unit?, source_id, version_id?, region?, verification_status | Nilai terstruktur terbatas oleh schema per kind; validasi tipe; simpan provenance per fakta |
| entity_relations | id, from_entity_id, relation_type, to_entity_id, source_id, version_id?, verification_status | Contoh drop dari monster / sumber, kompatibilitas slot; jangan simpulkan tanpa data |
| upgrade_paths | id, subject_entity_id, path_type, version_id?, region?, source_id, status | Mis. level/rarity/engraving; bukan biaya |
| upgrade_steps | id, path_id, sequence, from_stage, to_stage, source_id, status | Unik path + sequence, tidak ada tahap terputus tanpa flag |
| upgrade_costs | id, step_id, resource_entity_id, quantity?, source_id, status | quantity null atau biaya incomplete tidak boleh dianggap gratis |
| upgrade_step_completeness | step_id, costs_complete, verified_at?, reason? | costs_complete hanya true bila daftar utuh terverifikasi, termasuk tahap tanpa biaya |
| recipes | id, name, output_entity_id, output_quantity?, version_id?, source_id, status | Konversi/crafting |
| recipe_inputs | id, recipe_id, resource_entity_id, quantity?, source_id, status | Rasio tidak diasumsikan |
| farming_sources | id, location_id?, activity_entity_id?, monster_id?, resource_id, min_quantity?, max_quantity?, reset_rule_id?, notes, source_id, status | Angka drop/rate opsional, bukan prediksi |
| reset_rules | id, name, timezone?, recurrence, schedule_spec?, source_id?, status | Jadwal/zona tidak diketahui → manual |
| task_templates | id, label_id?, label_en?, description?, reset_rule_id?, source_id?, status | Template universal; implementasi versi awal dapat mengaktifkan custom task |
| events | id, label, starts_at?, ends_at?, timezone?, version_id?, region?, source_id, status | Interval [start,end) saat diketahui; tidak mengarang jam |
| event_rewards | id, event_id, reward_entity_id, quantity?, conditions?, source_id, status | Reward belum diketahui tetap null |
| shops | id, label, event_id?, region?, starts_at?, ends_at?, source_id, status | Jendela toko |
| shop_offers | id, shop_id, item_entity_id, pack_quantity?, currency_entity_id, price?, purchase_limit?, availability_rule_id?, starts_at?, ends_at?, source_id, status | price null berbeda dari 0; limit null = belum diketahui kecuali jenis limit eksplisit unlimited |
| maps | id, title, area_entity_id?, image_path?, coordinate_system, source_id, asset_permission_status | Peta hanya saat legal; daftar lokasi boleh tanpa image |
| map_markers | id, map_id, location_id, x?, y?, label, source_id, status | x/y normalized 0..1 jika sistem koordinat normalized; keduanya null saat belum diketahui |
| catalog_releases | id, dataset_version, schema_version, game_version_ids, checksum?, imported_at, notes | Identifikasi dataset impor, histori dan rollback |

Setiap fakta numerik/relasi yang memengaruhi perhitungan membawa provenance langsung atau melalui record fakta terkait. Tandai provenance pada metadata pokok entitas juga (source_id, status per record; saat konflik, jangan timpa tanpa audit). Enum verification_status: verified, unverified, conflicting, deprecated, user_provided. redistribution_status/asset_permission_status: permitted, unknown, restricted; unknown/restricted ditahan dari ekspor publik. Status verifikasi bukan bukti izin distribusi.

## 3. Player data

| Entity | Field inti (selain id/profile_id/created_at/updated_at/revision) | Aturan |
| --- | --- | --- |
| profiles | id, owner_id? (cloud), nickname, guild?, region?, timezone?, notes?, archived_at? | Nickname tidak harus unik; setiap profil independen |
| profile_stats | adventure_rank?, adventure_progress?, adventure_required?, ecological_rank?, research_level?, extra_stats?, observed_at | Snapshot immutable untuk analitik |
| custom_entities | original_name, kind, attributes?, local_status, notes | Khusus profil; ID prefix custom; tidak otomatis masuk universal |
| balances | entity_id, quantity, updated_at | Satu record per profile + item; sumber stok bersama M03/M04 |
| resource_transactions | entity_id, delta, reason, occurred_at, group_id?, idempotency_key | Delta bertanda; append-only, koreksi dengan transaksi kompensasi |
| owned_characters | entity_id, level?, element?, attributes?, notes, archived_at? | Instansi kepemilikan |
| owned_weapons | entity_id, character_id?, level?, rarity?, current_stage?, element_override?, notes, archived_at? | Bisa memiliki dua instansi tipe sama |
| owned_visages | entity_id, level?, stats?, notes, archived_at? | Visage koleksi milik profil |
| owned_buddies | entity_id, level?, stats?, notes, archived_at? | Buddy koleksi milik profil |
| owned_equipment | entity_id, slot?, level?, rarity?, stats?, notes, archived_at? | Gear milik profil |
| builds | name, character_ref?, weapon_ref?, notes, status | mode owned atau planned pada tiap referensi |
| build_slots | build_id, slot_key, reference_type, owned_id?, catalog_id?, notes? | Validasi subtype; referensi dimiliki harus profil yang sama |
| upgrade_targets | subject_reference, path_id?, from_stage?, to_stage?, priority, multiplier, status, notes | Template atau instansi; manual cost overrides mempunyai provenance |
| upgrade_target_costs | target_id, resource_id, quantity?, source_status, notes | Override biaya eksplisit, tidak menimpa universal |
| farming_targets | resource_id, upgrade_target_id?, desired_quantity, daily_rate?, chosen_source_id?, notes, status | Rate dari pengguna, label asumsi |
| farming_logs | target_id?, resource_id, amount, activity?, occurred_at, transaction_group_id? | Jika mencatat perolehan, referensi transaksi yang sama; tidak dihitung ganda |
| player_tasks | template_id?, custom_label?, reset_rule_id?, enabled | Mudah konfigurasikan aturan reset |
| task_completions | task_id, period_key, completed_at, undone_at? | unik task + period_key; simpan histori |
| player_events | event_id, status, notes, reward_claimed? | Progres bersifat personal |
| purchase_plans | offer_id, quantity, planned_at, status, transaction_group_id? | Belum mengurangi stok; actual purchase eksplisit |
| player_preferences | locale, theme, favorite_entity_ids, configured_reset_rules, display_preferences | Bagian sync hanya preferensi lintas perangkat yang tepat |
| sync_metadata | record_type, record_id, local_revision, server_revision?, updated_at, tombstone?, status | Metadata per profil; local-only atau cloud sesuai mode |
| conflict_records | record_type, record_id, base_revision?, local_payload, remote_payload, resolved_at?, resolution? | Dibuat hanya jika sinkronisasi diimplementasikan |

Semua record personal kecuali profiles memiliki foreign key profile_id yang valid. Untuk cloud, owner_id harus sama dengan owner profil dan otorisasi ditegakkan di server; bukan nilai bebas yang dipercaya dari client. Custom entity hanya dapat direferensikan oleh profil pemilik. Referensi lintas tipe harus divalidasi (discriminated union dengan type + id), tidak boleh menunjuk profil lain. Jangan menyimpan token dalam backup atau log. Archive/soft delete lebih aman bagi referensi katalog dan riwayat; hapus fisik hanya melalui prosedur terkontrol.

## 4. Konsistensi transaksi

Saldo adalah materialized view dari saldo awal yang dicatat sebagai transaksi + delta. Satu perubahan saldo atomik memperbarui balances dan menambah resource_transactions. Satu transaksi kelompok pengeluaran/masuk (mis. pembelian) harus tervalidasi seluruhnya sebelum commit; rollback jika jumlah tidak mencukupi. Cek batas integer, kuantitas, idempotency_key unik; tolak input negatif yang membuat saldo di bawah nol. Entri berulang tidak boleh dihitung dua kali. Rekonsiliasi membandingkan SUM(delta) dengan balances. Restore/import memvalidasi seluruh relasi dan rekonsiliasi dulu; laporan discrepancy sebelum commit.

Kalkulasi kebutuhan upgrade, kekurangan dan alokasi antrean adalah derived data yang dihitung ulang dari katalog + target + balances. Akses lokal dapat memiliki cache provenance/version, tetapi bukan sumber kebenaran kedua.

## 5. Backup, dataset import, versioning

Format backup pribadi JSON:
- manifest: app identifier, backup_schema_version, created_at, optional catalog_version, optional profile metadata.
- payload: profil terpilih, seluruh record personal yang diperlukan, custom entities dan snapshot identitas referensi katalog untuk tampilan fallback.
- Tidak menyertakan secrets, credential, token, data pengguna lain, atau screenshot.
- Restore: parse, validasi, dry-run (jumlah record/error/relasi), backup otomatis state lama, konfirmasi replace profil atau import sebagai profil baru, commit atomik. Batalkan bila gagal.

Format dataset JSON terpisah:
- manifest: catalog_schema_version, dataset_version, supported_game_versions, locale, source registry, optional checksum.
- entities dan tabel relasi/fakta, status verifikasi serta izin distribusi.
- Validasi duplicate IDs, referential integrity, urutan tahap, bounds marker, tipe field, expiry, kelengkapan biaya, hak distribusi.
- Import atomik ke versi baru, simpan versi lama untuk rollback, pertahankan ID lama melalui alias/archived records; laporan bila referensi pribadi tidak ditemukan.
- Data uji sintetis diberi label fixture, tak masuk katalog produksi.

Schema migration: integer schema_version untuk storage dan backup; migration terurut N→N+1, diuji dari versi sebelumnya, snapshot sebelum migrasi. Tolak schema masa depan yang belum didukung. Jangan menghapus data lama diam-diam.

## 6. Query/index minimum

Index unik (profile_id, entity_id) untuk balances; (profile_id, occurred_at) untuk log; (profile_id, status, priority) untuk target; (task_id, period_key) untuk completions; (kind, active) dan alias locale pada katalog; (path_id, sequence) untuk upgrade steps; (shop_id, ends_at) untuk offers. Search case-insensitive label + alias; patch/region sebagai filter.

## 7. Relasi inti dan contoh

```text
Catalog entities ── upgrade paths ── steps ── costs ── resource entity
       │                                           │
       ├─ templates/locations/shops                │
       └───────────────┐                           │
Profile ─ owned objects ─ builds                   │
    ├─ balances/ledger ────────────────────────────┘
    ├─ upgrade targets ─ farming targets
    ├─ daily/event/shop state
    └─ settings, snapshot, sync metadata
```

Contoh murni sintetis: item X dengan saldo 200, dua tahap membutuhkan 100 dan 150; planner menampilkan kekurangan 50. Jika tahap kedua biaya null, jumlah total tidak diketahui dan 100 hanyalah minimum diketahui. Tidak ada nilai aktual MHO dalam schema.

## 8. Keamanan

Cloud opsional: otorisasi server per user dan profil pada setiap read/write, pemisahan aturan catalog read-only vs admin update; test user A tidak mampu membaca atau menulis data B melalui API. Record ID bukan rahasia otorisasi. Jangan menyimpan secret service-role dalam client. Local storage di perangkat bersama dapat diakses pemilik browser/profil OS; jelaskan ini dan opsi clear profile. Backup berisi data pribadi, simpan di tempat aman.
