/* Halaman paket sewa 2H1M */
(function () {
  const { api, rupiah, esc, todayStr, addDays, fmtDate, openWhatsApp } = window.RK;
  const { $, $$, state } = window.SITE;

  const els = {
    start: $('#pkgStart'),
    end: $('#pkgEnd'),
    grid: $('#pkgGrid'),
  };

  let catalog = [];

  const CHECK = '<span class="chk" aria-hidden="true"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12l5 5L20 7"/></svg></span>';

  function defaultDates() {
    const start = todayStr(1);
    els.start.value = start;
    els.start.min = todayStr();
    els.end.value = addDays(start, 2);
    els.end.min = addDays(start, 1);
  }

  function dateNote() {
    if (!els.start.value || !els.end.value) return 'Tanggal opsional. Harga paket berlaku per 2H1M.';
    return `Tanggal dipilih: ${fmtDate(els.start.value)} – ${fmtDate(els.end.value)}. Harga paket tetap per 2H1M.`;
  }

  function fallbackFor(name) {
    const n = String(name || '').toLowerCase();
    if (/sleeping/.test(n)) return '/img/sleepingbag.svg';
    if (/matras/.test(n)) return '/img/matras.svg';
    if (/carrier/.test(n)) return '/img/carrier.svg';
    if (/kompor|nesting|cooking|gas/.test(n)) return '/img/kompor.svg';
    if (/lampu|headlamp/.test(n)) return '/img/lampu.svg';
    if (/kursi|meja|mug|gelas/.test(n)) return '/img/kursi.svg';
    return '/img/tenda.svg';
  }

  function imageFor(item) {
    const eq = catalog.find((e) => Number(e.id) === Number(item && item.equipment_id));
    const url = eq && eq.image_url ? String(eq.image_url).trim() : '';
    return url || fallbackFor(item && item.name);
  }

  function imgTag(item, cls) {
    const src = imageFor(item);
    const fallback = fallbackFor(item && item.name);
    return `<img class="${cls}" src="${esc(src)}" alt="" data-fallback="${esc(fallback)}" />`;
  }

  function visualBlock(pkg) {
    const items = pkg.items || [];
    const tent = items.find((it) => /tenda/i.test(it.name)) || items[0] || { name: 'Tenda' };
    const rest = items.filter((it) => it !== tent).slice(0, 2);
    while (rest.length < 2) rest.push(tent);
    return `<div class="pkg-visual">
      ${imgTag(tent, 'pkg-visual-main')}
      <div class="pkg-visual-side">${rest.map((it) => imgTag(it, '')).join('')}</div>
    </div>`;
  }

  function availabilityBadge(pkg) {
    if (pkg.availability === 'ready') return '<span class="badge ok">Tersedia</span>';
    if (pkg.availability === 'limited') return '<span class="badge warn">Stok terbatas</span>';
    return '<span class="badge info">Konfirmasi WA</span>';
  }

  async function loadCatalog() {
    try {
      catalog = await api('/equipment');
    } catch {
      catalog = [];
    }
  }

  async function loadPackages() {
    const qs = new URLSearchParams();
    if (els.start.value && els.end.value && els.end.value > els.start.value) {
      qs.set('start', els.start.value);
      qs.set('end', els.end.value);
    }
    $('#pkgDateNote').textContent = dateNote();
    try {
      const list = await api('/packages' + (qs.toString() ? '?' + qs : ''));
      render(list);
    } catch (e) {
      els.grid.innerHTML = `<div class="empty">${esc(e.message)}</div>`;
    }
  }

  function bindImages(root) {
    $$('img', root).forEach((img) => {
      img.addEventListener('error', () => {
        const fallback = img.dataset.fallback || '/img/tenda.svg';
        if (img.getAttribute('src') !== fallback) img.src = fallback;
      });
    });
  }

  function render(list) {
    if (!list.length) {
      els.grid.innerHTML = '<div class="empty">Paket belum tersedia.</div>';
      return;
    }
    const maxItems = Math.max(...list.map((p) => Number(p.item_count) || 0));
    els.grid.innerHTML = list
      .map((p) => {
        const twoCol = (p.items || []).length > 6 ? ' two-col' : '';
        const lengkap = Number(p.item_count) === maxItems ? '<span class="badge">Terlengkap</span>' : '';
        return `<article class="card pkg-card">
        ${visualBlock(p)}
        <div class="pkg-body">
          <div class="pkg-meta">
            <span class="badge ok">Untuk ${esc(p.capacity)} orang</span>
            ${lengkap}
            <span class="badge">${esc(p.item_count)} alat</span>
          </div>
          <h3>${esc(p.name)}</h3>
          <p class="pkg-desc">${esc(p.description || '')}</p>
          <ul class="pkg-check${twoCol}">${(p.items || []).map((it) => `<li>${CHECK}<span>${esc(it.name)} (${esc(it.qty)})</span></li>`).join('')}</ul>
          <div class="pkg-price">
            <span class="was">${rupiah(p.normal_price)}</span>
            <span class="now">${rupiah(p.package_price)}</span>
            <span class="dur">/${esc(p.duration_label)}</span>
          </div>
          <span class="badge warn pkg-save">Hemat ${rupiah(p.savings)}</span>
          <div class="pkg-avail">
            ${availabilityBadge(p)}
            <p class="small muted hint">${esc(p.availability_hint)}</p>
          </div>
          <button class="btn btn-block pkg-cta" data-book="${esc(p.slug)}">Booking Paket via WA</button>
        </div>
      </article>`;
      })
      .join('');
    bindImages(els.grid);
    $$('[data-book]', els.grid).forEach((btn) => {
      btn.onclick = () => book(list.find((p) => p.slug === btn.dataset.book));
    });
  }

  function book(pkg) {
    if (!pkg) return;
    const biz = state.info.business_name || 'Shichi Adventure';
    const dates = els.start.value && els.end.value
      ? `${fmtDate(els.start.value)} – ${fmtDate(els.end.value)}`
      : 'menyusul (mohon info tanggal ambil & kembali)';
    const msg = [
      `Halo ${biz}, saya mau booking paket sewa:`,
      '',
      `📦 Paket: ${pkg.name}`,
      `👥 Untuk ${pkg.capacity} orang • ${pkg.item_count} alat`,
      `📅 Tanggal: ${dates}`,
      `⏱️ Durasi paket: ${pkg.duration_label}`,
      `💰 Harga paket: ${rupiah(pkg.package_price)} / ${pkg.duration_label}`,
      '',
      'Isi paket:',
      ...pkg.items.map((it) => `• ${it.name} × ${it.qty}`),
      '',
      'Mohon konfirmasi ketersediaan & cara DP ya. Terima kasih!',
    ].join('\n');
    openWhatsApp(state.info.whatsapp || state.info.phone, msg, '/paket', 'booking_paket');
  }

  $('#pkgDates')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (els.end.value <= els.start.value) els.end.value = addDays(els.start.value, 1);
    loadPackages();
  });
  els.start?.addEventListener('change', () => {
    els.end.min = addDays(els.start.value, 1);
    if (els.end.value <= els.start.value) els.end.value = addDays(els.start.value, 2);
  });

  defaultDates();
  loadCatalog().finally(loadPackages);
})();
