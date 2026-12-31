import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, CLAY_MUTED, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { Col, Dim, Fader, L, SubHead, W, op, useLit, withRtMin } from "./kit";

// Video 102 · 繊維と洗濯表示 (★★, kuis A, jawaban di layar).
// Care symbols are own drawings that follow the shape table of the script (S1–S12): one dark-brown line colour,
// no copying of any book picture; the clay effect is only on the card behind. The tub uses 50 (never 40 = quiz).

const TAKADA: ClayPersonProps = { role: "staff", sex: "m", hair: "short", hairColor: "#3E3530", shirt: "#9DB4C8", smile: 0.4 };
const SB = "#4A3426"; // symbol line colour
const SW = 6;

type SymKind = "tub" | "hand" | "tri" | "triO2" | "triX" | "sq" | "sqHang" | "sqFlat" | "sqTumble" | "iron" | "circle";
/** care symbol, viewBox 100 × 100 */
const Sym: React.FC<{ kind: SymKind; size?: number; num?: string; lines?: number; dots?: number; letter?: string }> = ({ kind, size = 110, num, lines = 0, dots = 0, letter }) => {
  const st = { stroke: SB, strokeWidth: SW, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const tub = (
    <>
      <path d="M8 30 L22 80 L78 80 L92 30" {...st} />
      <path d="M8 30 Q15.5 22 23 30 T38 30 T53 30 T68 30 T83 30 L92 30" {...st} />
    </>
  );
  const tri = <path d="M50 10 L92 84 L8 84 Z" {...st} />;
  const sq = <rect x={12} y={12} width={76} height={76} rx={4} {...st} />;
  let body: React.ReactNode = null;
  if (kind === "tub" || kind === "hand") {
    body = (
      <>
        {kind === "hand" ? (
          <>
            {/* wavy water line broken where the hand goes in */}
            <path d="M8 30 L22 80 L78 80 L92 30" {...st} />
            <path d="M8 30 Q15.5 22 23 30 Q29 36 33 31" {...st} />
            <path d="M67 31 Q71 36 77 30 Q84.5 22 92 30" {...st} />
          </>
        ) : (
          tub
        )}
        {kind === "tub" && num && (
          <text x={50} y={60} textAnchor="middle" dominantBaseline="central" fontSize={28} fontWeight={900} fontFamily={FONT} fill={SB}>
            {num}
          </text>
        )}
        {kind === "hand" && (
          <>
            {/* wrist above the rim, palm and fingers pointing down into the water */}
            <path d="M43 2 L43 28 Q38 32 38 40 L38 62 Q38 67 41.5 67 Q45 67 45 62 L45 58 L45 66 Q45 71 48.5 71 Q52 71 52 66 L52 58 L52 67 Q52 72 55.5 72 Q59 72 59 67 L59 58 L59 63 Q59 68 62 68 Q65 68 65 63 L65 38 Q65 32 58 28 L58 2" {...st} strokeWidth={5} />
            <path d="M38 42 Q30 46 30 54 Q31 58 36 56 L38 52" {...st} strokeWidth={5} />
          </>
        )}
        {Array.from({ length: lines }).map((_, i) => (
          <line key={i} x1={20} y1={89 + i * 8} x2={80} y2={89 + i * 8} {...st} strokeWidth={5} />
        ))}
      </>
    );
  } else if (kind === "tri" || kind === "triO2" || kind === "triX") {
    body = (
      <>
        {tri}
        {kind === "triO2" && (
          <>
            {/* two parallel lines leaning like "/", parallel to the left side */}
            <line x1={37} y1={78} x2={53} y2={50} {...st} strokeWidth={5} />
            <line x1={50} y1={78} x2={66} y2={50} {...st} strokeWidth={5} />
          </>
        )}
        {kind === "triX" && <path d="M14 18 L86 90 M86 18 L14 90" {...st} />}
      </>
    );
  } else if (kind.startsWith("sq")) {
    body = (
      <>
        {sq}
        {kind === "sqHang" && <line x1={50} y1={24} x2={50} y2={76} {...st} />}
        {kind === "sqFlat" && <line x1={24} y1={50} x2={76} y2={50} {...st} />}
        {kind === "sqTumble" && (
          <>
            <circle cx={50} cy={50} r={27} {...st} />
            <circle cx={42} cy={50} r={4.5} fill={SB} />
            <circle cx={58} cy={50} r={4.5} fill={SB} />
          </>
        )}
      </>
    );
  } else if (kind === "iron") {
    const xs = dots === 1 ? [52] : dots === 2 ? [44, 60] : dots === 3 ? [38, 52, 66] : [];
    body = (
      <>
        {/* side view, flat base */}
        <path d="M8 76 Q14 46 42 42 L86 42 L90 76 Z" {...st} />
        <path d="M48 42 Q50 24 64 24 L84 24 L84 42" {...st} />
        {xs.map((x) => (
          <circle key={x} cx={x} cy={60} r={4.5} fill={SB} />
        ))}
      </>
    );
  } else if (kind === "circle") {
    body = (
      <>
        <circle cx={50} cy={50} r={38} {...st} />
        {letter && (
          <text x={50} y={52} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={900} fontFamily={FONT} fill={SB}>
            {letter}
          </text>
        )}
      </>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
      {body}
    </svg>
  );
};

/** clay box behind a symbol */
const SymBox: React.FC<{ children: React.ReactNode; w?: number; h?: number }> = ({ children, w = 150, h = 150 }) => (
  <div style={{ width: w, height: h, flexShrink: 0, borderRadius: 28, background: "#FFFDFB", boxShadow: RAISED_SM, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>{children}</div>
);

/** symbol + text row, dimmed until its cue */
const SymRow: React.FC<{ at: number; sym: React.ReactNode; jp: string; id: string; size?: number; hl?: boolean; boxW?: number; pad?: string }> = ({ at, sym, jp, id, size = 40, hl, boxW, pad = "14px 22px 16px" }) => {
  const { od } = useTone();
  const o = useLit(at);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24, padding: pad, borderRadius: 32, background: hl ? CLAY_EMPH : CLAY_BG, boxShadow: RAISED_SM, outline: `3px solid ${O}`, outlineOffset: -3, ...op(o) }}>
      <SymBox w={boxW}>{sym}</SymBox>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: size, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
          <Jp text={jp} kanaColor={INK} />
        </div>
        <div style={{ fontSize: 29, fontWeight: 900, color: od, lineHeight: 1.22, whiteSpace: "pre-line" }}>{id}</div>
      </div>
    </div>
  );
};

// ---------- fibre pictures (own, orange palette) ----------
type Fib = "cotton" | "leaf" | "wool" | "silk" | "spool";
const FibPic: React.FC<{ kind: Fib; size?: number; c?: string }> = ({ kind, size = 96, c = O }) => {
  const OD = "#C2410C";
  const g: Record<Fib, React.ReactNode> = {
    cotton: (
      <g>
        <path d="M30 70 L50 88 L70 70" fill={OD} />
        {[
          [36, 46],
          [64, 46],
          [50, 30],
          [50, 58],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={17} fill="#FFFFFF" stroke="#D9CBBB" strokeWidth={4} />
        ))}
      </g>
    ),
    leaf: (
      <g>
        <path d="M50 90 Q18 60 30 26 Q50 8 70 26 Q82 60 50 90 Z" fill={c} />
        <path d="M50 86 L50 24 M50 50 L36 38 M50 62 L64 48" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" />
      </g>
    ),
    wool: (
      <g>
        <circle cx={50} cy={52} r={34} fill={c} />
        <path d="M22 40 Q50 30 78 44 M18 56 Q50 46 82 60 M26 72 Q50 62 76 76" stroke="#FFE6D3" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M80 70 Q92 84 76 92" stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
    ),
    silk: (
      <g>
        <path d="M14 30 Q50 16 86 30 L86 74 Q50 60 14 74 Z" fill={c} />
        <path d="M30 36 Q50 30 70 36" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.8} />
        <path d="M40 48 Q50 45 60 48" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.7} />
      </g>
    ),
    spool: (
      <g>
        <rect x={26} y={12} width={48} height={10} rx={4} fill={CLAY_MUTED} />
        <rect x={26} y={78} width={48} height={10} rx={4} fill={CLAY_MUTED} />
        <rect x={32} y={22} width={36} height={56} rx={6} fill={c} />
        <path d="M32 34 L68 30 M32 48 L68 44 M32 62 L68 58" stroke="#FFE6D3" strokeWidth={3} />
      </g>
    ),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {g[kind]}
    </svg>
  );
};

/** fibre tile: picture + JP + Indonesian, dimmed until its cue */
const FibTile: React.FC<{ at: number; kind: Fib; jp: string; id: string; w: string }> = ({ at, kind, jp, id, w }) => {
  const { od } = useTone();
  const o = useLit(at);
  return (
    <div style={{ width: w, height: 268, borderRadius: 30, background: CLAY_BG, boxShadow: RAISED_SM, outline: `3px solid ${O}`, outlineOffset: -3, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "8px 14px 18px", boxSizing: "border-box", textAlign: "center", ...op(o) }}>
      <FibPic kind={kind} size={92} />
      <div style={{ fontSize: 46, fontWeight: 900, color: INK, lineHeight: 1.45 }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.18, whiteSpace: "pre-line" }}>{id}</div>
    </div>
  );
};

/** card with a fibre picture instead of an Icon15 */
const FibCard: React.FC<{ at: number; kind: Fib; jp: string; id: string }> = ({ at, kind, jp, id }) => {
  const { od } = useTone();
  const o = useLit(at);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "52px 26px 54px", borderRadius: 32, background: CLAY_BG, boxShadow: RAISED_SM, outline: `3px solid ${O}`, outlineOffset: -3, ...op(o) }}>
      <FibPic kind={kind} size={110} />
      <div>
        <div style={{ fontSize: 48, fontWeight: 900, color: INK, lineHeight: 1.4 }}>
          <Jp text={jp} kanaColor={INK} />
        </div>
        <div style={{ fontSize: 30, fontWeight: 900, color: od, lineHeight: 1.22, whiteSpace: "pre-line" }}>{id}</div>
      </div>
    </div>
  );
};

// ---------- scene 3: two groups ----------
const Rui: React.FC = () => {
  const cue = useCue();
  const pad = { padding: "80px 28px 82px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[繊維|せんい]は2つ" id="serat ada dua kelompok" />
      <Col top={450} gap={40}>
        <Dim at={cue("Tennen")} icon="box" jp="[天然繊維|てんねんせんい]" id="serat alami" size={58} hl style={pad} />
        <Dim at={cue("kagaku")} icon="box" jp="[化学繊維|かがくせんい]" id="serat kimia" size={58} style={pad} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 4a–4d: natural fibres ----------
const Tennen: React.FC = () => {
  const cue = useCue();
  const half = "calc(50% - 8px)";
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[天然繊維|てんねんせんい]" id="serat alami: empat" />
      <div style={{ position: "absolute", left: L, top: 430, width: W, display: "flex", flexWrap: "wrap", gap: 16 }}>
        <FibTile at={cue("Men")} kind="cotton" jp="[綿|めん]" id={"katun: menyerap keringat,\nkuat, mudah kusut"} w={half} />
        <FibTile at={cue("Asa")} kind="leaf" jp="[麻|あさ]" id={"linen atau rami:\nsejuk, untuk musim panas"} w={half} />
        <FibTile at={cue("Ke")} kind="wool" jp="[毛|け]" id={"wol: hangat,\nbisa menyusut"} w={half} />
        <FibTile at={cue("Kinu")} kind="silk" jp="[絹|きぬ]" id={"sutra: halus, bisa menguning\nkena sinar matahari"} w={half} />
      </div>
      <Col top={1012}>
        <Dim at={cue("Wol")} icon="alert" jp="[毛|け]・[絹|きぬ]→[中性洗剤|ちゅうせいせんざい]" id={"wol dan sutra tidak tahan alkali:\npakai deterjen netral"} size={46} hl style={{ padding: "26px 28px 28px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 4e: chemical fibres ----------
const Kagaku: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[化学繊維|かがくせんい]" id="serat kimia: contohnya" />
      <Col top={440} gap={30}>
        <FibCard at={cue("Poriesuteru")} kind="spool" jp="ポリエステル" id="kuat, tidak mudah kusut" />
        <FibCard at={cue("Nairon")} kind="spool" jp="ナイロン" id="kuat, tetapi tidak tahan panas" />
        <FibCard at={cue("Reeyon")} kind="spool" jp="レーヨン" id={"menyerap air, tetapi lemah\nsaat basah, mudah kusut"} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 5–6e: care symbols ----------
const NAV: { sym: React.ReactNode; jp: string }[] = [
  { sym: <Sym kind="tub" size={92} />, jp: "[洗濯|せんたく]" },
  { sym: <Sym kind="tri" size={92} />, jp: "[漂白|ひょうはく]" },
  { sym: <Sym kind="sq" size={92} />, jp: "[乾燥|かんそう]" },
  { sym: <Sym kind="iron" size={92} />, jp: "アイロン" },
  { sym: <Sym kind="circle" size={84} />, jp: "クリー\nニング" },
];

const IronRow: React.FC<{ at: number }> = ({ at }) => {
  const o = useLit(at);
  return (
    <div style={{ display: "flex", gap: 16, ...op(o) }}>
      {[1, 2, 3].map((d) => (
        <div key={d} style={{ flex: 1, height: 220, borderRadius: 28, background: "#FFFDFB", boxShadow: RAISED_SM, outline: `3px solid ${O}`, outlineOffset: -3, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Sym kind="iron" dots={d} size={150} />
        </div>
      ))}
    </div>
  );
};

const GroupHead: React.FC<{ jp: string; id: string }> = ({ jp, id }) => {
  const { od } = useTone();
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: 18, paddingLeft: 8 }}>
      <div style={{ fontSize: 44, fontWeight: 900, color: O, lineHeight: 1.5 }}>
        <Jp text={jp} kanaColor={od} />
      </div>
      <div style={{ fontSize: 32, fontWeight: 900, color: INK }}>{id}</div>
    </div>
  );
};

const Hyouji: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const g = [cue("Ember"), cue("Segitiga"), cue("Persegi"), cue("Setrika"), cue("Lingkaran")];
  let k = -1;
  g.forEach((c, i) => {
    if (frame >= c - 4) k = i;
  });
  const top = 680;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[洗濯表示|せんたくひょうじ]" id="tanda cuci: lima bentuk dasar" />
      <div style={{ position: "absolute", left: L, top: 420, width: W, display: "flex", gap: 10 }}>
        {NAV.map((n, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 216,
              borderRadius: 26,
              background: k === i ? CLAY_EMPH : "#FFFDFB",
              boxShadow: RAISED_SM,
              outline: k === i ? `6px solid ${O}` : "none",
              outlineOffset: -6,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              paddingBottom: 12,
              boxSizing: "border-box",
              opacity: k < 0 || k === i ? 1 : 0.55,
            }}
          >
            {n.sym}
            <div style={{ fontSize: n.jp.includes("\n") ? 26 : 30, fontWeight: 900, color: INK, lineHeight: n.jp.includes("\n") ? 1.12 : 1.5, whiteSpace: "pre", textAlign: "center" }}>
              <Jp text={n.jp} kanaColor={INK} />
            </div>
          </div>
        ))}
      </div>
      <Fader from={g[0]} to={g[1]}>
        <Col top={top} gap={18}>
          <GroupHead jp="[洗濯|せんたく]" id="mencuci" />
          <SymRow at={cue("Angkanya")} sym={<Sym kind="tub" num="50" />} jp="[数字|すうじ]＝[水温|すいおん]の[上限|じょうげん]" id={"angka: suhu air paling tinggi"} hl />
          <SymRow at={cue("Garis")} sym={<Sym kind="tub" num="50" lines={1} />} jp="[下|した]の[線|せん]＝[弱|よわ]く[洗|あら]う" id="garis di bawah: cuci dengan lembut" />
          <SymRow at={cue("Gambar")} sym={<Sym kind="hand" />} jp="[手洗|てあら]い" id="gambar tangan: cuci dengan tangan" />
        </Col>
      </Fader>
      <Fader from={g[1]} to={g[2]}>
        <Col top={top} gap={18}>
          <GroupHead jp="[漂白|ひょうはく]" id="pemutih" />
          <SymRow at={cue("Kosong")} sym={<Sym kind="tri" />} jp="[何|なに]もない＝すべてOK" id="kosong: semua pemutih boleh" pad="40px 22px 42px" />
          <SymRow at={cue("Dua")} sym={<Sym kind="triO2" />} jp="[斜|なな]め[線|せん]2[本|ほん]＝[酸素系|さんそけい]だけ" id="dua garis miring: hanya pemutih oksigen" size={38} hl pad="40px 22px 42px" />
        </Col>
      </Fader>
      <Fader from={g[2]} to={g[3]}>
        <Col top={top} gap={18}>
          <GroupHead jp="[乾燥|かんそう]" id="mengeringkan" />
          <SymRow at={cue(["Persegi", "Garis"])} sym={<Sym kind="sqHang" />} jp="つり[干|ぼ]し" id="garis tegak: digantung" />
          <SymRow at={cue("mendatar")} sym={<Sym kind="sqFlat" />} jp="[平干|ひらぼ]し" id="garis mendatar: dibaringkan" />
          <SymRow at={cue(["Persegi", "Ada"])} sym={<Sym kind="sqTumble" />} jp="タンブル[乾燥|かんそう]" id="ada lingkaran: boleh mesin pengering" />
        </Col>
      </Fader>
      <Fader from={g[3]} to={g[4]}>
        <Col top={top} gap={18}>
          <GroupHead jp="アイロン" id="setrika" />
          <IronRow at={cue("makin")} />
          <Dim at={cue("makin")} jp="[点|てん]が[多|おお]い＝[高温|こうおん]" id="titik makin banyak, makin panas" size={46} hl style={{ padding: "30px 28px 32px" }} />
        </Col>
      </Fader>
      <Fader from={g[4]}>
        <Col top={top} gap={18}>
          <GroupHead jp="クリーニング" id="penatu" />
          <SymRow at={cue("Dorai")} sym={<Sym kind="circle" letter="P" />} jp="ドライクリーニング＝[溶剤|ようざい]" id={"memakai pelarut, bukan air:\nkotoran berminyak, wol, sutra\n(bila labelnya membolehkan)"} size={36} hl pad="34px 22px 36px" />
          <SymRow at={cue("Tanda")} sym={<Sym kind="triX" />} jp="×＝できない" id="tanda silang: tidak boleh" pad="40px 22px 42px" />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC102: UnitSpec = {
  num: 102,
  part: 1,
  series: "[被服|ひふく]・[洗濯|せんたく]",
  seriesId: "Pakaian & Mencuci",
  stars: 2,
  dir: "v102",
  musicSec: 200,
  look: "clay",
  terms: ["sen'i", "sentaku", "hyouji", "Tennen", "kagaku", "Men", "Asa", "Ke", "Kinu", "chuusei", "senzai", "Poriesuteru", "Nairon", "Reeyon", "sansokei", "Dorai", "kuriiningu", "Takada-san"],
  spelling: [
    [/^seng-i/, "sen'i"],
    [/^Tenneng/, "Tennen"],
    [/^Meng/, "Men"],
    [/^Nairong/, "Nairon"],
    [/^Reeyong/, "Reeyon"],
    [/^sangsokei/, "sansokei"],
  ],
  merge: [
    ["empat puluh", "40"],
    ["tiga puluh", "30"],
  ],
  keep: ["sen'i to sentaku hyouji", "Tennen sen'i", "kagaku sen'i", "chuusei senzai", "Dorai kuriiningu", "Takada-san"],
  cover: { jp: "セーターが[縮|ちぢ]んだ！", size: 76, id: "Baju wol dicuci biasa,\nkeluar jadi kecil. Kenapa?", icons: ["question"] },
  hookCue: "Baju",
  title: { cue: "Temanya", jp: "[繊維|せんい]と[洗濯表示|せんたくひょうじ]", id: "Serat kain & tanda cuci", icons: ["doc"], size: 62, cardLead: 30 },
  scenes: [
    { id: "rui", cue: "Serat", spec: { kind: "custom", C: Rui }, enter: "slide" },
    { id: "tennen", cue: ["Serat", "Dari"], spec: { kind: "custom", C: Tennen }, enter: "slide" },
    { id: "kagaku", cue: ["netral", "Dari"], spec: { kind: "custom", C: Kagaku }, enter: "slide" },
    { id: "hyouji", cue: "Cara", spec: { kind: "custom", C: Hyouji }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Kenali", jp: "[繊維|せんい]を[知|し]る", id: "kenali seratnya", size: 60 },
      { cue: "lalu", jp: "[表示|ひょうじ]を[見|み]てから[洗|あら]う", id: "baca label sebelum mencuci", size: 56, lead: 20 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: TAKADA,
    who: "[高田|たかだ]さん",
    lines: ["[高田|たかだ]さんの[綿|めん]のシャツ。", "[洗濯表示|せんたくひょうじ]は、おけに「40」です。", "[今|いま]の[水温|すいおん]は30[度|ど]です。"],
    ask: "どうしますか。",
    idLines: ["Kemeja katun [高田|たかだ]さん:", "labelnya ember dengan angka 40.", "Suhu air sekarang 30 derajat.", "Bagaimana?"],
    askCue: "Bagaimana",
    A: { jp: "このまま[洗|あら]う", id: "langsung dicuci", size: 34 },
    B: { jp: "40[度|ど]に[温|あたた]めてから[洗|あら]う", id: "airnya dipanaskan dulu\nsampai 40 derajat", size: 34 },
    art: () => (
      <div style={{ width: 128, height: 128, borderRadius: 26, background: "#FFFDFB", boxShadow: RAISED_SM, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Sym kind="tub" num="40" size={100} />
      </div>
    ),
    bEnd: ["B", "derajat"],
    size: 34,
    answer: { letter: "A", why: "40＝[上限|じょうげん]。30[度|ど]でOK", whyId: "Angka itu batas atas,\nbukan keharusan" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video102 = withRtMin(makeUnitVideo(SPEC102));
export const calculateVideo102Metadata = makeMetadata(SPEC102);
