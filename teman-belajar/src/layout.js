const config = require('../config');
const { esc } = require('./util');

const MENU = [
  ['/belajar/', 'Belajar Gratis'],
  ['/latihan/', 'Latihan Soal'],
  ['/produk/', 'Produk'],
  ['/video/', 'Video'],
  ['/hasil/', 'Hasil'],
  ['/faq/', 'FAQ'],
];

function waLink(text) {
  if (!config.tautan.whatsapp) return '/faq/#kontak';
  return `https://wa.me/${config.tautan.whatsapp}${text ? '?text=' + encodeURIComponent(text) : ''}`;
}

// Blok ajakan Paket Contoh Gratis — muncul di akhir artikel, halaman istilah, dan hasil kuis.
function ctaContoh(sumber = 'umum') {
  return `
<section class="cta-contoh" aria-labelledby="cta-${esc(sumber)}">
  <div>
    <p class="eyebrow">Gratis · boleh dibagikan</p>
    <h2 id="cta-${esc(sumber)}">Coba dulu Paket Contoh Gratis</h2>
    <p>Potongan asli dari setiap produk: Ringkasan Bab 1, 10 soal + pembahasan, Cheat Sheet, Kotoba, dan Transkrip Audio. Semua kanji berfurigana.</p>
  </div>
  ${formContoh(sumber)}
</section>`;
}

function formContoh(sumber) {
  return `
<form class="form-contoh" data-sumber="${esc(sumber)}" action="/api/contoh" method="post">
  <label>Nama panggilan <input name="nama" autocomplete="given-name" maxlength="60" placeholder="contoh: Rina"></label>
  <label>Email atau nomor WhatsApp <input name="kontak" required maxlength="120" placeholder="nama@email.com / 080-xxxx-xxxx"></label>
  <input type="text" name="situs" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
  <button class="btn btn-oranye" type="submit">Kirim &amp; unduh PDF</button>
  <p class="kecil">Kontakmu hanya dipakai Teman Belajar untuk info materi & promo. Tidak dibagikan ke pihak lain.</p>
  <p class="form-hasil" role="status" hidden></p>
</form>`;
}

function page({ title, desc, path, body, jsonld, scripts = [], noindex = false }) {
  const full = title ? `${title} · ${config.nama}` : `${config.nama} · Persiapan Ujian Kaigo Fukushishi Bahasa Indonesia`;
  const canon = config.url.replace(/\/$/, '') + path;
  const nav = MENU.map(
    ([href, label]) => `<a href="${href}"${path.startsWith(href) ? ' aria-current="page"' : ''}>${label}</a>`
  ).join('');
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(canon)}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(config.nama)}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(canon)}">
<meta property="og:image" content="${esc(config.url.replace(/\/$/, ''))}/img/og.png">
<meta name="theme-color" content="#0B3D36">
<link rel="icon" href="/img/simbol.svg" type="image/svg+xml">
<link rel="icon" href="/img/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/img/og.png">
<link rel="stylesheet" href="/css/style.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<a class="skip" href="#isi">Lewati ke isi</a>
<header class="atas">
  <div class="wrap atas-in">
    <a class="logo" href="/" aria-label="Teman Belajar, ke beranda"><img src="/img/logo.svg" alt="Teman Belajar" width="150" height="40"></a>
    <button class="menu-btn" aria-expanded="false" aria-controls="menu">Menu</button>
    <nav id="menu" class="menu" aria-label="Menu utama">${nav}<a class="btn btn-kecil btn-oranye" href="/contoh-gratis/">Contoh Gratis</a></nav>
  </div>
</header>
<main id="isi">
${body}
</main>
<footer class="bawah">
  <div class="wrap bawah-in">
    <div>
      <img src="/img/logo-putih.svg" alt="Teman Belajar" width="150" height="40">
      <p>Materi ujian 介護福祉士 berbahasa Indonesia dari sesama pekerja kaigo. Ringkas untuk yang kerja shift, semua kanji berfurigana.</p>
      <p class="kecil">Bukan materi resmi; tidak berhubungan dengan 厚生労働省 maupun 社会福祉振興・試験センター. Data dan aturan per November 2026.</p>
    </div>
    <div>
      <h2>Belajar</h2>
      <a href="/kotoba/">Glosarium Kotoba</a><a href="/materi/">Artikel Materi</a><a href="/kuis/">Kuis Harian</a><a href="/latihan/">Latihan Soal</a><a href="/video/">Video</a>
    </div>
    <div>
      <h2>Ikuti &amp; dukung</h2>
      <a href="${esc(config.tautan.tiktok)}" rel="noopener">TikTok</a>
      <a href="${esc(config.tautan.youtube)}" rel="noopener">YouTube</a>
      <a href="${esc(config.tautan.instagram)}" rel="noopener">Instagram</a>
      <a href="${esc(config.tautan.lynk)}" rel="noopener">Toko Lynk.id</a>
      <a href="${esc(config.tautan.trakteer)}" rel="noopener">Traktir kopi (Trakteer)</a>
      <a href="${esc(waLink('Halo Teman Belajar'))}">Kontak WhatsApp</a>
    </div>
  </div>
  <p class="wrap kecil hak">© 2026 Teman Belajar · Semua soal dan materi disusun sendiri, bukan salinan soal ujian atau buku mana pun.</p>
</footer>
<a class="wa-melayang" href="${esc(waLink('Halo Teman Belajar, saya mau tanya'))}" aria-label="Tanya lewat WhatsApp">
  <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>
</a>
<script>window.TB=${JSON.stringify({ ujian: config.ujian.tanggal, promo: config.promo })};</script>
<script src="/js/app.js" defer></script>
${scripts.map((s) => `<script src="${s}" defer></script>`).join('\n')}
</body>
</html>`;
}

module.exports = { page, ctaContoh, formContoh, waLink };
