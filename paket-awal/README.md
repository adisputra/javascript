# Paket awal — channel YouTube baru

Folder ini berisi bahan untuk memulai repositori channel baru (di luar kaigo), diambil dari proyek Teman Belajar
dan sudah dinetralkan (tanpa merek, logo, atau aturan khusus kaigo).

## Isi
| Folder/file | Isi |
|---|---|
| `CLAUDE.template.md` | Aturan proyek + peran koordinator. **Ganti nama jadi `CLAUDE.md`** dan isi bagian `[...]`. |
| `.claude/agents/` | 5 agen tim: penulis-naskah, editor-video, pemeriksa-konten, analis-pasar, manajer-sosmed (versi umum). |
| `remotion/` | Templat proyek video Remotion: tema merek netral, komponen kolase dokumenter, motion graphics, subtitle per kata, 2 komposisi demo. |
| `videokit/` | Pipeline suara: Gemini TTS → waktu tiap kata → gabung 2 bagian (`vo.wav` + `vo.json`). |
| `konten/` | `naskah/TEMPLATE.md`, `naskah/INDEX.md`, folder riset & sosmed kosong. |
| `skills-lock.json` | Daftar skill Remotion resmi + find-skills (pasang ulang dengan `npx skills`). |
| `.gitignore` | Mengabaikan node_modules, hasil render, audio, kunci API, catatan PRIVAT. |

## Cara pakai
1. Buat repositori baru di GitHub (pilih **private** bila berisi rencana bisnis).
2. Salin **isi** folder `paket-awal/` ke akar repositori baru (termasuk folder tersembunyi `.claude` dan `.gitignore`).
   Contoh di terminal:
   ```bash
   git clone https://github.com/<akun>/<repo-baru>.git && cd <repo-baru>
   cp -r /path/ke/javascript/paket-awal/. .
   mv CLAUDE.template.md CLAUDE.md
   git add . && git commit -m "Paket awal" && git push
   ```
   Cara termudah: buka chat Claude Code baru dengan repositori baru **dan** repositori `javascript` sekaligus,
   lalu minta: "Salin isi paket-awal/ dari repo javascript ke repo ini".
3. Di chat baru, ceritakan tema channel, penonton, gaya visual, warna merek, dan suara.
   Minta Claude mengisi `CLAUDE.md` dan `remotion/src/theme.ts`.
4. Pasang dependensi: `cd remotion && npm install`, lalu `npm run dev` untuk melihat demo.
5. Skill Remotion: `NODE_USE_ENV_PROXY=1 npx -y skills@latest add remotion-dev/skills` (di cloud perlu awalan itu).
6. Kunci Gemini: pakai *network secret* environment (lihat `videokit/README.md`), bukan file atau chat.

## Environment cloud
- Bisa memakai environment yang sama dengan Teman Belajar (akses jaringan & kunci Gemini sudah ada),
  atau buat environment baru supaya aturan & kunci terpisah.
- Whisper.cpp dan VideoKit perlu dipasang ulang di setiap container baru; langkahnya di `videokit/README.md`.
