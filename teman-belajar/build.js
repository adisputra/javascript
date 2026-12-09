// Membangun situs statis Teman Belajar ke folder dist/.
// Jalankan: node build.js
const fs = require('node:fs');
const path = require('node:path');
const config = require('./config');
const { esc, rupiah, slugify, romaji } = require('./src/util');
const { page, ctaContoh, formContoh, waLink } = require('./src/layout');
const produk = require('./content/produk');
const soal = require('./content/soal');
const { bidang, artikel } = require('./content/materi');
const { video } = require('./content/video');
const kotobaRaw = require('./content/kotoba.json');

const DIST = path.join(__dirname, 'dist');

// ---------- Data kotoba ----------
const BIDANG_KOTOBA = [
  [1, 'Kata Kunci Soal Ujian'], [35, 'Dasar Kaigo & Etika'], [81, 'Masyarakat & Jaminan Sosial'],
  [131, 'Asuransi Kaigo & Layanan'], [173, 'Disabilitas'], [218, 'Tubuh Manusia'], [267, 'Penuaan & Penyakit'],
  [320, 'Demensia'], [353, 'Psikologi & Perkembangan'], [378, 'Perawatan Medis & Tanda Vital'],
  [415, 'Perawatan Tubuh'], [451, 'Mobilitas, Posisi & Alat Bantu'], [483, 'Tidur & Akhir Hayat'],
  [507, 'Rumah Tangga & Lingkungan'], [540, 'Komunikasi, Tim & Proses Kaigo'],
];
const bidangKotoba = BIDANG_KOTOBA.map(([mulai, nama], i) => ({ no: i + 1, mulai, nama, slug: slugify(nama) }));
const bidangOf = (no) => [...bidangKotoba].reverse().find((b) => no >= b.mulai);

function buildKotoba() {
  const used = new Map();
  const list = kotobaRaw.map((k) => {
    let slug = slugify(k.id.replace(/\(.*?\)/g, '').split(/[,;/]/)[0]) || 'istilah';
    if (used.has(slug)) slug = `${slug}-${romaji(k.kana || k.jp) || slugify(k.jp) || k.no}`;
    while (used.has(slug)) slug += '-' + k.no;
    used.set(slug, k.no);
    return { ...k, slug, bidang: bidangOf(k.no) };
  });
  return list;
}
const kotoba = buildKotoba();
const kotobaByJp = new Map(kotoba.map((k) => [k.jp, k]));
const linkKotoba = (jp) => {
  const k = kotobaByJp.get(jp);
  return k ? `<a class="chip" href="/kotoba/${k.slug}/">${esc(k.jp)} <span>${esc(k.id)}</span></a>` : '';
};

// ---------- Helpers ----------
function out(rel, html) {
  const file = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}
function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}
const satuanById = (id) => produk.satuan.find((s) => s.id === id);
const lynk = config.tautan.lynk;

function hero({ eyebrow, h1, lead, aksi = '' }) {
  return `<section class="hero kecil-hero"><div class="wrap">
  ${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}
  <h1>${h1}</h1>
  ${lead ? `<p class="lead">${lead}</p>` : ''}
  ${aksi}
</div></section>`;
}

function hitungMundur() {
  return `<div class="hitung" data-countdown="${esc(config.ujian.tanggal)}">
  <span class="hitung-angka" data-hari>–</span><span class="hitung-label">hari lagi menuju ${esc(config.ujian.nama)}<br><small>${esc(config.ujian.tanggalTeks)}</small></span>
</div>`;
}

function kartuPaket(p) {
  const coret = produk.hargaCoret(p);
  const promo = config.promo.produk === p.id ? config.promo : null;
  return `<article class="paket${p.unggulan ? ' unggulan' : ''}">
  ${p.unggulan ? '<p class="pita">Paling hemat</p>' : ''}
  <h3>${esc(p.nama)}</h3>
  <p>${esc(p.ajakan)}</p>
  <p class="harga" ${promo ? `data-promo-harga="${promo.harga}" data-promo-berakhir="${esc(promo.berakhir)}" data-harga-normal="${p.harga}"` : ''}>
    <s>${rupiah(coret)}</s> <strong data-harga>${rupiah(p.harga)}</strong>
    <span class="hemat" data-hemat>Hemat ${rupiah(coret - p.harga)}</span>
  </p>
  ${promo ? `<p class="promo-info" data-promo-info hidden></p>` : ''}
  <ul class="cek">${p.isi.map((id) => `<li>${esc(satuanById(id).nama)} <small>${esc(satuanById(id).ringkas)}</small></li>`).join('')}${p.bonus ? `<li>${esc(p.bonus)} <small>bonus</small></li>` : ''}</ul>
  <a class="btn ${p.unggulan ? 'btn-oranye' : 'btn-hijau'}" href="${esc(lynk)}" rel="noopener">Beli di Lynk.id</a>
</article>`;
}

function kartuArtikel(a) {
  return `<a class="kartu" href="/materi/${a.slug}/"><p class="eyebrow">${esc(a.bidang || 'Info ujian')}</p><h3>${esc(a.judul)}</h3><p>${esc(a.ringkas)}</p></a>`;
}

// ---------- Halaman ----------
const pages = [];
const add = (rel, urlPath, html, prio = 0.6) => pages.push({ rel, urlPath, html, prio });

// Beranda
add('index.html', '/', page({
  path: '/',
  desc: 'Belajar ujian 介護福祉士 dalam Bahasa Indonesia: video animasi, audio hafalan, dan latihan soal. Glosarium 581 kotoba, kuis harian, dan contoh gratis.',
  jsonld: { '@context': 'https://schema.org', '@type': 'Organization', name: config.nama, url: config.url, logo: config.url + '/img/og.png', sameAs: [config.tautan.youtube, config.tautan.tiktok, config.tautan.instagram] },
  body: `
<section class="hero"><div class="wrap hero-grid">
  <div>
    <p class="eyebrow">Teman belajar ujian 介護福祉士 · Bahasa Indonesia</p>
    <h1>Lulus 介護福祉士 sambil tetap kerja shift.</h1>
    <p class="lead">Materi ujian berbahasa Indonesia dari sesama pekerja kaigo di Jepang. Istilah Jepang tetap asli, semua kanji berfurigana — dan ada langkah gratis di setiap halaman.</p>
    <div class="aksi"><a class="btn btn-oranye" href="/contoh-gratis/">Unduh contoh gratis</a><a class="btn btn-garis" href="/kuis/">Coba kuis hari ini</a></div>
  </div>
  ${hitungMundur()}
</div></section>

<section class="wrap blok">
  <p class="eyebrow">Cara belajar di Teman Belajar</p>
  <h2>Empat langkah, satu alur</h2>
  <p class="lead-kecil">Pekerja shift tidak punya waktu membaca buku tebal dari awal. Karena itu setiap topik dipelajari dengan urutan yang sama — dan setiap langkah punya bahannya sendiri.</p>
  <ol class="langkah">
    <li><span>1</span><h3>Tonton</h3><p>Video animasi 2–3 menit untuk <strong>memahami</strong> satu topik, di sela istirahat.</p><a href="/video/">Lihat video →</a></li>
    <li><span>2</span><h3>Hafalkan</h3><p>Audio hafalan untuk di kereta, kotoba dan angka kunci untuk <strong>mengingat</strong>.</p><a href="/kotoba/">Glosarium kotoba →</a></li>
    <li><span>3</span><h3>Kerjakan soal</h3><p>Soal berbahasa Jepang seperti ujian asli, pembahasan Bahasa Indonesia untuk <strong>menguji</strong>.</p><a href="/latihan/">Latihan soal →</a></li>
    <li><span>4</span><h3>Ulangi yang lemah</h3><p>Kuis harian 3 soal dan Anki: yang salah diulang, yang hafal dilewati.</p><a href="/kuis/">Kuis harian →</a></li>
  </ol>
</section>

<section class="pita-angka"><div class="wrap angka-grid">
  <div><strong>581</strong><span>istilah kotoba berfurigana</span></div>
  <div><strong>334</strong><span>soal orisinal + pembahasan</span></div>
  <div><strong>130</strong><span>halaman ringkasan, 19 bab</span></div>
  <div><strong>±2,7 jam</strong><span>audio hafalan 19 bab</span></div>
  <div><strong>1.162</strong><span>kartu Anki, latihan 2 arah</span></div>
</div></section>

<section class="wrap blok">
  <p class="eyebrow">Kenapa berbeda</p>
  <h2>Dibuat untuk peserta dari Indonesia</h2>
  <div class="grid-3">
    <div class="kartu-polos"><h3>Tiga media, satu alur</h3><p>Video untuk memahami, audio untuk mengingat, soal untuk menguji. Semua saling terhubung per topik.</p></div>
    <div class="kartu-polos"><h3>Khusus 介護福祉士</h3><p>Bukan bahasa Jepang umum: materi mengikuti 13 bidang ujian dan kalender ujian nasional.</p></div>
    <div class="kartu-polos"><h3>Bahasa Indonesia penuh</h3><p>Termasuk pembahasan jebakan soal — bukan sekadar terjemahan kunci jawaban.</p></div>
  </div>
</section>

<section class="wrap blok">
  <p class="eyebrow">Hasil</p>
  <h2>Cerita teman yang sudah belajar</h2>
  <div class="kosong"><p>Halaman hasil baru dimulai. Skor tryout, nilai latihan, dan kabar lulus akan ditampilkan di sini <strong>apa adanya</strong> dan hanya dengan izin pemiliknya.</p><a href="/hasil/">Kirim ceritamu →</a></div>
</section>

<section class="wrap blok">
  <p class="eyebrow">Produk</p>
  <h2>Sekali beli, file jadi milikmu</h2>
  <p class="lead-kecil">Tanpa langganan, tanpa batas waktu. PDF, MP3, dan Anki bisa dipakai di HP tanpa internet.</p>
  <div class="grid-3 paket-grid">${produk.paket.map(kartuPaket).join('')}</div>
  <p class="tengah"><a href="/produk/">Lihat katalog lengkap & perbandingan isi →</a></p>
</section>

<div class="wrap">${ctaContoh('beranda')}</div>
`,
}), 1.0);

// Belajar gratis (induk)
add('belajar/index.html', '/belajar/', page({
  title: 'Belajar Gratis',
  path: '/belajar/',
  desc: 'Semua bahan gratis Teman Belajar: glosarium 581 kotoba kaigo, artikel materi per bidang ujian, kuis harian, dan latihan soal dengan pembahasan Bahasa Indonesia.',
  body: `${hero({ eyebrow: 'Gratis, tanpa daftar', h1: 'Belajar Gratis', lead: 'Mulai dari mana saja. Setiap halaman punya langkah berikutnya, jadi kamu tidak pernah buntu.' })}
<section class="wrap blok"><div class="grid-2">
  <a class="kartu besar" href="/kotoba/"><p class="eyebrow">Glosarium</p><h2>Kotoba Kaigo</h2><p>${kotoba.length} istilah dalam 15 bidang: kanji, cara baca, dan arti Bahasa Indonesia. Satu halaman per istilah.</p></a>
  <a class="kartu besar" href="/materi/"><p class="eyebrow">Artikel</p><h2>Materi per bidang</h2><p>Ringkasan topik ujian dalam Bahasa Indonesia, mengikuti 13 bidang ujian.</p></a>
  <a class="kartu besar" href="/kuis/"><p class="eyebrow">Setiap hari</p><h2>Kuis Harian</h2><p>3 soal berganti setiap hari (jam Jepang). Langsung tahu benar/salah dan pembahasannya.</p></a>
  <a class="kartu besar" href="/latihan/"><p class="eyebrow">Contoh soal</p><h2>Latihan Soal</h2><p>10 soal Bab 1 lengkap dengan arti soal dan pembahasan, seperti di Bank Soal.</p></a>
</div></section>
<div class="wrap">${ctaContoh('belajar')}</div>`,
}), 0.8);

// Glosarium indeks
add('kotoba/index.html', '/kotoba/', page({
  title: 'Glosarium Kotoba Kaigo – 581 Istilah + Furigana',
  path: '/kotoba/',
  desc: `${kotoba.length} istilah Jepang untuk ujian 介護福祉士 dan kerja di fasilitas kaigo, lengkap dengan cara baca dan arti Bahasa Indonesia. Cari per kata atau per bidang.`,
  scripts: ['/js/kotoba.js'],
  body: `${hero({ eyebrow: 'Glosarium', h1: 'Kotoba Kaigo', lead: `${kotoba.length} istilah yang wajib dikenal untuk ujian dan kerja sehari-hari. Cari dengan kanji, kana, atau arti Indonesia.` })}
<section class="wrap blok">
  <div class="cari">
    <label for="q" class="sr">Cari istilah</label>
    <input id="q" type="search" placeholder="Cari: 誤嚥, えんげ, demensia…" autocomplete="off">
    <select id="f-bidang" aria-label="Pilih bidang"><option value="">Semua bidang</option>${bidangKotoba.map((b) => `<option value="${b.no}">${String(b.no).padStart(2, '0')}. ${esc(b.nama)}</option>`).join('')}</select>
  </div>
  <p class="kecil" id="jumlah" aria-live="polite"></p>
  ${bidangKotoba.map((b) => {
    const isi = kotoba.filter((k) => k.bidang.no === b.no);
    return `<section class="bidang-kotoba" data-bidang="${b.no}" id="${b.slug}">
    <h2><span>${String(b.no).padStart(2, '0')}</span> ${esc(b.nama)} <small>${isi.length} istilah</small></h2>
    <ul class="daftar-kotoba">${isi.map((k) => `<li data-cari="${esc((k.jp + ' ' + k.kana + ' ' + k.id).toLowerCase())}"><a href="/kotoba/${k.slug}/"><span class="jp">${esc(k.jp)}</span><span class="kana">${esc(k.kana)}</span><span class="arti">${esc(k.id)}</span></a></li>`).join('')}</ul>
  </section>`;
  }).join('')}
  <p class="kecil">Daftar ini diambil dari Kumpulan Kotoba Kaigo 581. Istilah baru ditambahkan bertahap per bidang.</p>
</section>
<div class="wrap">${ctaContoh('kotoba-indeks')}</div>`,
}), 0.9);

// Halaman per istilah
for (const k of kotoba) {
  const sebidang = kotoba.filter((x) => x.bidang.no === k.bidang.no && x.no !== k.no);
  const idx = kotoba.indexOf(k);
  const prev = kotoba[idx - 1], next = kotoba[idx + 1];
  const terkaitArtikel = artikel.filter((a) => a.kotoba.includes(k.jp));
  const terkaitVideo = video.filter((v) => v.kotoba.includes(k.jp));
  const terkaitSoal = [...soal.contoh, ...soal.harian].filter((s) => (s.soal + s.pilihan.join('')).includes(k.jp)).length;
  const dekat = sebidang.slice(Math.max(0, sebidang.findIndex((x) => x.no > k.no) - 4)).slice(0, 8);
  add(`kotoba/${k.slug}/index.html`, `/kotoba/${k.slug}/`, page({
    title: `${k.jp}${k.kana ? ` (${k.kana})` : ''} artinya ${k.id}`,
    path: `/kotoba/${k.slug}/`,
    desc: `${k.jp}${k.kana ? ` (${k.kana})` : ''} artinya "${k.id}". Istilah kaigo bidang ${k.bidang.nama} untuk ujian 介護福祉士, dengan cara baca dan istilah terkait.`,
    jsonld: { '@context': 'https://schema.org', '@type': 'DefinedTerm', name: k.jp, description: k.id, alternateName: k.kana || undefined, inDefinedTermSet: { '@type': 'DefinedTermSet', name: 'Kotoba Kaigo Teman Belajar', url: config.url + '/kotoba/' } },
    body: `
<section class="wrap blok istilah">
  <nav class="remah" aria-label="Lokasi"><a href="/kotoba/">Kotoba</a> › <a href="/kotoba/#${k.bidang.slug}">${esc(k.bidang.nama)}</a></nav>
  <div class="istilah-kartu">
    ${k.kana ? `<p class="kana-besar">${esc(k.kana)}</p>` : ''}
    <h1 class="jp-besar" lang="ja">${esc(k.jp)}</h1>
    <p class="arti-besar">${esc(k.id)}</p>
    <p class="kecil">Bidang ${String(k.bidang.no).padStart(2, '0')} · ${esc(k.bidang.nama)} · istilah no. ${k.no} dari ${kotoba.length}</p>
  </div>
  <div class="grid-2">
    <div>
      <h2>Cara menghafal</h2>
      <ol class="kecil-ol"><li>Tutup artinya, baca istilah Jepangnya, lalu tebak artinya.</li><li>Balik: dari arti Indonesia, tebak istilahnya.</li><li>Ulangi 1 hari, 3 hari, dan 7 hari kemudian.</li></ol>
      ${terkaitSoal ? `<p>Istilah ini muncul di <strong>${terkaitSoal} soal</strong> latihan Teman Belajar. <a href="/latihan/">Coba kerjakan →</a></p>` : `<p><a href="/kuis/">Uji ingatanmu dengan kuis hari ini →</a></p>`}
      ${terkaitArtikel.length ? `<h2>Baca materinya</h2><ul>${terkaitArtikel.map((a) => `<li><a href="/materi/${a.slug}/">${esc(a.judul)}</a></li>`).join('')}</ul>` : ''}
      ${terkaitVideo.length ? `<h2>Tonton videonya</h2><ul>${terkaitVideo.map((v) => `<li><a href="/video/#v-${esc(v.no)}">${esc(v.judul)} <span lang="ja">${esc(v.jp)}</span></a></li>`).join('')}</ul>` : ''}
    </div>
    <div>
      <h2>Istilah lain di bidang ini</h2>
      <div class="chips">${dekat.map((x) => linkKotoba(x.jp)).join('')}</div>
      <p class="nav-istilah">${prev ? `<a href="/kotoba/${prev.slug}/">← ${esc(prev.jp)}</a>` : '<span></span>'}${next ? `<a href="/kotoba/${next.slug}/">${esc(next.jp)} →</a>` : ''}</p>
    </div>
  </div>
  <aside class="promo-mini"><p><strong>Hafal ${kotoba.length} istilah tanpa repot:</strong> Deck Anki 1.162 kartu mengatur sendiri kapan kartu perlu diulang.</p><a class="btn btn-kecil btn-hijau" href="/produk/#deck-anki">Lihat Deck Anki</a></aside>
</section>
<div class="wrap">${ctaContoh('kotoba')}</div>`,
  }), 0.5);
}

// Materi indeks
add('materi/index.html', '/materi/', page({
  title: 'Artikel Materi Ujian Kaigo Fukushishi',
  path: '/materi/',
  desc: 'Artikel materi ujian 介護福祉士 dalam Bahasa Indonesia, disusun per 13 bidang ujian (Part A, B, C), dengan istilah Jepang asli.',
  body: `${hero({ eyebrow: 'Artikel', h1: 'Materi per Bidang Ujian', lead: 'Ditulis dari materi yang sama dengan video dan Ringkasan Materi. Artikel baru terbit bertahap per bidang.' })}
<section class="wrap blok">
  <h2>Mulai dari sini</h2>
  <div class="grid-2">${artikel.map(kartuArtikel).join('')}</div>
</section>
<section class="wrap blok">
  <h2>13 bidang ujian</h2>
  ${['A', 'B', 'C'].map((part) => `<h3>Part ${part}</h3><ul class="bidang-list">${bidang.filter((b) => b.part === part).map((b) => {
    const ada = artikel.filter((a) => a.bidang === b.jp);
    return `<li><span lang="ja">${esc(b.jp)}</span> <span>${esc(b.id)}</span> ${ada.length ? ada.map((a) => `<a href="/materi/${a.slug}/">${ada.length > 1 ? esc(a.judul.split(':')[0].split('(')[0].trim()) : 'Baca artikel'}</a>`).join(' · ') : '<em>segera</em>'}</li>`;
  }).join('')}</ul>`).join('')}
</section>
<div class="wrap">${ctaContoh('materi-indeks')}</div>`,
}), 0.8);

for (const a of artikel) {
  const lain = artikel.filter((x) => x !== a).slice(0, 2);
  const vids = video.filter((v) => v.artikel === a.slug);
  add(`materi/${a.slug}/index.html`, `/materi/${a.slug}/`, page({
    title: a.judul,
    path: `/materi/${a.slug}/`,
    desc: a.ringkas,
    jsonld: { '@context': 'https://schema.org', '@type': 'Article', headline: a.judul, description: a.ringkas, inLanguage: 'id', author: { '@type': 'Organization', name: config.nama }, publisher: { '@type': 'Organization', name: config.nama } },
    body: `
<article class="wrap artikel">
  <nav class="remah" aria-label="Lokasi"><a href="/materi/">Materi</a>${a.bidang ? ` › <span lang="ja">${esc(a.bidang)}</span>` : ''}</nav>
  <h1>${esc(a.judul)}</h1>
  <p class="lead">${esc(a.ringkas)}</p>
  ${a.isi}
  ${vids.length ? `<h2>Video terkait</h2><ul>${vids.map((v) => `<li><a href="/video/#v-${esc(v.no)}">${esc(v.judul)}</a></li>`).join('')}</ul>` : ''}
  <h2>Kotoba di artikel ini</h2>
  <div class="chips">${a.kotoba.map(linkKotoba).join('')}</div>
  <div class="lanjut"><a class="btn btn-hijau" href="/latihan/">Uji pemahaman: latihan soal</a><a class="btn btn-garis" href="/kuis/">Kuis hari ini</a></div>
</article>
<div class="wrap">${ctaContoh('artikel')}</div>
<section class="wrap blok"><h2>Baca juga</h2><div class="grid-2">${lain.map(kartuArtikel).join('')}</div></section>`,
  }), 0.7);
}

// Kuis harian
add('kuis/index.html', '/kuis/', page({
  title: 'Kuis Harian Kaigo Fukushishi',
  path: '/kuis/',
  desc: '3 soal ujian 介護福祉士 setiap hari, tanpa login. Langsung tahu benar/salah dengan pembahasan singkat Bahasa Indonesia.',
  scripts: ['/js/kuis.js'],
  body: `${hero({ eyebrow: 'Setiap hari · tanpa login', h1: 'Kuis Harian', lead: '3 soal, 5 pilihan, seperti ujian asli. Soal berganti setiap hari pukul 00.00 waktu Jepang.' })}
<section class="wrap blok">
  <div id="kuis" data-mode="harian" data-src="/data/soal-harian.json"><p>Memuat soal…</p></div>
  <noscript><p>Kuis membutuhkan JavaScript. Kamu tetap bisa membaca <a href="/latihan/">latihan soal</a>.</p></noscript>
</section>
<div class="wrap">${ctaContoh('kuis')}</div>`,
}), 0.8);

// Latihan soal
add('latihan/index.html', '/latihan/', page({
  title: 'Latihan Soal Kaigo Fukushishi + Pembahasan',
  path: '/latihan/',
  desc: 'Contoh soal ujian 介護福祉士 gratis: 10 soal Bab 1 berbahasa Jepang dengan arti soal dan pembahasan Bahasa Indonesia. Pratinjau Bank Soal 209 dan Tryout 125 soal.',
  scripts: ['/js/kuis.js'],
  body: `${hero({ eyebrow: 'Contoh gratis', h1: 'Latihan Soal', lead: 'Bab 1 · 人間の尊厳と自立 — 10 soal persis seperti di Bank Soal 209: soal berbahasa Jepang, arti soal dan pembahasan dalam Bahasa Indonesia.' })}
<section class="wrap blok">
  <div id="kuis" data-mode="latihan" data-src="/data/soal-contoh.json"><p>Memuat soal…</p></div>
  <noscript><p>Latihan interaktif membutuhkan JavaScript.</p></noscript>
</section>
<section class="wrap blok">
  <p class="eyebrow">Versi lengkap</p>
  <h2>Mau latihan per bab sampai Bab 19?</h2>
  <div class="grid-2">
    <div class="kartu-polos"><h3>Bank Soal 209 · ${rupiah(satuanById('bank-soal-209').harga)}</h3><p>${esc(satuanById('bank-soal-209').ringkas)}. Dikerjakan tepat setelah membaca bab yang sama di Ringkasan.</p></div>
    <div class="kartu-polos"><h3>Tryout Simulasi 01 · ${rupiah(satuanById('tryout-01').harga)}</h3><p>${esc(satuanById('tryout-01').ringkas)}. Soalnya berbeda dari Bank Soal.</p></div>
  </div>
  <p class="tengah"><a class="btn btn-hijau" href="/produk/#paket-latihan">Lihat Paket Latihan Soal</a></p>
  <p class="kecil tengah">Tips jujur: kerjakan juga soal ujian tahun-tahun lalu dari sumber resmi. Latihan Teman Belajar paling berguna sebagai latihan per bab setelah membaca materinya.</p>
</section>`,
}), 0.8);

// Produk
const tabelIsi = () => {
  const cols = produk.paket;
  return `<div class="tabel-geser"><table class="banding">
<thead><tr><th>Isi</th>${cols.map((p) => `<th>${esc(p.nama)}</th>`).join('')}<th>Harga satuan</th></tr></thead>
<tbody>${produk.satuan.map((s) => `<tr><td><strong>${esc(s.nama)}</strong><br><small>${esc(s.ringkas)}</small></td>${cols.map((p) => `<td class="tengah">${p.isi.includes(s.id) ? '✔' : '–'}</td>`).join('')}<td>${rupiah(s.harga)}</td></tr>`).join('')}
<tr><td><strong>${esc(produk.gratis.nama)}</strong></td>${cols.map((p) => `<td class="tengah">${p.bonus ? '✔' : '–'}</td>`).join('')}<td>Gratis</td></tr>
</tbody>
<tfoot><tr><td>Total harga satuan (dicoret)</td>${cols.map((p) => `<td><s>${rupiah(produk.hargaCoret(p))}</s></td>`).join('')}<td></td></tr>
<tr><td>Harga paket</td>${cols.map((p) => `<td><strong>${rupiah(p.harga)}</strong></td>`).join('')}<td></td></tr></tfoot>
</table></div>`;
};
add('produk/index.html', '/produk/', page({
  title: 'Produk & Harga – Paket Belajar Kaigo Fukushishi',
  path: '/produk/',
  desc: 'Paket Lengkap "Lulus 2027", Paket Hafalan, Paket Latihan Soal, dan produk satuan Teman Belajar. Sekali bayar, tanpa batas waktu, file milik sendiri.',
  jsonld: { '@context': 'https://schema.org', '@graph': produk.paket.map((p) => ({ '@type': 'Product', name: p.nama, description: p.ajakan, brand: { '@type': 'Brand', name: config.nama }, offers: { '@type': 'Offer', priceCurrency: 'IDR', price: p.harga, url: lynk, availability: 'https://schema.org/InStock' } })) },
  body: `${hero({ eyebrow: 'Sekali bayar · tanpa batas waktu', h1: 'Produk Teman Belajar', lead: 'Tanpa langganan bulanan, tanpa akses yang habis di tengah jalan. Setelah membayar, link unduhan langsung muncul dan dikirim ke emailmu.' })}
<section class="wrap blok">${hitungMundur()}</section>
<section class="wrap blok">
  <h2>Pilih paket</h2>
  <div class="grid-3 paket-grid">${produk.paket.map(kartuPaket).join('')}</div>
  <p class="kecil">Harga dicoret = total harga satuan isi paket. Pembayaran lewat Lynk.id: QRIS atau transfer dari aplikasi bank/e-wallet Indonesia (bisa dari Jepang).</p>
</section>
<section class="wrap blok">
  <h2>Perbandingan isi paket</h2>
  ${tabelIsi()}
</section>
<section class="wrap blok">
  <h2>Produk satuan</h2>
  <div class="grid-2">${produk.satuan.map((s) => `<article class="kartu-polos" id="${s.id}"><h3>${esc(s.nama)} <span class="harga-kecil">${rupiah(s.harga)}</span></h3><p class="kecil">${esc(s.format)}</p><ul class="cek">${s.poin.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><a class="btn btn-kecil btn-garis" href="${esc(lynk)}" rel="noopener">Beli di Lynk.id</a></article>`).join('')}</div>
  <p class="kecil">Lisensi untuk 1 orang, mohon tidak disebarkan. Produk digital tidak bisa dikembalikan setelah diunduh, kecuali file rusak atau tidak bisa dibuka. Menemukan kesalahan? Kabari kami — file perbaikan dikirim gratis.</p>
</section>
<div class="wrap">${ctaContoh('produk')}</div>`,
}), 0.9);

// Video
add('video/index.html', '/video/', page({
  title: 'Video Animasi Materi Kaigo Fukushishi',
  path: '/video/',
  desc: 'Seri video animasi materi ujian 介護福祉士 berbahasa Indonesia, dikelompokkan per topik, terhubung ke artikel, kotoba, dan soal latihan.',
  body: `${hero({ eyebrow: 'Seri video', h1: 'Video Teman Belajar', lead: 'Video animasi 2–3 menit per topik. Setiap video terhubung ke artikel, istilah kotoba, dan soal latihannya.', aksi: `<a class="btn btn-garis" href="${esc(config.tautan.youtube)}" rel="noopener">Buka kanal YouTube</a>` })}
${['Seri bernomor', 'Seri animasi'].map((seri) => `<section class="wrap blok"><h2>${seri}</h2><div class="grid-3">${video.filter((v) => v.seri === seri).map((v) => `
<article class="video" id="v-${esc(v.no)}">
  ${v.youtube ? `<div class="video-bingkai"><iframe src="https://www.youtube-nocookie.com/embed/${esc(v.youtube)}" title="${esc(v.judul)}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>` : `<a class="video-bingkai kosong-video" href="${esc(config.tautan.youtube)}" rel="noopener"><span>▶</span><small>Tonton di YouTube</small></a>`}
  <p class="eyebrow">${esc(v.no)} · <span lang="ja">${esc(v.jp)}</span></p>
  <h3>${esc(v.judul)}</h3>
  <p class="kecil">${v.artikel ? `<a href="/materi/${v.artikel}/">Artikel</a> · ` : ''}<a href="/latihan/">Soal</a></p>
  <div class="chips">${v.kotoba.map(linkKotoba).join('')}</div>
</article>`).join('')}</div></section>`).join('')}
<div class="wrap">${ctaContoh('video')}</div>`,
}), 0.7);

// Hasil & Testimoni
add('hasil/index.html', '/hasil/', page({
  title: 'Hasil & Testimoni',
  path: '/hasil/',
  desc: 'Skor tryout, capaian latihan, dan kabar lulus teman-teman yang belajar dengan Teman Belajar — ditampilkan apa adanya dengan izin pemiliknya.',
  body: `${hero({ eyebrow: 'Bukti, bukan klaim', h1: 'Hasil & Testimoni', lead: 'Halaman ini sengaja dimulai kosong. Yang tampil di sini hanya hasil nyata yang dikirim sendiri oleh pemiliknya, dengan izin.' })}
<section class="wrap blok">
  <div class="kosong"><h2>Belum ada hasil yang ditampilkan</h2><p>Pengumuman ujian ke-39: <strong>${esc(config.ujian.pengumuman)}</strong>. Sampai saat itu, kami mengumpulkan skor tryout dan nilai latihan.</p></div>
  <h2>Kirim hasilmu</h2>
  <ul class="cek"><li>Skor Tryout Simulasi 01 (per part A, B, C)</li><li>Nilai latihan Bank Soal per bab</li><li>Kabar lulus (sebagian part atau semua)</li></ul>
  <p>Boleh memakai nama samaran. Kami tidak akan menampilkan apa pun tanpa izinmu, dan tidak pernah menjanjikan "pasti lulus".</p>
  <a class="btn btn-hijau" href="${esc(waLink('Halo Teman Belajar, saya mau kirim hasil belajar saya:'))}">Kirim lewat WhatsApp</a>
</section>`,
}), 0.5);

// FAQ & Kontak
const faq = [
  ['Bagaimana cara mendapatkan file setelah membayar?', 'Setelah pembayaran di Lynk.id berhasil, link unduhan langsung muncul dan dikirim ke emailmu.'],
  ['Bisa bayar dari Jepang?', 'Bisa, dengan metode yang tersedia di halaman pembayaran, misalnya QRIS atau transfer dari aplikasi bank/e-wallet Indonesia.'],
  ['Bisa dibuka di HP?', 'Bisa. Semua PDF bisa dibuka di HP. Untuk Ringkasan dan Tryout, tablet atau PC lebih nyaman. Audio berupa MP3 dan Deck Anki (.apkg) dilengkapi panduan pasang untuk Android, iPhone, dan PC.'],
  ['Berapa lama masa berlakunya?', 'Tanpa batas waktu. Sekali beli, file jadi milikmu dan bisa dipakai tanpa internet. Tidak ada langganan bulanan.'],
  ['Soalnya bahasa apa?', 'Soal berbahasa Jepang seperti ujian asli, semua kanji berfurigana. Arti soal dan pembahasan dalam Bahasa Indonesia.'],
  ['Apakah ini materi resmi?', 'Bukan. Materi disusun secara mandiri oleh Teman Belajar dan tidak berhubungan dengan 厚生労働省 maupun 社会福祉振興・試験センター. Data dan aturan per November 2026.'],
  ['Kalau menemukan kesalahan?', 'Kabari kami lewat WhatsApp atau DM. File perbaikan dikirim gratis.'],
  ['Boleh dibagikan ke teman?', 'Produk berbayar: satu pembelian untuk 1 orang. Kalau ingin belajar bersama, ajak teman membeli paket masing-masing. Paket Contoh Gratis boleh dibagikan utuh.'],
  ['Bisa refund?', 'Produk digital tidak bisa dikembalikan setelah diunduh, kecuali file rusak atau tidak bisa dibuka.'],
];
add('faq/index.html', '/faq/', page({
  title: 'FAQ & Kontak',
  path: '/faq/',
  desc: 'Pertanyaan umum tentang produk Teman Belajar: cara akses, perangkat, pembayaran dari Jepang, masa berlaku, dan kontak WhatsApp.',
  jsonld: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  body: `${hero({ eyebrow: 'Tanya jawab', h1: 'FAQ & Kontak' })}
<section class="wrap blok faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
<section class="wrap blok" id="kontak">
  <h2>Kontak</h2>
  <p>Pertanyaan, laporan salah ketik, atau ingin kirim hasil belajar? Hubungi kami lewat WhatsApp atau DM TikTok/Instagram. Kami usahakan membalas dalam 24 jam.</p>
  <div class="aksi"><a class="btn btn-hijau" href="${esc(waLink('Halo Teman Belajar, saya mau tanya'))}">WhatsApp</a><a class="btn btn-garis" href="${esc(config.tautan.tiktok)}" rel="noopener">TikTok</a><a class="btn btn-garis" href="${esc(config.tautan.instagram)}" rel="noopener">Instagram</a>${config.tautan.email ? `<a class="btn btn-garis" href="mailto:${esc(config.tautan.email)}">Email</a>` : ''}</div>
  <h2>Dukung Teman Belajar</h2>
  <p>Konten gratis di situs ini dibuat di sela kerja shift. Kalau merasa terbantu, traktir satu kopi (Rp5.000).</p>
  <div class="aksi"><a class="btn btn-oranye" href="${esc(config.tautan.trakteer)}" rel="noopener">Traktir di Trakteer</a><a class="btn btn-garis" href="${esc(lynk)}" rel="noopener">Support di Lynk.id</a></div>
</section>`,
}), 0.6);

// Halaman penangkap contoh gratis
add('contoh-gratis/index.html', '/contoh-gratis/', page({
  title: 'Paket Contoh Gratis',
  path: '/contoh-gratis/',
  desc: 'Unduh Paket Contoh Gratis Teman Belajar: Ringkasan Bab 1, 10 soal + pembahasan, Cheat Sheet, Kotoba, dan Transkrip Audio Bab 1. Semua kanji berfurigana.',
  body: `${hero({ eyebrow: 'Gratis · boleh dibagikan', h1: 'Paket Contoh Gratis', lead: 'Coba dulu sebelum membeli. Isinya potongan asli dari setiap produk Teman Belajar.' })}
<section class="wrap blok grid-2">
  <div>
    <h2>Isi contoh</h2>
    <ol class="kecil-ol">
      <li>Daftar isi Ringkasan Materi (19 bab, 63 topik)</li>
      <li>Ringkasan Bab 1: Martabat, Hak &amp; Perlindungan</li>
      <li>10 soal Bab 1 + kunci &amp; pembahasan</li>
      <li>Cheat Sheet halaman 1 (dari 5)</li>
      <li>Kotoba bidang 01–02</li>
      <li>Transkrip Audio Hafalan Bab 1</li>
      <li>Daftar produk lengkap</li>
    </ol>
    <h2>Cara memakai (±1 jam)</h2>
    <ol class="kecil-ol"><li>Baca Ringkasan Bab 1. Perhatikan label prioritas dan angka yang dicetak tebal.</li><li>Kerjakan 10 soal Bab 1 tanpa melihat pembahasan.</li><li>Cocokkan dengan kunci, lalu baca pembahasan soal yang salah.</li><li>Ulangi poin pentingnya lewat transkrip audio dan Cheat Sheet.</li></ol>
  </div>
  <div class="kartu-form">
    <h2>Kirim kontak, langsung unduh</h2>
    ${formContoh('halaman-contoh')}
  </div>
</section>`,
}), 0.9);

add('404.html', '/404.html', page({
  title: 'Halaman tidak ditemukan',
  path: '/404.html',
  noindex: true,
  desc: 'Halaman tidak ditemukan.',
  body: `${hero({ h1: 'Halaman tidak ditemukan', lead: 'Mungkin alamatnya berubah. Coba mulai dari sini:', aksi: '<div class="aksi"><a class="btn btn-hijau" href="/kotoba/">Glosarium kotoba</a><a class="btn btn-garis" href="/kuis/">Kuis hari ini</a><a class="btn btn-garis" href="/">Beranda</a></div>' })}`,
}));

// ---------- Tulis ----------
function build() {
  fs.rmSync(DIST, { recursive: true, force: true });
  copyDir(path.join(__dirname, 'static'), DIST);
  for (const p of pages) out(p.rel, p.html);
  out('data/soal-harian.json', JSON.stringify(soal.harian));
  out('data/soal-contoh.json', JSON.stringify(soal.contoh));
  const base = config.url.replace(/\/$/, '');
  out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter((p) => p.rel !== '404.html').map((p) => `<url><loc>${base}${p.urlPath}</loc><priority>${p.prio.toFixed(1)}</priority></url>`).join('\n')}\n</urlset>\n`);
  out('robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${base}/sitemap.xml\n`);
  return { halaman: pages.length, kotoba: kotoba.length };
}

if (require.main === module) {
  const r = build();
  console.log(`Selesai: ${r.halaman} halaman (${r.kotoba} istilah) → ${DIST}`);
}

module.exports = { build, kotoba, pages, DIST };
