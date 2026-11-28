# Teman Belajar — video TikTok (Remotion)

Klip vertikal 1080×1920, 30 fps, dibuat dengan [Remotion](https://www.remotion.dev).

## Klip 1 · 誤嚥（ごえん）: bukan sekadar tersedak
- Kode: `src/Klip1.tsx` (urutan adegan & durasi ada di konstanta `T`)
- Status: **draf tanpa suara**, waktu adegan masih sementara.
- Logo TB masih placeholder (lingkaran "TB"); ganti dengan file logo asli.

## Perintah
```bash
npm install
npx remotion studio                                   # pratinjau di browser
npx remotion render Klip1-Goen out/klip1-goen-draft.mp4
npx remotion still  Klip1-Goen out/klip1-goen-sampul.png --frame=0   # gambar sampul
```

## Langkah berikutnya
1. Rekam narasi (suara Kang Adis) → taruh di `public/`.
2. Transkrip dengan whisper.cpp untuk mendapat timestamp → sesuaikan durasi di `T`.
3. Ekspor, lalu tambahkan musik dari pustaka TikTok/CapCut dan subtitle otomatis di CapCut.

## Video 32 · 援助関係（えんじょかんけい） — contoh gaya "video materi"
- Kode: `src/video32/Video32.tsx` (adegan), `src/video32/script.ts` (kalimat naskah + waktu).
- Komponen pakai ulang: `src/components/materi/` (header seri + progress bar, subtitle tertanam, kartu/ikon, timeline per kalimat) dan `src/components/LogoCard.tsx`. Furigana bertanda: `<Jp text="[援助|えんじょ]" />`.
- Status: **tanpa suara**, waktu = jumlah kata / 2,1 dtk + 0,35 dtk. Setelah ada audio: isi `AUDIO` di `script.ts` dengan `[mulai, selesai]` (detik) per id kalimat dari whisper.cpp.
```bash
npx remotion render Video32-EnjoKankei out/video32-sample.mp4 --crf=18
npx remotion still  Video32-EnjoKankei out/video32-sample-sampul.png --frame=0
```

## Video 33 · ヒヤリハット / ハインリッヒの法則 — dengan suara asli
- Kode: `src/video33/Video33.tsx` (adegan), `src/video33/timeline.ts` (waktu dari `public/v33/vo.json`), `src/video33/Icons33.tsx`.
- Waktu adegan, beat di dalam adegan, subtitle kata-per-kata, dan durasi dibaca dari `vo.json` lewat `calculateMetadata` (suara mulai di detik 1,0). Ganti suara = ganti `vo.wav` + `vo.json`.
- Komponen baru yang bisa dipakai ulang: `components/materi/WordSubtitle.tsx`, `wordCaptions.ts` (format `Caption` @remotion/captions, halaman maks. 2 baris diukur dengan @remotion/layout-utils), `motion.ts` (spring).
- Aset `public/v33/*` dan logo tidak di-commit.
```bash
npx remotion render Video33-HiyariHatto out/Teman_Belajar_33_KaigoKihon6_HiyariHatto.mp4 --crf=18
npx remotion still  Video33-HiyariHatto out/video33-sampul.png --frame=0
```
