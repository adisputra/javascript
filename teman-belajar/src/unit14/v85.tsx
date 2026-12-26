import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Card, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { useSpringAt } from "../components/materi/motion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { Cue, UnitProps, UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { Head, INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, CLAY_MUTED, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { PCard } from "./v77";

// Video 85 · こころの発達② · 老年期の心理 (★★, kuis A, jawaban di layar). Unit 15 engine, look "clay", closing "site".
// DRAF (26 Des): vo.json belum ada (p1 belum direkam), jadi belum didaftarkan di index.ts; cue = kata narasi naskah.
// One scene "tipe": five clay tiles of the same size and colour (Reichard's five types) stay at the top; the type being
// discussed only gets an orange outline (no ranking, no red/green, no angry faces). 外罰型 = arrows out, 内罰型 = arrows in.
// Lessons 80–83: dimmed cards from the start, big cards, quiz text ≥ 34 px, small notes with bottom padding,
// no single word alone on a line. Furigana ≥ 18 px (RT_MIN). No purple/pink. Content above y 1350.

const L = SAFE.left;
const W = SAFE_WIDTH;
const DIM = 0.32;

/** quiz: 平野さん (retired, full calendar) */
const HIRANO: ClayPersonProps = { role: "elder", sex: "m", hair: "short", hairColor: "#D9D5D0", shirt: "#9DB4C8", smile: 0.6 };

// ---------- helpers ----------
const Fader: React.FC<{ from: number; to?: number; first?: boolean; children: React.ReactNode }> = ({ from, to, first, children }) => {
  const frame = useCurrentFrame();
  const fin = first ? 1 : interpolate(frame, [from - 4, from + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fout = to === undefined ? 1 : interpolate(frame, [to - 14, to - 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const o = Math.min(fin, fout);
  if (o <= 0) return null;
  return <AbsoluteFill style={o < 1 ? { opacity: o } : undefined}>{children}</AbsoluteFill>;
};
const SubHead: React.FC<{ jp: string; id: string; cue?: Cue; size?: number }> = ({ jp, id, cue, size = 64 }) => <Head head={{ jp, id, cue, size }} />;
const useLit = (at: number) => DIM + (1 - DIM) * useSpringAt(at - 4, 12);
const op = (o: number): React.CSSProperties => (o < 0.999 ? { opacity: o } : {});
const Dim: React.FC<{ at: number } & Omit<React.ComponentProps<typeof PCard>, "t">> = ({ at, style, ...p }) => {
  const o = useLit(at);
  return <PCard t={1} idSize={30} {...p} style={{ padding: "18px 28px 20px", ...style, ...op(o) }} />;
};
const DETAIL = 650;
const Col: React.FC<{ top?: number; gap?: number; children: React.ReactNode }> = ({ top = DETAIL, gap = 18, children }) => (
  <div style={{ position: "absolute", top, left: L, width: W, display: "flex", flexDirection: "column", gap }}>{children}</div>
);

// ---------- five equal tiles ----------
const TYPES: { icon: Icon15Kind; jp: string; id: string }[] = [
  { icon: "sun", jp: "[円熟型|えんじゅくがた]", id: "matang" },
  { icon: "house", jp: "[依存型|いぞんがた]", id: "bergantung" },
  { icon: "shield", jp: "[防衛型|ぼうえいがた]", id: "bertahan" },
  { icon: "people", jp: "[外罰型|がいばつがた]", id: "orang\nlain" },
  { icon: "heart", jp: "[内罰型|ないばつがた]", id: "diri\nsendiri" },
];
const Tiles: React.FC<{ active: number[]; fade?: number }> = ({ active, fade = 1 }) => {
  const { od } = useTone();
  return (
    <div style={{ position: "absolute", left: 60, top: 372, width: 900, display: "flex", gap: 6, ...(fade < 1 ? { opacity: fade } : {}) }}>
      {TYPES.map((t, i) => {
        const on = active.includes(i + 1);
        return (
          <div
            key={i}
            style={{
              flex: 1,
              height: 254,
              borderRadius: 26,
              background: on ? CLAY_EMPH : CLAY_BG,
              boxShadow: RAISED_SM,
              outline: on ? `6px solid ${O}` : "none",
              outlineOffset: -6,
              padding: "12px 12px 16px",
              boxSizing: "border-box",
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
              textAlign: "center",
            }}
          >
            <Icon15 kind={t.icon} size={54} />
            <div style={{ fontSize: 32, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
              <Jp text={t.jp} kanaColor={INK} />
            </div>
            <div style={{ fontSize: 25, fontWeight: 900, color: od, lineHeight: 1.1, whiteSpace: "pre-line", letterSpacing: -0.5 }}>{t.id}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- arrows out / in (no faces) ----------
const Burst: React.FC<{ out: boolean }> = ({ out }) => (
  <svg width={120} height={120} viewBox="0 0 120 120">
    <circle cx={60} cy={60} r={18} fill={O} />
    {[0, 90, 180, 270].map((a) => (
      <g key={a} transform={`rotate(${a} 60 60)`}>
        <line x1={60} y1={out ? 34 : 6} x2={60} y2={out ? 10 : 30} stroke="#C2410C" strokeWidth={8} strokeLinecap="round" />
        <path d={out ? "M50 18 L60 4 L70 18" : "M50 22 L60 36 L70 22"} fill="none" stroke="#C2410C" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ))}
  </svg>
);
const Blame: React.FC<{ at: number; out: boolean; title: string; alias: string; quote: string; id: string }> = ({ at, out, title, alias, quote, id }) => {
  const o = useLit(at);
  const { od } = useTone();
  return (
    <Card accent={O} style={{ flex: 1, padding: "18px 14px 22px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, textAlign: "center", ...op(o) }}>
      <Burst out={out} />
      <div style={{ fontSize: 48, fontWeight: 900, color: O, lineHeight: 1.45 }}>
        <Jp text={title} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 28, fontWeight: 900, color: CLAY_MUTED, lineHeight: 1.5 }}>
        <Jp text={alias} kanaColor={CLAY_MUTED} />
      </div>
      <div style={{ fontSize: 38, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
        <Jp text={quote} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.25, whiteSpace: "pre-line" }}>{id}</div>
    </Card>
  );
};

// ---------- the scene ----------
const Tipe: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const b = [cue(), cue("Pertama"), cue("Kedua"), cue("Ketiga"), cue("Keempat"), cue("Lalu"), cue("Istilah")];
  let active: number[] = [];
  if (frame >= b[1] - 4) active = [1];
  if (frame >= b[2] - 4) active = [2];
  if (frame >= b[3] - 4) active = [3];
  if (frame >= b[4] - 4) active = [4];
  if (frame >= cue("Kelima") - 4) active = [5];
  if (frame >= cue("Lihat") - 4) active = [4, 5];
  if (frame >= b[5] - 4) active = [];
  /** QA 85: the five tiles step back (dimmed) during エイジズム and サクセスフル・エイジング */
  const fade = interpolate(frame, [b[5] - 12, b[5]], [1, DIM], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Tiles active={active} fade={fade} />

      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="ライチャードの5[類型|るいけい]" id="lima tipe kepribadian lansia" size={60} />
        <Col>
          <Dim at={cue("meneliti")} icon="clipboard" jp="[高齢|こうれい]の[男性|だんせい]を[研究|けんきゅう]" id="meneliti para pria lanjut usia" size={48} style={{ padding: "30px 28px 32px" }} />
          <Dim at={cue("Ini")} icon="bulb" jp={"[理論|りろん]です。\nレッテルではありません"} id={"teori, bukan cap untuk\norang yang kamu rawat"} size={56} hl style={{ padding: "40px 28px 42px" }} />
        </Col>
      </Fader>

      <Fader from={b[1]} to={b[2]}>
        <SubHead jp="① [円熟型|えんじゅくがた]" id="tipe matang" cue="Pertama" />
        <Col>
          <Dim at={cue("menerima")} icon="sun" jp="[受|う]け[入|い]れる＋[活動的|かつどうてき]" id="menerima masa tua dan tetap aktif" size={58} hl style={{ padding: "54px 28px 56px" }} />
          <Dim at={cue("Misalnya")} icon="people" jp="[例|れい]：[趣味|しゅみ]、[友人|ゆうじん]と[会|あ]う" id={"misalnya menikmati hobi,\nsenang bertemu teman"} size={54} style={{ padding: "54px 28px 56px" }} />
        </Col>
      </Fader>

      <Fader from={b[2]} to={b[3]}>
        <SubHead jp="② [依存型|いぞんがた]" id="tipe bergantung" cue="Kedua" />
        <Col>
          <Dim at={cue("pasif")} icon="house" jp="[受|う]け[入|い]れる＋[受|う]け[身|み]" id="menerima, tetapi pasif" size={52} hl style={{ padding: "32px 28px 34px" }} />
          <Dim at={cue(["Kedua", "Misalnya"])} icon="people" jp="[家|いえ]のことは[家族|かぞく]に[任|まか]せる" id={"urusan rumah diserahkan\nkepada keluarga"} size={46} style={{ padding: "32px 28px 34px" }} />
          <Dim at={cue("Karena")} icon="house" jp="[別名|べつめい]：[安楽|あんらく]いす[型|がた]" id="disebut juga tipe kursi santai" size={50} style={{ padding: "32px 28px 34px" }} />
        </Col>
      </Fader>

      <Fader from={b[3]} to={b[4]}>
        <SubHead jp="③ [防衛型|ぼうえいがた]" id="tipe bertahan" cue="Ketiga" />
        <Col gap={16}>
          <Dim at={cue("cemas")} icon="thought" jp="[老|お]いが[不安|ふあん]" id="cemas menghadapi masa tua" size={44} />
          <Dim at={cue("Rasa")} icon="shield" jp="[不安|ふあん]を[活動|かつどう]で[抑|おさ]える" id="rasa cemas ditahan dengan terus sibuk" size={44} hl />
          <Dim at={cue("perisai")} icon="shield" jp="[別名|べつめい]：[装甲型|そうこうがた]" id="seperti memakai perisai" size={44} />
          <Dim at={cue("Contohnya")} icon="people" jp="[例|れい]：[手助|てだす]けを[断|ことわ]る" id="menolak saat ditawari bantuan" size={44} />
        </Col>
      </Fader>

      <Fader from={b[4]} to={b[5]}>
        <SubHead jp="④ [外罰型|がいばつがた] ⑤ [内罰型|ないばつがた]" id="ke luar atau ke dalam" cue="Keempat" size={54} />
        <Col>
          <div style={{ display: "flex", gap: 16 }}>
            <Blame at={b[4]} out title="[外罰型|がいばつがた]" alias="（[憤慨型|ふんがいがた]）" quote="「あの[人|ひと]のせいだ」" id={"menyalahkan\norang lain"} />
            <Blame at={cue("Kelima")} out={false} title="[内罰型|ないばつがた]" alias="（[自責型|じせきがた]）" quote="「[私|わたし]が[悪|わる]い」" id={"menyalahkan\ndiri sendiri"} />
          </div>
          <Dim at={cue("Lihat")} icon="scale" jp="[外|がい]＝そと　[内|ない]＝うち" id="luar  /  dalam" size={48} hl />
        </Col>
      </Fader>

      <Fader from={b[5]} to={b[6]}>
        <SubHead jp="エイジズム" id="prasangka karena usia" cue="Lalu" />
        <Col gap={28}>
          <Dim at={b[5]} icon="alert" jp="[年齢|ねんれい]による[偏見|へんけん]・[差別|さべつ]" id={"prasangka atau diskriminasi\nkarena usia"} size={56} style={{ padding: "56px 28px 58px" }} />
          <Dim at={cue(["Lalu", "Contohnya"])} icon="alert" jp="✕「[高齢|こうれい]だからできない」" id={"\u201csudah tua, pasti tidak bisa\u201d"} size={56} hl style={{ padding: "56px 28px 58px" }} />
        </Col>
      </Fader>

      <Fader from={b[6]}>
        <SubHead jp="サクセスフル・エイジング" id="menua dengan baik" cue="Istilah" size={54} />
        <Col>
          <Dim at={cue("Artinya")} icon="dignity" jp={"[変化|へんか]を[受|う]け[入|い]れ、\n[適応|てきおう]する"} id="menerima perubahan dan menyesuaikan diri" size={46} />
          <Dim at={cue("Dengarkan")} icon="consult" jp="[話|はなし]を[聴|き]く" id={"dengarkan dulu cerita beliau,\nsebelum menilai"} size={52} hl />
          <Dim at={cue("Setiap")} icon="people" jp="[老|お]い[方|かた]は[人|ひと]それぞれ" id="setiap orang menua dengan caranya sendiri" size={46} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC85: UnitSpec = {
  num: 85,
  part: 2,
  series: "こころの[発達|はったつ]②",
  seriesId: "Perkembangan Hati",
  stars: 2,
  dir: "v85",
  musicSec: 200,
  look: "clay",
  terms: ["Reichard", "rounenki", "shinri", "enjukugata", "izongata", "boueigata", "gaibatsugata", "naibatsugata", "ageism", "successful", "aging", "gai", "nai", "Hirano-san"],
  spelling: [
    [/^Raichaado/, "Reichard"],
    [/^rounengki/, "rounenki"],
    [/^izonggata/, "izongata"],
    [/^eijizumu/, "ageism"],
    [/^sakusesufuru/, "successful"],
    [/^eijingu/, "aging"],
  ],
  keep: ["rounenki no shinri", "successful aging", "Hirano-san", "lima tipe", "kursi santai", "gara-gara dia", "salah saya"],
  cover: {
    jp: "[同|おな]じ[退職後|たいしょくご]でも、\nこころは[違|ちが]う",
    id: "Sama-sama pensiun,\nkok sikapnya berbeda?",
    icons: ["question"],
  },
  hookCue: "Sama-sama",
  title: { cue: "Temanya", jp: "[老年期|ろうねんき]の[心理|しんり]", id: "keadaan hati di masa lansia", icons: ["thought"], size: 76, cardLead: 30 },
  scenes: [{ id: "tipe", cue: "Seorang", spec: { kind: "custom", C: Tipe }, enter: "slide" }],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Matang", jp: "[円熟|えんじゅく]・[依存|いぞん]・[防衛|ぼうえい]", id: "matang, bergantung, bertahan", size: 44 },
      { cue: "Lalu", jp: "[外罰|がいばつ]・[内罰|ないばつ]", id: "menyalahkan orang lain / diri sendiri", size: 44 },
      { cue: "Ingat", jp: "[理論|りろん]で[決|き]めつけない", id: "jangan menilai orang dari tipenya", size: 44 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: HIRANO,
    avatarBadge: "calendar",
    who: "[平野|ひらの]さん",
    lines: ["[平野|ひらの]さんは[退職後|たいしょくご]、[毎日|まいにち][予定|よてい]を", "[入|い]れています。[疲|つか]れていても[休|やす]みません。", "「[休|やす]んだら[老|お]いてしまう」と[言|い]います。"],
    ask: "どの[型|かた]に[近|ちか]いですか。",
    idLines: ["[平野|ひらの]さん mengisi jadwalnya setiap hari", "dan tidak mau istirahat walaupun lelah.", "\u201cKalau istirahat, nanti saya jadi tua.\u201d", "Paling dekat dengan tipe mana?"],
    askCue: "Paling",
    A: { jp: "[防衛型|ぼうえいがた]。[老|お]いを[受|う]け[入|い]れにくいから", id: "karena sulit\nmenerima penuaan", size: 34 },
    B: { jp: "[円熟型|えんじゅくがた]。[退職後|たいしょくご]も[活動的|かつどうてき]だから", id: "karena tetap aktif\nsetelah pensiun", size: 34 },
    bEnd: ["B", "pensiun"],
    size: 34,
    answer: { letter: "A", why: "[老|お]いの[不安|ふあん]を[活動|かつどう]で[抑|おさ]える", whyId: "Sibuk untuk menahan cemas,\nbukan karena menerima" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

const Base = makeUnitVideo(SPEC85);
/** Furigana never smaller than 18 px (small labels, quiz options); `.tight` packs long readings over small kanji. */
const RT_MIN = [
  "@property --rb { syntax: '<length>'; inherits: true; initial-value: 0px; }",
  "ruby { --rb: 1em; }",
  "rt { font-size: max(calc(var(--rb) * 0.36), 18px) !important; letter-spacing: clamp(-4px, calc((var(--rb) - 50px) * 0.16), 1px) !important; }",
  ".tight rt { letter-spacing: -5px !important; }",
].join("\n");
export const Video85: React.FC<UnitProps> = (p) => (
  <>
    <style>{RT_MIN}</style>
    <Base {...p} />
  </>
);
export const calculateVideo85Metadata = makeMetadata(SPEC85);
