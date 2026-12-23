/* Chrome bersama untuk halaman paket, sewa grup, dan panduan. */
(function () {
  const { api, cleanPhoneDigits } = window.RK;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const state = { info: { whatsapp: '6282298991370', phone: '0822-9899-1370', business_name: 'Shichi Adventure' } };

  function cleanHandle(val) {
    return String(val || '').trim().replace(/^@+/, '');
  }

  async function loadInfo() {
    try {
      state.info = await api('/info');
    } catch {}
    const info = state.info;
    $$('[data-info]').forEach((el) => {
      if (info[el.dataset.info]) el.textContent = info[el.dataset.info];
    });
    const waNum = cleanPhoneDigits(info.whatsapp || info.phone);
    const wa = `https://wa.me/${waNum}`;
    $$('[data-wa]').forEach((el) => {
      el.href = wa;
    });
    const ig = cleanHandle(info.instagram);
    $$('[data-ig]').forEach((el) => {
      if (!ig) { el.classList.add('hidden'); return; }
      el.href = `https://instagram.com/${ig}`;
      el.textContent = 'Instagram @' + ig;
      el.classList.remove('hidden');
    });
    const tt = cleanHandle(info.tiktok);
    $$('[data-tiktok]').forEach((el) => {
      if (!tt) { el.classList.add('hidden'); return; }
      el.href = `https://www.tiktok.com/@${tt}`;
      el.textContent = 'TikTok @' + tt;
      el.classList.remove('hidden');
    });
    return info;
  }

  $('#menuToggle')?.addEventListener('click', () => $('#navLinks')?.classList.toggle('open'));
  $$('#navLinks a').forEach((a) => a.addEventListener('click', () => $('#navLinks')?.classList.remove('open')));
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  window.SITE = { state, loadInfo, $, $$ };
  loadInfo();
})();
