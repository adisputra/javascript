# Panduan Deploy — Shichi Adventure (VPS)

Website `shichiadventure.com` memakai Node.js + Express + `node:sqlite`. Database `data/rental.db` dan foto di `public/uploads/` **tidak ikut tertimpa** saat update kode.

## Fase 2 — Paket, sewa grup, pelacak WhatsApp, panduan camping

Yang baru:
1. **Halaman `/paket`**: 4 paket resmi 2H1M (Camping Berdua, Muncak Berdua, Keluarga, Camping Ceria) + booking WhatsApp.
2. **Halaman `/sewa-grup`**: kapasitas stok live + estimator grup 20/50/100 orang.
3. **Pelacak sumber WhatsApp**: UTM/`ref` disimpan 7 hari, klik dicatat di tabel `wa_clicks`, rekap di dashboard admin.
4. **Halaman `/panduan-camping`**: konten SEO lokal + FAQ JSON-LD. Sitemap mencakup rute baru.

### Migrasi SQLite otomatis
Tidak perlu menjalankan SQL manual. Saat aplikasi di-restart:
- tabel `packages`, `package_items`, dan `wa_clicks` dibuat jika belum ada (`CREATE TABLE IF NOT EXISTS`);
- 4 paket resmi di-seed secara idempoten (tidak dobel jika restart berulang);
- `equipment_id` pada isi paket ditautkan jika nama barang di katalog cocok. Jika belum ada di katalog, paket tetap tampil dengan nama tampilan.

Booking, stok, dan data pelanggan lama tidak diubah.

### Cara deploy
```bash
cd /path/ke/project
git pull origin master
npm test
pm2 restart all   # atau: sudo systemctl restart <nama-service>
```

Cek cepat setelah restart:
- `https://shichiadventure.com/paket`
- `https://shichiadventure.com/sewa-grup`
- `https://shichiadventure.com/panduan-camping`
- `https://shichiadventure.com/sitemap.xml`
- Admin → Dashboard → **Sumber Klik WhatsApp**

Contoh tautan kampanye:
`https://shichiadventure.com/paket?utm_source=tiktok&utm_medium=social&utm_campaign=paket2h1m`

---

## Fase 1 — SEO, performa, booking WhatsApp, TikTok

1. **SEO Lokal & Indexability**: `<title>` lokal (Cicurug, Sukabumi) yang tidak tertimpa JS, meta description, canonical URL, Open Graph & Twitter Card, JSON-LD `LocalBusiness`, `robots.txt` (melarang `/admin`), `sitemap.xml`, serta rute bersih `/katalog`, `/pricelist`, dan `/cara-sewa`.
2. **Performa & Optimasi Gambar**: header `Cache-Control` untuk `/uploads/` (30 hari), `/img/` (7 hari), `/css/` & `/js/` (1 hari), optimasi gambar upload otomatis dengan fallback aman (`src/imageOptimizer.js`), plus script `scripts/optimize-uploads.sh` untuk memperkecil foto lama di VPS tanpa mengubah URL.
3. **Booking Cepat via WhatsApp**: tombol **Booking Cepat via WhatsApp** di keranjang sewa yang otomatis menyusun daftar alat, tanggal, durasi, metode pengambilan, estimasi total, dan catatan — tanpa wajib membuat akun (alur booking via akun tetap berjalan normal).
4. **Sosial & Sinyal Kepercayaan**: dukungan link **TikTok** di halaman kontak, footer, dan panel admin (`Pengaturan`), serta perbaikan tampilan statistik rating hero saat ulasan masih 0.

### Optimasi foto lama di `public/uploads/`
```bash
cd /path/ke/project
bash scripts/optimize-uploads.sh
```
- Script otomatis membuat backup foto asli ke `public/uploads-backup-<tanggal>/` sebelum mengompresi.
- Menggunakan `imagemagick`, `ffmpeg`, atau `python3-pil` yang tersedia di VPS. Jika belum ada, install salah satu:
  `sudo apt update && sudo apt install -y imagemagick`

### Langkah opsional
- Masuk ke `https://shichiadventure.com/admin` → menu **Pengaturan**, lalu isi kolom **TikTok (tanpa @)** jika username TikTok resmi Shichi Adventure sudah siap (misalnya `shichiadventure`). Jika dikosongkan, baris TikTok otomatis disembunyikan.
