import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Card, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitProps, UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { Head, INK, O, OD, TextPair, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, RAISED_SM } from "../components/materi/look";
import { ClayAvatar, ClayPerson, type ClayPersonProps } from "../components/materi/ClayPerson";
import { StepFlow } from "../components/materi/StepPills";

// Video 77 · 介護過程② · ケアマネジメント (★★★, kuis A, jawaban di layar). Unit 15 engine, look "clay", closing "site".
// 石川さん (pengguna, berdiri/duduk tegak, tersenyum) = the same ClayPerson in scenes 3b–7c. Staff have their own
// hair/colour; quiz 藤井さん is a different staff (ClayAvatar). Figures face the person/card they relate to and
// always stand on a ground line (contact shadow). Six-step bar (3 + 3 rows) stays still for the whole flow scene,
// pages slide in per step. 7a–7c: ケアプラン card on top, 介護計画 card below, arrow down ("berdasarkan").
// No organ images. Furigana ≥ 18 px (RT_MIN). Colours: blue / soft green / cream / brown / grey, no purple or pink.

const L = SAFE.left;
const W = SAFE_WIDTH;

// ---------- people ----------
const ISHI: ClayPersonProps = { role: "elder", sex: "m", hair: "side", shirt: "#A98467", pants: "#7E8C99" };
/** care manager (flow scene, ケアプラン card) */
const CM: ClayPersonProps = { role: "staff", sex: "m", hair: "short", shirt: "#6F8FAF", pants: "#4A4E57" };
/** home helper (bath, implementation, 介護計画 card) */
const HELPER: ClayPersonProps = { role: "staff", sex: "f", hair: "short", hairColor: "#6B4A33", shirt: "#93B5A0", pants: "#5B6470" };
/** neighbour */
const NEIGH: ClayPersonProps = { role: "staff", sex: "f", hair: "bob", hairColor: "#3A2A21", shirt: "#E2CFAE", pants: "#8A6E58" };
/** quiz: 藤井さん (visiting care worker, different hair and colour) */
const FUJII: ClayPersonProps = { role: "staff", sex: "f", hair: "bob", hairColor: "#7A5236", shirt: "#8E949C" };

/** Drop transform/opacity once an entrance has settled (no lingering compositor layers). */
export const still = (st: React.CSSProperties, t: number): React.CSSProperties => (t > 0.995 ? {} : st);
export const enter = (t: number, dx = 40) => still(rise(t, 0, dx), t);

// ---------- stage (SVG people on a ground line) ----------
const GROUND_C = "#E3D3C2";
export type Fig = { x: number; p: ClayPersonProps; s?: number; t?: number };
/** Figures can reach above the box: the SVG is drawn taller (no overflow: visible). */
const PAD = 40;
export const Stage: React.FC<{ h: number; w?: number; figs: Fig[]; back?: React.ReactNode; front?: React.ReactNode; scale?: number; ground?: boolean; children?: React.ReactNode; style?: React.CSSProperties }> = ({
  h,
  w = W,
  figs,
  back,
  front,
  scale = 1,
  ground = true,
  children,
  style,
}) => (
  <div style={{ position: "relative", width: w, height: h, flexShrink: 0, ...style }}>
    <svg width={w} height={h + PAD} viewBox={`0 ${-PAD} ${w} ${h + PAD}`} style={{ position: "absolute", left: 0, top: -PAD }}>
      {ground && <line x1={16} x2={w - 16} y1={h - 10} y2={h - 10} stroke={GROUND_C} strokeWidth={8} strokeLinecap="round" />}
      <g transform={`translate(0 ${h - 12}) scale(${scale})`}>
        {back}
        {figs.map((f, i) => {
          const t = f.t ?? 1;
          if (t <= 0.01) return null;
          return (
            <g key={i} transform={`translate(${f.x / scale} 0) scale(${(f.s ?? 1) * (t > 0.995 ? 1 : 0.6 + 0.4 * t)})`} opacity={t > 0.995 ? undefined : Math.min(1, t * 2)}>
              <ClayPerson {...f.p} />
            </g>
          );
        })}
        {front}
      </g>
    </svg>
    {children}
  </div>
);

/** Clay bathtub (bottom at y 0, centred). */
const Tub: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} 0) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={120} ry={9} fill="rgba(120,80,50,0.2)" />
    <rect x={-104} y={-104} width={208} height={98} rx={36} fill="#DADADA" />
    <rect x={-120} y={-120} width={240} height={28} rx={14} fill="#D9D9D9" />
    <rect x={-100} y={-110} width={200} height={12} rx={6} fill="#9CC3D9" />
    <circle cx={-70} cy={-4} r={10} fill="#B9ADA5" />
    <circle cx={70} cy={-4} r={10} fill="#B9ADA5" />
  </g>
);
/** Clay house (bottom at y 0). */
const House: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} 0) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={140} ry={10} fill="rgba(120,80,50,0.2)" />
    <rect x={-112} y={-190} width={224} height={190} rx={22} fill="#D9AE7C" />
    <path d="M-150 -170 Q-150 -186 -136 -196 L-14 -282 Q0 -292 14 -282 L136 -196 Q150 -186 150 -170 Q150 -158 136 -158 L-136 -158 Q-150 -158 -150 -170 Z" fill={OD} />
    <rect x={-34} y={-104} width={68} height={104} rx={14} fill="#C59A6A" />
    <circle cx={20} cy={-52} r={6} fill="#7A5A3E" />
    <rect x={-96} y={-140} width={46} height={44} rx={10} fill="#FFFFFF" />
    <rect x={50} y={-140} width={46} height={44} rx={10} fill="#FFFFFF" />
  </g>
);
/** Shopping bag (bottom at y 0). */
const Bag: React.FC<{ x: number; y?: number }> = ({ x, y = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-14 -50 Q-14 -70 0 -70 Q14 -70 14 -50" fill="none" stroke="#8A6E58" strokeWidth={6} strokeLinecap="round" />
    <rect x={-26} y={-54} width={52} height={54} rx={10} fill="#D9AE7C" />
  </g>
);

/** Speech balloon (HTML, positioned inside a Stage), tail at the bottom-left or bottom-right.
 * Width follows the text (`w` is the minimum); break long lines with "\n" in jp/id. */
export const Balloon: React.FC<{ t: number; x: number; y: number; w: number; jp: string; id: string; size?: number; tail?: "left" | "right" }> = ({ t, x, y, w, jp, id, size = 40, tail = "left" }) => {
  if (t <= 0.02) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: "max-content", ...still({ scale: String(0.4 + 0.6 * t), opacity: Math.min(1, t * 2) }, t), transformOrigin: tail === "left" ? "8% 100%" : "92% 100%" }}>
      <div style={{ width: "max-content", minWidth: w, boxSizing: "border-box", background: "#FFFFFF", border: `3px solid ${O}`, borderRadius: 40, boxShadow: RAISED_SM, padding: "8px 18px 12px", textAlign: "center" }}>
        <TextPair jp={jp} id={id} size={size} idSize={28} align="center" />
      </div>
      <svg width={60} height={40} style={{ position: "absolute", ...(tail === "left" ? { left: 30 } : { right: 30, transform: "scaleX(-1)" }), bottom: -30 }} viewBox="0 0 60 40">
        <path d="M40 0 L4 36 L56 4" fill="#FFFFFF" stroke={O} strokeWidth={3} strokeLinejoin="round" />
        <rect x={36} y={-6} width={24} height={10} fill="#FFFFFF" />
      </svg>
    </div>
  );
};

// ---------- cards ----------
export const PCard: React.FC<{ t: number; icon?: Icon15Kind; jp: string; id?: string; size?: number; idSize?: number; hl?: boolean; style?: React.CSSProperties; center?: boolean; idLine?: number }> = ({
  t,
  icon,
  jp,
  id,
  size = 42,
  idSize = 28,
  hl,
  style,
  center,
  idLine,
}) => (
  <Card accent={O} style={{ ...enter(t), display: "flex", alignItems: "center", justifyContent: center ? "center" : undefined, gap: 18, padding: "10px 24px 12px", background: hl ? CLAY_EMPH : undefined, ...style }}>
    {icon && <Icon15 kind={icon} size={80} />}
    <div style={{ flex: center ? undefined : 1, minWidth: 0 }}>
      <TextPair jp={jp} id={id} size={size} idSize={idSize} align={center ? "center" : "left"} idLine={idLine} />
    </div>
  </Card>
);
export const At: React.FC<{ at: number } & Omit<React.ComponentProps<typeof PCard>, "t">> = ({ at, ...p }) => {
  const t = useSpringAt(at - 4, 14);
  if (t <= 0.001) return <div style={{ visibility: "hidden" }}><PCard t={1} {...p} /></div>;
  return <PCard t={t} {...p} />;
};

// ---------- pages that slide in (page 0 is there from the start) ----------
export type Page = { at: number; top?: number; gap?: number; el: React.ReactNode };
export const Pages: React.FC<{ pages: Page[]; top: number }> = ({ pages, top }) => {
  const frame = useCurrentFrame();
  const ins = pages.map((p, i) => (i === 0 ? 1 : Math.min(1, Math.max(0, (frame - (p.at - 8)) / 14))));
  const ease = (x: number) => 1 - Math.pow(1 - x, 3);
  return (
    <>
      {pages.map((p, i) => {
        const x = (1 - ease(ins[i])) * 1100 - (i + 1 < pages.length ? ease(ins[i + 1]) : 0) * 1100;
        if (x >= 1100 || x <= -1100) return null;
        return (
          <div key={i} style={{ position: "absolute", top: p.top ?? top, left: L, width: W, display: "flex", flexDirection: "column", gap: p.gap ?? 22, ...(Math.abs(x) > 0.5 ? { translate: `${x}px 0px` } : {}) }}>
            {p.el}
          </div>
        );
      })}
    </>
  );
};

const Scene: React.FC<{ jp: string; id: string; size?: number; children: React.ReactNode }> = ({ jp, id, size, children }) => (
  <AbsoluteFill style={{ fontFamily: FONT }}>
    <Head head={{ jp, id, size }} />
    {children}
  </AbsoluteFill>
);

// ---------- scenes ----------
/** 3a: 利用者 ⇔ 社会資源. */
const Tsunagu: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const a = useSpringAt(cue() - 2, 14);
  const left = useSpringAt(cue("orang") - 4, 14);
  const right = useSpringAt(cue("shakai") - 4, 14);
  const sumber = useSpringAt(cue("sumber") - 4, 14);
  const arrow = interpolate(frame, [cue() - 2, cue() + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const { od } = useTone();
  const lab = (jp: string, id: string, t: number) => (
    <div style={{ textAlign: "center", ...still(rise(t, 20), t) }}>
      <div style={{ fontSize: 50, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 30, fontWeight: 900, color: od, lineHeight: 1.2 }}>{id}</div>
    </div>
  );
  return (
    <Scene jp="ケアマネジメント" id="artinya" size={84}>
      <div style={{ position: "absolute", top: 520, left: L, width: W, display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div style={{ width: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, ...still(popIn(Math.max(left, a * 0.999), 0.6), Math.max(left, a)) }}>
          <ClayAvatar size={270} person={{ role: "elder", sex: "f", glasses: true }} />
          {lab("[利用者|りようしゃ]", "beliau", 1)}
        </div>
        <div style={{ width: 220, marginTop: 90, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <svg width={220} height={90} viewBox="0 0 220 90">
            <path d={`M30 45 L${30 + 160 * arrow} 45`} stroke={O} strokeWidth={14} strokeLinecap="round" />
            {arrow > 0.9 && <path d="M168 20 L196 45 L168 70" fill="none" stroke={O} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />}
            {arrow > 0.9 && <path d="M52 20 L24 45 L52 70" fill="none" stroke={O} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />}
          </svg>
          <div style={{ fontSize: 30, fontWeight: 900, color: od, ...still(rise(arrow, 10), arrow) }}>menghubungkan</div>
        </div>
        <div style={{ width: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, ...still(popIn(right, 0.6), right) }}>
          <div style={{ width: 270, height: 270, borderRadius: 135, background: CLAY_BG, boxShadow: RAISED_SM, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
            <Icon15 kind="building" size={112} />
            <Icon15 kind="family" size={112} />
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 50, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
              <Jp text="[社会資源|しゃかいしげん]" kanaColor={INK} />
            </div>
            <div style={{ fontSize: 30, fontWeight: 900, color: od, lineHeight: 1.2, ...still(rise(sumber, 10), sumber), opacity: sumber > 0.02 ? Math.min(1, sumber * 1.6) : 0 }}>sumber bantuan</div>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1040, left: L, width: W, textAlign: "center" }}>
        <Card accent={O} style={{ ...enter(a, 0), display: "inline-block", padding: "14px 40px 18px", background: CLAY_EMPH }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: INK, lineHeight: 1.3 }}>
            menghubungkan beliau
            <br />
            dengan sumber bantuan
          </div>
        </Card>
      </div>
    </Scene>
  );
};

/** 3b: the example person. */
const Contoh: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 4, 14);
  const name = useSpringAt(cue("Ishikawa-san") - 4, 14);
  const say = useSpringAt(cue("Beliau") - 4, 12);
  return (
    <Scene jp="[石川|いしかわ]さんの[例|れい]" id="contoh [石川|いしかわ]さん">
      <div style={{ position: "absolute", top: 520, left: L, width: W, ...still(popIn(a, 0.85), a) }}>
        <Stage
          h={560}
          scale={1.3}
          figs={[{ x: 250, p: { ...ISHI, facing: 1, smile: 0.9 } }]}
          back={<House x={560 / 1.3} s={1} />}
        >
          <Balloon t={say} x={370} y={-60} w={500} jp={"「[自分|じぶん]の[家|いえ]で\n[暮|く]らしたい」"} id={"\"Saya ingin tetap tinggal\ndi rumah sendiri\""} size={44} />
        </Stage>
      </div>
      <div style={{ position: "absolute", top: 1120, left: L, width: W, textAlign: "center", ...still(rise(name, 20), name), opacity: name > 0.02 ? Math.min(1, name * 1.6) : 0 }}>
        <span style={{ display: "inline-block", background: CLAY_BG, boxShadow: RAISED_SM, borderRadius: 30, padding: "4px 26px 8px", fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.6 }}>
          <Jp text="[石川|いしかわ]さん" kanaColor={INK} />
        </span>
      </div>
    </Scene>
  );
};

/** 4a/4b: formal + informal (two cards with a small scene each). */
const Shigen: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const dua = useSpringAt(cue("dua") - 6, 14);
  const fo = cue("Foomaru");
  const inf = cue("Infoomaru");
  const ex1 = cue("Contohnya");
  const ex2b = cue(["Infoomaru", "Contohnya"]);
  const t1 = useSpringAt(fo - 4, 14);
  const t2 = useSpringAt(inf - 4, 14);
  const l1 = useSpringAt(cue("seperti") - 4, 14);
  const l2 = useSpringAt(ex1 - 4, 14);
  const l3 = useSpringAt(cue("dukungan") - 4, 14);
  const l4 = useSpringAt(ex2b - 4, 14);
  const walk = frame >= ex2b - 4 && frame < ex2b + 50;
  const card = (lit: boolean, t: number, icon: Icon15Kind, jp: string, id: string, lines: { t: number; jp: string; id: string }[], stage: React.ReactNode) => (
    <Card accent={lit ? O : undefined} style={{ ...enter(Math.max(t, dua), 0), display: "flex", gap: 10, padding: "14px 18px 16px 22px", minHeight: 330, boxSizing: "border-box" }}>
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Icon15 kind={icon} size={84} />
          <TextPair jp={jp} id={t > 0.02 ? id : undefined} size={44} idSize={28} />
        </div>
        {lines.map((l, i) => (
          <div key={i} style={{ ...still(rise(l.t, 16), l.t), opacity: l.t > 0.02 ? Math.min(1, l.t * 1.6) : 0, background: CLAY_EMPH, borderRadius: 24, padding: "2px 16px 6px" }}>
            <TextPair jp={l.jp} id={l.id} size={34} idSize={26} />
          </div>
        ))}
      </div>
      {stage}
    </Card>
  );
  const ishiX = walk ? interpolate(frame, [ex2b - 4, ex2b + 50], [150, 205]) : frame >= ex2b + 50 ? 205 : 150;
  return (
    <Scene jp="2つの[社会資源|しゃかいしげん]" id="dua sumber bantuan">
      <div style={{ position: "absolute", top: 420, left: L, width: W, display: "flex", flexDirection: "column", gap: 26 }}>
        {card(
          frame >= fo - 4 && frame < inf - 4,
          t1,
          "building",
          "フォーマルサービス",
          "layanan resmi dari sistem",
          [
            { t: l1, jp: "[例|れい]：[介護保険|かいごほけん]", id: "asuransi kaigo" },
            { t: l2, jp: "[入浴|にゅうよく]の[介助|かいじょ]", id: "bantuan mandi" },
          ],
          <Stage
            w={290}
            h={300}
            scale={0.62}
            figs={[
              { x: 70, p: { ...HELPER, facing: 1, hand: "support" }, t: dua },
              { x: 150, p: { ...ISHI, facing: 1 }, t: dua },
            ]}
            back={l2 > 0.02 ? <Tub x={250 / 0.62} s={0.85} /> : null}
          />,
        )}
        {card(
          frame >= inf - 4,
          t2,
          "family",
          "インフォーマルサポート",
          "dukungan tidak resmi",
          [
            { t: l3, jp: "[家族|かぞく]・[近所|きんじょ]の[人|ひと]・ボランティア", id: "keluarga, tetangga, relawan" },
            { t: l4, jp: "[買|か]い[物|もの]の[付|つ]き[添|そ]い", id: "menemani berbelanja" },
          ],
          <Stage
            w={290}
            h={300}
            scale={0.62}
            figs={[
              { x: ishiX - 82, p: { ...NEIGH, facing: 1, step: walk ? frame / 4.2 + 1.5 : undefined }, t: dua },
              { x: ishiX, p: { ...ISHI, facing: 1, step: walk ? frame / 4.2 : undefined }, t: dua },
            ]}
            front={l4 > 0.02 ? <Bag x={(ishiX - 82) / 0.62 + 62} y={-84} /> : null}
          />,
        )}
      </div>
    </Scene>
  );
};

// ---------- flow scene (6 steps, bar still, pages slide) ----------
const STEPS = ["①インテーク", "②アセスメント", "③ケアプラン", "④[実施|じっし]", "⑤モニタリング", "⑥[終結|しゅうけつ]"];
const PAGE_TOP = 610;

const Flow: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const at = {
    p1: cue("Pertama"),
    p2: cue("Kedua"),
    p3: cue("Mau"),
    p4: cue("Ketiga"),
    p5: cue("Keempat"),
    p6: cue("Kelima"),
    p7: cue("Terakhir"),
  };
  const active = frame >= at.p7 - 6 ? 5 : frame >= at.p6 - 6 ? 4 : frame >= at.p5 - 6 ? 3 : frame >= at.p4 - 6 ? 2 : frame >= at.p2 - 6 ? 1 : frame >= at.p1 - 6 ? 0 : -1;
  const bar = useSpringAt(cue() - 4, 14);
  const a = useSpringAt(cue() + 2, 14);
  // per page entrances
  const k1 = useSpringAt(at.p1 - 2, 14);
  const k2 = useSpringAt(at.p2 - 2, 14);
  const k3 = useSpringAt(at.p3 - 2, 14);
  const k4 = useSpringAt(at.p4 - 2, 14);
  const k5 = useSpringAt(at.p5 - 2, 14);
  const k6 = useSpringAt(at.p6 - 2, 14);
  const k7 = useSpringAt(at.p7 - 2, 14);
  const tub = useSpringAt(cue("Ternyata") - 4, 14);
  const doc = useSpringAt(cue("disetujui") - 4, 12);
  const walkFrom = at.p5 + 6;
  const walkTo = cue("dijalankan") + 30;
  const wpos = interpolate(frame, [walkFrom, walkTo], [180, 420], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const walking = frame >= walkFrom && frame < walkTo;
  const neigh = useSpringAt(cue("tetangganya") - 4, 14);
  const stepCard = (t: number, icon: Icon15Kind, jp: string, id?: string) => <PCard t={t} icon={icon} jp={jp} id={id} size={46} idSize={30} hl />;
  const pair = (a1: { at: number; jp: string; id: string }, a2: { at: number; jp: string; id: string }) => (
    <div style={{ display: "flex", gap: 18 }}>
      <At at={a1.at} jp={a1.jp} id={a1.id} size={40} style={{ flex: 1 }} center />
      <At at={a2.at} jp={a2.jp} id={a2.id} size={40} style={{ flex: 1 }} center />
    </div>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "ケアマネジメントの[流|なが]れ", id: "alurnya", size: 70 }} />
      <div style={{ position: "absolute", top: 400, left: 0, width: 1080 - 48, ...still(rise(bar, 20), bar) }}>
        <StepFlow steps={STEPS} active={active} rows={[3, 3]} height={74} fontSize={32} gap={16} />
      </div>
      <Pages
        top={PAGE_TOP}
        pages={[
          {
            at: 0,
            top: 700,
            el: (
              <Stage
                h={460}
                scale={1.25}
                figs={[
                  { x: 270, p: { ...CM, facing: 1, hand: "clipboard" }, t: a },
                  { x: 600, p: { ...ISHI, facing: -1, smile: 0.9 }, t: a },
                ]}
              />
            ),
          },
          {
            at: at.p1,
            el: (
              <>
                {stepCard(k1, "consult", "インテーク（[受理面接|じゅりめんせつ]）", "wawancara awal")}
                {pair({ at: cue("Tanyakan"), jp: "[基本|きほん]の[情報|じょうほう]", id: "info dasar" }, { at: cue("bangun"), jp: "[信頼関係|しんらいかんけい]", id: "rasa percaya" })}
                <Stage
                  h={330}
                  scale={0.92}
                  figs={[
                    { x: 250, p: { ...CM, facing: 1, hand: "clipboard" } },
                    { x: 600, p: { ...ISHI, facing: -1, pose: "sit", smile: 0.9 } },
                  ]}
                />
              </>
            ),
          },
          {
            at: at.p2,
            el: (
              <>
                {stepCard(k2, "magnifier", "アセスメント（[課題分析|かだいぶんせき]）")}
                <At at={cue("Di")} jp="くわしい[情報|じょうほう] → ニーズをはっきりさせる" id="info rinci → kebutuhan jadi jelas" size={38} />
                <Stage
                  h={400}
                  scale={1.05}
                  figs={[
                    { x: 170, p: { ...CM, facing: 1, hand: "clipboard" } },
                    { x: 430, p: { ...ISHI, facing: 1, smile: 0.5 } },
                  ]}
                  back={tub > 0.02 ? <g opacity={tub > 0.995 ? undefined : tub}><Tub x={690 / 1.05} s={1} /></g> : null}
                />
              </>
            ),
          },
          {
            at: at.p3,
            el: (
              <>
                {stepCard(k3, "magnifier", "アセスメント（[課題分析|かだいぶんせき]）")}
                <PCard t={k3} icon="contractOk" jp={"ほかの[人|ひと]に[聞|き]く[前|まえ]に、\n[本人|ほんにん]の[同意|どうい]"} id="sebelum bertanya ke orang lain, minta persetujuan beliau" size={40} hl />
                <Stage
                  h={310}
                  scale={0.9}
                  figs={[
                    { x: 200, p: { ...CM, facing: 1, hand: "clipboard" } },
                    { x: 450, p: { ...ISHI, facing: -1, smile: 0.9 } },
                    { x: 730, p: { ...NEIGH, facing: -1 }, t: neigh },
                  ]}
                />
              </>
            ),
          },
          {
            at: at.p4,
            el: (
              <>
                {stepCard(k4, "plan", "ケアプラン[作成|さくせい]", "menyusun rencana")}
                <At at={cue("Rencananya")} jp="[話|はな]し[合|あ]う → [本人|ほんにん]の[同意|どうい]（[文書|ぶんしょ]）" id="dibahas bersama → disetujui tertulis" size={40} />
                <At at={cue("bersama")} jp="サービス[担当者会議|たんとうしゃかいぎ]" id="rapat para pemberi layanan" size={32} idSize={26} style={{ alignSelf: "center", padding: "6px 26px 8px" }} />
                <Stage
                  h={270}
                  scale={0.8}
                  figs={[
                    { x: 210, p: { ...CM, facing: 1, hand: "clipboard" } },
                    { x: 560, p: { ...ISHI, facing: -1, pose: "sit", smile: 0.9 } },
                  ]}
                >
                  <div style={{ position: "absolute", left: 330, top: 40, ...still(popIn(doc, 0.5), doc), opacity: doc > 0.02 ? 1 : 0 }}>
                    <Icon15 kind="contractOk" size={140} />
                  </div>
                </Stage>
              </>
            ),
          },
          {
            at: at.p5,
            el: (
              <>
                {stepCard(k5, "walkPair", "[実施|じっし]", "layanan dijalankan")}
                <Stage
                  h={460}
                  scale={1.15}
                  figs={[
                    { x: wpos - 110, p: { ...HELPER, facing: 1, hand: "support", step: walking ? frame / 4.2 + 1.5 : undefined } },
                    { x: wpos, p: { ...ISHI, facing: 1, smile: 0.9, step: walking ? frame / 4.2 : undefined } },
                  ]}
                  back={<Tub x={720 / 1.15} s={0.95} />}
                />
              </>
            ),
          },
          {
            at: at.p6,
            el: (
              <>
                {stepCard(k6, "calendar", "モニタリング", "memantau")}
                {pair({ at: cue("Apakah"), jp: "[目標|もくひょう]は[達成|たっせい]？", id: "tujuan tercapai?" }, { at: cue(["Apakah", "Apakah"]), jp: "ニーズは[変|か]わった？", id: "kebutuhan berubah?" })}
                <Stage
                  h={360}
                  figs={[
                    { x: 250, p: { ...CM, facing: 1, hand: "clipboard" } },
                    { x: 600, p: { ...ISHI, facing: -1, smile: 1 } },
                  ]}
                />
              </>
            ),
          },
          {
            at: at.p7,
            el: (
              <>
                {stepCard(k7, "envelope", "[終結|しゅうけつ]", "penutupan")}
                <At at={cue("Setelah")} icon="consult" jp="また[相談|そうだん]できる" id="tetap boleh berkonsultasi lagi" size={44} hl />
                <Stage
                  h={360}
                  figs={[
                    { x: 250, p: { ...CM, facing: 1, hand: "wave" } },
                    { x: 600, p: { ...ISHI, facing: -1, smile: 1, hand: "wave" } },
                  ]}
                />
              </>
            ),
          },
        ]}
      />
    </AbsoluteFill>
  );
};

/** 7a–7c: ケアプラン (top) → 介護計画 (bottom). Lines grow in at their cue; the arrow draws at "berdasarkan". */
const Line: React.FC<{ at: number; until?: number; jp: string; id: string; size?: number }> = ({ at, until = 1e9, jp, id, size = 36 }) => {
  const g = useSpringAt(at - 4, 200, 12);
  const c = useSpringAt(until - 6, 200, 12);
  const s = useSpringAt(at - 2, 14);
  const t = g * (1 - c);
  if (t <= 0.001) return null;
  return (
    <div style={{ height: t > 0.995 ? undefined : 92 * t, overflow: t > 0.995 ? undefined : "hidden" }}>
      <div style={{ ...still(rise(s, 0, 30), s), background: CLAY_EMPH, borderRadius: 24, padding: "2px 18px 6px", marginTop: 8 }}>
        <TextPair jp={jp} id={id} size={size} idSize={26} />
      </div>
    </div>
  );
};
const PlanCard: React.FC<{ lit: boolean; icon: Icon15Kind; jp: string; id?: string; fig: React.ReactNode; children: React.ReactNode }> = ({ lit, icon, jp, id, fig, children }) => (
  <Card accent={lit ? O : undefined} style={{ padding: "14px 22px 18px", position: "relative" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18, minHeight: 118 }}>
      <Icon15 kind={icon} size={90} />
      <div style={{ flex: 1 }}>
        <TextPair jp={jp} id={id} size={64} idSize={30} />
      </div>
      {fig}
    </div>
    {children}
  </Card>
);
const DuaRencana: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const a = useSpringAt(cue() - 4, 14);
  const kp = cue("Kea");
  const kk = cue("Kaigo");
  const based = cue("berdasarkan");
  const arrow = interpolate(frame, [based - 6, based + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ex = useSpringAt(cue("Misalnya") - 4, 14);
  const { od } = useTone();
  return (
    <Scene jp="2つの[計画|けいかく]" id="dua rencana">
      <div style={{ position: "absolute", top: 410, left: L, width: W, display: "flex", flexDirection: "column", ...enter(a, 0) }}>
        <PlanCard
          lit={frame >= kp - 4 && frame < kk - 4}
          icon="plan"
          jp="ケアプラン"
          id={frame >= kp - 4 ? "rencana induk" : undefined}
          fig={
            <Stage w={150} h={150} scale={0.45} ground={false} figs={[{ x: 75, p: { ...CM, facing: -1, hand: "clipboard" } }]} />
          }
        >
          <Line at={kp} jp="＝[全体|ぜんたい]の[計画|けいかく]" id="rencana menyeluruh" />
          <Line at={cue("umumnya")} until={kk} jp="[介護支援専門員|かいごしえんせんもんいん]（ケアマネジャー）など" id="umumnya dibuat ケアマネジャー" size={34} />
          <Line at={cue("Bantuan")} until={kk} jp="[近所|きんじょ]の[人|ひと]の[支援|しえん]も[入|はい]ることがある" id="dukungan tetangga pun bisa masuk" size={34} />
        </PlanCard>
        <div style={{ height: 86, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
          <svg width={60} height={90} viewBox="0 0 60 90">
            <path d="M30 6 L30 70" stroke={arrow > 0 ? O : "#D8C8B8"} strokeWidth={12} strokeLinecap="round" />
            <path d="M10 56 L30 80 L50 56" fill="none" stroke={arrow > 0 ? O : "#D8C8B8"} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ fontSize: 34, fontWeight: 900, color: od, lineHeight: 1.6, whiteSpace: "nowrap", clipPath: `inset(-20px ${(1 - arrow) * 100}% -20px 0)` }}>
            <Jp text="ケアプランに[基|もと]づいて[作|つく]る" kanaColor={INK} />
          </div>
        </div>
        <PlanCard
          lit={frame >= kk - 4}
          icon="walkPair"
          jp="[介護計画|かいごけいかく]"
          id={frame >= kk - 4 ? "lebih konkret" : undefined}
          fig={
            <Stage
              w={200}
              h={150}
              scale={0.45}
              ground={false}
              figs={[
                { x: 50, p: { ...HELPER, facing: 1, hand: "support" } },
                { x: 120, p: { ...ISHI, facing: 1 } },
              ]}
              back={ex > 0.02 ? <Tub x={175 / 0.45} s={0.8} /> : null}
            />
          }
        >
          <Line at={kk} jp="＝[具体的|ぐたいてき]な[方法|ほうほう]" id="cara yang konkret" />
          <Line at={cue("Misalnya")} jp="[例|れい]：[訪問介護計画|ほうもんかいごけいかく]" id="mis. cara membantu masuk ke bak mandi" size={34} />
        </PlanCard>
      </div>
    </Scene>
  );
};

export const SPEC77: UnitSpec = {
  num: 77,
  part: 2,
  series: "[介護過程|かいごかてい]②",
  seriesId: "Proses Kaigo",
  stars: 3,
  dir: "v77",
  musicSec: 200,
  look: "clay",
  terms: [
    "kea",
    "Kea",
    "puran",
    "puran,",
    "kaigo",
    "Kaigo",
    "keikaku",
    "manejimento",
    "shakai",
    "shigen",
    "Foomaru",
    "Infoomaru",
    "inteeku",
    "Inteeku",
    "asesumento",
    "Asesumento",
    "jisshi",
    "monitaringu",
    "Monitaringu",
    "shuuketsu",
    "maneejaa",
    "dei",
    "saabisu",
    "Ishikawa-san",
    "Fujii-san",
  ],
  spelling: [
    [/^purang/, "puran"],
    [/^shigeng/, "shigen"],
    [/^manejaa/, "maneejaa"],
  ],
  keep: ["kea puran", "kaigo keikaku", "kea manejimento", "shakai shigen,", "kea maneejaa", "dei saabisu", "Ishikawa-san", "Fujii-san", "Teman Belajar"],
  cover: {
    jp: "ケアプランと[介護計画|かいごけいかく]、\n[何|なに]が[違|ちが]う？",
    id: "Dua rencana,\napa bedanya?",
    icons: ["question"],
  },
  hookCue: "Ada",
  title: { cue: "Temanya", jp: "ケアマネジメント", id: "Menghubungkan beliau dengan bantuan", icons: ["people"], size: 86, cardLead: 30 },
  scenes: [
    { id: "tsunagu", cue: "menghubungkan", spec: { kind: "custom", C: Tsunagu } },
    { id: "contoh", cue: "Kita", spec: { kind: "custom", C: Contoh }, enter: "slide" },
    { id: "shigen", cue: "Sumber", spec: { kind: "custom", C: Shigen }, enter: "slide" },
    { id: "flow", cue: "Sekarang", spec: { kind: "custom", C: Flow }, enter: "slide" },
    { id: "dua", cue: ["Terakhir", "Sekarang"], spec: { kind: "custom", C: DuaRencana }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Kea", jp: "ケアマネジメント → [社会資源|しゃかいしげん]とつなぐ", id: "menghubungkan", size: 38 },
      { cue: "Inteeku", jp: "インテーク → [基本|きほん]の[情報|じょうほう]", id: "info dasar", size: 38 },
      { cue: "Asesumento", jp: "アセスメント → くわしい[情報|じょうほう]", id: "info rinci", size: 38 },
      { cue: "Monitaringu", jp: "モニタリング → [今|いま]も[合|あ]っている？", id: "masih cocok?", size: 38 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: FUJII,
    who: "[藤井|ふじい]さん",
    lines: ["ケアプランでは、[入浴|にゅうよく]はデイサービスです。", "[利用者|りようしゃ]さんが[訪問介護|ほうもんかいご]の[藤井|ふじい]さんに", "「[家|いえ]でお[風呂|ふろ]に[入|はい]りたい」と[言|い]いました。"],
    ask: "[藤井|ふじい]さんはどうしますか。",
    idLines: ["Di ケアプラン, mandi dilakukan di day service. Beliau ingin mandi di rumah.", "Apa yang dilakukan [藤井|ふじい]さん?"],
    askCue: "Apa",
    A: { jp: "[上司|じょうし]とケアマネジャーに、\n[本人|ほんにん]の[希望|きぼう]を[伝|つた]える", id: "menyampaikan keinginan beliau\nkepada atasan dan ケアマネジャー", size: 32 },
    B: { jp: "[介護計画|かいごけいかく]に[入浴|にゅうよく]を[加|くわ]えて、\n[今週|こんしゅう]から[始|はじ]める", id: "menambahkan mandi ke [介護計画|かいごけいかく],\nlalu mulai minggu ini", size: 32 },
    bEnd: "ini",
    pillDelay: 14,
    size: 31,
    answer: { letter: "A", why: "ケアプランが[土台|どだい]", whyId: "[介護計画|かいごけいかく] mengikuti ケアプラン" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

const Base = makeUnitVideo(SPEC77);
/** Furigana never smaller than 18 px (small labels, quiz options). */
const RT_MIN = [
  "@property --rb { syntax: '<length>'; inherits: true; initial-value: 0px; }",
  "ruby { --rb: 1em; }",
  "rt { font-size: max(calc(var(--rb) * 0.36), 18px) !important; letter-spacing: clamp(-4px, calc((var(--rb) - 50px) * 0.16), 1px) !important; }",
].join("\n");
export const Video77: React.FC<UnitProps> = (p) => (
  <>
    <style>{RT_MIN}</style>
    <Base {...p} />
  </>
);
export const calculateVideo77Metadata = makeMetadata(SPEC77);
