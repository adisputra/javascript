// Paket sewa resmi + ketersediaan opsional berdasarkan katalog.
const { all, get } = require('./db');
const { availableQty, isValidDate } = require('./services');

function listPackages({ start, end } = {}) {
  const useDates = isValidDate(start) && isValidDate(end) && end > start;
  const packages = all(
    'SELECT * FROM packages WHERE active = 1 ORDER BY sort_order, id'
  );
  return packages.map((p) => decoratePackage(p, useDates ? start : null, useDates ? end : null));
}

function decoratePackage(p, start, end) {
  const items = all(
    'SELECT id, name, qty, equipment_id, sort_order FROM package_items WHERE package_id = ? ORDER BY sort_order, id',
    p.id
  ).map((it) => {
    const linked = it.equipment_id
      ? get('SELECT id, name, stock_total, active FROM equipment WHERE id = ?', it.equipment_id)
      : null;
    const available = linked && linked.active ? availableQty(linked.id, start, end) : null;
    return {
      name: it.name,
      qty: it.qty,
      equipment_id: linked ? linked.id : null,
      equipment_name: linked ? linked.name : null,
      available,
      enough: available == null ? null : available >= it.qty,
    };
  });

  const linked = items.filter((it) => it.equipment_id);
  const shortages = linked.filter((it) => it.enough === false);
  let availability = 'unknown';
  let availability_hint = 'Ketersediaan dikonfirmasi admin via WhatsApp.';
  if (linked.length && shortages.length) {
    availability = 'limited';
    availability_hint = `Stok terbatas: ${shortages.map((s) => s.name).join(', ')}. Konfirmasi via WhatsApp.`;
  } else if (linked.length && linked.length === items.length) {
    availability = 'ready';
    availability_hint = start ? 'Siap disewa untuk tanggal ini.' : 'Stok katalog mencukupi hari ini.';
  } else if (linked.length) {
    availability = 'partial';
    availability_hint = 'Sebagian alat tertaut katalog. Konfirmasi kelengkapan via WhatsApp.';
  }

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    capacity: p.capacity,
    item_count: p.item_count,
    normal_price: p.normal_price,
    package_price: p.package_price,
    savings: Math.max(0, p.normal_price - p.package_price),
    duration_label: p.duration_label || '2H1M',
    description: p.description,
    items,
    availability,
    availability_hint,
  };
}

module.exports = { listPackages };
