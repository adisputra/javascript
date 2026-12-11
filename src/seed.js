// Data awal: akun admin, katalog contoh, dan (opsional) data demo.
const { get, run, tx, db } = require('./db');
const { hashPassword } = require('./auth');
const { today, addDays, rentLine } = require('./services');

// Katalog Shichi Adventure dari sheet "Katalog & Stok Perlengkapan Camping".
// [no, nama, kategori, keterangan, harga, stok, aktif]. Stok 0 = belum tercatat (tampil "tanya admin").
// No. 11 (tali webbing) disimpan tapi belum ditampilkan karena fotonya belum sesuai.
const EQUIPMENT = [
  ["01", "Tenda kapasitas 2-3", "Tenda & flysheet", "Great Outdoor Java, double layer, 210×140×110 cm", 40000, 0, 1],
  ["02", "Tenda kapasitas 4-5", "Tenda & flysheet", "Tendaki Norner, HY BC 4 atau Tendaki Borneo 4", 50000, 37, 1],
  ["03", "Wildshell Mandala 6 Pro", "Tenda & flysheet", "Tenda kapasitas 6. Harga per 2 hari 1 malam.", 85000, 11, 1],
  ["04", "Dhaulagiri Delta 67", "Tenda & flysheet", "Tenda besar. Harga per 2 hari 1 malam.", 100000, 5, 1],
  ["05", "Tenda Pavillo kapasitas 5-6", "Tenda & flysheet", "", 50000, 9, 1],
  ["06", "Tenda dome kapasitas 8-10", "Tenda & flysheet", "Double layer, 250×400×180 cm", 100000, 6, 1],
  ["07", "Flysheet 3×4", "Tenda & flysheet", "", 15000, 15, 1],
  ["08", "Flysheet 4×6", "Tenda & flysheet", "", 25000, 5, 1],
  ["09", "Tiang flysheet", "Tenda & flysheet", "Dhaulagiri Awning Pole, 2 × 200 cm", 10000, 10, 1],
  ["10", "Tali dan pasak", "Tenda & flysheet", "Isi 6 pcs", 5000, 0, 1],
  ["11", "Tali webbing", "Tenda & flysheet", "Panjang 10 m", 5000, 0, 0],
  ["12", "Carrier", "Perlengkapan pribadi", "", 30000, 0, 1],
  ["13", "Daypack", "Perlengkapan pribadi", "", 20000, 0, 1],
  ["14", "Hydropack", "Perlengkapan pribadi", "Monte Speed Trail 12L", 15000, 20, 1],
  ["15", "Sepatu gunung", "Perlengkapan pribadi", "Kolping", 30000, 50, 1],
  ["16", "Tracking pole", "Perlengkapan pribadi", "Dhaulagiri TP 101, 65–135 cm", 15000, 30, 1],
  ["17", "Sleeping bag", "Perlengkapan pribadi", "Aimpro LW 180, 205×75 cm, nyaman di 5–10°C", 10000, 100, 1],
  ["18", "Headlamp", "Perlengkapan pribadi", "TaffLED W30, termasuk baterai", 5000, 30, 1],
  ["19", "Matras", "Perlengkapan pribadi", "Spoon, 201×61 cm", 5000, 100, 1],
  ["20", "Matras foil", "Perlengkapan pribadi", "", 10000, 0, 1],
  ["21", "Bantal angin", "Perlengkapan pribadi", "Firetric", 5000, 30, 1],
  ["22", "Kompor portable", "Perlengkapan masak", "Mini Gasmate GM 168", 10000, 20, 1],
  ["23", "Kompor ultralight", "Perlengkapan masak", "", 15000, 0, 1],
  ["24", "Kompor koper / BBQ", "Perlengkapan masak", "", 25000, 10, 1],
  ["25", "Cooking set medium", "Perlengkapan masak", "DS-300 atau DS-308", 15000, 20, 1],
  ["26", "Cooking set big", "Perlengkapan masak", "Tendaki TC 611", 25000, 3, 1],
  ["27", "BBQ grill", "Perlengkapan masak", "Pan 32 cm", 15000, 10, 1],
  ["28", "Gas kaleng", "Perlengkapan masak", "", 10000, 0, 1],
  ["30", "Egg holder", "Perlengkapan masak", "", 5000, 0, 1],
  ["31", "Gelas mug", "Perlengkapan masak", "Isi 4", 10000, 0, 1],
  ["32", "Kursi portable", "Lain-lain", "Speed LX 031-12XL", 10000, 30, 1],
  ["33", "Meja portable", "Lain-lain", "56×41×40 cm", 15000, 10, 1],
  ["34", "Hammock", "Lain-lain", "", 10000, 0, 1],
  ["35", "Lampu tumblr", "Lain-lain", "", 20000, 0, 1],
  ["36", "Lampu tenda", "Lain-lain", "Di luar baterai", 5000, 50, 1],
  ["37", "Lampu vintage", "Lain-lain", "Dhaulagiri", 5000, 10, 1],
  ["38", "Senter", "Lain-lain", "", 15000, 0, 1],
  ["39", "Power bank", "Lain-lain", "", 15000, 0, 1],
  ["40", "Tripod + remote", "Lain-lain", "", 15000, 0, 1],
  ["41", "Baterai AAA", "Lain-lain", "Isi 3 pcs", 10000, 0, 1]
];

function ensureSeed({ demo = process.env.SEED_DEMO === '1' } = {}) {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@rental.local').toLowerCase();
  if (!get("SELECT id FROM users WHERE role = 'admin'")) {
    run(
      "INSERT INTO users (name, email, phone, password_hash, role) VALUES ('Pemilik', ?, '-', ?, 'admin')",
      adminEmail,
      hashPassword(process.env.ADMIN_PASSWORD || 'admin123')
    );
  }
  if (get('SELECT COUNT(*) AS n FROM equipment').n > 0) return;

  tx(() => {
    for (const [no, name, category, description, price, stock, active] of EQUIPMENT) {
      const r = run(
        'INSERT INTO equipment (sku, name, category, description, price_per_day, stock_total, image_url, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        // Alat yang stoknya belum ada disimpan tapi tidak ditampilkan dulu.
        // Admin bisa menampilkannya lagi setelah stoknya diisi.
        no, name, category, description, price, stock, `/img/shichi/${no}.jpg`, stock > 0 ? active : 0
      );
      if (stock > 0) run(
        "INSERT INTO stock_movements (equipment_id, direction, kind, qty, reason) VALUES (?, 'masuk', 'inventaris', ?, 'Stok awal')",
        r.lastInsertRowid,
        stock
      );
    }
    if (!demo) return;
    // Pelanggan & transaksi contoh supaya dashboard admin langsung terisi
    const pw = hashPassword('pelanggan123');
    const c1 = run(
      "INSERT INTO users (name, email, phone, address, id_number, password_hash) VALUES ('Budi Santoso', 'budi@contoh.com', '081234567890', 'Jl. Melati 5', '3201xxxxxxxx0001', ?)",
      pw
    ).lastInsertRowid;
    const c2 = run(
      "INSERT INTO users (name, email, phone, address, id_number, password_hash) VALUES ('Ayu Lestari', 'ayu@contoh.com', '081298765432', 'Jl. Kenanga 12', '3201xxxxxxxx0002', ?)",
      pw
    ).lastInsertRowid;
    const t = today();
    const mk = (code, user, start, end, status, items, paid) => {
      const days = Math.max(1, Math.round((Date.parse(end) - Date.parse(start)) / 86400000));
      let subtotal = 0;
      const lines = items.map(([eqId, qty]) => {
        const price = get('SELECT price_per_day FROM equipment WHERE id = ?', eqId).price_per_day;
        const line = rentLine(price, qty, days);
        subtotal += line;
        return [eqId, qty, price, line];
      });
      const b = run(
        'INSERT INTO bookings (code, user_id, start_date, end_date, days, subtotal, total, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        code, user, start, end, days, subtotal, subtotal, status
      ).lastInsertRowid;
      for (const l of lines)
        run('INSERT INTO booking_items (booking_id, equipment_id, qty, price_per_day, line_total) VALUES (?, ?, ?, ?, ?)', b, ...l);
      if (status === 'diambil' || status === 'dikembalikan') {
        for (const [eqId, qty] of items) {
          run("INSERT INTO stock_movements (equipment_id, direction, kind, qty, reason, booking_id, created_at) VALUES (?, 'keluar', 'sewa', ?, ?, ?, ?)", eqId, qty, `Disewa ${code}`, b, start + ' 09:00:00');
          if (status === 'dikembalikan')
            run("INSERT INTO stock_movements (equipment_id, direction, kind, qty, reason, booking_id, created_at) VALUES (?, 'masuk', 'sewa', ?, ?, ?, ?)", eqId, qty, `Kembali ${code}`, b, end + ' 17:00:00');
        }
      }
      if (paid) run("INSERT INTO payments (booking_id, amount, method, paid_at) VALUES (?, ?, 'transfer', ?)", b, paid === 'full' ? subtotal : paid, start + ' 10:00:00');
    };
    mk('RKDEMO-0001', c1, addDays(t, -20), addDays(t, -19), 'dikembalikan', [[2, 1], [14, 2]], 'full');
    mk('RKDEMO-0002', c2, addDays(t, -5), addDays(t, -2), 'dikembalikan', [[3, 1], [15, 2]], 50000);
    mk('RKDEMO-0003', c1, addDays(t, -1), addDays(t, 3), 'diambil', [[4, 1], [16, 1], [17, 4]], 100000);
    mk('RKDEMO-0004', c2, addDays(t, 3), addDays(t, 4), 'menunggu', [[5, 1], [19, 2]], 0);
    run("INSERT INTO maintenance (equipment_id, qty, description, cost) VALUES (2, 1, 'Jahit flysheet (contoh)', 75000)");
  });
}

if (require.main === module) {
  if (process.argv.includes('--reset')) {
    db.exec(`DELETE FROM sessions; DELETE FROM payments; DELETE FROM booking_items; DELETE FROM stock_movements;
             DELETE FROM bookings; DELETE FROM maintenance; DELETE FROM reviews; DELETE FROM messages;
             DELETE FROM equipment; DELETE FROM users; DELETE FROM sqlite_sequence;`);
  }
  ensureSeed();
  console.log('Seed selesai.');
}

module.exports = { ensureSeed };
