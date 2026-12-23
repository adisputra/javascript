// Database SQLite bawaan Node.js (node:sqlite) — tanpa dependensi native.
const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');

const DB_FILE = process.env.DB_FILE || path.join(__dirname, '..', 'data', 'rental.db');
if (DB_FILE !== ':memory:') fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });

const db = new DatabaseSync(DB_FILE);
db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  address TEXT,
  id_number TEXT,            -- No. KTP / identitas
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer','admin')),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS equipment (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Lainnya',
  description TEXT,
  price_per_day INTEGER NOT NULL CHECK (price_per_day >= 0),
  stock_total INTEGER NOT NULL DEFAULT 0 CHECK (stock_total >= 0),
  image_url TEXT,
  sku TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS maintenance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  qty INTEGER NOT NULL DEFAULT 1 CHECK (qty > 0),
  description TEXT NOT NULL,
  cost INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'proses' CHECK (status IN ('proses','selesai')),
  start_date TEXT NOT NULL DEFAULT (date('now','localtime')),
  end_date TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  user_id INTEGER NOT NULL REFERENCES users(id),
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  days INTEGER NOT NULL,
  subtotal INTEGER NOT NULL DEFAULT 0,
  late_fee INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'menunggu'
    CHECK (status IN ('menunggu','dikonfirmasi','diambil','dikembalikan','dibatalkan')),
  pickup_method TEXT NOT NULL DEFAULT 'ambil',   -- ambil di toko / antar
  notes TEXT,
  picked_up_at TEXT,
  returned_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS booking_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  equipment_id INTEGER NOT NULL REFERENCES equipment(id),
  qty INTEGER NOT NULL CHECK (qty > 0),
  price_per_day INTEGER NOT NULL,
  line_total INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL CHECK (amount > 0),
  method TEXT NOT NULL DEFAULT 'tunai',
  note TEXT,
  paid_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

-- Keluar / masuk barang
-- kind = 'sewa'      : barang keluar dipakai penyewa / kembali (stok total tetap)
-- kind = 'inventaris': pembelian baru (masuk) atau rusak/hilang/dijual (keluar) — mengubah stok total
CREATE TABLE IF NOT EXISTS stock_movements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  direction TEXT NOT NULL CHECK (direction IN ('masuk','keluar')),
  kind TEXT NOT NULL CHECK (kind IN ('sewa','inventaris')),
  qty INTEGER NOT NULL CHECK (qty > 0),
  reason TEXT,
  booking_id INTEGER REFERENCES bookings(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  approved INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  contact TEXT NOT NULL,
  message TEXT NOT NULL,
  handled INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS packages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  item_count INTEGER NOT NULL DEFAULT 0,
  normal_price INTEGER NOT NULL CHECK (normal_price >= 0),
  package_price INTEGER NOT NULL CHECK (package_price >= 0),
  duration_label TEXT NOT NULL DEFAULT '2H1M',
  description TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS package_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  package_id INTEGER NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  qty INTEGER NOT NULL CHECK (qty > 0),
  equipment_id INTEGER REFERENCES equipment(id) ON DELETE SET NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS wa_clicks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source TEXT NOT NULL,
  medium TEXT,
  campaign TEXT,
  page TEXT,
  action TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE INDEX IF NOT EXISTS idx_bookings_dates ON bookings(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_items_booking ON booking_items(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_booking ON payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_package_items_pkg ON package_items(package_id);
CREATE INDEX IF NOT EXISTS idx_wa_clicks_created ON wa_clicks(created_at);
`);

/** 4 paket resmi Shichi Adventure — harga per 2H1M. */
const OFFICIAL_PACKAGES = [
  {
    slug: 'camping-berdua',
    name: 'Paket Camping Berdua',
    capacity: 2,
    item_count: 9,
    normal_price: 110000,
    package_price: 95000,
    duration_label: '2H1M',
    description: 'Paket hemat untuk 2 orang, cocok camping santai 2 hari 1 malam.',
    sort_order: 1,
    items: [
      ['Tenda Kap. 2–3', 1],
      ['Sleeping Bag', 2],
      ['Matras', 2],
      ['Kompor Portable', 1],
      ['Nesting/Cooking Set', 1],
      ['Gas Portable', 1],
      ['Lampu Tenda', 1],
    ],
  },
  {
    slug: 'muncak-berdua',
    name: 'Paket Muncak Berdua',
    capacity: 2,
    item_count: 12,
    normal_price: 180000,
    package_price: 155000,
    duration_label: '2H1M',
    description: 'Paket pendakian untuk 2 orang, termasuk carrier dan headlamp.',
    sort_order: 2,
    items: [
      ['Tenda Kap. 2–3', 1],
      ['Carrier 45–60L', 2],
      ['Sleeping Bag', 2],
      ['Matras', 2],
      ['Headlamp', 2],
      ['Kompor Ultralight', 1],
      ['Nesting/Cooking Set', 1],
      ['Gas Portable', 1],
    ],
  },
  {
    slug: 'keluarga',
    name: 'Paket Keluarga',
    capacity: 4,
    item_count: 16,
    normal_price: 180000,
    package_price: 155000,
    duration_label: '2H1M',
    description: 'Paket camping keluarga 4 orang, lengkap dengan flysheet dan tali pasak.',
    sort_order: 3,
    items: [
      ['Tenda Kap. 4–5', 1],
      ['Sleeping Bag', 4],
      ['Matras', 4],
      ['Kompor Portable', 1],
      ['Nesting/Cooking Set', 1],
      ['Gas Portable', 1],
      ['Lampu Tenda', 2],
      ['Flysheet', 1],
      ['Tali & Pasak', 1],
    ],
  },
  {
    slug: 'camping-ceria',
    name: 'Paket Camping Ceria',
    capacity: 4,
    item_count: 20,
    normal_price: 255000,
    package_price: 220000,
    duration_label: '2H1M',
    description: 'Paket nyaman 4 orang dengan kursi, meja, dan lampu tambahan.',
    sort_order: 4,
    items: [
      ['Tenda Kap. 4–5 / Pavillo', 1],
      ['Sleeping Bag', 4],
      ['Matras', 4],
      ['Kursi Lipat/Camervan', 2],
      ['Meja Lipat', 1],
      ['Kompor Portable', 1],
      ['Nesting/Cooking Set', 1],
      ['Gas Portable', 1],
      ['Lampu Tenda', 1],
      ['Lampu Tumblr', 1],
      ['Gelas Mug', 2],
      ['Flysheet', 1],
    ],
  },
];

function normName(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Cocokkan nama tampilan paket ke barang katalog jika ada; jika tidak, biarkan null. */
function matchEquipmentId(displayName) {
  const rows = db.prepare('SELECT id, name, category FROM equipment WHERE active = 1').all();
  if (!rows.length) return null;
  const want = normName(displayName);
  const scored = rows
    .map((e) => {
      const n = normName(`${e.name} ${e.category}`);
      let score = 0;
      if (n === want) score = 100;
      else if (n.includes(want) || want.includes(normName(e.name))) score = 80;
      else {
        const tokens = want.split(' ').filter((t) => t.length >= 3 || /^\d+$/.test(t));
        score = tokens.filter((t) => n.includes(t)).length * 10;
        if (/tenda/.test(want) && /tenda/.test(n)) {
          if (/2/.test(want) && /2/.test(n)) score += 25;
          if (/4/.test(want) && /4/.test(n)) score += 25;
          if (/pavillo|family|6/.test(want) && /family|6|pavillo/.test(n)) score += 20;
        }
        if (/sleeping/.test(want) && /sleeping/.test(n)) score += 30;
        if (/matras/.test(want) && /matras/.test(n)) score += 30;
        if (/carrier/.test(want) && /carrier/.test(n)) score += 25;
        if (/headlamp/.test(want) && /headlamp/.test(n)) score += 30;
        if (/nesting|cooking/.test(want) && /nesting|cooking/.test(n)) score += 25;
        if (/kompor/.test(want) && /kompor/.test(n)) {
          score += 20;
          if (/ultra/.test(want) && /ultra/.test(n)) score += 20;
          if (/portable/.test(want) && /portable/.test(n) && !/ultra/.test(n)) score += 10;
        }
        if (/^gas/.test(want) && /\bgas\b/.test(n) && !/kompor/.test(n)) score += 30;
        if (/lampu tenda/.test(want) && /lampu/.test(n) && /tenda/.test(n)) score += 30;
        if (/kursi/.test(want) && /kursi/.test(n)) score += 30;
        if (/flysheet/.test(want) && /flysheet/.test(n)) score += 30;
      }
      return { id: e.id, score };
    })
    .filter((x) => x.score >= 30)
    .sort((a, b) => b.score - a.score);
  return scored[0]?.id || null;
}

/**
 * Seed 4 paket resmi secara idempoten.
 * Aman dijalankan berulang: tidak menduplikasi baris, dan menautkan equipment_id jika katalog sudah ada.
 */
function seedPackages() {
  const insertPkg = db.prepare(`
    INSERT INTO packages (slug, name, capacity, item_count, normal_price, package_price, duration_label, description, active, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      capacity = excluded.capacity,
      item_count = excluded.item_count,
      normal_price = excluded.normal_price,
      package_price = excluded.package_price,
      duration_label = excluded.duration_label,
      description = excluded.description,
      sort_order = excluded.sort_order
  `);
  const getPkg = db.prepare('SELECT id FROM packages WHERE slug = ?');
  const countItems = db.prepare('SELECT COUNT(*) AS n FROM package_items WHERE package_id = ?');
  const insertItem = db.prepare(
    'INSERT INTO package_items (package_id, name, qty, equipment_id, sort_order) VALUES (?, ?, ?, ?, ?)'
  );
  const listItems = db.prepare('SELECT id, name, equipment_id FROM package_items WHERE package_id = ?');
  const linkItem = db.prepare('UPDATE package_items SET equipment_id = ? WHERE id = ? AND equipment_id IS NULL');

  db.exec('BEGIN');
  try {
    for (const p of OFFICIAL_PACKAGES) {
      insertPkg.run(
        p.slug,
        p.name,
        p.capacity,
        p.item_count,
        p.normal_price,
        p.package_price,
        p.duration_label,
        p.description,
        p.sort_order
      );
      const pkg = getPkg.get(p.slug);
      if (countItems.get(pkg.id).n === 0) {
        p.items.forEach(([name, qty], i) => {
          insertItem.run(pkg.id, name, qty, matchEquipmentId(name), i + 1);
        });
      } else {
        for (const it of listItems.all(pkg.id)) {
          if (!it.equipment_id) {
            const eqId = matchEquipmentId(it.name);
            if (eqId) linkItem.run(eqId, it.id);
          }
        }
      }
    }
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

/** Jalankan fn di dalam transaksi. */
function tx(fn) {
  db.exec('BEGIN');
  try {
    const r = fn();
    db.exec('COMMIT');
    return r;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

const all = (sql, ...p) => db.prepare(sql).all(...p);
const get = (sql, ...p) => db.prepare(sql).get(...p);
const run = (sql, ...p) => db.prepare(sql).run(...p);

seedPackages();

module.exports = { db, tx, all, get, run, DB_FILE, seedPackages, OFFICIAL_PACKAGES };
