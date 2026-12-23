/* Utilitas bersama untuk halaman pelanggan & admin. */
(function () {
  const TOKEN_KEY = window.TOKEN_KEY || 'rk_token';

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} },
  };

  async function api(path, { method = 'GET', body, form } = {}) {
    const headers = {};
    const token = store.get(TOKEN_KEY);
    if (token) headers.Authorization = 'Bearer ' + token;
    let payload;
    if (form) payload = form;
    else if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      payload = JSON.stringify(body);
    }
    const res = await fetch('/api' + path, { method, headers, body: payload });
    let data = null;
    try { data = await res.json(); } catch {}
    if (!res.ok) {
      const err = new Error((data && data.error) || 'Terjadi kesalahan (' + res.status + ')');
      err.status = res.status;
      throw err;
    }
    return data;
  }

  const rupiah = (n) => 'Rp' + Number(n || 0).toLocaleString('id-ID');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function todayStr(offset = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    const off = d.getTimezoneOffset() * 60000;
    return new Date(d - off).toISOString().slice(0, 10);
  }
  function addDays(s, n) {
    const d = new Date(s + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function daysBetween(a, b) {
    return Math.max(1, Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000));
  }
  const fmtDate = (s) => {
    if (!s) return '-';
    const d = new Date(String(s).slice(0, 10) + 'T00:00:00');
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };
  const fmtDateTime = (s) => (s ? fmtDate(s) + ' ' + String(s).slice(11, 16) : '-');

  let toastTimer;
  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return alert(msg);
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  const STATUS_LABEL = {
    menunggu: 'Menunggu konfirmasi',
    dikonfirmasi: 'Dikonfirmasi',
    diambil: 'Sedang disewa',
    dikembalikan: 'Selesai',
    dibatalkan: 'Dibatalkan',
  };
  const PAY_LABEL = { lunas: 'Lunas', dp: 'DP / sebagian', belum: 'Belum bayar', batal: '-' };

  const ATTR_KEY = 'rk_attr';
  const ATTR_TTL_MS = 7 * 24 * 60 * 60 * 1000;

  function clipAttr(v, max = 80) {
    return String(v || '').trim().slice(0, max);
  }

  function readAttr() {
    try {
      const raw = store.get(ATTR_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || !data.expires || data.expires < Date.now()) {
        store.set(ATTR_KEY, null);
        return null;
      }
      return data;
    } catch {
      return null;
    }
  }

  function writeAttr(data) {
    store.set(ATTR_KEY, JSON.stringify({ ...data, expires: Date.now() + ATTR_TTL_MS }));
  }

  function referrerHost() {
    try {
      if (!document.referrer) return '';
      const host = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (!host || host === location.hostname) return '';
      return host.slice(0, 80);
    } catch {
      return '';
    }
  }

  /** Tangkap UTM/ref dari URL, simpan 7 hari. Default: direct atau host perujuk eksternal. */
  function captureAttribution() {
    const params = new URLSearchParams(location.search);
    const utmSource = clipAttr(params.get('utm_source'));
    const utmMedium = clipAttr(params.get('utm_medium'));
    const utmCampaign = clipAttr(params.get('utm_campaign'));
    const ref = clipAttr(params.get('ref'));
    if (utmSource || utmMedium || utmCampaign || ref) {
      const data = {
        source: utmSource || ref || 'direct',
        medium: utmMedium,
        campaign: utmCampaign,
      };
      writeAttr(data);
      return data;
    }
    const existing = readAttr();
    if (existing) return existing;
    const data = { source: referrerHost() || 'direct', medium: '', campaign: '' };
    writeAttr(data);
    return data;
  }

  function getAttribution() {
    return readAttr() || captureAttribution();
  }

  function sourceTagLine() {
    const src = (getAttribution().source || 'direct').trim();
    return src ? `Sumber: ${src}` : '';
  }

  function appendSourceTag(message) {
    const tag = sourceTagLine();
    const text = String(message || '').trim();
    if (!tag) return text;
    if (text.includes(tag)) return text;
    return text + '\n\n' + tag;
  }

  function trackWaClick(page, action) {
    const attr = getAttribution();
    const payload = JSON.stringify({
      source: attr.source || 'direct',
      medium: attr.medium || '',
      campaign: attr.campaign || '',
      page: page || location.pathname || '/',
      action: action || 'whatsapp',
    });
    try {
      if (navigator.sendBeacon) {
        const ok = navigator.sendBeacon('/api/events', new Blob([payload], { type: 'application/json' }));
        if (ok) return;
      }
    } catch {}
    try {
      fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    } catch {}
  }

  function cleanPhoneDigits(val) {
    const d = String(val || '').replace(/\D+/g, '');
    if (!d) return '6282298991370';
    return d.startsWith('0') ? '62' + d.slice(1) : d;
  }

  function waUrl(phone, message) {
    return `https://wa.me/${cleanPhoneDigits(phone)}?text=${encodeURIComponent(appendSourceTag(message))}`;
  }

  function openWhatsApp(phone, message, page, action) {
    trackWaClick(page, action);
    window.open(waUrl(phone, message), '_blank', 'noopener');
  }

  captureAttribution();

  window.RK = {
    api, store, TOKEN_KEY, rupiah, esc, todayStr, addDays, daysBetween, fmtDate, fmtDateTime, toast,
    STATUS_LABEL, PAY_LABEL, captureAttribution, getAttribution, sourceTagLine, appendSourceTag,
    trackWaClick, cleanPhoneDigits, waUrl, openWhatsApp,
  };
})();
