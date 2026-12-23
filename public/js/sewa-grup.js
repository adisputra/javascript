/* Halaman sewa grup & estimator katalog */
(function () {
  const { api, rupiah, esc, todayStr, addDays, daysBetween, fmtDate, openWhatsApp } = window.RK;
  const { $, $$, state } = window.SITE;

  const form = {
    people: $('#grpPeople'),
    start: $('#grpStart'),
    end: $('#grpEnd'),
    larger: $('#grpLarger'),
    chairs: $('#grpChairs'),
    lamps: $('#grpLamps'),
  };

  let equipment = [];
  let lastEstimate = null;

  function tentCapacity(item) {
    const m = String(item.name).match(/(\d+)\s*(orang|org|pax)/i) || String(item.name).match(/kap\.?\s*(\d+)/i);
    return m ? Math.max(1, Number(m[1])) : 4;
  }

  function hay(e) {
    return `${e.name} ${e.category}`;
  }
  function isTent(e) {
    if (/lampu|headlamp|flysheet|pasak|tali/i.test(e.name)) return false;
    return /tenda/i.test(e.category) || /^tenda\b/i.test(e.name);
  }
  function isBag(e) {
    return /sleeping/i.test(hay(e));
  }
  function isMat(e) {
    return /matras/i.test(hay(e));
  }
  function isChair(e) {
    return /kursi/i.test(hay(e));
  }
  function isLamp(e) {
    return /lampu|headlamp|penerangan/i.test(hay(e));
  }

  function sumStock(list, field = 'stock_total') {
    return list.reduce((s, e) => s + Number(e[field] || 0), 0);
  }

  function renderCapacity() {
    const tents = equipment.filter(isTent);
    const bags = equipment.filter(isBag);
    const mats = equipment.filter(isMat);
    $('#capTents').textContent = sumStock(tents);
    $('#capBags').textContent = sumStock(bags);
    $('#capMats').textContent = sumStock(mats);
    $('#capUnits').textContent = sumStock(equipment);
    $('#capTypes').textContent = equipment.length;
  }

  function allocate(pool, need, largerFirst, byCapacity) {
    const sorted = [...pool].sort((a, b) => {
      if (!byCapacity) return b.available - a.available;
      return largerFirst ? tentCapacity(b) - tentCapacity(a) : tentCapacity(a) - tentCapacity(b);
    });
    const lines = [];
    let remaining = need;
    for (const item of sorted) {
      if (remaining <= 0) break;
      const cap = byCapacity ? tentCapacity(item) : 1;
      const want = byCapacity ? Math.ceil(remaining / cap) : remaining;
      const qty = Math.min(want, item.available);
      if (qty <= 0) continue;
      lines.push({ item, qty, cap });
      remaining -= byCapacity ? qty * cap : qty;
    }
    return { lines, remaining: Math.max(0, remaining) };
  }

  function estimate() {
    const people = Math.max(1, Math.min(500, Math.floor(Number(form.people.value) || 1)));
    form.people.value = people;
    let start = form.start.value || todayStr(1);
    let end = form.end.value || addDays(start, 2);
    if (end <= start) end = addDays(start, 1);
    form.start.value = start;
    form.end.value = end;
    const days = daysBetween(start, end);
    const largerFirst = !!form.larger.checked;

    const tents = allocate(equipment.filter(isTent), people, largerFirst, true);
    const bags = allocate(equipment.filter(isBag), people, false, false);
    const mats = allocate(equipment.filter(isMat), people, false, false);
    const extras = [];
    if (form.chairs.checked) extras.push({ label: 'Kursi lipat', ...allocate(equipment.filter(isChair), Math.ceil(people / 2), false, false) });
    if (form.lamps.checked) extras.push({ label: 'Lampu', ...allocate(equipment.filter(isLamp), Math.ceil(people / 4), false, false) });

    const groups = [
      { label: 'Tenda', ...tents },
      { label: 'Sleeping bag', ...bags },
      { label: 'Matras', ...mats },
      ...extras,
    ];

    let total = 0;
    const lines = [];
    const shortages = [];
    for (const g of groups) {
      for (const line of g.lines) {
        const sub = line.item.price_per_day * line.qty * days;
        total += sub;
        lines.push({ ...line, sub, group: g.label });
      }
      if (g.remaining > 0) shortages.push(`${g.label} kurang ${g.remaining}`);
    }

    lastEstimate = { people, start, end, days, lines, total, shortages, largerFirst, chairs: form.chairs.checked, lamps: form.lamps.checked };
    const daysPreview = $('#grpDaysPreview');
    if (daysPreview) daysPreview.value = `${days} hari`;
    $$('[data-preset]').forEach((btn) => btn.classList.toggle('active', Number(btn.dataset.preset) === people));
    renderEstimate();
  }

  function renderEstimate() {
    const box = $('#estResult');
    if (!lastEstimate) { box.innerHTML = ''; return; }
    const e = lastEstimate;
    box.innerHTML = `
      <aside class="card est-card est-result">
        <div class="row" style="justify-content:space-between">
          <h3>Estimasi untuk ${e.people} orang</h3>
          <span class="badge info">${e.days} hari</span>
        </div>
        <p class="small muted">${fmtDate(e.start)} – ${fmtDate(e.end)} • dihitung dari harga katalog per hari.</p>
        ${e.lines.length ? `<div class="est-lines">${e.lines.map((l) => `<div class="est-line"><span>${esc(l.item.name)} × ${l.qty}</span><b>${rupiah(l.sub)}</b></div>`).join('')}</div>` : '<p>Belum ada alat yang cocok di katalog.</p>'}
        <div class="summary"><div class="total"><span>Estimasi total</span><span>${rupiah(e.total)}</span></div></div>
        ${e.shortages.length ? `<div class="alert err" style="margin-top:12px">Stok katalog belum cukup: ${esc(e.shortages.join(', '))}. Admin bisa bantu kombinasi lain via WhatsApp.</div>` : '<div class="alert ok" style="margin-top:12px">Stok katalog mencukupi untuk kombinasi ini.</div>'}
        <button class="btn btn-block" id="grpWaBtn" type="button">Minta Penawaran via WA</button>
      </aside>`;
    $('#grpWaBtn').onclick = sendWa;
  }

  function sendWa() {
    if (!lastEstimate) estimate();
    const e = lastEstimate;
    const biz = state.info.business_name || 'Shichi Adventure';
    const msg = [
      `Halo ${biz}, saya minta penawaran sewa grup/event:`,
      '',
      `👥 Jumlah peserta: ${e.people} orang`,
      `📅 Tanggal: ${fmtDate(e.start)} – ${fmtDate(e.end)} (${e.days} hari)`,
      `⛺ Prioritas tenda besar: ${e.largerFirst ? 'ya' : 'tidak'}`,
      `🪑 Kursi tambahan: ${e.chairs ? 'ya' : 'tidak'}`,
      `💡 Lampu tambahan: ${e.lamps ? 'ya' : 'tidak'}`,
      '',
      'Perkiraan alat:',
      ...(e.lines.length ? e.lines.map((l) => `• ${l.item.name} × ${l.qty}`) : ['• (katalog belum memuat kombinasi lengkap)']),
      '',
      `💰 Estimasi katalog: ${rupiah(e.total)}`,
      e.shortages.length ? `⚠️ Catatan stok: ${e.shortages.join(', ')}` : '',
      '',
      'Mohon penawaran resmi untuk LDKS / makrab / gathering. Terima kasih!',
    ].filter(Boolean).join('\n');
    openWhatsApp(state.info.whatsapp || state.info.phone, msg, '/sewa-grup', 'penawaran_grup');
  }

  async function loadEquipment() {
    const qs = new URLSearchParams();
    if (form.start.value && form.end.value) {
      qs.set('start', form.start.value);
      qs.set('end', form.end.value);
    }
    equipment = await api('/equipment' + (qs.toString() ? '?' + qs : ''));
    renderCapacity();
    estimate();
  }

  $$('[data-preset]').forEach((btn) => {
    btn.onclick = () => {
      form.people.value = btn.dataset.preset;
      estimate();
    };
  });
  form.people?.addEventListener('input', () => {
    const people = Math.floor(Number(form.people.value) || 0);
    $$('[data-preset]').forEach((btn) => btn.classList.toggle('active', Number(btn.dataset.preset) === people));
  });
  $('#grpForm').addEventListener('input', () => {
    if (form.end.value <= form.start.value) form.end.value = addDays(form.start.value, 1);
    loadEquipment().catch((err) => { $('#estResult').innerHTML = `<div class="alert err">${esc(err.message)}</div>`; });
  });
  $('#grpWaTop')?.addEventListener('click', sendWa);

  form.start.value = todayStr(1);
  form.start.min = todayStr();
  form.end.value = addDays(form.start.value, 2);
  form.end.min = addDays(form.start.value, 1);
  form.people.value = 20;
  form.larger.checked = true;
  loadEquipment().catch((err) => {
    $('#estResult').innerHTML = `<div class="alert err">${esc(err.message)}</div>`;
  });
})();
