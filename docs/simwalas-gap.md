# SIMWALAS → Guru-App Gap Mapping (Draft)

Target adaptasi: **guru-app** (`https://guru.sekolahkupunya.my.id`)  
Sumber referensi desain/flow: `docs/simwalas-reference.html` (HTML SIMWALAS v2.3.0, referensi visual/perilaku; jangan salin aset/kode proprietary mentah)

## Referensi desain yang diterima (dari analisis user)
- Tema SIMWALAS: dark "Toska" (`#101B29`, teks `#F2F7FF`), Plus Jakarta Sans, glassmorphism, sidebar ~260px, topbar dengan waktu/judul, dashboard cards.
- Struktur SIMWALAS: sidebar padat (40+ item), modul profil guru/siswa, presensi, jadwal, organisasi kelas, penilaian, dll.

## Keputusan adaptasi (agar konsisten dengan guru-app)
- **Jangan ganti identitas warna guru-app** ke dark Toska. Tetap pakai palet guru-app (biru `#0B46C8`, navy `#0A2670`, latar `#F8FAFF`, kartu putih).
- Yang diadaptasi dari SIMWALAS: **struktur informasi, pengelompokan menu, hierarki dashboard, label modul, dan flow administrasi**.
- Komponen harus reusable dan sesuai stack Next.js/Tailwind/Supabase yang sudah ada.
- Fitur yang belum ada: tampilkan sebagai "Segera hadir" / placeholder aman (tanpa data palsu).

## Cara pakai
1. Isi/replace `docs/simwalas-reference.html` dengan HTML referensi SIMWALAS lengkap.
2. Pilih 1 slice prioritas.
3. Tandai status: `ada` / `parsial` / `belum`.
4. Implementasi hanya setelah flow perilaku jelas.

## Fitur yang sudah ada di guru-app (baseline)
- [x] Auth/login/logout (Supabase)
- [x] Dashboard ringkasan data nyata
- [x] Buat lesson/bahan ajar
- [x] Generate dokumen AI (BYOK, localStorage, kirim per-request)
- [x] Daftar lesson + cari
- [x] Detail lesson + output
- [x] Data kelas (CRUD)
- [x] Workspace kelas: siswa, nilai, presensi, jurnal, rekap rapor
- [x] Pengaturan AI
- [x] Identitas guru/sekolah lokal (localStorage, tahap awal)

## Kandidat fitur SIMWALAS untuk dipetakan
| Fitur SIMWALAS | Ada di guru-app? | Prioritas | Catatan flow perilaku | Aksi adaptasi |
|---|---|---:|---|---|
| Layout/sidebar/topbar info-dense | parsial | P1 | Sidebar/topbar sudah ada; SIMWALAS lebih padat + jam aktif | tambah grouping menu + jam/topbar info; tetap palet guru-app |
| Identitas guru/sekolah/kop | parsial | P1 | Profil lokal ada; belum kop/cetak resmi | form lokal dulu, lalu kop cetak rapor/dokumen |
| Profil siswa/data induk | parsial | P1 | Ada di workspace kelas | perapian UI + field seperlunya (konfirmasi schema) |
| Presensi harian/bulanan/semester | parsial | P1 | Ada presensi di workspace kelas | sesuaikan flow/tab/rekap sesuai referensi |
| Jurnal mengajar | parsial | P1 | Ada di workspace kelas | sesuaikan flow/form/rekap |
| Nilai & asesmen | parsial | P1 | Ada daftar nilai + rekap | sesuaikan kategori/flow input |
| Rapor/leger/cetak | parsial | P1 | Ada rekap rapor + salin + cetak dasar | tambah layout cetak/kop setelah flow jelas |
| Jadwal pelajaran | belum | P2 | belum ada data/model | butuh konfirmasi flow + schema |
| CP/TP/ATP/Prota/Prosem | belum | P2 | belum ada modul khusus | petakan ke modul administrasi/lesson output |
| Analisis/import/export | belum | P3 | belum ada | konfirmasi format & scope |

## Rencana implementasi per tahap (status)
- **Tahap 1 (selesai di kode): Rapor/Leger/Cetak** — kop identitas sekolah/guru dari localStorage + tanda tangan + CSS cetak A4 landscape + tombol cetak di workspace kelas.
- **Tahap 2 (selesai di kode): Presensi** — status simpan per tanggal, tombol "Hadir Semua", rekap bulanan otomatis (`?month=YYYY-MM`) + rekap periode/semester (`?from=&to=`) tanpa ubah schema DB; mode cetak rekap presensi (kop/tanda tangan, kontrol input disembunyikan saat print).
- **Tahap 3 (selesai di kode): Jurnal Mengajar** — filter bulan + pencarian + ringkasan total/bulan ini/ditampilkan.
- **Tahap 4 (selesai di kode): Nilai/Asesmen** — ringkasan kelas (siswa dinilai, rata-rata kelas, nilai terisi/kosong) + pencarian siswa.
- **Fondasi adaptasi SIMWALAS (selesai di kode):** referensi struktur DevTools, nav dikelompokkan, jam/tanggal topbar, identitas guru/sekolah lokal (localStorage), quick action pengaturan.

Semua tahap di atas **belum diverifikasi `tsc/build` dan belum commit/push** karena tool shell sesi ini gagal spawn `pwsh.exe` (Access denied). Verifikasi/commit perlu dijalankan manual di terminal lokal.

## Pertanyaan yang perlu dijawab user
- Fitur SIMWALAS mana yang paling prioritas (pilih 1 slice dulu)?
- Untuk fitur itu: langkah klik/input/simpan, validasi, status data, dan output yang diharapkan apa?
- Apakah perlu perubahan schema DB/Supabase? (default: jangan dulu)
