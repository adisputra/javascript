// Artikel materi. Isi ditulis ulang dari Ringkasan Materi Bab 1 (bagian yang sudah dibagikan gratis
// di Paket Contoh Gratis) dan dari Cheat Sheet bagian 0 / dokumen strategi (fakta ujian).
// Data dan aturan per November 2026 — cek pengumuman resmi 厚生労働省 sebelum ujian.

// 13 bidang ujian (Part A, B, C).
const bidang = [
  { jp: '人間の尊厳と自立', id: 'Martabat & kemandirian', part: 'A' },
  { jp: '人間関係とコミュニケーション', id: 'Hubungan manusia & komunikasi', part: 'A' },
  { jp: '社会の理解', id: 'Pemahaman masyarakat', part: 'A' },
  { jp: '介護の基本', id: 'Dasar-dasar kaigo', part: 'A' },
  { jp: 'コミュニケーション技術', id: 'Teknik komunikasi', part: 'A' },
  { jp: '生活支援技術', id: 'Teknik bantuan hidup', part: 'A' },
  { jp: 'こころとからだのしくみ', id: 'Mekanisme pikiran & tubuh', part: 'B' },
  { jp: '発達と老化の理解', id: 'Perkembangan & penuaan', part: 'B' },
  { jp: '認知症の理解', id: 'Pemahaman demensia', part: 'B' },
  { jp: '障害の理解', id: 'Pemahaman disabilitas', part: 'B' },
  { jp: '医療的ケア', id: 'Perawatan medis', part: 'B' },
  { jp: '介護過程', id: 'Proses kaigo', part: 'C' },
  { jp: '総合問題', id: 'Soal gabungan (kasus)', part: 'C' },
];

const artikel = [
  {
    slug: 'fakta-ujian-kaigo-fukushishi-ke-39',
    judul: 'Fakta Ujian 介護福祉士 ke-39: Tanggal, Format, dan Cara Lulus per Part',
    ringkas: '125 soal, 220 menit, sistem lulus per part A–B–C, dan apa artinya bagi peserta dari Indonesia.',
    bidang: null,
    kotoba: ['最も適切なもの', '事例', '介護福祉士'],
    isi: `
<p>Ujian nasional 介護福祉士 ke-39 diadakan hari <strong>Minggu, 31 Januari 2027</strong>. Hasilnya diumumkan <strong>23 Maret 2027</strong>. Pendaftaran sudah ditutup 2 September 2026, jadi kalau kamu sudah terdaftar, yang tersisa tinggal satu: belajar dengan terarah sampai hari H.</p>

<h2>Format ujian</h2>
<table>
<tr><th>Hal</th><th>Angka</th></tr>
<tr><td>Jumlah soal</td><td><strong>125 soal</strong>, 5 pilihan pilih 1 (五肢択一)</td></tr>
<tr><td>Waktu</td><td><strong>220 menit</strong> · kandidat EPA diberi 1,5× = 330 menit</td></tr>
<tr><td>Syarat lulus</td><td>skor sekitar 60% <em>dan</em> minimal 1 poin di semua 11 kelompok mata ujian</td></tr>
<tr><td>Garis lulus ujian ke-38</td><td>64 poin · tingkat lulus semua peserta 70,1%</td></tr>
<tr><td>Susunan part (mulai ke-38)</td><td>Part A 60 soal · Part B 45 soal · Part C 20 soal</td></tr>
</table>

<h2>Sistem lulus per part</h2>
<p>Mulai ujian ke-38, soal dibagi menjadi tiga part. Peserta yang lulus sebagian part boleh mengikuti hanya part yang belum lulus pada ujian berikutnya (part yang lulus berlaku sampai 翌々年).</p>
<ul>
<li><strong>Part A:</strong> 人間の尊厳と自立, 介護の基本, 社会の理解, 人間関係とコミュニケーション, コミュニケーション技術, 生活支援技術</li>
<li><strong>Part B:</strong> こころとからだのしくみ, 発達と老化の理解, 認知症の理解, 障害の理解, 医療的ケア</li>
<li><strong>Part C:</strong> 介護過程, 総合問題</li>
</ul>

<h2>Pola soal yang perlu kamu kenal</h2>
<ul>
<li>Sekitar 80% soal memakai kalimat <strong>「最も適切なもの」</strong> — pilih yang <em>paling</em> tepat, bukan sekadar yang benar.</li>
<li>Sekitar 40 soal per ujian adalah <strong>事例問題</strong> (soal kasus).</li>
<li>総合問題: 4 kasus × 3 soal = 12 soal.</li>
<li>Nomor jawaban 1–5 tersebar merata (±20%). Tidak ada nomor favorit, jadi jangan menebak dengan pola.</li>
<li>Bobot domain: 介護 48% · こころとからだ 30% · 人間と社会 18% · 医療的ケア 4%.</li>
</ul>

<h2>Kenapa peserta dari Indonesia perlu strategi khusus</h2>
<p>Di ujian ke-38, tingkat lulus semua peserta 70,1%, sedangkan kandidat EPA lulus 31,8% (pengulang hanya 21,4%). Selisih ini bukan soal kemampuan merawat — kamu sudah melakukannya setiap hari — melainkan soal membaca kalimat ujian berbahasa Jepang dengan cepat dan mengenal istilahnya.</p>
<p>Karena itu urutan belajar di Teman Belajar selalu sama: <strong>pahami lewat video, hafalkan istilah dan angka, kerjakan soal, lalu ulangi yang lemah.</strong></p>

<div class="catatan">Catatan: data dan aturan per November 2026. Aturan ujian bisa berubah; cek pengumuman resmi 厚生労働省 dan 社会福祉振興・試験センター. Teman Belajar bukan lembaga resmi.</div>
`,
  },
  {
    slug: 'martabat-dan-hak-asasi',
    judul: 'Martabat & Hak Asasi (人間の尊厳と人権): Normalisasi sampai Pasal 25',
    ringkas: 'Topik yang muncul 1–4 soal setiap ujian: kemandirian, normalisasi, desain universal, sejarah hak disabilitas, dan UUD Jepang.',
    bidang: '人間の尊厳と自立',
    kotoba: ['尊厳', '自立', '自己決定', 'ノーマライゼーション', 'ユニバーサルデザイン', 'バリアフリー', '生存権', '合理的配慮'],
    isi: `
<p><span class="label tinggi">Prioritas tinggi</span> Topik ini muncul 1–4 soal setiap ujian. Yang baru-baru ini keluar: ノーマライゼーション, ソーシャルインクルージョン, ナショナルミニマム, ユニバーサルデザイン, dan IL運動.</p>

<h2>Mandiri artinya memutuskan sendiri</h2>
<p><strong>自立生活</strong> (じりつせいかつ): walau dibantu, orang yang memilih dan bertindak sendiri tetap dianggap mandiri. Contoh: berpakaian 15 menit dengan bantuan lalu ikut kegiatan sosial <em>lebih mandiri</em> daripada berpakaian sendiri selama 2 jam.</p>

<h2>Istilah dan tokoh penting</h2>
<table>
<tr><th>Istilah</th><th>Inti makna</th></tr>
<tr><td>ノーマライゼーション</td><td>Mengubah <em>sistem masyarakat</em> (bukan orangnya) agar penyandang disabilitas bisa hidup biasa di komunitas sebagai warga.</td></tr>
<tr><td>バンク＝ミケルセン</td><td>Denmark. Lewat gerakan orang tua anak disabilitas intelektual, prinsip normalisasi masuk UU 1959, pertama di dunia.</td></tr>
<tr><td>ニィリエ</td><td>Swedia. Merumuskan 8 prinsip normalisasi: ritme normal harian, mingguan, tahunan; pengalaman normal sepanjang siklus hidup; kebutuhan dihormati; dan seterusnya.</td></tr>
<tr><td>ヴォルフェンスベルガー</td><td>Social role valorization: mendapat peran sosial yang bernilai.</td></tr>
<tr><td>糸賀一雄 (いとがかずお)</td><td>「この子らを世の光に」: anak disabilitas intelektual adalah subjek yang punya hak dan potensi berkembang (発達保障).</td></tr>
<tr><td>リハビリテーション</td><td>全人間的復権: memulihkan martabat, hak, dan kedudukan sebagai manusia, bukan sekadar latihan fisik.</td></tr>
<tr><td>ソーシャル・インクルージョン</td><td>Melindungi <em>semua orang</em> (bukan hanya disabilitas) dari isolasi dan eksklusi.</td></tr>
<tr><td>ナショナルミニマム</td><td>Standar hidup minimum yang dijamin negara.</td></tr>
<tr><td>アドボカシー</td><td>Menyuarakan dan membela hak pengguna layanan.</td></tr>
<tr><td>バリアフリー vs ユニバーサルデザイン</td><td>Barrier free = menghapus hambatan yang sudah ada. Universal design = sejak awal dirancang agar mudah dipakai semua orang (7 prinsip).</td></tr>
<tr><td>フランクル</td><td>3 nilai hidup: 創造価値 (mencipta), 体験価値 (mengalami), 態度価値 (sikap saat hidup terbatas).</td></tr>
<tr><td>メイヤロフ</td><td>Merawat = membantu orang lain tumbuh dan mewujudkan dirinya.</td></tr>
</table>

<h2>Sejarah gerakan hak asasi</h2>
<table>
<tr><th>Tahun</th><th>Peristiwa</th><th>Inti</th></tr>
<tr><td>1960-an</td><td>IL運動 (エド・ロバーツ)</td><td>Menuntut hak hidup mandiri; inti: pilihan dan 自己決定</td></tr>
<tr><td>1971</td><td>知的障害者の権利宣言</td><td>Hak setara sejauh mungkin</td></tr>
<tr><td>1975</td><td>障害者の権利宣言</td><td>Hak dasar sama dengan warga seusia</td></tr>
<tr><td>1981</td><td>国際障害者年</td><td>Tema 完全参加と平等</td></tr>
<tr><td>1990</td><td>ADA (Amerika)</td><td>Larangan diskriminasi; fasilitas umum wajib bisa diakses</td></tr>
<tr><td>2006</td><td>障害者の権利に関する条約</td><td>"Nothing about us without us"; 合理的配慮 pertama kali di konvensi internasional. Jepang meratifikasi Januari 2014</td></tr>
</table>
<p class="tip">Cara hafal: <strong>enam puluhan, tujuh satu, tujuh lima, delapan satu, sembilan puluh, dua ribu enam.</strong></p>

<h2>UUD Jepang dan hak dasar</h2>
<p>Diundangkan 3 November 1946, berdasar 「個人の尊厳」.</p>
<ul>
<li><strong>Pasal 11:</strong> hak asasi adalah hak abadi yang tak boleh dilanggar.</li>
<li><strong>Pasal 13:</strong> setiap warga dihormati sebagai individu; hak hidup, kebebasan, dan mengejar kebahagiaan.</li>
<li><strong>Pasal 14:</strong> semua sama di depan hukum.</li>
<li><strong>Pasal 19:</strong> kebebasan berpikir dan hati nurani.</li>
<li><strong>Pasal 24:</strong> keluarga berdasar martabat individu dan kesetaraan suami-istri.</li>
<li><strong>Pasal 25 (生存権):</strong> hak hidup minimum yang sehat dan berbudaya; negara wajib memajukan kesejahteraan sosial.</li>
</ul>
<p>Kasus terkait: 朝日訴訟 (disebut 「人間裁判」, soal standar bantuan hidup) dan 堀木訴訟 (soal larangan menerima dua tunjangan sekaligus).</p>
`,
  },
  {
    slug: 'perwalian-dan-perlindungan-hak',
    judul: 'Perwalian & Perlindungan Hak (権利擁護): 成年後見制度 vs 日常生活自立支援事業',
    ringkas: 'Dua sistem untuk orang yang kemampuan menilainya kurang — bedanya sering jadi jebakan soal.',
    bidang: '人間の尊厳と自立',
    kotoba: ['権利擁護', '成年後見制度', '後見人', '日常生活自立支援事業', '社会福祉協議会', '苦情解決'],
    isi: `
<p><span class="label sedang">Prioritas sedang</span> Intinya membedakan dua sistem perlindungan untuk orang yang kemampuan menilainya (判断能力) kurang. Topik yang baru keluar: 成年後見制度, 任意後見制度, 日常生活自立支援事業.</p>

<h2>Perbandingan dua sistem</h2>
<table>
<tr><th></th><th>成年後見制度</th><th>日常生活自立支援事業</th></tr>
<tr><td>Dasar hukum</td><td>民法 (Kementerian Kehakiman)</td><td>社会福祉法 (Kementerian Kesehatan)</td></tr>
<tr><td>Lembaga</td><td>家庭裁判所</td><td>社会福祉協議会 tingkat prefektur/kota besar</td></tr>
<tr><td>Sasaran</td><td>Kemampuan menilai kurang, dibagi 3 tingkat</td><td>Kemampuan kurang, tapi <strong>masih bisa memahami isi kontrak</strong></td></tr>
<tr><td>Cara mulai</td><td>Permohonan ke pengadilan (diri sendiri, pasangan, kerabat s.d. derajat 4, jaksa, 市町村長)</td><td>Konsultasi ke 社会福祉協議会 kota, lalu kontrak</td></tr>
<tr><td>Pendamping</td><td>後見人・保佐人・補助人・任意後見人</td><td>専門員 (susun rencana) + 生活支援員</td></tr>
<tr><td>Bantuan</td><td>財産管理 + 身上監護 (kontrak perawatan, masuk RS/fasilitas; <em>tidak</em> termasuk tindakan perawatan langsung)</td><td>Bantuan memakai layanan kesejahteraan, 日常的金銭管理, penitipan dokumen</td></tr>
<tr><td>Biaya</td><td>Dari harta yang bersangkutan</td><td>Kontrak gratis; setelah kontrak dibayar pengguna (rata-rata ±1.200 yen/kunjungan); penerima 生活保護 gratis</td></tr>
</table>

<h2>Tiga tingkat 法定後見</h2>
<p><strong>後見</strong> (kemampuan menilai hampir selalu tidak ada) → <strong>保佐</strong> (sangat kurang) → <strong>補助</strong> (kurang). 補助 butuh persetujuan yang bersangkutan.</p>
<p><strong>任意後見制度:</strong> selagi masih sehat, orang memilih sendiri calon walinya lewat kontrak berbentuk 公正証書 di kantor notaris. Berlaku setelah pengadilan menunjuk 任意後見監督人.</p>
<p>Data 2025: permohonan terbanyak adalah 後見 (29.233). Pemohon terbanyak diri sendiri (24,8%), lalu kepala daerah (23,7%). Sekitar 84% wali bukan keluarga; terbanyak 司法書士 (28%).</p>
<div class="catatan">Perubahan hukum penting: revisi 民法 diundangkan 24 Juni 2026. 後見 dan 保佐 dihapus dan disatukan menjadi 補助, bisa dipakai sesuai kebutuhan untuk jangka waktu tertentu. Berlaku paling lambat 2 tahun 6 bulan setelah diundangkan. Cek pengumuman resmi tentang penerapannya di ujian.</div>

<h2>Mekanisme keluhan</h2>
<ul>
<li><strong>Keberatan atas keputusan pemerintah (審査請求):</strong> ke 介護保険審査会, 国民健康保険審査会, atau gubernur. Batas waktu 3 bulan sejak tahu keputusannya.</li>
<li><strong>Keluhan atas layanan:</strong> 苦情解決責任者 di fasilitas, 市町村, 国民健康保険団体連合会 (layanan 介護保険), atau 運営適正化委員会 di 社会福祉協議会 prefektur.</li>
</ul>
`,
  },
  {
    slug: 'kekerasan-terhadap-lansia-dan-disabilitas',
    judul: 'Kekerasan (虐待) terhadap Lansia, Disabilitas & Anak: 5 Jenis dan Kewajiban Melapor',
    ringkas: 'Bobotnya kecil (0–2 soal), tapi langsung berhubungan dengan kerja di fasilitas: siapa pelaku, 5 jenis, ke mana melapor.',
    bidang: '人間の尊厳と自立',
    kotoba: ['虐待', '身体的虐待', '心理的虐待', '性的虐待', '経済的虐待', '介護放棄', '通報', '市町村'],
    isi: `
<p><span class="label dasar">Materi dasar</span> Pola yang sama dipakai di semua undang-undang: siapa pelakunya, 5 jenis kekerasan, ke mana wajib melapor.</p>

<h2>Dua undang-undang yang paling sering ditanya</h2>
<table>
<tr><th></th><th>高齢者虐待防止法</th><th>障害者虐待防止法</th></tr>
<tr><td>Sasaran</td><td>Usia 65+ (pengguna fasilitas disabilitas di bawah 65 juga dilindungi untuk kasus oleh staf)</td><td>Penyandang disabilitas fisik, intelektual, mental (termasuk perkembangan)</td></tr>
<tr><td>Pelaku</td><td>養護者 (keluarga/pengasuh), 養介護施設従事者等</td><td>養護者, 障害者福祉施設従事者等, 使用者 (majikan)</td></tr>
<tr><td>5 jenis</td><td>身体的 · 心理的 · 性的 · 介護等放棄 (neglect) · 経済的</td><td>身体的 · 心理的 · 性的 · 放棄・放置 · 経済的</td></tr>
<tr><td>Lapor ke</td><td>市町村</td><td>市町村 (kasus majikan: 市町村 atau 都道府県)</td></tr>
<tr><td>Lembaga</td><td>地域包括支援センター bisa diberi tugas</td><td>市町村障害者虐待防止センター, 都道府県障害者権利擁護センター</td></tr>
</table>

<h2>Kewajiban lapor (penting untuk care worker)</h2>
<ul>
<li>Staf fasilitas yang menemukan dugaan kekerasan oleh sesama staf <strong>wajib segera lapor ke 市町村</strong>.</li>
<li>Untuk kekerasan oleh keluarga lansia: wajib lapor bila nyawa atau tubuh dalam bahaya serius.</li>
<li>Melapor <strong>tidak melanggar</strong> kewajiban menjaga rahasia, dan pelapor tidak boleh dipecat atau dirugikan.</li>
<li>市町村 bisa melakukan 立入調査, minta bantuan 警察署長, mengamankan sementara (mis. ke 特別養護老人ホーム), dan 市町村長 bisa mengajukan 成年後見.</li>
</ul>

<h2>Data yang perlu diingat</h2>
<ul>
<li><strong>Lansia (tahun fiskal 2024):</strong> oleh keluarga 17.133 kasus terbukti; oleh staf fasilitas 1.220 kasus. Jenis terbanyak di keduanya: kekerasan fisik. Korban mayoritas perempuan (76% / 72%). Pelaku keluarga terbanyak: anak laki-laki (39%). Fasilitas terbanyak: 特別養護老人ホーム (29%).</li>
<li><strong>Anak (児童虐待):</strong> 223.691 kasus ditangani 児童相談所 (2024); terbanyak kekerasan psikologis (60%), dilaporkan terutama oleh polisi (52%). Siapa pun yang menemukan wajib memberi tahu (通告) 市町村, 福祉事務所, atau 児童相談所.</li>
<li><strong>DV:</strong> sekitar 128 ribu konsultasi (2024), 97% pelapor perempuan. Pusatnya 配偶者暴力相談支援センター.</li>
</ul>
<p class="tip">Tiga hal wajib ingat: mandiri artinya memutuskan sendiri · normalisasi mengubah masyarakat, bukan orangnya · menemukan kekerasan di fasilitas, wajib lapor ke 市町村.</p>
`,
  },
];

module.exports = { bidang, artikel };
