# BinMap UNTAD

Aplikasi web interaktif untuk memetakan, mencari, dan mengelola informasi tempat sampah di area Universitas Tadulako (UNTAD), Palu.

**Dibuat oleh:** Kelompok 2 - Mata Kuliah Kajian Lingkungan Hidup

| Nama | NIM |
| --- | --- |
| Faiq Muhammad | F5512510001 |
| Cindy Novita Auliya | F5512510021 |
| Marcelino Panellah | F5512520039 |

**Konsep:** Mengubah "tidak tahu" jadi "tahu" - informasi tempat sampah yang transparan dan ter-update.

---

## Cara Menjalankan

Cukup buka file `index.html` di browser modern (Chrome, Firefox, Edge, Safari).

```bash
# Cara 1: buka langsung index.html di browser
# Cara 2: local server (opsional, untuk akses dari HP)
cd "/home/faiqmuh/Projects/BinMap"
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

> Penting: jangan rename atau pindahkan folder. Semua path file saling terkait relatif.

---

## Login Admin

1. Buka `admin.html` atau klik tombol **Admin** di pojok kanan atas
2. Masukkan password: `admin123`
3. Dashboard admin muncul dengan statistik dan antrean laporan

---

## Fitur

### Publik (index.html)
- Peta interaktif dengan 3 gaya: Jalan, Satelit, Satelit + Label (ganti dari sidebar). Default: Satelit + Label, otomatis fallback ke Satelit bila tile label diblokir
- Titik warna status (hijau = terurus, merah = tidak terurus)
- Filter kategori sampah (Organik / Anorganik / B3 / Campur)
- Cari tempat sampah terdekat memakai GPS
- Tambah lokasi baru (koordinat klik atau drag, foto, kategori)
- Laporkan kondisi (penuh, rusak, tidak ada, tidak terurus)
- Statistik langsung di sidebar

### Admin (admin.html)
- Dashboard dengan 4 KPI utama
- Antrean laporan tertunda
- Setujui / tolak tambah lokasi dan laporan kondisi
- Status bin ter-update otomatis saat laporan disetujui

---

## Struktur File

```
BinMap/
├── index.html          # Halaman peta publik
├── admin.html          # Dashboard admin
├── README.md           # Dokumentasi
├── assets/
│   ├── favicon.ico     # Favicon BinMap UNTAD (multi-size)
│   ├── favicon-source.png
│   └── logo-untad.png  # Logo UNTAD
├── css/
│   └── style.css       # Token desain + komponen
├── data/
│   ├── bins.js         # Data titik sampah (hasil import GPKG)
│   └── template-bins.csv
└── js/
    ├── data.js         # Data layer, seed data, localStorage CRUD
    ├── map.js          # Logika Leaflet, marker, filter, pencarian terdekat
    ├── forms.js        # Form tambah lokasi dan lapor kondisi
    └── admin.js        # Login dan dashboard admin
```

---

## Data

- **Storage:** localStorage browser (tanpa server)
- **Format data:** satu baris per titik. Kolom: `id`, `name`, `lat`, `lon`, `categories` (pisah `;`), `floor`, `description`, `status` (`terurus` / `tidak_terurus`). Kolom longitude boleh `lon`, `lng`, `long`, atau `longitude` - program membacanya otomatis
- **Data awal:** 8 titik tempat sampah (hasil import `Titik_Bin.gpkg`, layer `titik_bin`)
- **Auto-compress:** foto dikompres ke maks 800px / JPEG 70% agar muat di localStorage
- **Reset data:** buka console browser, ketik `localStorage.clear()` lalu refresh

---

## Tech Stack

- **Leaflet.js** (render peta)
- **Tile map tanpa API key**: Esri World Street Map (Jalan), Esri World Imagery (Satelit), Google `lyrs=y` (Satelit + Label, default, endpoint unofficial - bisa diblokir, ada fallback ke Satelit)
- **Vanilla JavaScript** (tanpa framework)
- **HTML5 Geolocation API** (GPS)
- **Native `<dialog>`** untuk form modal (fokus, inert, Escape gratis)
- **Inline SVG sprite** untuk ikon (tanpa font emoji, tanpa request tambahan)
- **localStorage** (database)
- **Canvas API** (kompresi gambar)

---

## Catatan

- Laporan baru masuk antrean admin, tidak langsung tampil di peta publik
- Lokasi marker bisa dipilih dengan 3 cara: klik peta, drag marker, atau GPS
- Foto otomatis dikompres sebelum disimpan
- Untuk demo presentasi: pakai 8 data titik yang sudah tersedia

---

## Untuk Presentasi Kelompok 2

1. Buka `index.html` - tunjukkan peta dengan 8 titik bin
2. Demo filter kategori - centang "Organik", peta menyaring
3. Demo cari terdekat - klik tombol cari, izinkan GPS
4. Buka popup salah satu bin - tunjukkan detail info
5. Tambah lokasi baru - isi form, submit (masuk antrean admin)
6. Buka `admin.html` - login dengan `admin123`
7. Tunjukkan dashboard dengan laporan baru
8. Setujui laporan - kembali ke peta, refresh, bin baru muncul

---

© 2026 - Kelompok 2, Teknik Informatika UNTAD
