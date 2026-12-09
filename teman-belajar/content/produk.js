// Katalog produk Teman Belajar (sumber: dokumen "Teks Halaman Toko Lynk.id – Teman Belajar").
// `lynkPath` dipakai bila tiap produk punya tautan sendiri di Lynk.id; kosong = ke halaman toko.

const satuan = [
  {
    id: 'ringkasan-materi',
    nama: 'Ringkasan Materi',
    judul: 'Ringkasan Materi Ujian Kaigo Fukushishi (130 hlm)',
    harga: 99000,
    format: 'PDF',
    ringkas: '130 halaman · 19 bab · 63 topik · versi lengkap + 2 jilid',
    poin: [
      'Seluruh materi ujian dirangkum dalam Bahasa Indonesia, mengikuti 4 bidang ujian',
      'Setiap topik diberi label prioritas: tinggi, sedang, atau dasar',
      'Angka dan istilah yang sering ditanya dicetak tebal',
      'Istilah Jepang asli dengan furigana di semua kanji',
    ],
  },
  {
    id: 'bank-soal-209',
    nama: 'Bank Soal 209',
    judul: 'Bank Soal 209 + Pembahasan Bahasa Indonesia',
    harga: 79000,
    format: 'PDF, 109 halaman',
    ringkas: 'Soal per bab · arti soal & pembahasan Bahasa Indonesia',
    poin: [
      '209 soal orisinal, dikelompokkan per bab sesuai Ringkasan Materi',
      'Soal berbahasa Jepang seperti ujian asli, semua kanji berfurigana',
      '5 pilihan, pilih 1 (五肢択一); kunci di akhir setiap bab',
    ],
  },
  {
    id: 'tryout-01',
    nama: 'Tryout Simulasi 01',
    judul: 'Tryout Simulasi Ujian Kaigo Fukushishi – 125 Soal',
    harga: 49000,
    format: '2 PDF (buku soal + kunci & pembahasan)',
    ringkas: '125 soal · 220 menit · Part A, B, C · lembar jawaban & tabel skor',
    poin: [
      'Susunan part dan jumlah soal per mata ujian mengikuti ujian asli',
      'Part A 60 soal · B 45 soal · C 20 soal, termasuk soal kasus',
      'Pembahasan Bahasa Indonesia untuk setiap soal; soalnya berbeda dari Bank Soal',
    ],
  },
  {
    id: 'audio-hafalan',
    nama: 'Audio Hafalan 19 Bab',
    judul: 'Audio Hafalan 19 Bab (±2,7 jam) + Transkrip',
    harga: 79000,
    format: 'MP3 + PDF',
    ringkas: '±2,7 jam audio · hafalan inti, "ulangi", kuis cepat · transkrip 77 halaman',
    poin: [
      '19 file audio, satu bab satu file — cocok di kereta atau sebelum tidur',
      'Hafalan inti, momen "ulangi", dan kuis cepat dengan jeda berpikir',
      'Istilah Jepang dibacakan dalam romaji; transkrip PDF 77 halaman',
    ],
  },
  {
    id: 'cheat-sheet',
    nama: 'Cheat Sheet Angka Kunci',
    judul: 'Cheat Sheet Angka Kunci Ujian Kaigo Fukushishi',
    harga: 19000,
    format: 'PDF, 5 halaman',
    ringkas: '5 halaman · ±290 angka & fakta yang sering keluar',
    poin: [
      '14 bidang materi: usia, persentase, batas biaya, masa berlaku, jumlah item',
      'Angka paling sering ditanya dicetak tebal',
      'Enak dicetak atau dibuka di HP untuk hafalan cepat',
    ],
  },
  {
    id: 'kumpulan-kotoba',
    nama: 'Kumpulan Kotoba 581',
    judul: 'Kumpulan Kotoba Kaigo – 581 Istilah + Furigana',
    harga: 25000,
    format: 'PDF, 9 halaman',
    ringkas: '581 istilah · 15 bidang · furigana + arti',
    poin: [
      '581 istilah dalam 15 bidang materi',
      'Kanji, cara baca (furigana), dan arti Bahasa Indonesia',
      'Termasuk kata kunci yang sering muncul di kalimat soal',
    ],
  },
  {
    id: 'deck-anki',
    nama: 'Deck Anki Kotoba Kaigo',
    judul: 'Deck Anki Kotoba Kaigo – 1.162 Kartu',
    harga: 35000,
    format: 'File .apkg + PDF panduan',
    ringkas: '1.162 kartu, latihan 2 arah · panduan pasang di HP & PC',
    poin: [
      'Setiap istilah dilatih 2 arah (Jepang → arti, arti → Jepang)',
      '15 sub-deck per bidang, bisa belajar satu bidang saja',
      'Panduan pasang untuk Android, iPhone, dan PC (±5 menit)',
    ],
  },
];

const paket = [
  {
    id: 'paket-lengkap',
    nama: 'Paket Lengkap "Lulus 2027"',
    unggulan: true,
    harga: 249000,
    isi: ['ringkasan-materi', 'bank-soal-209', 'tryout-01', 'audio-hafalan', 'cheat-sheet', 'kumpulan-kotoba', 'deck-anki'],
    bonus: 'Tips & Trik Ujian',
    ajakan: 'Semua yang kamu butuhkan dari sekarang sampai hari ujian, dalam satu kali beli.',
  },
  {
    id: 'paket-hafalan',
    nama: 'Paket Hafalan',
    harga: 119000,
    isi: ['cheat-sheet', 'kumpulan-kotoba', 'deck-anki', 'audio-hafalan'],
    ajakan: 'Untuk yang sibuk kerja shift: hafalkan istilah dan angka penting di sela waktu.',
  },
  {
    id: 'paket-latihan',
    nama: 'Paket Latihan Soal',
    harga: 99000,
    isi: ['bank-soal-209', 'tryout-01'],
    ajakan: 'Sudah belajar materi? Ukur kemampuanmu dengan 334 soal orisinal bergaya ujian asli.',
  },
];

const gratis = {
  id: 'tips-trik',
  nama: 'Tips & Trik Ujian',
  ringkas: 'Strategi lulus, teknik eliminasi, rencana belajar 10 minggu (13 halaman)',
};

function hargaCoret(p) {
  return p.isi.reduce((n, id) => n + satuan.find((s) => s.id === id).harga, 0);
}

module.exports = { satuan, paket, gratis, hargaCoret };
