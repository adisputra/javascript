// Teman Belajar — skrip umum: menu HP, hitung mundur, harga promo, formulir contoh gratis.
(function () {
  'use strict';
  var TB = window.TB || {};
  var rupiah = function (n) { return 'Rp' + Number(n).toLocaleString('id-ID'); };
  var HARI = 864e5;

  // Menu HP
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var buka = menu.classList.toggle('buka');
      btn.setAttribute('aria-expanded', String(buka));
    });
  }

  // Hitung mundur ke hari ujian
  document.querySelectorAll('[data-countdown]').forEach(function (el) {
    var target = new Date(el.getAttribute('data-countdown')).getTime();
    var JST = 9 * 3600 * 1000; // hitung per tanggal kalender Jepang, bukan per 24 jam
    var sisa = Math.floor((target + JST) / HARI) - Math.floor((Date.now() + JST) / HARI);
    var angka = el.querySelector('[data-hari]');
    if (!angka) return;
    if (sisa > 0) angka.textContent = sisa;
    else { angka.textContent = '✓'; el.querySelector('.hitung-label').firstChild.textContent = 'Terima kasih sudah berjuang di '; }
  });

  // Harga promo (otomatis kembali normal setelah tanggal berakhir)
  document.querySelectorAll('[data-promo-harga]').forEach(function (el) {
    var akhir = new Date(el.getAttribute('data-promo-berakhir')).getTime();
    if (Date.now() > akhir) return;
    var promo = Number(el.getAttribute('data-promo-harga'));
    var normal = Number(el.getAttribute('data-harga-normal'));
    var coret = el.querySelector('s');
    var nilaiCoret = Number(coret.textContent.replace(/\D/g, ''));
    el.querySelector('[data-harga]').textContent = rupiah(promo);
    el.querySelector('[data-hemat]').textContent = 'Hemat ' + rupiah(nilaiCoret - promo);
    var info = el.parentElement.querySelector('[data-promo-info]');
    if (info) {
      var sisa = Math.ceil((akhir - Date.now()) / HARI);
      var tgl = new Date(akhir).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', timeZone: 'Asia/Tokyo' });
      info.textContent = 'Promo peluncuran sampai ' + tgl + ' (' + sisa + ' hari lagi). Setelah itu ' + rupiah(normal) + '.';
      info.hidden = false;
    }
  });

  // Formulir Paket Contoh Gratis
  var PDF = '/unduh/paket-contoh-gratis-teman-belajar.pdf';
  function tampil(form, html, galat) {
    var out = form.querySelector('.form-hasil');
    out.innerHTML = html;
    out.hidden = false;
    out.classList.toggle('galat', !!galat);
  }
  function berhasil(form) {
    tampil(form, '<strong>Terima kasih!</strong> Unduh di sini: <a href="' + PDF + '" download>Paket Contoh Gratis (PDF)</a>. Selamat belajar, teman.');
    try { localStorage.setItem('tb-contoh', '1'); } catch (e) {}
    var a = document.createElement('a');
    a.href = PDF; a.download = ''; document.body.appendChild(a); a.click(); a.remove();
  }
  document.querySelectorAll('.form-contoh').forEach(function (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var data = {
        nama: form.nama.value.trim(),
        kontak: form.kontak.value.trim(),
        situs: form.situs.value,
        sumber: form.getAttribute('data-sumber') || '',
        halaman: location.pathname,
      };
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.kontak) || data.kontak.replace(/\D/g, '').length >= 9;
      if (!ok) { tampil(form, 'Tulis email atau nomor WhatsApp yang bisa dihubungi, ya.', true); form.kontak.focus(); return; }
      var tombol = form.querySelector('button');
      tombol.disabled = true;
      fetch('/api/contoh', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) {
          if (r.ok) return berhasil(form);
          if (r.status === 400) return r.json().then(function (j) { tampil(form, j.pesan || 'Data belum lengkap.', true); });
          berhasil(form); // server sedang bermasalah: jangan halangi orang belajar
        })
        .catch(function () { berhasil(form); })
        .finally(function () { tombol.disabled = false; });
    });
  });
})();
