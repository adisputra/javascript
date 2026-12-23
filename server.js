const path = require('node:path');
const express = require('express');
const { loadUser } = require('./src/auth');
const routes = require('./src/routes');
const { ensureSeed } = require('./src/seed');

const PUBLIC_DIR = path.join(__dirname, 'public');
const INDEX_HTML = path.join(PUBLIC_DIR, 'index.html');
const ADMIN_HTML = path.join(PUBLIC_DIR, 'admin', 'index.html');
const PAKET_HTML = path.join(PUBLIC_DIR, 'paket.html');
const SEWA_GRUP_HTML = path.join(PUBLIC_DIR, 'sewa-grup.html');
const PANDUAN_HTML = path.join(PUBLIC_DIR, 'panduan-camping.html');

function setStaticCacheHeaders(res, filePath) {
  const rel = path.relative(PUBLIC_DIR, filePath).replace(/\\/g, '/');
  if (rel.startsWith('uploads/')) {
    res.setHeader('Cache-Control', 'public, max-age=2592000'); // 30 hari
  } else if (rel.startsWith('img/')) {
    res.setHeader('Cache-Control', 'public, max-age=604800'); // 7 hari
  } else if (rel.startsWith('css/') || rel.startsWith('js/')) {
    res.setHeader('Cache-Control', 'public, max-age=86400'); // 1 hari
  } else if (rel === 'robots.txt' || rel === 'sitemap.xml') {
    res.setHeader('Cache-Control', 'public, max-age=3600'); // 1 jam
  } else if (rel.endsWith('.html')) {
    res.setHeader('Cache-Control', 'no-cache');
  }
}

function sendHtml(res, file) {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(file);
}

function createApp() {
  ensureSeed();
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false }));

  // CORS sederhana agar API bisa dipakai aplikasi mobile / web lain
  app.use('/api', (req, res, next) => {
    res.set('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  app.use('/api', loadUser, routes);
  app.use(express.static(PUBLIC_DIR, { extensions: ['html'], setHeaders: setStaticCacheHeaders }));

  // Rute SEO-friendly untuk halaman utama (tidak mengembalikan 404)
  app.get(['/katalog', '/katalog/', '/pricelist', '/pricelist/', '/cara-sewa', '/cara-sewa/'], (_req, res) =>
    sendHtml(res, INDEX_HTML)
  );
  app.get(['/paket', '/paket/'], (_req, res) => sendHtml(res, PAKET_HTML));
  app.get(['/sewa-grup', '/sewa-grup/'], (_req, res) => sendHtml(res, SEWA_GRUP_HTML));
  app.get(['/panduan-camping', '/panduan-camping/'], (_req, res) => sendHtml(res, PANDUAN_HTML));
  app.get(['/admin', '/admin/'], (_req, res) => sendHtml(res, ADMIN_HTML));
  return app;
}

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3000;
  createApp().listen(PORT, () => {
    console.log(`Website  : http://localhost:${PORT}`);
    console.log(`Admin    : http://localhost:${PORT}/admin`);
    console.log(`Chatbot  : ${process.env.ANTHROPIC_API_KEY ? 'AI (Claude)' : 'otomatis (tanpa API key)'}`);
  });
}

module.exports = { createApp };
