# Panduan Deploy Perbaikan Fase 1 — Shichi Adventure (VPS)

Paket ini berisi perbaikan Fase 1 untuk `shichiadventure.com` (Node.js + Express + `node:sqlite`):
1. **SEO Lokal & Indexability**: `<title>` lokal (Cicurug, Sukabumi) yang tidak tertimpa JS, meta description, canonical URL, Open Graph & Twitter Card, JSON-LD `LocalBusiness`, `robots.txt` (melarang `/admin`), `sitemap.xml`, serta rute bersih `/katalog`, `/pricelist`, dan `/cara-sewa`.
2. **Performa & Optimasi Gambar**: header `Cache-Control` untuk `/uploads/` (30 hari), `/img/` (7 hari), `/css/` & `/js/` (1 hari), optimasi gambar upload otomatis dengan fallback aman (`src/imageOptimizer.js`), plus script `scripts/optimize-uploads.sh` untuk memperkecil foto lama di VPS tanpa mengubah URL.
3. **Booking Cepat via WhatsApp**: tombol **Booking Cepat via WhatsApp** di keranjang sewa yang otomatis menyusun daftar alat, tanggal, durasi, metode pengambilan, estimasi total, dan catatan — tanpa wajib membuat akun (alur booking via akun tetap berjalan normal).
4. **Sosial & Sinyal Kepercayaan**: dukungan link **TikTok** di halaman kontak, footer, dan panel admin (`Pengaturan`), serta perbaikan tampilan statistik rating hero saat ulasan masih 0.

---

## Cara Deploy ke VPS

> **Aman untuk data lama**: Database `data/rental.db` dan foto lama di `public/uploads/` **tidak ikut tertimpa** oleh paket ini.

### Opsi A — Pakai file ZIP (`shichi-adventure-fixes.zip`)
1. Backup folder aplikasi di VPS terlebih dahulu:
   ```bash
   cp -r /path/ke/project /path/ke/project-backup-$(date +%Y%m%d)
   ```
2. Upload `shichi-adventure-fixes.zip` ke VPS, lalu ekstrak ke folder aplikasi (ganti `/path/ke/project` sesuai folder di VPS-mu):
   ```bash
   unzip -o shichi-adventure-fixes.zip -d /path/ke/project
   ```
3. Jalankan tes cepat & restart aplikasi:
   ```bash
   cd /path/ke/project
   npm test
   pm2 restart all   # atau: sudo systemctl restart <nama-service>
   ```

### Opsi B — Pakai Git Patch (`shichi-adventure-fixes.patch`)
```bash
cd /path/ke/project
git apply shichi-adventure-fixes.patch
npm test
pm2 restart all   # atau restart service Node kamu
```

---

## Optimasi Foto Lama di `public/uploads/` (Sangat Disarankan)
Untuk memperkecil foto PNG/JPG berukuran 1–2 MB yang sudah ada di VPS **tanpa merusak URL foto**:
```bash
cd /path/ke/project
bash scripts/optimize-uploads.sh
```
- Script otomatis membuat backup foto asli ke `public/uploads-backup-<tanggal>/` sebelum mengompresi.
- Menggunakan `imagemagick`, `ffmpeg`, atau `python3-pil` yang tersedia di VPS. Jika belum ada, install salah satu:
  `sudo apt update && sudo apt install -y imagemagick`

---

## Langkah Opsional Setelah Deploy
- Masuk ke `https://shichiadventure.com/admin` → menu **Pengaturan**, lalu isi kolom **TikTok (tanpa @)** jika username TikTok resmi Shichi Adventure sudah siap (misalnya `shichiadventure`). Jika dikosongkan, baris TikTok otomatis disembunyikan.
- Cek cepat setelah restart:
  - `https://shichiadventure.com/robots.txt`
  - `https://shichiadventure.com/sitemap.xml`
  - `https://shichiadventure.com/katalog`
