# video-studio — templat Remotion

Templat video vertikal 1080×1920 (30 fps) dengan [Remotion](https://www.remotion.dev).
Merek masih netral: warna dan font diatur di **`src/theme.ts`** (ganti sesuai merek channel).

## Mulai
```bash
npm install
npm run dev            # Remotion Studio (pratinjau di browser)
```

## Render
```bash
npx remotion render Demo-Kolase  out/demo-kolase.mp4  --crf=18
npx remotion render Demo-Mograph out/demo-mograph.mp4 --crf=18
npx remotion still  Demo-Kolase  out/demo-kolase-sampul.png --frame=0   # sampul = frame 0
```
Di ruang kerja cloud (Chromium bawaan Remotion tidak ada), tambahkan:
```bash
--browser-executable=/opt/pw-browsers/chromium
```
Cek hasil: `ffprobe -v error -show_entries stream=width,height:format=duration out/demo-kolase.mp4`.

## Struktur folder
```
src/
  index.ts, Root.tsx      daftar komposisi (satu <Composition> per video)
  theme.ts                warna merek (BRAND) + FONT + pramuat glyph font
  components/
    kolase/               gaya dokumenter kertas sobek: KolaseDefs (filter SVG, render sekali),
                          Paper (SheetBg, TornPaper, Tape, Desk), Piece (masuk/goyang/sobek keluar),
                          KolaseText (KHeadline, Mark, TornCircle, HandArrow, CountUp),
                          Overlays (PrintOverlay tekstur, SfxTrack, transisi paperSlide),
                          Photo (foto berlisensi dengan tepi sobek), motion, numberWords
    mograph/              gaya motion graphics minimalis: KineticText, CountUp (angka berputar),
                          Burst (Burst, Ring, DotField)
    subtitle/             WordSubtitle (subtitle per kata), wordCaptions, subtitleText
    motion.ts             helper spring (useSpringAt, rise, popIn)
    Furigana.tsx          opsional, untuk teks Jepang: <Jp text="[見出|みだ]し" />
  demo/
    DemoKolase.tsx        demo kolase + subtitle per kata dari public/demo/vo.json
    DemoMograph.tsx       demo mograph (waktu tetap, potongan cepat)
    captions.ts           calculateMetadata: vo.json → caption → halaman subtitle → durasi
public/
  demo/vo.json            contoh kecil buatan sendiri (tanpa audio)
  <video>/                aset per video (vo.wav, vo.json, musik, gambar) — tidak di-commit
```

## Subtitle per kata dari `vo.json`
1. Format `public/<video>/vo.json` (detik, relatif ke awal file suara):
   ```json
   { "segments": [ { "text": "Ini contoh.", "words": [
       { "text": "Ini", "start_time": 0.0, "end_time": 0.2 },
       { "text": "contoh.", "start_time": 0.2, "end_time": 0.6 } ] } ] }
   ```
   Bisa dari penyelarasan TTS atau dari whisper.cpp (`-ojf`, kata per kata) yang dikonversi ke format ini.
2. Di komposisi, pasang `calculateMetadata` dari `captionsMetadata({ voJson, voOffsetSec, numberRules, duration })`
   (lihat `src/demo/DemoKolase.tsx`). Fungsi ini membaca `vo.json`, mengubah angka yang diucapkan
   menjadi digit (`numberRules`, mis. "tiga ratus enam puluh lima" → "365"), mengukur halaman
   subtitle maks. 2 baris, lalu mengisi props `captions` + `pages` dan durasi video.
3. Gambar subtitle: `<WordSubtitle pages={pages} terms={[...]} />` (kata yang sedang diucapkan
   diberi pil warna aksen; `terms` = istilah khusus yang diwarnai lain).
4. Waktu adegan dipicu kata: `makeFinder(captions).at("Angka")` → detik kata "Angka" diucapkan
   (pencarian maju, jadi kata yang berulang aman dengan argumen `afterSec`).
5. Suara: taruh `vo.wav` di folder yang sama dan tambahkan
   `<Sequence from={VO_OFFSET * fps}><Audio src={staticFile("<video>/vo.wav")} /></Sequence>`
   (`Audio` dari `@remotion/media`).

## Aturan layar (bawaan templat)
- Frame 0 sudah berisi teks pembuka (dipakai sebagai sampul).
- Jauhkan teks dari ±350 px terbawah dan ±120 px kanan (tombol & caption TikTok/Shorts/Reels).
- Jangan memakai aset yang berhak cipta; semua tekstur di templat ini prosedural (SVG).
