/* Halaman paket sewa 2H1M */
(function () {
  const { api, rupiah, esc, todayStr, addDays, fmtDate, toast, openWhatsApp } = window.RK;
  const { $, $$, state } = window.SITE;

  const els = {
    start: $('#pkgStart'),
    end: $('#pkgEnd'),
    grid: $('#pkgGrid'),
  };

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

  function badge(pkg) {
    if (pkg.availability === 'ready') return '<span class="badge ok">Stok katalog siap</span>';
    if (pkg.availability === 'limited') return '<span class="badge warn">Stok terbatas</span>';
    if (pkg.availability === 'partial') return '<span class="badge info">Cek kelengkapan</span>';
    return '<span class="badge">Konfirmasi via WA</span>';
  }

  function render(list) {
    if (!list.length) {
      els.grid.innerHTML = '<div class="empty">Paket belum tersedia.</div>';
      return;
    }
    els.grid.innerHTML = list
      .map((p) => `<article class="card pkg-card">
        <div class="row" style="justify-content:space-between">
          <span class="badge ok">Untuk ${p.capacity} orang</span>
          ${badge(p)}
        </div>
        <h3>${esc(p.name)}</h3>
        <p class="muted small" style="margin:0">${esc(p.description || '')} • ${p.item_count} alat</p>
        <ul>${p.items.map((it) => `<li>${esc(it.name)} (${it.qty})</li>`).join('')}</ul>
        <div class="pkg-price">
          <span class="was">${rupiah(p.normal_price)}</span>
          <span class="now">${rupiah(p.package_price)}</span>
          <small class="muted">/ ${esc(p.duration_label)}</small>
        </div>
        <span class="badge warn">Hemat ${rupiah(p.savings)}</span>
        <p class="small muted" style="margin:0">${esc(p.availability_hint)}</p>
        <button class="btn btn-wa btn-block" data-book="${esc(p.slug)}">Booking Paket via WA</button>
      </article>`)
      .join('');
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
  loadPackages();
})();
