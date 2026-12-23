/* CTA WhatsApp di halaman panduan camping */
(function () {
  const { openWhatsApp } = window.RK;
  const { state } = window.SITE;
  document.querySelectorAll('[data-panduan-wa]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const biz = state.info.business_name || 'Shichi Adventure';
      const msg = `Halo ${biz}, saya sudah baca panduan camping dan mau tanya sewa alat untuk trip di sekitar Cicurug / Gunung Salak.`;
      openWhatsApp(state.info.whatsapp || state.info.phone, msg, '/panduan-camping', 'tanya_panduan');
    });
  });
})();
