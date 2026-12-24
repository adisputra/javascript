# Video 75 · 加齢による身体機能の変化② · 内臓・免疫の変化
**Judul layar:** 加齢（かれい）による身体機能（しんたいきのう）の変化（へんか）② 内臓（ないぞう）・免疫（めんえき） Perubahan Tubuh karena Usia ②: Organ Dalam & Daya Tahan
**Prioritas:** ★★★ (label dari koordinator, Unit 22, penutup unit; relevansi detail terhadap ujian belum diverifikasi, naskah tidak menyebut "sering keluar di ujian")
**Jawaban kuis:** A (sesuai arahan koordinator; 73 = A, 74 = B, pola selang-seling)
**Panjang suara:** hitungan manual termasuk spasi dan baris baru: Bagian 1 ±942, Bagian 2 ±945 karakter (batas ≤ 1000); ukur ulang dengan `len.py` sebelum TTS.
**Perkiraan durasi:** ±150–165 dtk
**Status:** video lolos QA 24 Des (154 dtk), menunggu persetujuan Kang Adis

### Teks layar (kanji + furigana + Indonesia, tanpa romaji)
_Catatan editor: ★★★ di intro card, exam pill, label atas; label seri 加齢（かれい）による変化（へんか）②; jeda 1,5 dtk setelah pilihan B; penutup logo TB + "Teman Belajar" + kredit kecil gambar organ. Frame pertama = teks adegan 1 (sampul). Piktogram flat oranye (#E8590C / #C2410C) atau abu-abu; tanpa foto lansia, interior rumah/fasilitas nyata, atau seragam. Jangan menggambar lansia bungkuk atau lemah. Tanpa pink (kecuali warna alami gambar organ); merah hanya untuk tanda larangan kecil. Furigana pada pita/label kecil minimal ±18 px._
_Gambar organ (warna alami, sorotan dan label oranye): `public/organ/head_sagittal.png` (adegan 5a), `public/organ/digestive_full.png` (adegan 6a, sorot usus besar saja), `public/organ/bladder.png` (adegan 6c). **Jangan pakai `intestine.png` untuk 便秘**: gambarnya usus halus, sedangkan 便秘 terkait usus besar. `larynx.png` juga tidak dipakai, karena tidak menampilkan jalur makanan. Tidak ada gambar jantung/pembuluh darah, jadi poin ① memakai ikon._
_Ikon `Icon15Kind` yang dipakai (semua ada di `teman-belajar/src/unit15/Icons15.tsx`): `question` (hook, kuis), `body` (judul), `people` (perbedaan antar orang), `heart` (tekanan darah), `alert` (tekanan darah turun, salah masuk ke saluran napas), `handSign` (duduk dulu; jangan mengurangi minum), `magnifier` (amati suara; bandingkan), `clipboard` (catat buang air besar), `moon` (malam hari), `shield` (daya tahan tubuh), `thought` (lesu), `consult` (lapor), `check` (hanya di INGAT, bukan ✓ hijau)._

| Adegan | Kata pemicu di narasi | Teks layar | Ikon |
|---|---|---|---|
| 1 (hook, sampul) | "Suhunya" (awal) | 熱（ねつ）はない。でも、今日（きょう）は元気（げんき）がない。大丈夫（だいじょうぶ）？ Tidak demam, tetapi hari ini lesu. Apakah aman? | `question` |
| 2 (judul) | "karei" | 加齢（かれい）による身体機能（しんたいきのう）の変化（へんか）② 内臓（ないぞう）・免疫（めんえき） Perubahan tubuh karena usia: organ dalam & daya tahan + ★★★ + exam pill | `body` |
| 3 | "Perubahannya" | 個人差（こじんさ）がある → ふだんの様子（ようす）を知（し）る setiap orang berbeda, kenali keadaan sehari-harinya | `people` |
| 4a | "Pertama" | ① 血圧（けつあつ） tekanan darah | `heart` |
| 4b | "Angka" | 収縮期血圧（しゅうしゅくきけつあつ）（上（うえ）の血圧（けつあつ））が上（あ）がりやすい angka atas cenderung naik | `heart` |
| 4c | "Sebaliknya" | 起立性低血圧（きりつせいていけつあつ）＝急（きゅう）に立（た）つと血圧（けつあつ）が下（さ）がる berdiri mendadak → tekanan darah turun, pusing | `alert` |
| 4d | "duduk" | ベッドの端（はし）に座（すわ）ってから、ゆっくり立（た）つ duduk dulu di tepi tempat tidur, lalu berdiri pelan-pelan | `handSign` |
| 5a | "Kedua" | ② 咳（せき）をする力（ちから）・飲（の）みこむ力（ちから）が弱（よわ）くなる tenaga batuk dan menelan melemah | `head_sagittal.png` (organ) |
| 5b | "Akibatnya" | 誤嚥（ごえん）しやすい makanan atau air liur mudah masuk ke saluran napas ／ kecil: むせないこともある kadang tanpa tersedak | `alert` |
| 5c | "Perhatikan" | 食後（しょくご）の声（こえ）にも注意（ちゅうい） perhatikan juga suaranya setelah makan | `magnifier` |
| 6a | "Ketiga" | ③ 腸（ちょう）の動（うご）きが遅（おそ）くなる → 便秘（べんぴ） gerak usus melambat → sembelit | `digestive_full.png` (organ, sorot usus besar) |
| 6b | "Catat" | 最後（さいご）の排便（はいべん）はいつ？記録（きろく）する catat kapan terakhir buang air besar | `clipboard` |
| 6c | "kecil" | 頻尿（ひんにょう） sering buang air kecil ／ 夜間頻尿（やかんひんにょう） sering bangun malam untuk buang air kecil | `bladder.png` (organ) + `moon` |
| 6d | "mengurangi" | 自分（じぶん）の判断（はんだん）で水分（すいぶん）を減（へ）らさない → 脱水（だっすい）のおそれ jangan mengurangi minum atas keputusan sendiri, bisa kekurangan cairan ／ kecil: 水分制限（すいぶんせいげん）がある人（ひと）は医療職（いりょうしょく）の指示（しじ）に従（したが）う bila minum dibatasi, ikuti petunjuk tenaga medis | `handSign` |
| 7a | "Keempat" | ④ 免疫（めんえき）の低下（ていか） → 感染（かんせん）しやすい daya tahan menurun → mudah terinfeksi | `shield` |
| 7b | "gejalanya" | 症状（しょうじょう）が非定型的（ひていけいてき） gejala tidak khas: 高（たか）い熱（ねつ）が出（で）ないことも demam bisa tidak tinggi・元気（げんき）がない lesu・食欲低下（しょくよくていか） nafsu makan turun | `thought` |
| 7c | "Bandingkan" | いつもと比（くら）べる → すぐ看護師（かんごし）に報告（ほうこく） bandingkan dengan biasanya, segera lapor ke perawat | `magnifier` + `consult` |
| 8 (INGAT) | "Ingat." | 覚（おぼ）えよう — 急（きゅう）に立（た）つ → 血圧（けつあつ）が下（さ）がる berdiri mendadak, tekanan darah turun／咳（せき）・飲（の）みこみ → 弱（よわ）くなる batuk dan menelan melemah／腸（ちょう） → 便秘（べんぴ） usus melambat, sembelit／感染（かんせん） → 症状（しょうじょう）がはっきりしないことも tanda infeksi bisa samar | `check` |
| 9 (kuis) | "Sekarang, kuis." | クイズ — 昼（ひる）、入居者（にゅうきょしゃ）さんが「夜（よる）、トイレが近（ちか）くなるから」とお茶（ちゃ）を断（ことわ）ります。医師（いし）の水分制限（すいぶんせいげん）はありません。橋本（はしもと）さんはどうしますか。 Siang hari, penghuni menolak teh karena takut sering ke toilet nanti malam. Tidak ada batasan minum dari dokter. Apa yang dilakukan 橋本（はしもと）さん? | `question` |
| 10 (pilihan) | "A." / "B." | A. 理由（りゆう）を聞（き）き、こまめに飲（の）み物（もの）をすすめ、看護師（かんごし）に伝（つた）える mendengarkan alasannya, menawarkan minum secara berkala, memberi tahu perawat ／ B. 希望（きぼう）どおり、よく眠（ねむ）れるように夜（よる）まで水分（すいぶん）を控（ひか）えてもらう menurutinya, membatasi minum sampai malam supaya tidur nyenyak | — |
| 11 (CTA) | "Simpan video ini" | 保存（ほぞん） Simpan · フォロー Follow · コメント A か B？ + kredit kecil gambar organ | — |

_Kuis: avatar 橋本（はしもと）さん bukan foto, tanpa seragam. **Tanpa ✓/✕ dan tanpa sorotan**; jangan menampilkan jawaban._
_Pemicu dipakai pada kemunculan **pertama**. "Pertama", "Kedua", "Ketiga", "Keempat" berada di awal poin. Adegan 6d ada di awal Bagian 2._

### Naskah suara — Bagian 1 (850–950 karakter)
Suhunya normal, tetapi hari ini beliau tampak lesu. Apakah pasti aman?

Temanya, karei ni yoru shintai kinou no henka. Bagian dua: organ dalam dan daya tahan.

Perubahannya tidak sama pada setiap orang. Jadi, kenali dulu keadaan beliau sehari-hari.

Pertama, tekanan darah.
Angka atasnya cenderung naik. Sebaliknya, saat berdiri mendadak, tekanan darah bisa turun, dan beliau merasa pusing. Namanya kiritsusei teiketsuatsu. Misalnya, saat bangun pagi. Ajak beliau duduk dulu di tepi tempat tidur, lalu berdiri pelan-pelan.

Kedua, batuk dan menelan.
Kemampuannya bisa melemah. Akibatnya, makanan atau air liur lebih mudah masuk ke saluran napas. Itulah go-eng, kadang tanpa tersedak. Perhatikan juga suaranya setelah makan.

Ketiga, usus dan kandung kemih.
Gerak usus melambat, sehingga mudah terjadi benpi, yaitu sembelit. Catat kapan terakhir buang air besar. Buang air kecil bisa lebih sering, terutama malam hari. Namanya yakang hinnyou.

### Naskah suara — Bagian 2 (850–950 karakter)
Namun, jangan mengurangi minum beliau atas keputusanmu sendiri, karena bisa kekurangan cairan.

Keempat, meng-eki, yaitu daya tahan tubuh. Ini juga bisa menurun.
Infeksi lebih mudah terjadi, dan gejalanya bisa tidak khas. Misalnya, demam tidak tinggi, tetapi beliau lesu dan kurang nafsu makan. Bandingkan dengan biasanya, lalu segera laporkan ke perawat.

Ingat.
Saat berdiri, tekanan darah bisa turun.
Batuk dan menelan melemah.
Usus melambat, mudah benpi.
Infeksi, tandanya bisa samar.

Sekarang, kuis.
Seorang penghuni menolak teh siang, karena takut ke toilet terus nanti malam. Minumnya tidak dibatasi dokter. Apa yang dilakukan Hashimoto-sang?
A. Mendengarkan alasannya, menawarkan minum secara berkala, dan memberi tahu perawat.
B. Menurutinya, dan membatasi minum sampai malam supaya tidurnya nyenyak.

Simpan video ini, supaya bisa diulang kapan saja.
Follow Teman Belajar, supaya belajarmu terus berlanjut.
Tulis jawaban kuismu di komentar, A atau B?

### Subtitle (ejaan TTS → ejaan normal)
| Naskah suara (TTS) | Subtitle |
|---|---|
| Hashimoto-sang | Hashimoto-san |
| karei ni yoru shintai kinou no henka | karei ni yoru shintai kinou no henka (加齢による身体機能の変化) |
| kiritsusei teiketsuatsu | kiritsusei teiketsuatsu (起立性低血圧) |
| go-eng | goen (誤嚥) |
| benpi | benpi (便秘) |
| yakang hinnyou | yakan hinnyou (夜間頻尿) |
| meng-eki | men'eki (免疫) |

Catatan TTS: cek dengar "karei" (jangan terdengar "karena" atau "kare"), "kiritsusei teiketsuatsu" (panjang, jangan terburu-buru), "go-eng" (jangan "gong"), "yakang hinnyou" (jangan terdengar "ya kan"; o panjang), "meng-eki" (jangan menyambung menjadi "mengeki"). Bila "meng-eki" gagal, coba "meng eki". Kalimat "Namun, jangan mengurangi minum" (awal Bagian 2) masih lanjutan poin ketiga; jaga jeda sambungan tetap pendek.

### Caption (draf)
Tidak demam, tetapi hari ini beliau lesu. Apakah pasti aman? Video ini membahas perubahan 内臓（ないぞう） dan 免疫（めんえき） karena usia: 起立性低血圧（きりつせいていけつあつ）, 誤嚥（ごえん）, 便秘（べんぴ）, 夜間頻尿（やかんひんにょう）, dan tanda infeksi yang bisa samar, serta apa yang bisa diperhatikan petugas kaigo. Perubahannya berbeda pada setiap orang (個人差（こじんさ）). Bila minum beliau dibatasi, ikuti petunjuk tenaga medis.
Simpan untuk diulang kapan saja. Jawab kuisnya di komentar: A atau B?

Ilustrasi organ: Servier Medical Art (smart.servier.com) via Wikimedia Commons, CC BY-SA 3.0 (creativecommons.org/licenses/by-sa/3.0), dimodifikasi.

#介護福祉士 #kaigo #kaigofukushishi #belajarbahasajepang #kerjadijepang #tokuteiginou #加齢 #高齢者ケア #TemanBelajar

### Catatan & sumber
**Dibaca langsung**
- **免疫, gejala tidak khas, lapor ke perawat:** MHLW, 介護現場における感染対策の手引き 第3版 (Sept 2023), https://www.mhlw.go.jp/content/12300000/001149870.pdf . Hlm. 4: banyak pengguna layanan yang daya tahannya terhadap infeksi menurun, antara lain karena usia lanjut. Hlm. 28: pada lansia gejala mencolok kadang sulit muncul; perubahan seperti "reaksinya beda dari biasanya" atau "kurang bersemangat" perlu ditangkap lebih awal. Hlm. 29: 摂食不良 dan いつもと比べて活気がない termasuk tanda yang harus segera dilaporkan ke perawat atau dokter. Hlm. 30: pada influenza, demam lansia bisa tidak jelas.
- **誤嚥:** dokumen yang sama, hlm. 114: refleks batuk lansia umumnya menurun; aspirasi bisa terjadi tanpa むせ, termasuk air liur saat tidur. Penurunan fungsi menelan di halaman itu dikaitkan terutama dengan kelumpuhan akibat stroke, bukan usia saja; narasi memakai "bisa melemah".
- **便秘:** MHLW, bahan 日本人の食事摂取基準 (2015), bagian 高齢者, hlm. 374, https://www.mhlw.go.jp/file/05-Shingikai-10901000-Kenkoukyoku-Soumuka/0000042643.pdf : pada lansia, terutama 80 tahun ke atas, laju keluarnya feses dari usus **besar** dilaporkan melambat, sehingga bisa menjadi risiko sembelit.
- **起立性低血圧:** lampiran edaran MHLW 11 Juli 2018, manual hlm. 3, https://www.mhlw.go.jp/content/10600000/000332998.pdf : saat berdiri tekanan darah turun, lalu pusing. Konteksnya orang yang lama berbaring di pengungsian, dan bukan penjelasan tentang penuaan.
- **Tekanan darah sistolik:** MHLW, 循環器疾患基礎調査 tahun 2000, tabel lampiran 1, https://www.mhlw.go.jp/toukei/saikin/hw/kenkou/jyunkan/jyunkan00/fuhyo1.html : rata-rata angka atas naik menurut kelompok umur (pria 123,7 pada 30–39 tahun, 146,1 pada 70 tahun ke atas; wanita 113,5 dan 144,7). Dibaca lewat alat pembaca halaman, dengan huruf yang rusak, jadi QA sebaiknya membuka ulang. Data lama; angka tidak ditampilkan di video.
- **Enggan minum karena urusan toilet → kekurangan cairan:** MHLW, https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000122530.html : minum cenderung berkurang karena toilet tidak memadai, dan lansia sulit menyadari dehidrasi. Konteksnya pengungsian. Dibaca lewat alat pembaca halaman.

**Hanya ringkasan hasil pencarian (halaman asli tidak dibuka di sesi ini)**
- **起立性低血圧 lebih mudah terjadi pada lansia; angka atas naik karena usia:** 健康長寿ネット, https://www.tyojyu.or.jp/net/kenkou-tyoju/rouka/junkanki-rouka.html dan https://www.tyojyu.or.jp/net/topics/tokushu/koreiki-seikatsushukambyo-kanri/koreisya-haikeiinshi-kouketsuatsikanri.html .
- **夜間頻尿 (termasuk karena usia), membatasi minum bisa menyebabkan sembelit dan dehidrasi:** 国立長寿医療研究センター, https://www.ncgg.go.jp/hospital/iryokankei/letter/038.html dan https://www.ncgg.go.jp/hospital/news/documents/guidelines.pdf . **Catatan penting:** sumber yang sama menyebut pengaturan minum setelah sore bisa mengurangi kencing malam. Karena itu narasi hanya melarang petugas mengurangi minum **atas keputusan sendiri**, bukan menyatakan bahwa pengaturan minum selalu salah.
- **Lansia sering ke toilet malam:** MHLW, 健康づくりのための睡眠ガイド2023, https://www.mhlw.go.jp/content/001305530.pdf .
- **個人差 membesar pada usia lanjut:** MHLW, 高齢者の特性を踏まえた保健事業ガイドライン, https://www.mhlw.go.jp/content/12401000/000557577.pdf (dibaca langsung saat menyusun video 74, tidak dibuka ulang di sini).

**Perlu dicek**
- **[PERLU CEK] 1.** Buku teks kaigo di situs MHLW (001471473.pdf) **tidak bisa dibuka** karena ukurannya melebihi batas alat. QA sebaiknya mencocokkan keempat poin dengan buku itu atau buku materi.
- **[PERLU CEK] 2.** Langkah "duduk dulu di tepi tempat tidur, lalu berdiri pelan-pelan": praktik umum; belum ada anjuran tertulis yang terbaca langsung. Video 57 punya sumber untuk "jangan berdiri tiba-tiba", tetapi konteksnya bak mandi.
- **[PERLU CEK] 3.** 夜間頻尿 karena usia: sejauh ini hanya ringkasan pencarian.
- **[PERLU CEK] 4.** Istilah 非定型的 di layar: istilah umum geriatri; sumber MHLW di atas memakai kata "目立った症状が出にくい", bukan 非定型的.
- **[PERLU CEK] 5.** Perubahan suara setelah makan: mengikuti sumber video 55, tidak dicari ulang.
- **[PERLU CEK] 6.** Label ★★★ dan keterkaitan dengan butir ujian berasal dari koordinator; tidak diklaim di narasi.
- **Cakupan:** 誤嚥 hanya disebut sebagai akibat perubahan usia; posisi makan dan tanda rinci ada di video 55, tahap menelan di video 42, penanganan tersedak di video 71. Jenis 失禁 ada di video 60. 恒常性 dan 予備力 tidak dimasukkan supaya tidak padat.
- **Kuis:** jawaban **A**. B masuk akal karena petugas menghormati penolakan dan memikirkan tidur beliau, tetapi petugas membatasi minum tanpa petunjuk medis dan keluhannya tidak sampai ke perawat. Pilihan A tidak memaksa: petugas mendengarkan dulu, lalu menawarkan. "Tidak dibatasi dokter" sengaja disebut supaya B tidak bisa dibenarkan. INGAT tidak menyebut minum atau toilet. Arah "lesu tanpa demam" tidak dipakai karena terlalu mirip kuis video 73, dan 起立性低血圧 sudah menjadi kuis video 57.
- **Tokoh 橋本さん:** dicek dengan grep (橋本, はしもと, Hashimoto) di `konten/` dan `teman-belajar/src`, belum dipakai.
- **Gambar organ:** asal `head_sagittal.png` (Digestive system - Mouth), `digestive_full.png` (Complete digestive apparatus 4), dan `bladder.png` (Urinary system - Bladder) tercatat di `teman-belajar/public/organ/KREDIT.md`. Bila jadi dipakai, tambahkan video 75 ke `kredit-gambar-organ.md`.
- **Privasi:** skenario fiktif, piktogram saja, tanpa nama tempat kerja.
- Tanpa nasihat pengobatan, dan tidak menyuruh petugas mendiagnosis. Kalimat sendiri, tidak menyalin soal/buku, tidak menyebut nama buku.

### Catatan QA (24 Des 2026)
Dibaca langsung oleh QA: buku teks MHLW 001471473.pdf (hlm. PDF 72: tekanan darah, menelan, 便秘, ginjal, 症状の非定型性; hlm. 134: 端座位 → cek → berdiri); aspirasi tanpa むせ https://www.mhlw.go.jp/content/001149870.pdf (hlm. 114); suara setelah makan https://www.mhlw.go.jp/content/001227728.pdf ; jangan membatasi minum 「水分の摂取を控えさせない」 https://www.mhlw.go.jp/content/11800000/000701054.pdf (hlm. 25). Anjuran persis "duduk dulu untuk mencegah 起立性低血圧" tidak ditemukan di MHLW (praktik umum). Subtitle: kanji di tabel hanya rujukan, jangan ditampilkan.
