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
