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
import { CLAY_BG, CLAY_EMPH, CLAY_MUTED, CLAY_SHADOW, RAISED_SM, clayFill } from "../components/materi/look";
import { ClayAvatar, type ClayPersonProps } from "../components/materi/ClayPerson";
import { PCard } from "./v77";

// Video 87 · 身体の成長と発達 (★★, kuis A, jawaban di layar). Unit 15 engine, look "clay", closing "site".
// Scene "tumbuh" (3a–4c): 3a–3c a clay scale with a simple clothed baby (weight tag + height ruler); 4a–4c five equal
// milestone tiles. The small note 目安・個人差あり sits under the cards in every numbered step.
// Scene "kyokusen" (5–6d): Scammon's four growth lines as shapes only (no percent on the axes); the line being discussed
// is orange, the others grey.
// Lessons 80–86: dimmed cards from the start of their step, big cards, quiz 34 px, no single word alone on a line,
// title card inside x 948, tile labels ≥ 25 px and ≥ 10 px from the tile line, no wide gap between tiles and cards,
// every INGAT row on screen ≥ 3 s. RT_MIN ≥ 18 px.

const L = SAFE.left;
const W = SAFE_WIDTH;
const DIM = 0.32;

/** quiz: 久保さん (grandparent) */
const KUBO: ClayPersonProps = { role: "elder", sex: "f", hair: "bun", hairColor: "#D9D5D0", shirt: "#C7AE8A", smile: 1 };
/** the baby on the scale (simple, clothed) */
const BABY: ClayPersonProps = { role: "staff", sex: "f", hair: "short", hairColor: "#7A5A44", shirt: "#F7E3A1", smile: 1 };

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
const BIG = { padding: "30px 28px 32px" };
const Dim: React.FC<{ at: number } & Omit<React.ComponentProps<typeof PCard>, "t">> = ({ at, style, ...p }) => {
  const o = useLit(at);
  return <PCard t={1} idSize={30} {...p} style={{ padding: "22px 28px 24px", ...style, ...op(o) }} />;
};
const Col: React.FC<{ top: number; gap?: number; children: React.ReactNode }> = ({ top, gap = 20, children }) => (
  <div style={{ position: "absolute", top, left: L, width: W, display: "flex", flexDirection: "column", gap }}>{children}</div>
);
/** 目安・個人差あり — small grey note with bottom padding, clear of the subtitle */
const Note: React.FC = () => {
  const { od } = useTone();
  return (
    <div style={{ position: "absolute", top: 1262, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ background: CLAY_BG, boxShadow: RAISED_SM, borderRadius: 30, padding: "8px 30px 16px", display: "flex", alignItems: "baseline", gap: 16 }}>
        <span style={{ fontSize: 32, fontWeight: 900, color: CLAY_MUTED, lineHeight: 1.6 }}>
          <Jp text="[目安|めやす]・[個人差|こじんさ]あり" kanaColor={CLAY_MUTED} />
        </span>
        <span style={{ fontSize: 26, fontWeight: 900, color: od }}>perkiraan, tiap anak berbeda</span>
      </div>
    </div>
  );
};

// ---------- scale with baby (3a–3c) ----------
const Tag: React.FC<{ jp: string; style: React.CSSProperties }> = ({ jp, style }) => (
  <div style={{ position: "absolute", background: clayFill(O), boxShadow: CLAY_SHADOW, borderRadius: 24, padding: "6px 22px 10px", color: "#FFFFFF", fontSize: 44, fontWeight: 900, lineHeight: 1.5, whiteSpace: "nowrap", ...style }}>
    <Jp text={jp} kanaColor="#FFFFFF" />
  </div>
);
const ScaleBaby: React.FC<{ kg: string; cm?: string; baby: number }> = ({ kg, cm, baby }) => {
  const cx = 540;
  const plat = 600; // platform top
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 720 }}>
      {/* height ruler */}
      <div style={{ position: "absolute", left: cx - 300, top: 330, width: 34, height: plat - 330, borderRadius: 14, background: CLAY_BG, boxShadow: RAISED_SM }}>
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 6, top: 18 + i * 28, width: i % 2 ? 12 : 22, height: 4, borderRadius: 2, background: CLAY_MUTED }} />
        ))}
      </div>
      {cm && <Tag jp={cm} style={{ left: cx - 460, top: 400 }} />}
      {/* baby */}
      <div style={{ position: "absolute", left: cx - baby / 2 - 40, top: plat - baby + 6 }}>
        <ClayAvatar size={baby} person={BABY} />
      </div>
      {/* scale */}
      <div style={{ position: "absolute", left: cx - 190, top: plat, width: 300, height: 26, borderRadius: 14, background: clayFill("#B9AFA6"), boxShadow: RAISED_SM }} />
      <div style={{ position: "absolute", left: cx - 170, top: plat + 26, width: 260, height: 70, borderRadius: "10px 10px 28px 28px", background: CLAY_BG, boxShadow: CLAY_SHADOW }} />
      <div style={{ position: "absolute", left: cx - 64, top: plat + 36, width: 50, height: 50, borderRadius: 25, background: "#FFFFFF", boxShadow: RAISED_SM }}>
        <div style={{ position: "absolute", left: 23, top: 8, width: 4, height: 20, borderRadius: 2, background: O, transform: "rotate(40deg)", transformOrigin: "2px 18px" }} />
      </div>
      <Tag jp={kg} style={{ left: cx + 140, top: plat - 40 }} />
    </div>
  );
};

// ---------- milestone tiles (4a–4c) ----------
type Tile = { icon: Icon15Kind; jp: string; id: string };
const STEPS: Tile[] = [
  { icon: "child", jp: "[首|くび]がすわる", id: "leher\ntegak" },
  { icon: "child", jp: "[寝返|ねがえ]り", id: "berguling" },
  { icon: "child", jp: "[座|すわ]る", id: "duduk" },
  { icon: "stairs", jp: "つかまり\n[立|だ]ち", id: "berdiri" },
  { icon: "walkPair", jp: "[歩|ある]く", id: "berjalan" },
];
const TILE_TOP = 372;
const TILE_H = 266;
const Tiles: React.FC<{ active: number[] }> = ({ active }) => {
  const { od } = useTone();
  return (
    <div style={{ position: "absolute", left: 60, top: TILE_TOP, width: 900, display: "flex", gap: 6 }}>
      {STEPS.map((t, i) => {
        const on = active.includes(i + 1);
        return (
          <div
            key={i}
            style={{
              flex: 1,
              minWidth: 0,
              height: TILE_H,
              borderRadius: 26,
              background: on ? CLAY_EMPH : CLAY_BG,
              boxShadow: RAISED_SM,
              outline: on ? `6px solid ${O}` : "none",
              outlineOffset: -6,
              padding: "12px 12px 18px",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              textAlign: "center",
            }}
          >
            <Icon15 kind={t.icon} size={50} />
            <div style={{ fontSize: 25, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "pre-line" }}>
              <Jp text={t.jp} kanaColor={INK} />
            </div>
            <div style={{ fontSize: 25, fontWeight: 900, color: od, lineHeight: 1.1, whiteSpace: "pre-line" }}>{t.id}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- scene 1 ----------
const Tumbuh: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const umur2 = cue(["dua", "Umur"]);
  const b = [cue(), cue("Umur"), umur2, cue("Gerakannya"), cue("Setelah"), cue("Perhatikan")];
  let active: number[] = [];
  if (frame >= cue("lehernya") - 4) active = [1];
  if (frame >= cue("berguling") - 4) active = [2];
  if (frame >= cue("duduk") - 4) active = [3];
  if (frame >= cue("berdiri") - 4) active = [4];
  if (frame >= cue("akhirnya") - 4) active = [5];
  if (frame >= b[5] - 4) active = [1, 2, 3, 4, 5];
  const CARD1 = 760;
  const CARD2 = TILE_TOP + TILE_H + 30;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Note />

      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[出生時|しゅっしょうじ]" id="saat lahir" />
        <ScaleBaby kg="[約|やく]3kg" cm="[約|やく]50cm" baby={120} />
        <Col top={CARD1}>
          <Dim at={cue(["Saat", "berat"])} icon="scale" jp="[体重|たいじゅう]　[約|やく]3kg" id="berat sekitar 3 kg" size={52} style={BIG} />
          <Dim at={cue("tingginya")} icon="body" jp="[身長|しんちょう]　[約|やく]50cm" id="tinggi sekitar 50 cm" size={52} style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[1]} to={b[2]}>
        <SubHead jp="[生後|せいご]3〜4か[月|げつ]" id="umur 3–4 bulan" cue="Umur" />
        <ScaleBaby kg="[約|やく]2[倍|ばい]" baby={140} />
        <Col top={CARD1}>
          <Dim at={cue("beratnya")} icon="scale" jp="[体重|たいじゅう]　[約|やく]2[倍|ばい]" id="berat dua kali lipat" size={58} hl style={{ padding: "60px 28px 62px" }} />
        </Col>
      </Fader>

      <Fader from={b[2]} to={b[3]}>
        <SubHead jp="1[歳|さい]" id="umur 1 tahun" cue={["dua", "Umur"]} />
        <ScaleBaby kg="[約|やく]3[倍|ばい]" cm="[約|やく]1.5[倍|ばい]" baby={164} />
        <Col top={CARD1}>
          <Dim at={umur2 + 30} icon="scale" jp="[体重|たいじゅう]　[約|やく]3[倍|ばい]" id="berat tiga kali lipat" size={52} hl style={BIG} />
          <Dim at={cue("setengah")} icon="body" jp="[身長|しんちょう]　[約|やく]1.5[倍|ばい]" id="tinggi satu setengah kali" size={52} style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[3]} to={b[4]}>
        <SubHead jp="[運動|うんどう]の[発達|はったつ]" id="gerakan juga berkembang" cue="Gerakannya" />
        <Tiles active={active} />
        <Col top={CARD2}>
          <Dim at={cue("lehernya")} icon="child" jp="[首|くび]がすわる" id="lehernya tegak" size={56} style={BIG} />
          <Dim at={cue("berguling")} icon="child" jp="→　[寝返|ねがえ]り" id="lalu mulai berguling" size={56} hl style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[4]} to={b[5]}>
        <SubHead jp="[座|すわ]る → [立|た]つ → [歩|ある]く" id="duduk, berdiri, berjalan" cue="Setelah" size={60} />
        <Tiles active={active} />
        <Col top={CARD2} gap={12}>
          <Dim at={cue("duduk")} icon="child" jp="[座|すわ]る" id="duduk" size={46} />
          <Dim at={cue("berdiri")} icon="stairs" jp="→　つかまり[立|だ]ち" id="berdiri sambil berpegangan" size={46} />
          <Dim at={cue("akhirnya")} icon="walkPair" jp="→　[歩|ある]く" id={"akhirnya berjalan,\nbanyak anak sekitar umur 1 tahun"} size={46} hl />
        </Col>
      </Fader>

      <Fader from={b[5]}>
        <SubHead jp="[発達|はったつ]の[方向|ほうこう]" id="arah perkembangan" cue="Perhatikan" />
        <Tiles active={active} />
        <Col top={CARD2} gap={16}>
          <Dim at={cue("kepala")} icon="body" jp="[頭|あたま]から[足|あし]へ" id="dari kepala ke kaki" size={50} hl />
          <Dim at={cue("tengah")} icon="body" jp="[中心|ちゅうしん]から[末端|まったん]へ" id="dari tengah tubuh ke ujung jari" size={50} hl />
          <Dim at={cue("Yang")} icon="bulb" jp="[順番|じゅんばん]を[覚|おぼ]えよう" id="yang mudah diingat adalah urutannya" size={46} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- Scammon graph (shapes only) ----------
type Pt = [number, number]; // [age 0–20, growth 0–200]
const CURVES: { key: string; jp: string; pts: Pt[]; label: Pt }[] = [
  { key: "shinkei", jp: "[神経型|しんけいがた]", pts: [[0, 25], [1, 45], [2, 60], [4, 80], [6, 90], [8, 95], [12, 98], [16, 99], [20, 100]], label: [0.6, 132] },
  { key: "rinpa", jp: "リンパ[型|がた]", pts: [[0, 10], [2, 50], [4, 90], [6, 125], [8, 155], [10, 180], [12, 190], [14, 170], [16, 140], [18, 115], [20, 100]], label: [3.2, 178] },
  { key: "ippan", jp: "[一般型|いっぱんがた]", pts: [[0, 6], [1, 20], [2, 28], [4, 35], [8, 44], [11, 52], [13, 64], [15, 84], [17, 95], [20, 100]], label: [5.6, 64] },
  { key: "seishoku", jp: "[生殖型|せいしょくがた]", pts: [[0, 4], [4, 5], [8, 7], [11, 11], [13, 24], [15, 52], [17, 80], [20, 100]], label: [6.6, 26] },
];
const GX = L + 70;
const GW = W - 110;
const GY = 396;
const GH = 360;
const px = (a: number) => GX + (a / 20) * GW;
const py = (v: number) => GY + GH - (v / 200) * GH;
const path = (pts: Pt[]) => {
  const p = pts.map(([a, v]) => [px(a), py(v)]);
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
  }
  return d;
};
const Graph: React.FC<{ active: string | null }> = ({ active }) => {
  const { od } = useTone();
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 860 }}>
      <div style={{ position: "absolute", left: L, top: GY - 26, width: W, height: GH + 104, borderRadius: 30, background: CLAY_BG, boxShadow: RAISED_SM }} />
      <svg width={1080} height={860} style={{ position: "absolute", left: 0, top: 0 }}>
        <g stroke={CLAY_MUTED} strokeWidth={5} strokeLinecap="round" fill="none">
          <line x1={GX} y1={GY - 6} x2={GX} y2={GY + GH} />
          <line x1={GX} y1={GY + GH} x2={GX + GW + 10} y2={GY + GH} />
          <path d={`M${GX - 10} ${GY + 8} L${GX} ${GY - 8} L${GX + 10} ${GY + 8}`} />
          <path d={`M${GX + GW - 4} ${GY + GH - 10} L${GX + GW + 12} ${GY + GH} L${GX + GW - 4} ${GY + GH + 10}`} />
        </g>
        {CURVES.filter((c) => c.key !== active).map((c) => (
          <path key={c.key} d={path(c.pts)} stroke="#BDB3AA" strokeWidth={12} strokeLinecap="round" fill="none" />
        ))}
        {CURVES.filter((c) => c.key === active).map((c) => (
          <path key={c.key} d={path(c.pts)} stroke={O} strokeWidth={16} strokeLinecap="round" fill="none" />
        ))}
      </svg>
      {CURVES.filter((c) => c.key === active).map((c) => (
        <div key={c.key} style={{ position: "absolute", left: px(c.label[0]), top: py(c.label[1]) - 56, fontSize: 34, fontWeight: 900, color: O, lineHeight: 1.6, whiteSpace: "nowrap", background: "rgba(255,250,243,0.92)", borderRadius: 16, padding: "0 12px 4px" }}>
          <Jp text={c.jp} kanaColor={INK} />
        </div>
      ))}
      <div style={{ position: "absolute", left: GX + 18, top: GY - 22, fontSize: 24, fontWeight: 900, color: od, lineHeight: 1.6 }}>
        <Jp text="[大|おお]きさ" kanaColor={od} />
      </div>
      <div style={{ position: "absolute", left: GX - 30, top: GY + GH + 10, fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.6 }}>
        <Jp text="[生|う]まれた[時|とき]" kanaColor={od} />
      </div>
      <div style={{ position: "absolute", left: GX + GW - 110, top: GY + GH + 10, fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.6 }}>
        <Jp text="[大人|おとな]" kanaColor={od} />
      </div>
    </div>
  );
};

// ---------- scene 2 ----------
const Kyokusen: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const b = [cue(), cue("Shinkei-gata"), cue("Rinpa-gata"), cue("Ippan-gata"), cue("Seishoku-gata")];
  const keys = ["shinkei", "rinpa", "ippan", "seishoku"];
  let active: string | null = null;
  b.slice(1).forEach((f, i) => {
    if (frame >= f - 4) active = keys[i];
  });
  const CARD = GY + GH + 110;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Graph active={active} />

      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="スキャモンの[発育曲線|はついくきょくせん]" id="kurva pertumbuhan Scammon" size={56} />
        <Col top={CARD}>
          <Dim at={cue("Tidak")} icon="bulb" jp="[一緒|いっしょ]には[育|そだ]たない" id="tidak tumbuh bersamaan" size={50} style={BIG} />
          <Dim at={cue("empat")} icon="stairs" jp="4つのパターン" id="empat pola pertumbuhan" size={50} hl style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[1]} to={b[2]}>
        <SubHead jp="[神経型|しんけいがた]" id="otak dan saraf" cue="Shinkei-gata" />
        <Col top={CARD}>
          <Dim at={cue("Tumbuh")} icon="thought" jp="[乳幼児期|にゅうようじき]に[急|きゅう]に[伸|の]びる" id="tumbuh sangat cepat sejak kecil" size={46} hl style={BIG} />
          <Dim at={cue("kepala")} icon="child" jp="[子|こ]どもの[頭|あたま]が[大|おお]きい" id="karena itu kepala anak tampak besar" size={46} style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[2]} to={b[3]}>
        <SubHead jp="リンパ[型|がた]" id="jaringan kekebalan tubuh" cue="Rinpa-gata" />
        <Col top={CARD}>
          <Dim at={cue("melebihi")} icon="shield" jp="12[歳|さい]ごろが[最大|さいだい]" id={"paling besar sekitar umur 12,\nmelebihi orang dewasa"} size={50} hl style={BIG} />
          <Dim at={cue("mengecil")} icon="shield" jp="そのあと[小|ちい]さくなる" id="lalu mengecil" size={46} style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[3]} to={b[4]}>
        <SubHead jp="[一般型|いっぱんがた]" id="tinggi, berat, otot, tulang" cue="Ippan-gata" />
        <Col top={CARD}>
          <Dim at={cue("Melesat")} icon="body" jp="[乳児期|にゅうじき]と[思春期|ししゅんき]" id={"melesat dua kali:\nsaat bayi dan saat pubertas"} size={54} hl style={{ padding: "76px 28px 78px" }} />
        </Col>
      </Fader>

      <Fader from={b[4]}>
        <SubHead jp="[生殖型|せいしょくがた]" id="organ reproduksi" cue="Seishoku-gata" />
        <Col top={CARD}>
          <Dim at={cue("Lama")} icon="adult" jp="[思春期|ししゅんき]から[急|きゅう]に[伸|の]びる" id={"lama tenang, lalu cepat tumbuh\nsejak pubertas"} size={54} hl style={{ padding: "76px 28px 78px" }} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC87: UnitSpec = {
  num: 87,
  part: 1,
  series: "[身体|しんたい]の[成長|せいちょう]と[発達|はったつ]",
  seriesId: "Pertumbuhan Tubuh",
  stars: 2,
  dir: "v87",
  musicSec: 200,
  look: "clay",
  terms: ["shintai", "seichou", "hattatsu", "kubi", "suwaru", "negaeri", "Scammon", "Shinkei-gata", "Rinpa-gata", "Ippan-gata", "Seishoku-gata", "Kubo-san"],
  spelling: [
    [/^shingtai/, "shintai"],
    [/^Sukyamong/, "Scammon"],
    [/^Shingkei/, "Shinkei"],
    [/^Rimpa/, "Rinpa"],
    [/^Ippang/, "Ippan"],
  ],
  merge: [
    ["shinkei gata", "Shinkei-gata"],
    ["rinpa gata", "Rinpa-gata"],
    ["ippan gata", "Ippan-gata"],
    ["seishoku gata", "Seishoku-gata"],
    ["tiga kilogram", "3 kg"],
    ["enam kilogram", "6 kg"],
    ["lima puluh sentimeter", "50 cm"],
  ],
  keep: ["shintai no seichou to hattatsu", "kubi ga suwaru", "Kubo-san", "3 kg", "6 kg", "50 cm", "tiga kali lipat", "dua kali lipat", "satu setengah kali", "empat pola", "orang dewasa", "ujung jari"],
  cover: {
    jp: "1[年|ねん]で[体重|たいじゅう]が[約|やく]3[倍|ばい]！",
    id: "Setahun,\nberat badan jadi tiga kali lipat!",
    icons: ["question"],
  },
  hookCue: "Dalam",
  title: { cue: "Temanya", jp: "[身体|しんたい]の[成長|せいちょう]と[発達|はったつ]", id: "pertumbuhan dan\nperkembangan tubuh", icons: ["child"], size: 72, cardLead: 30 },
  scenes: [
    { id: "tumbuh", cue: "Mulai", spec: { kind: "custom", C: Tumbuh }, enter: "slide" },
    { id: "kyokusen", cue: ["perkiraan", "Lalu"], spec: { kind: "custom", C: Kyokusen }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Gerakan", jp: "[頭|あたま]から[足|あし]へ", id: "dari kepala ke kaki", size: 46 },
      { cue: "Saraf", jp: "[神経|しんけい]は[早|はや]い、[生殖|せいしょく]は[遅|おそ]い", id: "saraf paling dulu, reproduksi paling akhir", size: 42 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: KUBO,
    avatarBadge: "scale",
    who: "[久保|くぼ]さん",
    lines: ["[久保|くぼ]さんの[孫|まご]は3kgで[生|う]まれ、[今|いま]は6kgです。", "[首|くび]はほぼすわりましたが、", "[寝返|ねがえ]りはまだです。"],
    ask: "[今|いま]、[何|なん]か[月|げつ]くらいですか。",
    idLines: ["Cucu [久保|くぼ]さん lahir 3 kg, sekarang 6 kg.", "Lehernya sudah hampir tegak,", "tetapi belum bisa berguling.", "Kira-kira umur berapa?"],
    askCue: "Kira-kira",
    A: { jp: "3か[月|げつ]くらい", id: "sekitar tiga bulan", size: 40 },
    B: { jp: "6か[月|げつ]くらい", id: "sekitar enam bulan", size: 40 },
    bEnd: ["B", "bulan"],
    size: 34,
    answer: { letter: "A", why: "3〜4か[月|げつ]で[体重|たいじゅう]は[約|やく]2[倍|ばい]", whyId: "Berat dua kali lipat\ndi umur 3–4 bulan" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

const Base = makeUnitVideo(SPEC87);
/** Furigana never smaller than 18 px (small labels, quiz options); `.tight` packs long readings over small kanji. */
const RT_MIN = [
  "@property --rb { syntax: '<length>'; inherits: true; initial-value: 0px; }",
  "ruby { --rb: 1em; }",
  "rt { font-size: max(calc(var(--rb) * 0.36), 18px) !important; letter-spacing: clamp(-4px, calc((var(--rb) - 50px) * 0.16), 1px) !important; }",
  ".tight rt { letter-spacing: -5px !important; }",
].join("\n");
export const Video87: React.FC<UnitProps> = (p) => (
  <>
    <style>{RT_MIN}</style>
    <Base {...p} />
  </>
);
export const calculateVideo87Metadata = makeMetadata(SPEC87);
