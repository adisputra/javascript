import { continueRender, delayRender } from "remotion";
import "@fontsource/noto-sans-jp/700.css";
import "@fontsource/noto-sans-jp/900.css";

// ============================================================================
//  TEMA CHANNEL — satu-satunya tempat untuk warna merek & font.
//  >>> Ganti sesuai merek channel. <<<
//  Semua komponen (kolase, mograph, subtitle) membaca warna dari sini, jadi
//  mengganti nilai di bawah cukup untuk mengubah tampilan seluruh video.
// ============================================================================

export const BRAND = {
  /** Warna aksen utama (sorotan kata, lingkaran angka, pil subtitle). Ganti sesuai merek channel. */
  accent: "#3B5BDB",
  /** Aksen versi gelap (bayangan, titik halftone, istilah khusus di subtitle). */
  accentDeep: "#2B44A8",
  /** Aksen transparan untuk efek stabilo di atas kertas. */
  accentTint: "rgba(59,91,219,0.30)",
  /** Warna istilah khusus di subtitle (kata dalam `terms`). */
  termTint: "#A5B4FC",
  /** Latar polos (gaya mograph). */
  bg: "#F4F1EA",
  /** Latar gelap (potongan kontras di gaya mograph). */
  bgDark: "#16161A",
  /** Teks utama di latar terang. */
  ink: "#16161A",
  /** Teks sekunder / keterangan. */
  muted: "#6B6B75",
  /** Teks di atas warna aksen. */
  onAccent: "#FFFFFF",
  /** Penanda benar / salah (dipakai seperlunya). */
  good: "#2F9E44",
  bad: "#E03131",
};

/**
 * Font utama. Noto Sans JP dipilih karena memuat huruf Latin DAN Jepang (kanji/kana),
 * jadi cocok bila channel sesekali menampilkan teks Jepang. Ganti sesuai merek channel
 * (pasang paket @fontsource lain, ubah import di atas dan nama di bawah).
 */
export const FONT = '"Noto Sans JP", sans-serif';
export const FONT_WEIGHTS = ["700", "900"] as const;

/**
 * Semua karakter yang tampil di layar. Noto Sans JP dipecah per unicode-range, jadi
 * glyph yang dibutuhkan dimuat dulu sebelum frame pertama diambil.
 * Tambahkan teks (terutama kanji) dari video baru di sini.
 */
const PRELOAD_TEXT =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789" +
  " .,:;!?%+-–—'\"“”()&/·…→★" +
  // Teks Jepang di demo:
  "例文れいぶん見出みだし";

const handle = delayRender("Memuat font");
Promise.all(
  FONT_WEIGHTS.map((w) => document.fonts.load(`${w} 64px "Noto Sans JP"`, PRELOAD_TEXT)),
)
  .then(() => document.fonts.ready)
  .then(() => continueRender(handle))
  .catch((err) => {
    console.error(err);
    continueRender(handle);
  });
