import React from "react";
import { AbsoluteFill } from "remotion";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { OrganImg, OrganLabel } from "../components/materi/OrganImg";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { Head, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 75 · 加齢による変化② · 内臓・免疫の変化 (★★★, kuis A). Unit 15 engine (registered with Unit 14 videos).
// Organ images in natural colours (Servier Medical Art, CC BY-SA 3.0; credit on the closing card): head_sagittal.png
// (pharynx highlight), digestive_full.png (large-intestine highlight only), bladder.png. Not intestine.png.
// Elderly people are not drawn bent or weak (icons only). Quiz: no ✓/✕, no highlight.
// Subtitle: go-eng → goen, yakang → yakan, meng-eki → men'eki, Hashimoto-sang → Hashimoto-san (fixed in vo.json).

const L = SAFE.left;
const W = SAFE_WIDTH;

/** Card: number badge / icon + JP + ID. */
const PCard: React.FC<{ t: number; n?: number; icon?: Icon15Kind; jp: string; id: string; size?: number; hl?: boolean }> = ({ t, n, icon, jp, id, size = 42, hl }) => (
  <Card accent={O} style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 18, padding: "8px 22px 10px", background: hl ? "#FFF0E6" : undefined }}>
    {n !== undefined && <NumBadge n={n} size={58} bg={n % 2 ? O : OD} />}
    {icon && <Icon15 kind={icon} size={76} />}
    <div style={{ flex: 1 }}>
      <TextPair jp={jp} id={id} size={size} idSize={28} />
    </div>
  </Card>
);

/** One spoken item: appears on its cue. */
const At: React.FC<{ at: number; n?: number; icon?: Icon15Kind; jp: string; id: string; size?: number; hl?: boolean }> = ({ at, ...p }) => {
  const t = useSpringAt(at - 4, 14);
  return <PCard t={t} {...p} />;
};

const Scene: React.FC<{ jp: string; id: string; gap?: number; children: React.ReactNode }> = ({ jp, id, gap = 16, children }) => (
  <AbsoluteFill style={{ fontFamily: FONT }}>
    <Head head={{ jp, id }} />
    <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap }}>{children}</div>
  </AbsoluteFill>
);

/** Organ picture centred in the content column (natural colours). */
const Organ: React.FC<{ t: number; children: React.ReactNode; h: number }> = ({ t, children, h }) => (
  <div style={{ display: "flex", justifyContent: "center", height: h, ...popIn(t, 0.9) }}>{children}</div>
);

const BigIcon: React.FC<{ t: number; kind: Icon15Kind; size?: number }> = ({ t, kind, size = 170 }) => (
  <div style={{ display: "flex", justifyContent: "center", ...popIn(t, 0.7) }}>
    <Icon15 kind={kind} size={size} />
  </div>
);

// ---------- scenes ----------
/** Scene 3: individual differences. */
const Kojin: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[個人差|こじんさ]がある" id="setiap orang berbeda" gap={22}>
      <BigIcon t={a} kind="people" size={190} />
      <PCard t={a} icon="people" jp="[変化|へんか]は[人|ひと]によって[違|ちが]う" id="perubahannya tidak sama pada setiap orang" size={46} />
      <At at={cue("kenali")} icon="magnifier" jp="ふだんの[様子|ようす]を[知|し]る" id="kenali keadaan beliau sehari-hari" size={46} hl />
    </Scene>
  );
};

/** Scene 4a/4b: ① blood pressure. */
const BP: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="① [血圧|けつあつ]" id="tekanan darah" gap={22}>
      <BigIcon t={a} kind="heart" size={190} />
      <At at={cue("Angka")} icon="heart" jp={"[収縮期血圧|しゅうしゅくきけつあつ]（[上|うえ]の[血圧|けつあつ]）が\n[上|あ]がりやすい"} id="angka atas cenderung naik" size={42} />
      <At at={cue("Sebaliknya")} icon="alert" jp={"[急|きゅう]に[立|た]つと\n[血圧|けつあつ]が[下|さ]がる → めまい"} id="berdiri mendadak → tekanan darah turun, pusing" size={46} hl />
    </Scene>
  );
};

/** Scene 4c/4d: orthostatic hypotension. */
const Kiritsu: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="① [血圧|けつあつ]" id="tekanan darah" gap={22}>
      <BigIcon t={a} kind="alert" size={170} />
      <PCard t={a} jp="[起立性低血圧|きりつせいていけつあつ]" id="tekanan darah turun saat berdiri" size={56} />
      <At at={cue("duduk")} icon="handSign" jp={"ベッドの[端|はし]に[座|すわ]ってから、\nゆっくり[立|た]つ"} id="duduk dulu di tepi kasur, lalu berdiri perlahan" size={44} hl />
    </Scene>
  );
};

/** Scene 5a: ② coughing & swallowing (pharynx highlighted). */
const Swallow: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const b = useSpringAt(cue("menelan") - 4, 14);
    return (
    <Scene jp="② [咳|せき]・[飲|の]みこみ" id="batuk & menelan" gap={22}>
      <Organ t={a} h={420}>
        <OrganImg name="head_sagittal" width={455} crop={[0, 120, 592, 546]} hl={{ pharynx: b }}>
          {(p) => <OrganLabel jp="のど" at={p(560, 300)} to={p(318, 420)} on={b > 0.5} show={b} size={36} />}
        </OrganImg>
      </Organ>
      <PCard t={b} icon="alert" jp={"[咳|せき]をする[力|ちから]・[飲|の]みこむ[力|ちから]が\n[弱|よわ]くなる"} id="tenaga batuk dan menelan melemah" size={42} />
    </Scene>
  );
};

/** Small centred note (not spoken separately). */
const Note: React.FC<{ at: number; jp: string; id: string }> = ({ at, jp, id }) => {
  const t = useSpringAt(at - 4, 14);
  return (
    <div style={{ ...rise(t, 0, 20), textAlign: "center", marginTop: -4 }}>
      <TextPair jp={jp} id={id} size={38} idSize={26} align="center" />
    </div>
  );
};

/** Scene 5b/5c: aspiration. */
const Goen: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[誤嚥|ごえん]" id="salah masuk ke saluran napas" gap={22}>
      <BigIcon t={a} kind="alert" size={170} />
      <PCard t={a} jp="[誤嚥|ごえん]しやすい" id="makanan atau air liur mudah masuk ke saluran napas" size={50} />
      <Note at={cue("kadang")} jp="むせないこともある" id="kadang tanpa tersedak" />
      <At at={cue("Perhatikan")} icon="magnifier" jp="[食後|しょくご]の[声|こえ]にも[注意|ちゅうい]" id="perhatikan juga suaranya setelah makan" size={46} hl />
    </Scene>
  );
};

/** Scene 6a/6b: ③ bowel — large intestine highlighted. */
const Bowel: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const b = useSpringAt(cue("Gerak") - 4, 14);
  return (
    <Scene jp="③ [腸|ちょう]・[膀胱|ぼうこう]" id="usus & kandung kemih" gap={18}>
      <Organ t={a} h={520}>
        <div style={{ position: "relative" }}>
          <OrganImg name="digestive_full" width={368} crop={[0, 2250, 960, 1358]} hl={{ large: b }} style={{ maskImage: "linear-gradient(to bottom, transparent 0%, black 20%)", WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 20%)" }} />
          <div style={{ position: "absolute", left: 0, top: 0 }}>
            {(() => {
              const k = 368 / 960;
              const p = (x: number, y: number): [number, number] => [x * k, (y - 2250) * k];
              return <OrganLabel jp="[大腸|だいちょう]" at={p(-300, 2740)} to={p(70, 2760)} on={b > 0.5} show={b} size={36} />;
            })()}
          </div>
        </div>
      </Organ>
      <PCard t={b} jp={"[腸|ちょう]の[動|うご]きが[遅|おそ]くなる\n→ [便秘|べんぴ]"} id="gerak usus melambat → sembelit" size={44} />
      <At at={cue("Catat")} icon="clipboard" jp={"[最後|さいご]の[排便|はいべん]はいつ？\n[記録|きろく]する"} id="catat kapan terakhir buang air besar" size={42} hl />
    </Scene>
  );
};

/** Scene 6c: ③ bladder — frequent urination. */
const Bladder: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const b = useSpringAt(cue() + 8, 14);
  return (
    <Scene jp="[頻尿|ひんにょう]" id="sering buang air kecil" gap={20}>
      <Organ t={a} h={400}>
        <OrganImg name="bladder" width={292} crop={[0, 100, 500, 685]}>
          {(p) => <OrganLabel jp="[膀胱|ぼうこう]" at={p(700, 260)} to={p(450, 330)} on={b > 0.5} show={b} size={36} />}
        </OrganImg>
      </Organ>
      <PCard t={a} jp="[頻尿|ひんにょう]" id="sering buang air kecil" size={52} />
      <At at={cue("malam")} icon="moon" jp="[夜間頻尿|やかんひんにょう]" id="sering bangun malam untuk buang air kecil" size={50} hl />
    </Scene>
  );
};

/** Scene 6d (start of Bagian 2): do not cut fluids on one's own. */
const Drink: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[水分|すいぶん]を[減|へ]らさない" id="jangan mengurangi minum" gap={22}>
      <BigIcon t={a} kind="handSign" size={170} />
      <PCard t={a} icon="handSign" jp={"[自分|じぶん]の[判断|はんだん]で\n[水分|すいぶん]を[減|へ]らさない"} id="jangan mengurangi minum atas keputusan sendiri" size={46} hl />
      <Note
        at={cue("atas")}
        jp={"[水分制限|すいぶんせいげん]がある[人|ひと]は\n[医療職|いりょうしょく]の[指示|しじ]に[従|したが]う"}
        id="bila minum dibatasi, ikuti petunjuk tenaga medis"
      />
      <At at={cue("karena")} icon="alert" jp="→ [脱水|だっすい]のおそれ" id="bisa kekurangan cairan" size={48} />
    </Scene>
  );
};

/** Scene 7a: ④ immunity. */
const Immune: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="④ [免疫|めんえき]" id="daya tahan tubuh" gap={22}>
      <BigIcon t={a} kind="shield" size={190} />
      <At at={cue("Ini")} icon="shield" jp={"[免疫|めんえき]の[低下|ていか]\n→ [感染|かんせん]しやすい"} id="daya tahan menurun → mudah terinfeksi" size={46} hl />
    </Scene>
  );
};

/** One symptom row inside the symptom card. */
const Sym: React.FC<{ at: number; jp: string; id: string }> = ({ at, jp, id }) => {
  const t = useSpringAt(at - 4, 14);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, ...rise(t, 0, 24) }}>
      <div style={{ width: 22, height: 22, borderRadius: 11, background: O, flexShrink: 0 }} />
      <TextPair jp={jp} id={id} size={42} idSize={28} />
    </div>
  );
};

/** Scene 7b/7c: atypical symptoms, compare and report. */
const Atypical: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const s = useSpringAt(cue("Misalnya") - 4, 14);
  return (
    <Scene jp="[症状|しょうじょう]が[非定型的|ひていけいてき]" id="gejala tidak khas" gap={20}>
      <PCard t={a} icon="thought" jp="[症状|しょうじょう]が[非定型的|ひていけいてき]" id="gejalanya bisa tidak khas" size={48} />
      <Card accent={O} style={{ ...rise(s, 0, 40), display: "flex", flexDirection: "column", gap: 10, padding: "12px 28px 16px" }}>
        <Sym at={cue("Misalnya") + 6} jp="[高|たか]い[熱|ねつ]が[出|で]ないことも" id="demam bisa tidak tinggi" />
        <Sym at={cue("lesu")} jp="[元気|げんき]がない" id="lesu" />
        <Sym at={cue("nafsu")} jp="[食欲低下|しょくよくていか]" id="nafsu makan turun" />
      </Card>
      <At at={cue("Bandingkan")} icon="consult" jp={"いつもと[比|くら]べる →\nすぐ[看護師|かんごし]に[報告|ほうこく]"} id="bandingkan, lalu segera lapor ke perawat" size={44} hl />
    </Scene>
  );
};

export const SPEC75: UnitSpec = {
  num: 75,
  part: 2,
  series: "[加齢|かれい]による[変化|へんか]②",
  seriesId: "Perubahan karena Usia",
  stars: 3,
  dir: "v75",
  musicSec: 200,
  terms: ["karei", "ni", "yoru", "shintai", "kinou", "no", "henka", "kiritsusei", "teiketsuatsu", "goen", "benpi", "yakan", "hinnyou", "men'eki", "Hashimoto-san"],
  spelling: [],
  keep: ["Hashimoto-san", "karei ni yoru", "shintai kinou", "no henka.", "kiritsusei teiketsuatsu.", "yakan hinnyou.", "Teman Belajar"],
  cover: {
    jp: "[熱|ねつ]はない。\nでも、[今日|きょう]は\n[元気|げんき]がない。[大丈夫|だいじょうぶ]？",
    id: "Tidak demam, tetapi hari ini lesu. Apakah aman?",
    icons: ["question"],
  },
  hookCue: "Suhunya",
  title: { cue: "karei", jp: "[加齢|かれい]による[身体機能|しんたいきのう]の[変化|へんか]②\n[内臓|ないぞう]・[免疫|めんえき]", id: "Perubahan Tubuh karena Usia ②: Organ Dalam & Daya Tahan", icons: ["body", "shield"], size: 52, beats: ["karei"] },
  scenes: [
    { id: "kojin", cue: "Perubahannya", spec: { kind: "custom", C: Kojin } },
    { id: "bp", cue: "Pertama", spec: { kind: "custom", C: BP }, enter: "slide" },
    { id: "kiritsu", cue: "Namanya", spec: { kind: "custom", C: Kiritsu }, enter: "slide" },
    { id: "swallow", cue: "Kedua", spec: { kind: "custom", C: Swallow }, enter: "slide" },
    { id: "goen", cue: "Akibatnya", spec: { kind: "custom", C: Goen }, enter: "slide" },
    { id: "bowel", cue: "Ketiga", spec: { kind: "custom", C: Bowel }, enter: "slide" },
    { id: "bladder", cue: "kecil", spec: { kind: "custom", C: Bladder }, enter: "slide" },
    { id: "drink", cue: "Namun", spec: { kind: "custom", C: Drink }, enter: "slide" },
    { id: "immune", cue: "Keempat", spec: { kind: "custom", C: Immune }, enter: "slide" },
    { id: "atypical", cue: "gejalanya", spec: { kind: "custom", C: Atypical }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Saat", lead: 9, jp: "[急|きゅう]に[立|た]つ→[血圧|けつあつ]が[下|さ]がる", id: "berdiri mendadak, tekanan darah turun", size: 40 },
      { cue: "Batuk", jp: "[咳|せき]・[飲|の]みこみ→[弱|よわ]くなる", id: "batuk dan menelan melemah", size: 40 },
      { cue: "Usus", jp: "[腸|ちょう]→[便秘|べんぴ]", id: "usus melambat, sembelit", size: 40 },
      { cue: "Infeksi", jp: "[感染|かんせん]→[症状|しょうじょう]がはっきりしないことも", id: "tanda infeksi bisa samar", size: 36 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[橋本|はしもと]さん",
    lines: [
      "[昼|ひる]、[入居者|にゅうきょしゃ]さんが",
      "「[夜|よる]、トイレが[近|ちか]くなるから」と",
      "お[茶|ちゃ]を[断|ことわ]ります。",
      "[医師|いし]の[水分制限|すいぶんせいげん]はありません。",
    ],
    ask: "どうしますか？",
    idLines: ["Siang hari, penghuni menolak teh karena takut sering ke toilet nanti malam. Tidak ada batasan minum dari dokter.", "Apa yang dilakukan [橋本|はしもと]さん?"],
    askCue: "Apa",
    A: { jp: "[理由|りゆう]を[聞|き]き、こまめに[飲|の]み[物|もの]を\nすすめ、[看護師|かんごし]に[伝|つた]える", id: "mendengarkan alasan, menawarkan minum berkala, memberi tahu perawat", size: 34 },
    B: { jp: "[希望|きぼう]どおり、よく[眠|ねむ]れるように\n[夜|よる]まで[水分|すいぶん]を[控|ひか]えてもらう", id: "menurutinya, membatasi minum sampai malam supaya tidur nyenyak", size: 34 },
    bEnd: "nyenyak",
    pillDelay: 5,
    size: 38,
  },
  ctaCue: "Simpan",
  closing: "site",
  credit: "Ilustrasi organ: Servier Medical Art, CC BY-SA 3.0",
};

export const Video75 = makeUnitVideo(SPEC75);
export const calculateVideo75Metadata = makeMetadata(SPEC75);
