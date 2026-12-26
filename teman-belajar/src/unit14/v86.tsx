import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { useSpringAt } from "../components/materi/motion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { Cue, UnitProps, UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { Head, INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { PCard } from "./v77";

// Video 86 · 障害受容・適応機制 (★★, kuis B, jawaban di layar). Unit 15 engine, look "clay", closing "site".
// Scene "tahap" (3a–3f): five clay stepping stones of the same size stay at the top; the stage being discussed gets an
// orange outline. At "Tetapi" arrows forward AND back appear, so it does not read as a fixed order. No illness/accident drawn.
// Scene "kisei" (4a–5): a soft shield in front of a heart (4a), then five equal mechanism tiles (no right/wrong marks).
// Lessons 80–85: dimmed cards from the start of their step, big cards, quiz text 34 px, no single word alone on a line,
// title card inside x 948. Furigana ≥ 18 px (RT_MIN). No purple/pink. Content above y 1350.

const L = SAFE.left;
const W = SAFE_WIDTH;
const DIM = 0.32;

/** quiz: 酒井さん (wheelchair, painting), drawn calm and dignified */
const SAKAI: ClayPersonProps = { role: "staff", sex: "m", hair: "short", hairColor: "#3A2A21", shirt: "#9DB4C8", smile: 0.6 };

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
const BIG = { padding: "40px 28px 42px" };
const Dim: React.FC<{ at: number } & Omit<React.ComponentProps<typeof PCard>, "t">> = ({ at, style, ...p }) => {
  const o = useLit(at);
  return <PCard t={1} idSize={30} {...p} style={{ padding: "26px 28px 28px", ...style, ...op(o) }} />;
};
const DETAIL = 660;
/** cards centred between the tiles and y 1340 (QA: no big empty band above the subtitle) */
const Col: React.FC<{ top?: number; gap?: number; children: React.ReactNode }> = ({ top = DETAIL, gap = 24, children }) => (
  <div style={{ position: "absolute", top, left: L, width: W, height: 1340 - top, display: "flex", flexDirection: "column", justifyContent: "center", gap }}>{children}</div>
);
const HERO = { padding: "72px 28px 74px" };

// ---------- five equal tiles (stones / mechanisms) ----------
type Tile = { icon: Icon15Kind; jp: string; id: string };
const STAGES: Tile[] = [
  { icon: "alert", jp: "ショック", id: "syok" },
  { icon: "barrier", jp: "[否認|ひにん]", id: "sangkal" },
  { icon: "thought", jp: "[混乱|こんらん]", id: "kacau" },
  { icon: "stairs", jp: "[努力|どりょく]", id: "berusaha" },
  { icon: "sun", jp: "[受容|じゅよう]", id: "menerima" },
];
const MECHS: Tile[] = [
  { icon: "choose", jp: "[合理化|ごうりか]", id: "alasan" },
  { icon: "box", jp: "[抑圧|よくあつ]", id: "menekan" },
  { icon: "child", jp: "[退行|たいこう]", id: "kekanakan" },
  { icon: "people", jp: "[置|お]き[換|か]え", id: "dialihkan" },
  { icon: "bulb", jp: "[昇華|しょうか]", id: "disalurkan" },
];
const TILE_TOP = 380;
const Tiles: React.FC<{ items: Tile[]; active: number[]; round?: boolean; numbered?: boolean }> = ({ items, active, round, numbered }) => {
  const { od } = useTone();
  return (
    <div style={{ position: "absolute", left: 60, top: TILE_TOP, width: 900, display: "flex", gap: 6 }}>
      {items.map((t, i) => {
        const on = active.includes(i + 1);
        return (
          <div
            key={i}
            style={{
              flex: 1,
              height: 236,
              borderRadius: round ? "44% 44% 22% 22% / 30% 30% 15% 15%" : 26,
              background: on ? CLAY_EMPH : CLAY_BG,
              boxShadow: RAISED_SM,
              outline: on ? `6px solid ${O}` : "none",
              outlineOffset: -6,
              padding: "12px 12px 18px",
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
            <Icon15 kind={t.icon} size={60} />
            <div style={{ fontSize: numbered ? 27 : 30, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
              {numbered ? `${"①②③④⑤"[i]}` : ""}
              <Jp text={t.jp} kanaColor={INK} />
            </div>
            <div style={{ fontSize: 25, fontWeight: 900, color: od, lineHeight: 1.1, whiteSpace: "nowrap" }}>{t.id}</div>
          </div>
        );
      })}
    </div>
  );
};
/** arrows forward and back over the stones (3f) */
const BackForth: React.FC<{ at: number }> = ({ at }) => {
  const t = useSpringAt(at - 4, 14);
  if (t <= 0) return null;
  const y = TILE_TOP + 250;
  const w = W - 120;
  return (
    <svg width={W} height={90} viewBox={`0 0 ${W} 90`} style={{ position: "absolute", left: L, top: y, opacity: t }}>
      <g stroke={O} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={60} y1={22} x2={60 + w} y2={22} />
        <path d={`M${44 + w} 8 L${60 + w} 22 L${44 + w} 36`} />
      </g>
      <g stroke="#C2410C" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={60 + w} y1={66} x2={60} y2={66} />
        <path d="M76 52 L60 66 L76 80" />
      </g>
    </svg>
  );
};
/** 戻ることもある — a plain turn-back arrow (QA 86: the refund icon carried a ¥ sign) */
const BackCard: React.FC<{ at: number }> = ({ at }) => {
  const o = useLit(at);
  return (
    <div style={{ position: "relative", ...op(o) }}>
      <PCard t={1} idSize={30} jp="[戻|もど]ることもある" id="bisa maju, lalu mundur lagi" size={48} hl style={{ padding: "26px 28px 28px 124px" }} />
      <svg width={78} height={78} viewBox="0 0 100 100" style={{ position: "absolute", left: 30, top: "50%", marginTop: -39 }}>
        <g fill="none" stroke={O} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 30 H60 A22 22 0 0 1 60 74 H28" />
          <path d="M44 58 L26 74 L44 90" />
        </g>
      </svg>
    </div>
  );
};
/** a soft clay shield in front of a heart (4a) */
const Guard: React.FC = () => (
  <svg width={300} height={250} viewBox="0 0 300 250" style={{ position: "absolute", left: 540 - 150, top: 370 }}>
    <path d="M150 210 Q70 160 66 104 Q66 62 104 58 Q130 56 150 84 Q170 56 196 58 Q234 62 234 104 Q230 160 150 210 Z" fill={O} />
    <path d="M150 20 L262 58 Q262 170 150 240 Q38 170 38 58 Z" fill="rgba(240,226,206,0.62)" stroke="#C2410C" strokeWidth={10} strokeLinejoin="round" />
    <path d="M150 44 L238 74 Q236 160 150 214" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth={8} strokeLinecap="round" />
  </svg>
);

// ---------- scene 1: five stages ----------
const Tahap: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const b = [cue(), cue("Kedua"), cue("Ketiga"), cue("Keempat"), cue("Kelima"), cue("Tetapi")];
  let active: number[] = [1];
  b.slice(1, 5).forEach((f, i) => {
    if (frame >= f - 4) active = [i + 2];
  });
  if (frame >= b[5] - 4) active = [];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Tiles items={STAGES} active={active} round numbered />
      <BackForth at={cue("maju")} />

      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="① ショック[期|き]" id="tahap syok" />
        <Col>
          <Dim at={cue("terkejut")} icon="alert" jp="[強|つよ]いショック" id={"sangat terkejut,\nbelum terasa nyata"} size={68} idSize={36} hl style={HERO} />
        </Col>
      </Fader>

      <Fader from={b[1]} to={b[2]}>
        <SubHead jp="② [否認期|ひにんき]" id="tahap menyangkal" cue="Kedua" />
        <Col>
          <Dim at={cue("menyangkal")} icon="barrier" jp="[現実|げんじつ]を[認|みと]めない" id="menyangkal kenyataan" size={54} style={BIG} />
          <Dim at={cue("Misalnya")} icon="thought" jp="「きっと[治|なお]る」" id={"\u201cPasti sembuh,\ndokternya salah\u201d"} size={58} hl style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[2]} to={b[3]}>
        <SubHead jp="③ [混乱期|こんらんき]" id="tahap kacau" cue="Ketiga" />
        <Col>
          <Dim at={cue("marah")} icon="thought" jp="[混乱|こんらん]・[怒|いか]り・[悲|かな]しみ" id="bingung, marah, sedih" size={52} style={BIG} />
          <Dim at={cue("menyalahkan")} icon="people" jp="[他人|たにん]や[自分|じぶん]を[責|せ]める" id={"menyalahkan orang lain\natau diri sendiri"} size={52} hl style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[3]} to={b[4]}>
        <SubHead jp="④ [解決|かいけつ]への[努力期|どりょくき]" id="tahap berusaha" cue="Keempat" size={60} />
        <Col>
          <Dim at={cue("mulai")} icon="stairs" jp="[努力|どりょく]を[始|はじ]める" id={"mulai berusaha dan mencari cara\nuntuk hidup dengan keadaannya"} size={64} idSize={34} hl style={HERO} />
        </Col>
      </Fader>

      <Fader from={b[4]} to={b[5]}>
        <SubHead jp="⑤ [受容期|じゅようき]" id="tahap menerima" cue="Kelima" />
        <Col>
          <Dim at={cue("menemukan")} icon="sun" jp="[新|あたら]しい[生|い]き[方|かた]" id={"menemukan nilai\ndan peran yang baru"} size={68} idSize={36} hl style={HERO} />
        </Col>
      </Fader>

      <Fader from={b[5]}>
        <SubHead jp="[順番|じゅんばん]どおりとは[限|かぎ]らない" id="tidak selalu berurutan" cue="Tetapi" size={58} />
        <Col top={DETAIL + 70} gap={20}>
          <BackCard at={cue("maju")} />
          <Dim at={cue("Jadi")} icon="alert" jp="[急|いそ]がせない" id="jangan mendesak untuk cepat menerima" size={48} />
          <Dim at={cue("Keluarga")} icon="family" jp="[家族|かぞく]にも[似|に]た[過程|かてい]" id="keluarga pun bisa mengalami hal mirip" size={48} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scene 2: defence mechanisms ----------
const Kisei: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const b = [cue(), cue("Gourika"), cue("Yokuatsu"), cue("Taikou"), cue("Okikae"), cue("Shouka"), cue("Semua")];
  let active: number[] = [];
  b.slice(1, 6).forEach((f, i) => {
    if (frame >= f - 4) active = [i + 1];
  });
  if (frame >= b[6] - 4) active = [];
  const tilesIn = interpolate(frame, [b[1] - 14, b[1] - 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {tilesIn > 0 && (
        <AbsoluteFill style={tilesIn < 1 ? { opacity: tilesIn } : undefined}>
          <Tiles items={MECHS} active={active} />
        </AbsoluteFill>
      )}

      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[適応機制|てきおうきせい]" id="mekanisme adaptasi" />
        <Guard />
        <Col top={DETAIL + 20}>
          <Dim at={cue("melindungi")} icon="shield" jp="こころを[守|まも]る[働|はたら]き" id="cara hati melindungi diri" size={52} hl style={BIG} />
          <Dim at={cue("tanpa")} icon="thought" jp="[無意識|むいしき]に[起|お]こる" id="terjadi tanpa disadari" size={52} style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[1]} to={b[2]}>
        <SubHead jp="[合理化|ごうりか]" id="mencari alasan" cue="Gourika" />
        <Col>
          <Dim at={cue("mencari")} icon="choose" jp="もっともらしい[理由|りゆう]をつける" id="mencari alasan yang masuk akal" size={48} hl style={BIG} />
          <Dim at={cue("Misalnya")} icon="thought" jp="「[問題|もんだい]が[悪|わる]かった」" id={"gagal ujian \u2192\n\u201csoalnya memang jelek\u201d"} size={52} style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[2]} to={b[3]}>
        <SubHead jp="[抑圧|よくあつ]" id="menekan perasaan" cue="Yokuatsu" />
        <Col>
          <Dim at={cue("menekan")} icon="box" jp={"[気持|きも]ちを\n[心|こころ]の[奥|おく]に[押|お]し[込|こ]める"} id={"menekan perasaan\nsampai tidak disadari"} size={60} idSize={36} hl style={HERO} />
        </Col>
      </Fader>

      <Fader from={b[3]} to={b[4]}>
        <SubHead jp="[退行|たいこう]" id="kembali seperti anak kecil" cue="Taikou" />
        <Col>
          <Dim at={cue("kembali")} icon="child" jp="[子|こ]どものようになる" id="kembali seperti anak kecil" size={54} hl style={BIG} />
          <Dim at={cue("misalnya")} icon="people" jp="[例|れい]：とても[甘|あま]える" id="misalnya jadi sangat manja" size={52} style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[4]} to={b[5]}>
        <SubHead jp="[置|お]き[換|か]え" id="melampiaskan ke sasaran lain" cue="Okikae" />
        <Col>
          <Dim at={cue("melampiaskan")} icon="people" jp="[別|べつ]の[相手|あいて]にぶつける" id="melampiaskan ke sasaran lain" size={52} hl style={BIG} />
          <Dim at={cue(["Okikae", "Misalnya"])} icon="family" jp="[例|れい]：[上司|じょうし]　→　[家族|かぞく]" id={"kesal pada atasan,\nmarah kepada keluarga"} size={52} style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[5]} to={b[6]}>
        <SubHead jp="[昇華|しょうか]" id="disalurkan ke hal yang dihargai" cue="Shouka" />
        <Col>
          <Dim at={cue("menyalurkan")} icon="bulb" jp={"[社会|しゃかい]に[認|みと]められる\n[活動|かつどう]へ"} id={"menyalurkan ke kegiatan\nyang dihargai masyarakat"} size={52} hl style={BIG} />
          <Dim at={cue("olahraga")} icon="walkPair" jp="[例|れい]：スポーツ" id="misalnya olahraga" size={52} style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[6]}>
        <SubHead jp="どれも[自然|しぜん]なこと" id="semua ini wajar" cue="Semua" />
        <Col>
          <Dim at={b[6]} icon="dignity" jp="こころを[守|まも]る[自然|しぜん]な[働|はたら]き" id="cara alami hati melindungi diri" size={48} style={BIG} />
          <Dim at={cue("Jangan")} icon="consult" jp="[責|せ]めない・[急|いそ]がせない・[聴|き]く" id={"jangan menyalahkan,\njangan mendesak, dengarkan"} size={46} hl style={BIG} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC86: UnitSpec = {
  num: 86,
  part: 1,
  series: "[障害受容|しょうがいじゅよう]・[適応機制|てきおうきせい]",
  seriesId: "Menerima Disabilitas",
  stars: 2,
  dir: "v86",
  musicSec: 200,
  look: "clay",
  terms: ["shougai", "juyou", "shokku-ki", "hininki", "konranki", "kaiketsu", "doryokuki", "juyouki", "tekiou", "kisei", "Gourika", "Yokuatsu", "Taikou", "Okikae", "Shouka", "Sakai-san"],
  spelling: [
    [/^hiningki/, "hininki"],
    [/^kongrangki/, "konranki"],
    [/^teki-ou/, "tekiou"],
  ],
  merge: [
    ["shokku ki", "shokku-ki"],
    ["doryoku ki", "doryokuki"],
    ["juyou ki", "juyouki"],
  ],
  keep: ["shougai juyou", "tekiou kisei", "kaiketsu e no doryokuki", "Sakai-san", "kursi roda", "lima tahap", "orang lain", "diri sendiri", "anak kecil", "sasaran lain", "lima contohnya", "dihargai masyarakat"],
  cover: {
    jp: "[昨日|きのう]まで[歩|ある]けた。\n[今日|きょう]からは[車|くるま]いす",
    id: "Kemarin masih berjalan.\nHari ini memakai kursi roda",
    icons: ["wheelchair"],
  },
  hookCue: "Kemarin",
  title: { cue: "Temanya", jp: "[障害受容|しょうがいじゅよう]と[適応機制|てきおうきせい]", id: "menerima disabilitas dan\ncara hati melindungi diri", icons: ["heart"], size: 70, cardLead: 30 },
  scenes: [
    { id: "tahap", cue: "Pertama", spec: { kind: "custom", C: Tahap }, enter: "slide" },
    { id: "kisei", cue: "Saat", spec: { kind: "custom", C: Kisei }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Terkejut", jp: "ショック→[否認|ひにん]→[混乱|こんらん]→[努力|どりょく]→[受容|じゅよう]", id: "lima tahap, bisa maju dan mundur", size: 36 },
      { cue: "Terkejut", jp: "[適応機制|てきおうきせい]＝こころを[守|まも]る[働|はたら]き", id: "cara hati melindungi diri", size: 40 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: SAKAI,
    avatarBadge: "wheelchair",
    who: "[酒井|さかい]さん",
    lines: ["[酒井|さかい]さんは[病気|びょうき]で[走|はし]れなくなりました。", "とても[悔|くや]しいです。その[気持|きも]ちを[絵|え]に[込|こ]め、", "[作品|さくひん]が[展覧会|てんらんかい]に[選|えら]ばれました。"],
    ask: "どの[適応機制|てきおうきせい]ですか。",
    idLines: ["[酒井|さかい]さん tidak bisa berlari lagi karena sakit.", "Rasa kecewanya dituangkan ke lukisan,", "dan karyanya terpilih untuk pameran.", "Mekanisme yang mana?"],
    askCue: "Mekanisme",
    A: { jp: "[置|お]き[換|か]え。[気持|きも]ちを[別|べつ]のものに[向|む]けたから", id: "karena perasaannya\ndiarahkan ke hal lain", size: 34 },
    B: { jp: "[昇華|しょうか]。[気持|きも]ちが[評価|ひょうか]される[作品|さくひん]になったから", id: "karena perasaannya menjadi\nkarya yang dihargai", size: 34 },
    bEnd: ["B", "dihargai"],
    size: 34,
    answer: { letter: "B", why: "[価値|かち]ある[活動|かつどう]に[変|か]える＝[昇華|しょうか]", whyId: "Bukan pelampiasan,\nmelainkan kegiatan yang dihargai" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

const Base = makeUnitVideo(SPEC86);
/** Furigana never smaller than 18 px (small labels, quiz options); `.tight` packs long readings over small kanji. */
const RT_MIN = [
  "@property --rb { syntax: '<length>'; inherits: true; initial-value: 0px; }",
  "ruby { --rb: 1em; }",
  "rt { font-size: max(calc(var(--rb) * 0.36), 18px) !important; letter-spacing: clamp(-4px, calc((var(--rb) - 50px) * 0.16), 1px) !important; }",
  ".tight rt { letter-spacing: -5px !important; }",
].join("\n");
export const Video86: React.FC<UnitProps> = (p) => (
  <>
    <style>{RT_MIN}</style>
    <Base {...p} />
  </>
);
export const calculateVideo86Metadata = makeMetadata(SPEC86);
