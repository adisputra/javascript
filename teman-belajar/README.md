# Website Teman Belajar — Fase 1

Website jualan + belajar gratis untuk ujian 介護福祉士, sesuai dokumen *Rencana Website Teman Belajar*.
Situs statis (dibangun sekali jadi HTML) + server Node kecil untuk formulir Paket Contoh Gratis.
Tanpa dependensi npm.

## Menjalankan di komputer

```bash
cd teman-belajar
npm run build     # membuat folder dist/ (597 halaman)
npm start         # http://localhost:3100
npm test          # cek harga, glosarium, soal, tautan, server
```

Butuh Node.js 20 atau lebih baru.

## Halaman

| Alamat | Isi |
|---|---|
| `/` | Beranda: hitung mundur ujian, 4 langkah belajar, produk unggulan |
| `/belajar/` | Pusat belajar gratis |
| `/kotoba/` | Glosarium 581 istilah + cari & filter; satu halaman per istilah (`/kotoba/<istilah>/`) |
| `/materi/` | Artikel materi per bidang |
| `/kuis/` | Kuis harian 3 soal, berganti tiap 00.00 JST, tanpa login |
| `/latihan/` | 10 soal Bab 1 dengan skor & pembahasan |
| `/produk/` | Katalog; harga coret dihitung otomatis dari harga satuan |
| `/video/` | Daftar video YouTube |
| `/hasil/` | Halaman hasil & testimoni (terisi setelah pengumuman) |
| `/faq/` | Tanya jawab + kontak |
| `/contoh-gratis/` | Formulir Paket Contoh Gratis (email / WhatsApp) |

## Yang perlu diisi sebelum tayang (`config.js`)

Semua yang bertanda `TODO`:

- `url` — domain asli (atau env `SITE_URL` saat build)
- `tautan.lynk` — alamat toko Lynk.id (tombol beli mengarah ke sini)
- `tautan.whatsapp` — nomor WA format internasional tanpa `+`, misal `8190xxxxxxxx`. Kalau kosong, tombol WA mengarah ke `/faq/#kontak`.
- `tautan.tiktok`, `tautan.instagram`, `tautan.trakteer`, `tautan.email`
- `content/video.js` — isi `youtube` dengan ID video agar kartu langsung memutar video, bukan ke kanal.
- `content/produk.js` — harga. Harga coret dan "hemat" dihitung otomatis, `npm test` akan gagal bila angka tidak cocok.

Setelah mengubah isi apa pun: `npm run build`.

## Data kontak

Isian formulir disimpan ke `data/kontak.jsonl` (atau `DATA_DIR`). Unduh sebagai CSV:

```bash
curl -H "Authorization: Bearer $ADMIN_TOKEN" https://<domain>/api/kontak.csv > kontak.csv
```

Formulir punya jebakan bot dan batas 5 kiriman / 10 menit per IP.

## Tayang di VPS (Bab 7)

```bash
cd teman-belajar
echo "ADMIN_TOKEN=$(openssl rand -hex 24)" > deploy/.env
# ubah domain di deploy/Caddyfile dan SITE_URL di deploy/docker-compose.yml
docker compose -f deploy/docker-compose.yml --env-file deploy/.env up -d --build
```

Caddy mengambil sertifikat Let's Encrypt otomatis. Cadangkan volume `kontak` secara rutin.
Setelah tayang: daftarkan `https://<domain>/sitemap.xml` di Google Search Console.
