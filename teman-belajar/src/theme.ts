import { continueRender, delayRender } from "remotion";
import "@fontsource/noto-sans-jp/700.css";
import "@fontsource/noto-sans-jp/900.css";

export const BRAND = {
  orange: "#E8590C",
  orangeDeep: "#C2410C", // oranye tua (pengganti pink, sesuai permintaan Kang Adis)
  ink: "#2B1D16",
  muted: "#7A6558",
  bg: "#FFF7EF",
  card: "#FFFFFF",
  green: "#2F9E44",
  red: "#E03131",
};

export const FONT = '"Noto Sans JP", sans-serif';

// Every string that appears on screen. Noto Sans JP is split into many
// unicode-range files, so we load exactly the glyphs we need before the
// first frame is captured.
const ALL_TEXT =
  "誤嚥ごえん=?Bukan sekadar“tersedak”!masuk saluran napas嚥下えんげmenelan誤嚥性肺炎ごえんせいはいえん" +
  "Duduk tegakCondong ke depanDagu ditarikKaki menapakJebakan:mendongak✗✓Simpan video iniBesok: angka yang sering keluarTBTeman Belajarkerongkongan" +
  // Video 32 (援助関係)
  "→≠①③⑤⑦★「」うおかきくけこさしじそぞたちっつてとどなにのぱひふべほぼみやゅょよられろイォクコスズッテトバフポメラルロンー一与介伊係保信個共出判別制則助化原受呂図基嫌存定容密審己度情意感態持援本決泣的知秘統緒自藤表覚護関非頼風！＝？・/&" +
  // Video 33 (ヒヤリハット)
  "·…→↓⇒≠⑥、あいうえおかがきくけこごさしじすせぜそぞただちっつてでとなにのはばびふほぼまもゅゆょよりるれわをんイォキクコサジスズチットネハヒフブマムメヤリレロンー事介任佐例保共再則前危及告囲基報大存微忘故書有本止気法然発的目突罰薬藤覚護責起車軽追違重間防険雰：＝？対応たいおう" +
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789·:!?“”\"'()（）=";

const handle = delayRender("Loading Noto Sans JP");
Promise.all(
  ["700", "900"].map((w) => document.fonts.load(`${w} 64px "Noto Sans JP"`, ALL_TEXT)),
)
  .then(() => document.fonts.ready)
  .then(() => continueRender(handle))
  .catch((err) => {
    console.error(err);
    continueRender(handle);
  });
