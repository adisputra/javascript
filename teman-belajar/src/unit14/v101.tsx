import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_MUTED, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { OrganImg, OrganLabel } from "../components/materi/OrganImg";
import { Col, Dim, Fader, L, SubHead, TileRow, W, op, useLit, withRtMin } from "./kit";

// Video 101 · 視覚・聴覚障害 (★★, kuis B, jawaban di layar).
// Walking (4a): staff a little in front, beliau holds the staff's elbow from behind, white cane in beliau's other
// hand; nobody pulls. Clock table (5): seen from above, 6 near beliau, 12 farthest; only 12 lights up (3 and 9 are
// the quiz). Ear (6a–6c): Servier Medical Art, natural colours, overlays from public/organ/hl.

const SUGIYAMA: ClayPersonProps = { role: "elder", sex: "m", hair: "short", hairColor: "#D9D5D0", glasses: true, shirt: "#B7C2A8", smile: 0.3 };
const SKIN = "#F1D3BC";
const GREY = "#BFB5AC";

// ---------- scene 3: vision, first contact ----------
const Mieru: React.FC = () => {
  const cue = useCue();
  const pad = { padding: "44px 28px 46px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="① [視覚障害|しかくしょうがい]" id="gangguan penglihatan" />
      <Col top={440} gap={30}>
        <Dim at={cue("Panggil")} icon="adult" jp="[名前|なまえ]を[呼|よ]ぶ→[名乗|なの]る" id={"panggil namanya, sebut nama kita,\nsebelum menyentuh"} size={48} hl style={pad} />
        <Dim at={cue("Cara")} icon="eye" jp="[見|み]え[方|かた]は[人|ひと]それぞれ" id={"cara melihat tiap orang berbeda,\ntidak semuanya gelap total"} size={48} style={pad} />
        <Dim at={cue("Jadi")} icon="consult" jp="[必要|ひつよう]な[手伝|てつだ]いを[聞|き]く" id="tanyakan bantuan apa yang diperlukan" size={48} style={pad} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 4a: walking ----------
const WalkPanel: React.FC<{ top: number; hold: number; front: number; cane: number }> = ({ top, hold, front, cane }) => {
  const { od } = useTone();
  const h = 340;
  return (
    <div style={{ position: "absolute", left: L, top, width: W, height: h, borderRadius: 36, background: CLAY_BG, boxShadow: RAISED_SM }}>
      <svg width={W} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={60} y1={300} x2={W - 60} y2={300} stroke="#E0D2C4" strokeWidth={6} strokeLinecap="round" />
        {/* direction */}
        <path d={`M${W - 190} 44 L${W - 70} 44 M${W - 92} 28 L${W - 70} 44 L${W - 92} 60`} stroke={CLAY_MUTED} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {/* staff (a little in front, facing right): arm bent, elbow out behind */}
        <g style={op(front)} transform="translate(-74 0)">
          <path d="M520 196 L496 292 M540 196 L566 292" stroke={O} strokeWidth={22} strokeLinecap="round" />
          <rect x={498} y={92} width={64} height={116} rx={30} fill={O} />
          <circle cx={530} cy={62} r={30} fill={SKIN} />
          <path d="M500 58 Q502 28 530 30 Q560 30 560 56 Q546 44 530 46 Q514 44 500 58 Z" fill="#4A3A30" />
          <path d="M512 112 L492 160 L522 184" stroke="#C2410C" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* beliau (behind): near hand on the staff's elbow, white cane in the other hand */}
        <g>
          <path d="M300 206 L278 292 M320 206 L344 292" stroke={GREY} strokeWidth={22} strokeLinecap="round" />
          <rect x={278} y={102} width={64} height={116} rx={30} fill={GREY} />
          <circle cx={310} cy={72} r={30} fill={SKIN} />
          <path d="M280 68 Q282 38 310 40 Q340 40 340 66 Q326 54 310 56 Q294 54 280 68 Z" fill="#D9D5D0" />
          {/* near arm bent at the elbow: upper arm down, forearm forward to the staff's elbow */}
          <path d="M332 124 L352 178 L410 162" stroke="#A89E95" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" style={op(hold)} />
          <circle cx={414} cy={161} r={11} fill={SKIN} style={op(hold)} />
          {/* white cane in the other hand, tip ahead of beliau (forward-down, direction of the arrow), clear of the staff's legs */}
          <g style={op(cane)}>
            <path d="M298 134 L312 192" stroke="#A89E95" strokeWidth={14} strokeLinecap="round" />
            <line x1={312} y1={194} x2={384} y2={298} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
            <line x1={312} y1={194} x2={384} y2={298} stroke="#8F857D" strokeWidth={2} strokeLinecap="round" />
          </g>
        </g>
      </svg>
      <div style={{ position: "absolute", left: 530, top: 150, fontSize: 32, fontWeight: 900, color: O, lineHeight: 1.5, ...op(front) }}>
        <Jp text="[介護職|かいごしょく]" kanaColor={od} />
        <div style={{ fontSize: 24, color: od, lineHeight: 1.1 }}>sedikit di depan</div>
      </div>
      <div style={{ position: "absolute", left: 40, top: 70, fontSize: 32, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
        <Jp text="[本人|ほんにん]" kanaColor={INK} />
        <div style={{ fontSize: 24, color: CLAY_MUTED, lineHeight: 1.1 }}>beliau</div>
      </div>
      <div style={{ position: "absolute", left: 40, top: 196, fontSize: 28, fontWeight: 900, color: INK, lineHeight: 1.5, ...op(cane) }}>
        <Jp text="[白杖|はくじょう]" kanaColor={INK} />
      </div>
    </div>
  );
};

const Aruku: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Di")];
  const hold = useLit(cue("beliau"));
  const front = useLit(cue("sedikit"));
  const cane = useLit(cue("hakujou"));
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[歩|ある]くとき" id="saat berjalan" />
        <WalkPanel top={430} hold={hold} front={front} cane={cane} />
        <Col top={786} gap={10}>
          <Dim at={cue("beliau")} icon="eyeWalk" jp="ひじか[肩|かた]を[持|も]ってもらう" id="beliau memegang siku atau bahu kita" size={44} hl />
          <Dim at={cue("sedikit")} icon="eyeWalk" jp="[少|すこ]し[前|まえ]を[歩|ある]く" id="kita berjalan sedikit di depan" size={44} />
          <Dim at={cue("Jangan")} icon="alert" jp="[手|て]も[白杖|はくじょう]も[引|ひ]っぱらない" id={"jangan menarik tangan\natau tongkat putihnya"} size={42} />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <SubHead jp="[階段|かいだん]・[離|はな]れるとき" id="di depan tangga, saat pergi" cue="Di" />
        <Col top={450} gap={40}>
          <Dim at={cue("Di")} icon="stairs" jp="[階段|かいだん]の[前|まえ]で[止|と]まって[伝|つた]える" id={"berhenti sebelum tangga,\nlalu beri tahu: naik atau turun"} size={44} hl style={{ padding: "76px 28px 78px" }} />
          <Dim at={cue("Bila")} icon="people" jp="[離|はな]れるときも[声|こえ]をかける" id={"mau pergi sebentar: beri tahu juga,\nsupaya beliau tidak bicara sendirian"} size={46} style={{ padding: "76px 28px 78px" }} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scene 5: clock position ----------
const ClockTable: React.FC<{ top: number; twelve: number }> = ({ top, twelve }) => {
  const { od } = useTone();
  const h = 470;
  const cx = W / 2;
  const cy = 200;
  const r = 160;
  const num = (t: string, x: number, y: number, lit = 0) => (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={lit ? 50 : 42} fontWeight={900} fontFamily={FONT} fill={lit ? O : CLAY_MUTED}>
      {t}
    </text>
  );
  return (
    <div style={{ position: "absolute", left: L, top, width: W, height: h, borderRadius: 36, background: CLAY_BG, boxShadow: RAISED_SM }}>
      <svg width={W} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <circle cx={cx} cy={cy} r={r} fill="#FBF3EA" stroke="#E0D2C4" strokeWidth={8} />
        {num("12", cx, cy - r + 44)}
        {num("3", cx + r - 40, cy)}
        {num("6", cx, cy + r - 40)}
        {num("9", cx - r + 40, cy)}
        <g style={op(twelve)}>
          <circle cx={cx} cy={cy - r + 44} r={38} fill="none" stroke={O} strokeWidth={6} />
          {num("12", cx, cy - r + 44, 1)}
          <ellipse cx={cx} cy={cy - 40} rx={50} ry={30} fill={O} />
          <ellipse cx={cx} cy={cy - 48} rx={42} ry={16} fill="#FFE6D3" />
        </g>
      </svg>
      {/* beliau seen from behind, facing the table (so her left/right match the clock) */}
      <svg width={140} height={110} style={{ position: "absolute", left: cx - 70, top: h - 122 }}>
        <ellipse cx={70} cy={88} rx={60} ry={20} fill="#C9B8A6" />
        <ellipse cx={70} cy={82} rx={46} ry={12} fill="#D6C8B8" />
        <circle cx={34} cy={48} r={8} fill={SKIN} />
        <circle cx={106} cy={48} r={8} fill={SKIN} />
        <circle cx={70} cy={44} r={36} fill="#D8D3CC" />
        <path d="M44 30 Q70 14 96 30" stroke="#C4BEB6" strokeWidth={4} fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: cx + 60, top: h - 96, fontSize: 30, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
        <Jp text="[本人|ほんにん]" kanaColor={INK} />
      </div>
      <div style={{ position: "absolute", left: cx + r + 20, top: 40, fontSize: 30, fontWeight: 900, color: O, lineHeight: 1.5, ...op(twelve) }}>
        <Jp text="12[時|じ]＝スープ" kanaColor={od} />
        <div style={{ fontSize: 24, color: od, lineHeight: 1.1 }}>paling jauh</div>
      </div>
    </div>
  );
};

const Shokuji: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="クロックポジション" id="meja dianggap seperti jam" />
      <ClockTable top={430} twelve={useLit(cue("sup"))} />
      <Col top={930} gap={22}>
        <Dim at={cue("dilihat")} icon="adult" jp="[本人|ほんにん]から[見|み]た[向|む]き" id="dilihat dari tempat duduk beliau" size={46} hl style={{ padding: "30px 28px 32px" }} />
        <Dim at={cue("Sebutkan")} icon="alert" jp="[熱|あつ]い[物|もの]も[伝|つた]える" id="beri tahu juga yang panas" size={46} style={{ padding: "30px 28px 32px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 6a–6c: hearing loss types (ear image) ----------
const CROP: [number, number, number, number] = [0, 80, 1256, 720];
const Kikoeru: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const den = cue("Den'onsei");
  const kan = cue("Kan'onsei");
  const both = cue("Bila");
  const b2 = cue("Gangguan");
  const f = (a: number, z: number) => interpolate(frame, [a - 6, a + 6, z - 6, z + 6], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fin = (a: number) => interpolate(frame, [a - 6, a + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hl = { outermid: f(den, kan), inner: f(kan, both), all: fin(both) };
  const on = (a: number, z: number) => frame >= a - 6 && frame < z - 6;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="② [聴覚障害|ちょうかくしょうがい]" id="gangguan pendengaran" />
      <div style={{ position: "absolute", left: L, top: 420, width: W, height: 502, borderRadius: 32, overflow: "hidden", boxShadow: RAISED_SM }}>
        <OrganImg name="ear" width={W} crop={CROP} hl={hl}>
          {(p) => (
            <>
              <OrganLabel jp="[外耳|がいじ]" at={p(150, 728)} to={p(200, 620)} on={on(den, kan) || frame >= both - 6} />
              <OrganLabel jp="[中耳|ちゅうじ]" at={p(700, 728)} to={p(830, 600)} on={on(den, kan) || frame >= both - 6} />
              <OrganLabel jp="[内耳|ないじ]・[神経|しんけい]" at={p(990, 150)} to={p(1000, 520)} on={frame >= kan - 6} />
            </>
          )}
        </OrganImg>
      </div>
      <Fader from={cue()} to={b2} first>
        <Col top={944} gap={18}>
          <Dim at={den} jp="[伝音性難聴|でんおんせいなんちょう]" id="telinga luar atau tengah: suara terhambat" size={42} hl={on(den, kan)} style={{ padding: "16px 28px 18px" }} />
          <Dim at={kan} jp="[感音性難聴|かんおんせいなんちょう]" id={"telinga dalam atau saraf: suara terdengar,\ntetapi kata-katanya tidak jelas"} size={42} hl={frame >= kan - 6} style={{ padding: "16px 28px 18px" }} />
        </Col>
      </Fader>
      <Fader from={b2}>
        <Col top={944} gap={18}>
          <Dim at={b2} jp="[老人性難聴|ろうじんせいなんちょう]：[高|たか]い[音|おと]から" id={"karena usia: mulai dari nada tinggi\n(＝[加齢性難聴|かれいせいなんちょう], artinya sama)"} size={40} hl={frame < both - 6} style={{ padding: "12px 28px 14px" }} />
          <Dim at={both} jp="[混合性難聴|こんごうせいなんちょう]" id="gabungan keduanya" size={42} hl={frame >= both - 6} style={{ padding: "16px 28px 18px" }} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scenes 7a/7b: how to talk ----------
const Hanasu: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const tiles = [cue("tulisan"), cue("isyarat")].map((c, i) => (frame >= c - 4 ? i : -1)).filter((i) => i >= 0);
  const tileOn = useLit(cue("tulisan"));
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[伝|つた]え[方|かた]" id="cara berbicara" />
      <Col top={430} gap={20}>
        <Dim at={cue("Bicaralah")} icon="people" jp="[正面|しょうめん]から、ゆっくり、はっきり" id="dari depan, pelan, jelas" size={44} hl />
        <Dim at={cue("Berteriak")} icon="alert" jp="[大声|おおごえ]は[逆効果|ぎゃくこうか]" id="berteriak malah tidak membantu" size={46} />
      </Col>
      <TileRow
        top={810}
        height={250}
        jpSize={44}
        fade={tileOn}
        active={tiles}
        items={[
          { icon: "pen", jp: "[筆談|ひつだん]", id: "tulisan" },
          { icon: "handSign", jp: "[手話|しゅわ]", id: "bahasa isyarat" },
        ]}
      />
      <Col top={1084}>
        <Dim at={cue("Pilih")} icon="choose" jp="[本人|ほんにん]に[合|あ]う[方法|ほうほう]" id="pilih cara yang cocok untuk beliau" size={46} style={{ padding: "30px 28px 32px" }} />
      </Col>
    </AbsoluteFill>
  );
};

export const SPEC101: UnitSpec = {
  num: 101,
  part: 1,
  series: "[視覚|しかく]・[聴覚障害|ちょうかくしょうがい]",
  seriesId: "Gangguan Penglihatan & Pendengaran",
  stars: 2,
  dir: "v101",
  musicSec: 200,
  look: "clay",
  terms: ["shikaku", "shougai", "choukaku", "hakujou", "kurokku", "pojishon", "Den'onsei", "Kan'onsei", "kongousei", "nanchou", "Sugiyama-san"],
  spelling: [
    [/^pojishong/, "pojishon"],
    [/^Den-ongsei/, "Den'onsei"],
    [/^Kang-ongsei/, "Kan'onsei"],
    [/^konggousei/, "kongousei"],
  ],
  keep: ["shikaku shougai", "choukaku shougai", "kurokku pojishon", "Den'onsei nanchou", "Kan'onsei nanchou", "kongousei nanchou", "Sugiyama-san"],
  cover: { jp: "[手|て]を[引|ひ]いて[歩|ある]く？", size: 76, id: "Menuntun orang tunanetra:\ntangannya ditarik?", icons: ["question"] },
  hookCue: "Menuntun",
  title: { cue: "Temanya", jp: "[視覚|しかく]・[聴覚障害|ちょうかくしょうがい]", id: "Gangguan penglihatan\n& pendengaran", icons: ["people"], size: 54, cardLead: 30 },
  scenes: [
    { id: "mieru", cue: "Pertama", spec: { kind: "custom", C: Mieru }, enter: "slide" },
    { id: "aruku", cue: "Saat", spec: { kind: "custom", C: Aruku }, enter: "slide" },
    { id: "shokuji", cue: ["sendirian", "Saat"], spec: { kind: "custom", C: Shokuji }, enter: "slide" },
    { id: "kikoeru", cue: "Kedua", spec: { kind: "custom", C: Kikoeru }, enter: "slide" },
    { id: "hanasu", cue: "Bicaralah", spec: { kind: "custom", C: Hanasu }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Sulit", jp: "[視覚障害|しかくしょうがい]：[声|こえ]で[伝|つた]える", id: "sulit melihat: beri tahu dengan suara", size: 46 },
      { cue: ["melihat", "Sulit"], jp: "[聴覚障害|ちょうかくしょうがい]：[顔|かお]と[文字|もじ]を[見|み]せる", id: "sulit mendengar:\nperlihatkan wajah dan tulisan", size: 42 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: SUGIYAMA,
    who: "[杉山|すぎやま]さん",
    lines: ["[視覚障害|しかくしょうがい]のある[杉山|すぎやま]さんと、", "[向|む]かい[合|あ]って[座|すわ]っています。", "[熱|あつ]いお[茶|ちゃ]は、あなたから[見|み]て[左|ひだり]にあります。"],
    ask: "どう[伝|つた]えますか。",
    idLines: ["[杉山|すぎやま]さん tunanetra, dan Anda duduk", "berhadapan dengannya.", "Teh panas ada di sebelah kiri Anda.", "Bagaimana memberi tahunya?"],
    askCue: "Bagaimana",
    A: { jp: "お[茶|ちゃ]は9[時|じ]の[方向|ほうこう]です", id: "teh di arah jam sembilan", size: 34 },
    B: { jp: "お[茶|ちゃ]は3[時|じ]の[方向|ほうこう]です", id: "teh di arah jam tiga", size: 34 },
    bEnd: ["B", "tiga"],
    size: 34,
    answer: { letter: "B", why: "3[時|じ]に[熱|あつ]いお[茶|ちゃ]", whyId: "Dari tempat duduk beliau:\nkanan, jam tiga" },
  },
  ctaCue: "Simpan",
  closing: "site",
  credit: "Ilustrasi organ: Servier Medical Art, CC BY-SA 3.0 (dimodifikasi)",
  creditSize: 28,
};

export const Video101 = withRtMin(makeUnitVideo(SPEC101));
export const calculateVideo101Metadata = makeMetadata(SPEC101);
