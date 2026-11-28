# VideoKit (gaya video 16–31)

Kode di sini adalah tambahan untuk **TemanBelajar_VideoKit** milik Kang Adis. Kit lengkapnya (lib, parts, cta, furigana, kotoba, musik, logo) **tidak** di-commit karena repositori ini publik. Sumbernya: file zip VideoKit di Drive.

## Memasang kit di ruang kerja baru
1. Ekstrak zip VideoKit ke `/home/claude/`.
2. `apt-get install -y fonts-noto-cjk fonts-noto-cjk-extra fonts-inter`
3. `pip install pillow numpy sudachipy sudachidict_core`
4. Bila `products/furigana.py` tidak ada, buat file berisi `OVERRIDE = {}`.
5. Salin `v32/` → `/home/claude/v32/` (ditambah `lib.py`, `common2.py` dari `videokit/`) dan `tools/fake_vo.py` → `/home/claude/tools/`.

## Video 32
- `v32.py`: waktu adegan diambil otomatis dari `vo.json` lewat `at('kata', n)`. Tidak ada angka waktu yang ditulis manual.
- Tanpa suara (perkiraan): `python3 tools/fake_vo.py v32 32`. Hasilnya `vo.json` dan `vo.wav` hening, dengan tempo Algenib dari video 31.
- Dengan suara asli: `tts.py` → `align.py` → `splice.py` (lihat README kit), lalu render ulang.
- Render: `python3 v32.py sheet 1,20,60 s.png`, lalu render frame per bagian, lalu `tools/enc.sh v32 <DUR> <nama>.mp4`.
