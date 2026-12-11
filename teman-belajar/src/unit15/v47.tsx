import type { UnitSpec } from "./engine";
import { makeMetadata } from "./engine";
import { makeUnitVideo } from "./Unit15";

// Video 47 · 障害者総合支援法② · 自立支援給付 (★★★, kuis A).

export const SPEC47: UnitSpec = {
  num: 47,
  part: 2,
  series: "[障害者総合支援法|しょうがいしゃそうごうしえんほう]②",
  stars: 3,
  dir: "v47",
  musicSec: 200,
  terms: [
    "shougaisha sougou shienhou",
    "jiritsu shien kyuufu",
    "Jiritsu shien kyuufu",
    "kaigo kyuufu",
    "kunrentou kyuufu",
    "jiritsu shien iryou",
    "Jiritsu shien iryou",
    "hosougu",
    "soudan shien",
    "Kyotaku kaigo",
    "Juudo houmon kaigo",
    "Doukou engo",
    "Koudou engo",
    "Seikatsu kaigo",
    "Shisetsu nyuusho shien",
    "shisetsu nyuusho shien",
    "Shuurou ikou shien",
    "Shuurou keizoku shien",
    "Kyoudou seikatsu enjo",
    "guruupu houmu",
    "Suzuki-san",
  ],
  spelling: [
    [/^([Ss])hieng-hou/, "$1hienhou"],
    [/^kunreng-tou/, "kunrentou"],
    [/^soudang/, "soudan"],
    [/^shien-iryou/, "shien iryou"],
    [/^eng-go/, "engo"],
    [/^eng-jo/, "enjo"],
  ],
  keep: [
    "shougaisha sougou shienhou",
    "jiritsu shien kyuufu",
    "Jiritsu shien kyuufu",
    "kaigo kyuufu",
    "kunrentou kyuufu",
    "jiritsu shien iryou",
    "Jiritsu shien iryou",
    "soudan shien",
    "Kyotaku kaigo",
    "Juudo houmon kaigo",
    "Doukou engo",
    "Koudou engo",
    "Seikatsu kaigo",
    "Shisetsu nyuusho shien",
    "shisetsu nyuusho shien",
    "Shuurou ikou shien",
    "Shuurou keizoku shien",
    "Kyoudou seikatsu enjo",
    "guruupu houmu",
    "kursi roda",
    "Tipe A",
    "tipe B",
  ],
  cover: {
    jp: "[昼|ひる]はこのサービス、\n[夜|よる]は[別|べつ]のサービス。\n[名前|なまえ]は？",
    id: "Siang di satu layanan, malam di layanan lain. Apa namanya?",
    icons: ["sun", "building", "moon"],
  },
  hookCue: "Siang",
  title: { cue: "Ini", jp: "[自立支援給付|じりつしえんきゅうふ]", id: "Layanan dukungan kemandirian", icons: ["house", "briefcase", "medical"], beats: ["tentang"] },
  scenes: [
    {
      id: "tree",
      cue: "Jiritsu",
      spec: {
        kind: "tree",
        root: { jp: "[自立支援給付|じりつしえんきゅうふ]", id: "dukungan kemandirian", size: 60 },
        branches: [
          { cue: "kaigo", big: true, icon: "house", jp: "[介護給付|かいごきゅうふ]", id: "perawatan" },
          { cue: "kunrentou", big: true, icon: "briefcase", jp: "[訓練等給付|くんれんとうきゅうふ]", id: "pelatihan" },
          { cue: "iryou", icon: "medical", jp: "[自立支援医療|じりつしえんいりょう]", id: "bantuan biaya pengobatan" },
          { cue: "hosougu", icon: "wheelchair", jp: "[補装具|ほそうぐ]", id: "alat bantu (kursi roda dll.)" },
          { cue: "soudan", icon: "consult", jp: "[相談支援|そうだんしえん]", id: "konsultasi" },
        ],
      },
    },
    {
      id: "houmon",
      cue: "Mulai",
      spec: {
        kind: "list",
        head: { jp: "[介護給付|かいごきゅうふ]", id: "layanan perawatan" },
        focus: true,
        gap: 22,
        items: [
          {
            cue: "Kyotaku",
            icon: "house",
            jp: "[居宅介護|きょたくかいご]",
            id: "perawatan di rumah",
            detail: [{ jp: "[家|いえ]で[入浴|にゅうよく]・[排泄|はいせつ]・[食事|しょくじ]・[家事|かじ]", id: "mandi, buang air, makan, pekerjaan rumah" }],
          },
          {
            cue: "Juudo",
            icon: "house24",
            jp: "[重度訪問介護|じゅうどほうもんかいご]",
            id: "kunjungan untuk disabilitas berat",
            detail: [
              { jp: "[重度|じゅうど]・[常時介護|じょうじかいご]が[必要|ひつよう]", id: "butuh perawatan terus-menerus" },
              { jp: "[家|いえ]の[介護|かいご]から[外出|がいしゅつ]まで", id: "dari rumah sampai pendampingan keluar" },
            ],
          },
          {
            cue: "Doukou",
            icon: "eyeWalk",
            jp: "{[同行|どうこう]}[援護|えんご]",
            id: "disabilitas penglihatan",
            detail: [
              { jp: "[外出|がいしゅつ]に[同行|どうこう]", id: "mendampingi saat keluar" },
              { jp: "[移動|いどう]に[必要|ひつよう]な[情報|じょうほう]", id: "informasi untuk bergerak" },
            ],
          },
          {
            cue: "Koudou",
            icon: "alert",
            jp: "{[行動|こうどう]}[援護|えんご]",
            id: "intelektual / mental",
            detail: [
              { jp: "[行動上|こうどうじょう]の[著|いちじる]しい[困難|こんなん]", id: "kesulitan perilaku berat" },
              { jp: "[危険|きけん]を[回避|かいひ]", id: "menghindari bahaya" },
            ],
          },
        ],
      },
    },
    {
      id: "daynight",
      cue: "Seikatsu",
      spec: {
        kind: "split",
        head: { jp: "[昼|ひる]と[夜|よる]", id: "siang & malam" },
        cols: [
          {
            icon: "sun",
            jp: "[生活介護|せいかつかいご]",
            lines: [
              { cue: "terutama", jp: "[主|おも]に[昼|ひる]", id: "terutama siang", size: 44 },
              { cue: "perawatan", jp: "[介護|かいご]・[創作的活動|そうさくてきかつどう]", id: "perawatan & kegiatan kreatif" },
            ],
          },
          {
            cue: "Shisetsu",
            icon: "moon",
            jp: "[施設入所支援|しせつにゅうしょしえん]",
            lines: [
              { cue: ["Shisetsu", "terutama"], jp: "[主|おも]に[夜|よる]", id: "terutama malam", size: 44 },
              { cue: ["Shisetsu", "perawatan"], jp: "[施設|しせつ]での[介護|かいご]", id: "perawatan di fasilitas" },
            ],
          },
        ],
      },
    },
    {
      id: "kunren",
      cue: "Lalu",
      enter: "slide",
      spec: {
        kind: "list",
        head: { jp: "[訓練等給付|くんれんとうきゅうふ]", id: "layanan pelatihan" },
        focus: true,
        items: [
          {
            cue: "Shuurou",
            icon: "train",
            jp: "[就労移行支援|しゅうろういこうしえん]",
            id: "persiapan menuju kerja",
            detail: [{ jp: "[通常|つうじょう]の[事業所|じぎょうしょ]で\n[働|はたら]ける[見込|みこ]み", id: "diperkirakan bisa bekerja di perusahaan biasa" }],
          },
          {
            cue: "keizoku",
            icon: "briefcase",
            jp: "[就労継続支援|しゅうろうけいぞくしえん]",
            id: "kesempatan kerja berkelanjutan",
            detail: [{ jp: "[通常|つうじょう]の[事業所|じぎょうしょ]で\n[働|はたら]くのが[難|むずか]しい", id: "sulit bekerja di perusahaan biasa" }],
          },
        ],
      },
    },
    {
      id: "ab",
      cue: "Tipe",
      spec: {
        kind: "split",
        head: { jp: "[就労継続支援|しゅうろうけいぞくしえん]", id: "tipe A & tipe B" },
        cols: [
          { icon: "contractOk", jp: "A[型|がた]", lines: [{ jp: "[雇用契約|こようけいやく]あり", id: "dengan kontrak kerja", size: 42 }] },
          { cue: "B", icon: "contractNo", jp: "B[型|がた]", dim: true, lines: [{ jp: "[雇用契約|こようけいやく]なし", id: "tanpa kontrak kerja", size: 42 }] },
        ],
      },
    },
    {
      id: "gh",
      cue: "Kyoudou",
      spec: {
        kind: "list",
        head: { jp: "[共同生活援助|きょうどうせいかつえんじょ]", id: "bantuan hidup bersama" },
        items: [
          { cue: "guruupu", icon: "groupHome", jp: "＝グループホーム", id: "rumah bersama (group home)", size: 58 },
          { cue: "bantuan", icon: "house", jp: "[共同生活|きょうどうせいかつ]の[住居|じゅうきょ]で[支援|しえん]", id: "bantuan hidup di rumah bersama", size: 46 },
          { cue: "malam", icon: "moon", jp: "[主|おも]に[夜|よる]", id: "terutama malam hari", size: 58 },
        ],
      },
    },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Seikatsu", jp: "[生活介護|せいかつかいご]＝[昼|ひる]\n[施設入所支援|しせつにゅうしょしえん]＝[夜|よる]", id: "siang · malam", size: 44 },
      { cue: "Shuurou", jp: "[就労継続支援|しゅうろうけいぞくしえん]A[型|がた]\n＝[雇用契約|こようけいやく]あり", id: "tipe A: ada kontrak kerja", size: 44 },
      { cue: "Kyoudou", jp: "[共同生活援助|きょうどうせいかつえんじょ]\n＝グループホーム", id: "rumah bersama", size: 44 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[鈴木|すずき]さん",
    lines: ["[鈴木|すずき]さん（[知的障害|ちてきしょうがい]）", "[外出中|がいしゅつちゅう]に[急|きゅう]に", "[道路|どうろ]へ[走|はし]り[出|だ]すことがある。"],
    ask: "いちばん[合|あ]うサービスは？",
    idLines: ["[鈴木|すずき]さん punya disabilitas intelektual dan sering tiba-tiba lari ke jalan saat keluar.", "Layanan mana yang paling cocok?"],
    askCue: "Layanan",
    A: { jp: "[行動援護|こうどうえんご]" },
    B: { jp: "[同行援護|どうこうえんご]" },
    bEnd: "engo",
  },
  ctaCue: "Simpan",
};

export const Video47 = makeUnitVideo(SPEC47);
export const calculateVideo47Metadata = makeMetadata(SPEC47);
