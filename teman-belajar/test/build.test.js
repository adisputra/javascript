const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { build, kotoba, DIST } = require('../build');
const produk = require('../content/produk');
const soal = require('../content/soal');

build();

test('harga coret paket = total harga satuan isinya (Bab 3: angka wajib dihitung ulang)', () => {
  const harap = { 'paket-lengkap': 385000, 'paket-hafalan': 158000, 'paket-latihan': 128000 };
  for (const p of produk.paket) assert.strictEqual(produk.hargaCoret(p), harap[p.id], p.id);
  const lengkap = produk.paket.find((p) => p.id === 'paket-lengkap');
  assert.strictEqual(produk.hargaCoret(lengkap) - lengkap.harga, 136000, 'hemat Rp136.000 seperti teks toko');
});

test('glosarium: 581 istilah, nomor urut lengkap, alamat unik, tanpa karakter rusak', () => {
  assert.strictEqual(kotoba.length, 581);
  assert.deepStrictEqual(kotoba.map((k) => k.no), Array.from({ length: 581 }, (_, i) => i + 1));
  assert.strictEqual(new Set(kotoba.map((k) => k.slug)).size, 581);
  for (const k of kotoba) {
    assert.ok(k.jp && k.id, `istilah ${k.no} lengkap`);
    assert.ok(!/[-]/.test(k.jp + k.id + k.kana), `istilah ${k.no} bebas karakter PUA`);
    assert.match(k.slug, /^[a-z0-9-]+$/);
  }
});

test('soal: 5 pilihan, kunci valid, ada pembahasan', () => {
  assert.strictEqual(soal.contoh.length, 10);
  assert.strictEqual(soal.harian.length, 30);
  for (const s of [...soal.contoh, ...soal.harian]) {
    assert.strictEqual(s.pilihan.length, 5);
    assert.ok(s.jawaban >= 0 && s.jawaban < 5);
    assert.ok(s.bahas.length > 20);
  }
  // kunci dari PDF: Bab 1 = 1 1 1 5 1 5 1 5 1 1 ; Set 1 = 3 5 4 4 1 4 2 5 5 1 5 2 3 5 4 1 3 2 2 1 3 2 4 3 2 5 4 3 1 1
  assert.deepStrictEqual(soal.contoh.map((s) => s.jawaban + 1), [1, 1, 1, 5, 1, 5, 1, 5, 1, 1]);
  assert.deepStrictEqual(soal.harian.map((s) => s.jawaban + 1), [3, 5, 4, 4, 1, 4, 2, 5, 5, 1, 5, 2, 3, 5, 4, 1, 3, 2, 2, 1, 3, 2, 4, 3, 2, 5, 4, 3, 1, 1]);
});

test('tujuh halaman inti + halaman pendukung terbangun', () => {
  for (const p of ['index.html', 'belajar/index.html', 'kotoba/index.html', 'materi/index.html', 'kuis/index.html', 'latihan/index.html', 'produk/index.html', 'video/index.html', 'hasil/index.html', 'faq/index.html', 'contoh-gratis/index.html', '404.html', 'sitemap.xml', 'robots.txt']) {
    assert.ok(fs.existsSync(path.join(DIST, p)), p);
  }
});

test('tidak ada tautan internal mati', () => {
  const html = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (f.endsWith('.html')) html.push(f);
    }
  })(DIST);
  const mati = new Set();
  for (const f of html) {
    const s = fs.readFileSync(f, 'utf8');
    for (const [, href] of s.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      const target = path.join(DIST, decodeURIComponent(href));
      const ada = fs.existsSync(target) && (fs.statSync(target).isFile() || fs.existsSync(path.join(target, 'index.html')));
      if (!ada) mati.add(`${href} (di ${path.relative(DIST, f)})`);
    }
  }
  assert.deepStrictEqual([...mati], []);
});

test('setiap artikel, halaman istilah, dan kuis punya ajakan Paket Contoh Gratis', () => {
  const cek = ['kotoba/' + kotoba[0].slug + '/index.html', 'materi/martabat-dan-hak-asasi/index.html', 'kuis/index.html'];
  for (const p of cek) assert.match(fs.readFileSync(path.join(DIST, p), 'utf8'), /class="form-contoh"/, p);
});
