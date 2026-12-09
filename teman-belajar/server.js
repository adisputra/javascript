// Server Teman Belajar: menyajikan dist/ dan menyimpan formulir Paket Contoh Gratis.
// Tanpa dependensi. Jalankan: node build.js && node server.js
//
// Variabel lingkungan:
//   PORT          port (bawaan 3100)
//   DATA_DIR      folder data kontak (bawaan ./data) — ikut dicadangkan (Bab 7: cadangan)
//   ADMIN_TOKEN   wajib diisi agar /api/kontak.csv bisa diunduh (header Authorization: Bearer <token>)
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const DIST = path.join(__dirname, 'dist');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const KONTAK = path.join(DATA_DIR, 'kontak.jsonl');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.pdf': 'application/pdf',
  '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon',
};

const HEADERS_AMAN = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
};

function kirim(res, status, body, type = 'application/json; charset=utf-8', extra = {}) {
  res.writeHead(status, { 'Content-Type': type, ...HEADERS_AMAN, ...extra });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

// Batas sederhana: 5 kiriman per 10 menit per IP.
const jejak = new Map();
function terlaluSering(ip) {
  const now = Date.now();
  const list = (jejak.get(ip) || []).filter((t) => now - t < 10 * 60e3);
  list.push(now);
  jejak.set(ip, list);
  if (jejak.size > 5000) jejak.clear();
  return list.length > 5;
}

function bacaBody(req, batas = 10_000) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => {
      data += c;
      if (data.length > batas) { reject(new Error('terlalu besar')); req.destroy(); }
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function validasiKontak(input) {
  const nama = String(input.nama || '').trim().slice(0, 60);
  const kontak = String(input.kontak || '').trim().slice(0, 120);
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(kontak);
  const digit = kontak.replace(/\D/g, '');
  const wa = !email && /^[+\d\s().-]+$/.test(kontak) && digit.length >= 9 && digit.length <= 15;
  if (!email && !wa) return { galat: 'Tulis email atau nomor WhatsApp yang bisa dihubungi, ya.' };
  return {
    data: {
      waktu: new Date().toISOString(),
      nama,
      jenis: email ? 'email' : 'whatsapp',
      kontak: email ? kontak.toLowerCase() : digit,
      sumber: String(input.sumber || '').slice(0, 40),
      halaman: String(input.halaman || '').slice(0, 120),
    },
  };
}

function csvSel(v) {
  const s = String(v ?? '');
  // cegah formula injection saat dibuka di spreadsheet
  const aman = /^[=+\-@]/.test(s) ? "'" + s : s;
  return '"' + aman.replace(/"/g, '""') + '"';
}

async function api(req, res, url) {
  if (url.pathname === '/api/contoh' && req.method === 'POST') {
    // entri terakhir = yang ditambahkan proxy kita (Caddy); entri awal bisa dipalsukan pengunjung
    const ip = req.headers['x-forwarded-for']?.split(',').pop().trim() || req.socket.remoteAddress;
    if (terlaluSering(ip)) return kirim(res, 429, { pesan: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' });
    let input;
    try {
      const raw = await bacaBody(req);
      input = (req.headers['content-type'] || '').includes('application/json')
        ? JSON.parse(raw || '{}')
        : Object.fromEntries(new URLSearchParams(raw));
    } catch {
      return kirim(res, 400, { pesan: 'Data tidak terbaca.' });
    }
    if (input.situs) return kirim(res, 200, { ok: true }); // honeypot: bot mengisi kolom tersembunyi
    const v = validasiKontak(input);
    if (v.galat) return kirim(res, 400, { pesan: v.galat });
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.appendFileSync(KONTAK, JSON.stringify(v.data) + '\n');
    if (!(req.headers['content-type'] || '').includes('application/json')) {
      // formulir tanpa JavaScript: langsung arahkan ke PDF
      return kirim(res, 303, '', 'text/plain', { Location: '/unduh/paket-contoh-gratis-teman-belajar.pdf' });
    }
    return kirim(res, 201, { ok: true, unduh: '/unduh/paket-contoh-gratis-teman-belajar.pdf' });
  }

  if (url.pathname === '/api/kontak.csv' && req.method === 'GET') {
    const token = process.env.ADMIN_TOKEN;
    const diberi = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const cocok = token && diberi.length === token.length && crypto.timingSafeEqual(Buffer.from(diberi), Buffer.from(token));
    if (!cocok) return kirim(res, 401, { pesan: 'Tidak diizinkan.' });
    const baris = fs.existsSync(KONTAK) ? fs.readFileSync(KONTAK, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
    const kolom = ['waktu', 'nama', 'jenis', 'kontak', 'sumber', 'halaman'];
    const csv = [kolom.join(','), ...baris.map((b) => kolom.map((k) => csvSel(b[k])).join(','))].join('\n');
    return kirim(res, 200, '﻿' + csv, 'text/csv; charset=utf-8', { 'Content-Disposition': 'attachment; filename="kontak-teman-belajar.csv"' });
  }

  return kirim(res, 404, { pesan: 'Tidak ditemukan.' });
}

function statis(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return kirim(res, 405, 'Method not allowed', 'text/plain');
  let rel;
  try { rel = decodeURIComponent(url.pathname); } catch { return kirim(res, 400, 'Bad request', 'text/plain'); }
  let file = path.normalize(path.join(DIST, rel));
  if (!file.startsWith(DIST)) return kirim(res, 403, 'Forbidden', 'text/plain');
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    if (!rel.endsWith('/')) return kirim(res, 301, '', 'text/plain', { Location: url.pathname + '/' + url.search });
    file = path.join(file, 'index.html');
  }
  if (!fs.existsSync(file)) {
    return kirim(res, 404, fs.readFileSync(path.join(DIST, '404.html')), MIME['.html']);
  }
  const ext = path.extname(file);
  const cache = ext === '.html' ? 'no-cache' : 'public, max-age=604800';
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': cache, ...HEADERS_AMAN });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file).pipe(res);
}

function createServer() {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) {
    throw new Error('Folder dist/ belum ada. Jalankan dulu: node build.js');
  }
  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) {
      return api(req, res, url).catch((e) => { console.error(e); kirim(res, 500, { pesan: 'Terjadi kesalahan.' }); });
    }
    statis(req, res, url);
  });
}

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3100;
  createServer().listen(PORT, () => console.log(`Teman Belajar: http://localhost:${PORT}`));
}

module.exports = { createServer, validasiKontak };
