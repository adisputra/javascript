// Mesin kuis: mode "harian" (3 soal berganti tiap hari, jam Jepang) dan "latihan" (semua soal contoh).
(function () {
  'use strict';
  var root = document.getElementById('kuis');
  if (!root) return;
  var mode = root.getAttribute('data-mode');
  var PER_HARI = 3;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  // Tanggal hari ini menurut waktu Jepang (YYYY-MM-DD) dan nomor hari sejak 1970.
  function hariJST() {
    var t = new Date(Date.now() + 9 * 3600e3);
    var iso = t.toISOString().slice(0, 10);
    return { iso: iso, no: Math.floor(t.getTime() / 864e5) };
  }
  function simpan(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ambil(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }

  fetch(root.getAttribute('data-src'))
    .then(function (r) { return r.json(); })
    .then(mulai)
    .catch(function () { root.innerHTML = '<p>Soal gagal dimuat. Periksa koneksi lalu muat ulang halaman.</p>'; });

  function mulai(semua) {
    var daftar = semua, hari = hariJST(), kunci = null;
    if (mode === 'harian') {
      var putaran = Math.floor(semua.length / PER_HARI);
      var awal = (hari.no % putaran) * PER_HARI;
      daftar = semua.slice(awal, awal + PER_HARI);
      kunci = 'tb-kuis-' + hari.iso;
    }
    var jawabanTersimpan = (kunci && ambil(kunci)) || {};
    var benar = 0, dijawab = 0;

    var html = '';
    if (mode === 'harian') {
      var tgl = new Date(hari.iso + 'T00:00:00+09:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Tokyo' });
      var runtun = (ambil('tb-runtun') || {}).n || 0;
      html += '<div class="kuis-info"><span>Kuis ' + esc(tgl) + '</span><span data-runtun>' + (runtun ? '🔥 ' + runtun + ' hari berturut-turut' : '') + '</span></div>';
    }
    daftar.forEach(function (s, i) {
      html += '<article class="soal" data-i="' + i + '">' +
        '<div class="soal-kepala"><span>Soal ' + (i + 1) + ' dari ' + daftar.length + '</span><span lang="ja">' + esc(s.bidang) + '</span></div>' +
        '<p class="soal-teks" lang="ja">' + esc(s.soal) + '</p>' +
        (s.arti ? '<details class="soal-arti"><summary>Lihat arti soal</summary>' + esc(s.arti) + '</details>' : '') +
        '<ol class="pilihan">' + s.pilihan.map(function (p, j) {
          return '<li><button type="button" data-j="' + j + '"><span class="no">' + (j + 1) + '</span><span lang="ja">' + esc(p) + '</span></button></li>';
        }).join('') + '</ol><div class="bahas" hidden></div></article>';
    });
    html += '<div id="skor" hidden></div>';
    root.innerHTML = html;

    root.querySelectorAll('.soal').forEach(function (el) {
      var i = Number(el.getAttribute('data-i'));
      el.querySelectorAll('.pilihan button').forEach(function (b) {
        b.addEventListener('click', function () { jawab(el, i, Number(b.getAttribute('data-j')), true); });
      });
      if (jawabanTersimpan[i] !== undefined) jawab(el, i, jawabanTersimpan[i], false);
    });

    function jawab(el, i, j, baru) {
      var s = daftar[i];
      if (el.classList.contains('selesai')) return;
      el.classList.add('selesai');
      var tombol = el.querySelectorAll('.pilihan button');
      tombol.forEach(function (b) { b.disabled = true; });
      tombol[s.jawaban].classList.add('benar');
      var ok = j === s.jawaban;
      if (!ok) tombol[j].classList.add('salah');
      var bahas = el.querySelector('.bahas');
      bahas.innerHTML = '<p><strong class="' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Benar!' : 'Belum tepat.') + '</strong> Jawaban: <strong>' + (s.jawaban + 1) + '</strong>.</p><p>' + esc(s.bahas) + '</p>';
      bahas.hidden = false;
      dijawab++; if (ok) benar++;
      if (kunci) { jawabanTersimpan[i] = j; simpan(kunci, jawabanTersimpan); }
      if (dijawab === daftar.length) selesai(baru);
    }

    function selesai(baru) {
      if (mode === 'harian' && baru) {
        var r = ambil('tb-runtun') || {};
        var kemarin = new Date(new Date(hari.iso).getTime() - 864e5).toISOString().slice(0, 10);
        if (r.terakhir !== hari.iso) {
          r.n = r.terakhir === kemarin ? (r.n || 0) + 1 : 1;
          r.terakhir = hari.iso;
          simpan('tb-runtun', r);
        }
        var label = root.querySelector('[data-runtun]');
        if (label) label.textContent = '🔥 ' + r.n + ' hari berturut-turut';
      }
      var skor = document.getElementById('skor');
      var pesan;
      var persen = benar / daftar.length;
      if (mode === 'harian') {
        pesan = persen === 1 ? 'Sempurna! Kembali besok untuk 3 soal baru.' : 'Bagus sudah mencoba. Baca lagi pembahasannya, lalu kembali besok untuk 3 soal baru.';
      } else {
        pesan = persen >= 0.8 ? 'Bagus, pertahankan! Lanjutkan ke bab berikutnya.' : persen >= 0.6 ? 'Hampir. Ulangi materi bab ini, lalu coba lagi.' : 'Mulai dulu dari ringkasan materinya, lalu kerjakan ulang.';
      }
      skor.innerHTML = '<div class="skor"><p>Skor kamu</p><p class="angka">' + benar + ' / ' + daftar.length + '</p><h2>' + esc(pesan) + '</h2>' +
        '<div class="aksi" style="justify-content:center">' +
        (mode === 'harian' ? '<a class="btn btn-oranye" href="/latihan/">Latihan 10 soal lagi</a>' : '<button class="btn btn-oranye" type="button" data-ulang>Ulangi latihan</button>') +
        '<a class="btn btn-garis" style="background:#fff" href="/materi/">Baca materi</a></div></div>';
      skor.hidden = false;
      var ulang = skor.querySelector('[data-ulang]');
      if (ulang) ulang.addEventListener('click', function () { mulai(semua); window.scrollTo(0, root.offsetTop - 80); });
    }
  }
})();
