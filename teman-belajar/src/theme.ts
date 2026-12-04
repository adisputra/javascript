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
  // Video 34 (ストレス・コーピング)
  "·–…→①②⑦、いうえおかがきぎくぐけげこごさしじすせそぞただちっつてとどなにのはばへほぼむめもゃやゅょよらりるれろわをんアイウェォクグコサジスズチットバパビピフメョレロン・ー下事人介低保個候処利助動化原友反問因型基場変存対尽応悩情感成持支整断方時木本村格気決法消点焦燃用症的相種緒群者耗職脱覚解記話談護達録間題類食＋／＝？" +
  // Video 35 (災害対策)
  "·…①②③⑧、。いうえおかがきぎくけこごさしじすせぞたちつづてでなにねのはばひびふぶべほぼみむめゃやゅゆょよらりるれろをんイォクコサスズトビフメロンー中介体保個停備優先公分別制務勤化半命員地基報場夜大存定害対常年式情感慮所最月期本来染業決準災田画症的祉福策経絡継続練義者職要覚計訓護路身連避配難電震非！（）＋＝？" +
  // Video 36 (質問の技法と傾聴)
  "·…→①②③⚠、。「」あいうえおかがきぎくけげこごさしじすずせぜそぞただちっつづてでとどなにのはばひふぶべほぼまむめもゃやゅゆょよらりるれわをんイォクケコシズトニヒフミメュョロン・ー一中今保傾切卒口合問場存山後所技日法理田由症痛的目相知答線繰聴脳自茶葉術覚解言話認語質足返適選閉開難非食高黙（）／＝？" +
  // Video 37 (ジョハリの窓・アサーティブ・対人距離)
  "·×–…→①②③○、。「」〜あいうえおかがきぎくけげこさしじすせそぞただちっつてでとどなにのはひびぶへほぼまみむもゃゅょよらりるれろわをんアィイォクケコサシジズテトニハフブミメュョリルロン・ー中予事交人他代任会保個公分受型存定実密対尊己広手技接撃攻放日曜木未正点無率理田的盲直相知示社私秘窓等自衆術覚話誠責距身返遠重開離頼＋＝？" +
  // Video 38 (人体の構造と機能① 骨・筋肉)
  "·×–…→⇄−①②③④○★。いうえおかがきくけこごさしじすずせぞただちっつてでとどにねのはふぶへほぼまやゅょよらりるれろわをんイウォカクコシズトフムメリルロン・ー三上下不二人位体保個割力動四大存山平役心意所抗折持支柱格椎構橈機殿滑点田破種立端筋節約細練習肉胞胸能脊腕腰腿色芽蔵血覚護貯赤起転造運遠部重関随頭頸類骨髄＝？" +
  // Video 39 (人体の構造と機能② 関節の動き)
  "·×–…→−①②★、。あいうえおかがきぎくけげこごさざしじすせぞただちっつてでとなにのはばひびふぶべほぼまゅょよらるわをんアイォキクコシスズツトフペメャレロンー一三上下二人伸佐体保働先内分別動四回外大存屈展底所手拘旋曲根構横橈機殿番着立筋節縮肉肘股肩背胸能腕腰腱腸腿膝自藤覚角足転造関離頭首骨（）＝？" +
  // Video 40 (人体の構造と機能③ 心臓と血液循環)
  "·×–₂→↓≥③★、「」『』あいうえおかがきぎくけげこさしじすせぜそぞただちっつてでとどなにのはひへべほぼまみめもゃやゅょよらりるれをんイエォキクコスズタトヒフプメルロン・ー三中人伝低体保僧全冠出刺前動収右名圧大存室導尖屋左帽弁張循心戻房拡最束構機洞流液激環田示管節系結維線縮肺能脈臓血覚身逆造部静高！（）／＝？" +
  // Dokumenter 01 (Kenapa Jepang butuh kita? — sample kolase)
  "%+:?–いうえかがこさじだとにねのひほょりるれんスドピー上人以化口年支日本歳誰高齢？" +
  // Dokumenter 01 full
  "号績" +
  "±·—→「」ぎくけげござしすぜぞたちっつてでどなふまみもゃやゅよろわをアイシタトネン・万介保候全受合同員回国在士定実家度必技数新族更月末格標特留目祉福私第約習老者職能補要試護資限陣険験（）：＝" +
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
