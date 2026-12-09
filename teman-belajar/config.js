// Pengaturan situs Teman Belajar.
// Semua tautan, harga, dan tanggal ada di sini supaya mudah diganti tanpa menyentuh halaman.
// Isian bertanda TODO wajib dicek sebelum situs tayang.

module.exports = {
  nama: 'Teman Belajar',
  tagline: 'Persiapan ujian 介護福祉士 dalam Bahasa Indonesia',
  // TODO: ganti dengan domain final (Bab 9: keputusan nama domain).
  url: process.env.SITE_URL || 'https://temanbelajar.com',

  ujian: {
    nama: 'Ujian 介護福祉士 ke-39',
    tanggal: '2027-01-31T09:00:00+09:00', // Minggu, 31 Januari 2027 (JST)
    tanggalTeks: 'Minggu, 31 Januari 2027',
    pengumuman: '23 Maret 2027',
  },

  tautan: {
    // TODO: username Lynk.id final (saran di dokumen toko: lynk.id/temanbelajar).
    lynk: 'https://lynk.id/temanbelajar',
    // TODO: halaman Trakteer.
    trakteer: 'https://trakteer.id/temanbelajar',
    youtube: 'https://www.youtube.com/@ADISPUTRA',
    // TODO: akun TikTok & Instagram.
    tiktok: 'https://www.tiktok.com/@temanbelajar',
    instagram: 'https://www.instagram.com/temanbelajar',
    // TODO: nomor WhatsApp, format internasional tanpa + (contoh 8190xxxxxxxx).
    whatsapp: '',
    email: '', // TODO: alamat email kontak
  },

  // Harga dari dokumen "Teks Halaman Toko Lynk.id" & "Rancangan Paket & Harga Jual".
  // Harga coret paket = total harga satuan isinya (dicek otomatis oleh test/build.test.js).
  promo: {
    produk: 'paket-lengkap',
    harga: 199000,
    berakhir: '2026-12-14T23:59:59+09:00', // mulai 15 Desember kembali Rp249.000
  },
};
