const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'tb-'));
process.env.ADMIN_TOKEN = 'rahasia-uji';
require('../build').build();
const { createServer, validasiKontak } = require('../server');

let base, server;
test.before(async () => {
  server = createServer();
  await new Promise((r) => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

test('validasi kontak: email dan WhatsApp diterima, isian asal ditolak', () => {
  assert.strictEqual(validasiKontak({ kontak: 'Rina@Mail.com' }).data.kontak, 'rina@mail.com');
  assert.strictEqual(validasiKontak({ kontak: '+81 90-1234-5678' }).data.jenis, 'whatsapp');
  assert.ok(validasiKontak({ kontak: 'halo' }).galat);
  assert.ok(validasiKontak({ kontak: '123' }).galat);
});

test('halaman bersih tanpa .html, 404 ramah, path traversal ditolak', async () => {
  assert.strictEqual((await fetch(base + '/kotoba/')).status, 200);
  const r = await fetch(base + '/kotoba', { redirect: 'manual' });
  assert.strictEqual(r.status, 301);
  const nf = await fetch(base + '/tidak-ada/');
  assert.strictEqual(nf.status, 404);
  assert.match(await nf.text(), /Halaman tidak ditemukan/);
  const tr = await fetch(base + '/%2e%2e/server.js');
  assert.ok([403, 404].includes(tr.status));
});

test('formulir contoh gratis menyimpan kontak dan bisa diekspor admin', async () => {
  const kirim = (body) => fetch(base + '/api/contoh', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  assert.strictEqual((await kirim({ nama: 'Rina', kontak: 'rina@example.com', sumber: 'uji' })).status, 201);
  assert.strictEqual((await kirim({ kontak: 'bukan kontak' })).status, 400);
  assert.strictEqual((await kirim({ kontak: 'bot@example.com', situs: 'isi-bot' })).status, 200); // honeypot, tidak disimpan
  assert.strictEqual((await fetch(base + '/api/kontak.csv')).status, 401);
  const csv = await (await fetch(base + '/api/kontak.csv', { headers: { Authorization: 'Bearer rahasia-uji' } })).text();
  assert.match(csv, /rina@example\.com/);
  assert.doesNotMatch(csv, /bot@example\.com/);
});
