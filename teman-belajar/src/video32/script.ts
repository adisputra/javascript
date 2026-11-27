// Video 32 · 介護の基本⑤ · 援助関係 — narration lines and timing.
// Source: konten/naskah/video32-enjo-kankei.md ("Naskah suara" Bagian 1 + 2).
//
// TIMING IS ESTIMATED (no voice-over yet): words / 2.1 s + 0.35 s per line.
// When the audio is ready: transcribe with whisper.cpp, then fill AUDIO with
// [startSec, endSec] per line id. Everything (scenes, subtitles, progress bar)
// follows automatically.
import { buildCues, buildScenes, totalFrames, type AudioTimestamps, type Line } from "../components/materi/timeline";

export const FPS = 30;

export const LINES: Line[] = [
  // 1 · Hook (frame 0 = sampul)
  { id: "hook-1", scene: "hook", text: "Lansia menangis sambil bercerita, lalu kamu ikut menangis." },
  { id: "hook-2", scene: "hook", text: "Tanda empati?" },
  { id: "hook-3", scene: "hook", text: "Hati-hati, di ujian, ini bisa jadi jawaban yang salah." },
  // 2 · Judul
  { id: "title", scene: "title", text: "Hari ini, enjo kankei: hubungan antara perawat dan pengguna layanan." },
  // 3 · Rapport
  { id: "rap-1", scene: "rapport", text: "Dasarnya rapooru, rasa saling percaya." },
  { id: "rap-2", scene: "rapport", text: "Tanpa rapooru, bantuan sulit diterima." },
  // 4–5 · Tujuh prinsip Biestek (+ payoff hook di prinsip ③)
  { id: "b-intro", scene: "biestek", text: "Untuk membangunnya, ada Baisutekku no nana gensoku, tujuh prinsip Biestek." },
  { id: "b-often", scene: "biestek", text: "Sering keluar di ujian." },
  { id: "p1", scene: "biestek", text: "Satu, kobetsuka: setiap orang unik, jangan disamakan dengan orang lain." },
  { id: "p2", scene: "biestek", text: "Dua, itoteki na kanjou hyoushutsu: beri kesempatan mengungkapkan perasaan, termasuk perasaan negatif." },
  { id: "p3a", scene: "biestek", text: "Tiga, tousei sareta jouchoteki kanyo: pahami perasaannya, tapi kendalikan emosimu sendiri." },
  { id: "p3b", scene: "biestek", text: "Jangan ikut terbawa." },
  { id: "pay-1", scene: "biestek", text: "Jadi, ikut menangis bersama lansia itu terbawa emosi, bukan empati." },
  { id: "pay-2", scene: "biestek", text: "Empati artinya memahami perasaannya, tapi kamu tetap tenang." },
  { id: "pay-3", scene: "biestek", text: "Ingat, yang dikendalikan emosi perawat, bukan emosi pengguna." },
  { id: "p4a", scene: "biestek", text: "Empat, juyou: terima orangnya apa adanya." },
  { id: "p4b", scene: "biestek", text: "Menerima bukan berarti menyetujui semua perilakunya." },
  { id: "p5", scene: "biestek", text: "Lima, hishinpanteki taido: jangan menilai benar atau salah, jangan menyalahkan." },
  { id: "p6a", scene: "biestek", text: "Enam, jiko kettei: keputusan ada di tangan pengguna." },
  { id: "p6b", scene: "biestek", text: "Perawat memberi informasi dan pilihan, bukan memutuskan." },
  { id: "p7", scene: "biestek", text: "Tujuh, himitsu hoji: rahasia pribadi pengguna wajib dijaga." },
  // 6 · 自己覚知
  { id: "kk-1", scene: "kakuchi", text: "Lalu, jiko kakuchi: mengenal diri sendiri." },
  { id: "kk-2", scene: "kakuchi", text: "Sadari nilai, kebiasaan, dan emosimu, supaya tidak memengaruhi bantuan." },
  // 7 · 覚えよう
  { id: "rc-1", scene: "recap", text: "Ingat." },
  { id: "rc-2", scene: "recap", text: "Pertama rapooru, lalu tujuh prinsip Biestek." },
  { id: "rc-3", scene: "recap", text: "Terima orangnya, kendalikan emosimu, dan hormati keputusannya." },
  // 8 · Kuis (jawaban B, tidak diungkap)
  { id: "qz-1", scene: "quiz", text: "Sekarang, kuis." },
  { id: "qz-2", scene: "quiz", text: "Perawat tahu Ito-sang lebih suka mandi sore, jadi ia menawarkan jam sore." },
  { id: "qz-3", scene: "quiz", text: "Ito-sang tetap menolak." },
  { id: "qz-4", scene: "quiz", text: "Perawat berkata, “Menolak terus itu salah, Bu.”" },
  { id: "qz-5", scene: "quiz", text: "Prinsip mana yang dilanggar?" },
  { id: "qz-a", scene: "quiz", text: "A. Kobetsuka." },
  { id: "qz-b", scene: "quiz", text: "B. Hishinpanteki taido.", holdAfter: 1.5 },
  // 9 · CTA
  { id: "cta-1", scene: "cta", text: "Simpan video ini, supaya bisa diulang sebelum ujian." },
  { id: "cta-2", scene: "cta", text: "Follow Teman Belajar, supaya tidak ketinggalan video berikutnya." },
  { id: "cta-3", scene: "cta", text: "Tulis jawaban kuismu di komentar, A atau B?" },
];

// Fill from the whisper.cpp transcript once the voice-over exists, e.g. { "hook-1": [0.0, 3.4], ... }.
export const AUDIO: AudioTimestamps | null = null;

// Japanese words that appear in romaji in the narration. Used by the subtitle:
// highlighted, and protected from the TTS spelling fixes (-sang → -san, final -ng → -n).
export const JP_TERMS = [
  "enjo kankei",
  "rapooru",
  "Baisutekku no nana gensoku",
  "kobetsuka",
  "Kobetsuka",
  "itoteki na kanjou hyoushutsu",
  "tousei sareta jouchoteki kanyo",
  "juyou",
  "hishinpanteki taido",
  "Hishinpanteki taido",
  "jiko kettei",
  "himitsu hoji",
  "jiko kakuchi",
  "Ito-san",
];

export const LOGO_FRAMES = 36; // 1.2 s

export const CUES = buildCues(LINES, { fps: FPS, audio: AUDIO });
export const SCENES = buildScenes(CUES, [{ scene: "logo", duration: LOGO_FRAMES }]);
export const VIDEO32_DURATION = totalFrames(SCENES);
