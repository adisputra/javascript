// Pencarian & filter glosarium kotoba (semua istilah sudah ada di halaman; skrip ini hanya menyaring).
(function () {
  'use strict';
  var q = document.getElementById('q');
  var f = document.getElementById('f-bidang');
  var jumlah = document.getElementById('jumlah');
  var bagian = Array.prototype.slice.call(document.querySelectorAll('.bidang-kotoba'));
  var total = document.querySelectorAll('.daftar-kotoba li').length;
  // Hiragana & katakana disamakan supaya "えんげ" juga menemukan istilah berkatakana.
  var norm = function (s) {
    return s.toLowerCase().trim().replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); });
  };
  function saring() {
    var kata = norm(q.value);
    var bid = f.value;
    var n = 0;
    bagian.forEach(function (b) {
      var cocokBidang = !bid || b.getAttribute('data-bidang') === bid;
      var ada = 0;
      b.querySelectorAll('li').forEach(function (li) {
        var tampil = cocokBidang && (!kata || norm(li.getAttribute('data-cari')).indexOf(kata) !== -1);
        li.hidden = !tampil;
        if (tampil) ada++;
      });
      b.hidden = ada === 0;
      n += ada;
    });
    jumlah.textContent = (kata || bid) ? n + ' dari ' + total + ' istilah' + (n === 0 ? ' — coba kata lain, atau cari dengan arti Indonesia.' : '') : total + ' istilah';
  }
  var params = new URLSearchParams(location.search);
  if (params.get('q')) q.value = params.get('q');
  q.addEventListener('input', saring);
  f.addEventListener('change', saring);
  saring();
})();
