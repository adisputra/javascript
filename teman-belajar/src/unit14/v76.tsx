import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Card, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitProps, UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, CLAY_MUTED, CLAY_SHADOW, RAISED_SM, SUNKEN, clayFill, useLook } from "../components/materi/look";
import { ClayPerson } from "../components/materi/ClayPerson";

// Video 76 · 介護過程① · 4つの段階 (★★★, kuis B). Unit 15 engine (registered with Unit 14 videos).
// One scene per step (アセスメント / 計画 / 実施 / 評価) so the 4-step bar stays still inside a step; sub-beats swap
// pages by sliding (no opacity fades on orange borders). In step ④ the bar folds away and a cycle appears.
// 森田さん: one flat cartoon (upright, smiling, grey hair, glasses, beige cardigan) with the care worker beside /
// slightly behind (plain blue shirt, no uniform). Quiz avatar (山口さん) is the engine icon, so it looks different.
// Quiz: no ✓/✕, no highlight. No organ images (no credit). Furigana min. 18 px (global rt rule below).
// Subtitle: Morita-sang → Morita-san, Yamaguchi-sang → Yamaguchi-san (automatic).

const L = SAFE.left;
const W = SAFE_WIDTH;
const SKIN = "#F3C9A2";
const HAIR = "#3A2A21";
const SHIRT = "#6F8FAF";
const PANTS = "#4A4E57";
const CARDI = "#C7AE8A";
const TROUSER = "#7E8C99";
const STEM = "#A08C78";
const PETAL = "#F4A261";
const LINE = "#E6D8CC";
const PALE = "#F3EEEA";
const DIM = "#8F847C";

// ---------- cards ----------
const PCard: React.FC<{ t: number; icon?: Icon15Kind; jp: string; id: string; size?: number; hl?: boolean }> = ({ t, icon, jp, id, size = 42, hl }) => (
  <Card accent={O} style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 18, padding: "8px 22px 10px", background: hl ? "#FFF0E6" : undefined }}>
    {icon && <Icon15 kind={icon} size={76} />}
    <div style={{ flex: 1 }}>
      <TextPair jp={jp} id={id} size={size} idSize={28} />
    </div>
  </Card>
);

const At: React.FC<{ at: number; icon?: Icon15Kind; jp: string; id: string; size?: number; hl?: boolean }> = ({ at, ...p }) => {
  const t = useSpringAt(at - 4, 14);
  return <PCard t={t} {...p} />;
};

const Note: React.FC<{ at: number; jp: string; id: string }> = ({ at, jp, id }) => {
  const t = useSpringAt(at - 4, 14);
  return (
    <div style={{ ...rise(t, 0, 20), textAlign: "center" }}>
      <TextPair jp={jp} id={id} size={44} idSize={26} align="center" />
    </div>
  );
};

const BigIcon: React.FC<{ t: number; kind: Icon15Kind; size?: number }> = ({ t, kind, size = 170 }) => (
  <div style={{ display: "flex", justifyContent: "center", ...popIn(t, 0.7) }}>
    <Icon15 kind={kind} size={size} />
  </div>
);

// ---------- 4-step bar ----------
const STEPS = ["アセスメント", "[計画|けいかく]", "[実施|じっし]", "[評価|ひょうか]"];
const BAR_TOP = 404;
const PILL_W = [214, 150, 150, 150];
const ARROW_W = 44;
const pillX = (i: number) => {
  const total = PILL_W.reduce((a, b) => a + b, 0) + ARROW_W * 3;
  let x = L + (W - total) / 2;
  for (let k = 0; k < i; k++) x += PILL_W[k] + ARROW_W;
  return x;
};

const StepBar: React.FC<{ active: number; fold?: number; back?: number }> = ({ active, fold = 0, back = 0 }) => {
  if (fold >= 1) return null;
  const x0 = pillX(0) + PILL_W[0] / 2;
  const x3 = pillX(3) + PILL_W[3] / 2;
  const len = 900;
  const clay = useLook() === "clay";
  return (
    <div style={{ position: "absolute", top: BAR_TOP, left: 0, width: 1080, height: 140, scale: `1 ${1 - fold}`, transformOrigin: "50% 0%", fontFamily: FONT }}>
      {STEPS.map((s, i) => {
        const on = i === active;
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: pillX(i),
                top: 0,
                width: PILL_W[i],
                height: 86,
                borderRadius: 43,
                background: clay ? (on ? clayFill(O) : CLAY_BG) : on ? O : PALE,
                ...(clay ? { boxShadow: on ? CLAY_SHADOW : SUNKEN } : {}),
                color: on ? "#FFFFFF" : clay ? CLAY_MUTED : DIM,
                display: "flex",
                // clay: a label without furigana is centred vertically; labels with furigana sit on the bottom line
                alignItems: clay && !s.includes("[") ? "center" : "flex-end",
                justifyContent: "center",
                paddingBottom: clay && !s.includes("[") ? 4 : 12,
                boxSizing: "border-box",
                fontSize: i === 0 ? 30 : 38,
                fontWeight: 900,
                lineHeight: 1.1,
                whiteSpace: "nowrap",
              }}
            >
              <Jp text={s} kanaColor={on ? "#FFFFFF" : clay ? CLAY_MUTED : DIM} />
            </div>
            {i < 3 && (
              <svg style={{ position: "absolute", left: pillX(i) + PILL_W[i], top: 25, width: ARROW_W, height: 36 }} viewBox="0 0 44 36">
                <path d="M8 18 L30 18 M22 8 L34 18 L22 28" fill="none" stroke={GREY} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </React.Fragment>
        );
      })}
      {back > 0 && (
        <svg style={{ position: "absolute", left: 0, top: 86, width: 1080, height: 56 }} viewBox="0 0 1080 56">
          <path
            d={`M${x3} 4 Q${x3} 48 ${(x0 + x3) / 2} 48 Q${x0} 48 ${x0} 10`}
            fill="none"
            stroke={OD}
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray={len}
            strokeDashoffset={len * (1 - back)}
          />
          {back > 0.95 && <path d={`M${x0 - 12} 20 L${x0} 4 L${x0 + 12} 20`} fill="none" stroke={OD} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
      )}
    </div>
  );
};

/** Step scene: still bar + head; pages slide in from the right at their frame (page 0 is there from the start). */
const StepScene: React.FC<{ step: number; jp: string; id: string; pages: { at: number; top?: number; gap?: number; el: React.ReactNode }[]; bar?: { fold?: number; back?: number }; extra?: React.ReactNode }> = ({
  step,
  jp,
  id,
  pages,
  bar,
  extra,
}) => {
  const frame = useCurrentFrame();
  const ins = pages.map((p, i) => (i === 0 ? 1 : Math.min(1, Math.max(0, (frame - (p.at - 8)) / 14))));
  const ease = (x: number) => 1 - Math.pow(1 - x, 3);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp, id }} />
      <StepBar active={step} fold={bar?.fold} back={bar?.back} />
      {pages.map((p, i) => {
        const x = (1 - ease(ins[i])) * 1100 - (i + 1 < pages.length ? ease(ins[i + 1]) : 0) * 1100;
        if (x >= 1100 || x <= -1100) return null;
        return (
          <div key={i} style={{ position: "absolute", top: p.top ?? 530, left: L, width: W, display: "flex", flexDirection: "column", gap: p.gap ?? 18, ...(Math.abs(x) > 0.5 ? { translate: `${x}px 0px` } : {}) }}>
            {p.el}
          </div>
        );
      })}
      {extra}
    </AbsoluteFill>
  );
};

const Scene: React.FC<{ jp: string; id: string; gap?: number; children: React.ReactNode }> = ({ jp, id, gap = 18, children }) => (
  <AbsoluteFill style={{ fontFamily: FONT }}>
    <Head head={{ jp, id }} />
    <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap }}>{children}</div>
  </AbsoluteFill>
);

// ---------- 森田さん cartoon ----------
const STAGE_H = 330;
/** Drop transform/opacity once an entrance has settled (no lingering compositor layers on the big SVG). */
const still = (st: React.CSSProperties, t: number): React.CSSProperties => (t > 0.995 ? {} : st);
const GROUND = 306;

/** 森田さん standing upright, facing right, smiling (feet at y=0, centred on x=0). */
const Morita: React.FC<{ step: number; smile: number }> = ({ step, smile }) => {
  const a = Math.sin(step) * 14;
  return (
    <g>
      <g transform={`rotate(${a} 0 -110)`}>
        <rect x={-15} y={-112} width={28} height={104} rx={12} fill={TROUSER} />
        <ellipse cx={4} cy={-6} rx={22} ry={9} fill={INK} />
      </g>
      <g transform={`rotate(${-a} 0 -110)`}>
        <rect x={-15} y={-112} width={28} height={104} rx={12} fill={TROUSER} />
        <ellipse cx={4} cy={-6} rx={22} ry={9} fill={INK} />
      </g>
      <rect x={-40} y={-226} width={80} height={126} rx={30} fill={CARDI} />
      <path d="M-14 -222 L0 -184 L14 -222" fill="#FFFFFF" />
      <path d={`M-8 -206 Q${12 + a} -160 ${10 + a * 1.2} -120`} fill="none" stroke={CARDI} strokeWidth={24} strokeLinecap="round" />
      <circle cx={10 + a * 1.2} cy={-116} r={13} fill={SKIN} />
      <rect x={-11} y={-244} width={22} height={24} rx={8} fill={SKIN} />
      <circle cx={2} cy={-280} r={42} fill={SKIN} />
      <path d="M-42 -284 Q-40 -326 2 -326 Q40 -324 44 -290 Q30 -306 0 -306 Q-26 -306 -42 -284 Z" fill="#DADADA" />
      <path d="M-42 -284 Q-46 -262 -36 -248" fill="none" stroke="#DADADA" strokeWidth={10} strokeLinecap="round" />
      <circle cx={-4} cy={-282} r={11} fill="none" stroke={INK} strokeWidth={3.5} />
      <circle cx={24} cy={-282} r={11} fill="none" stroke={INK} strokeWidth={3.5} />
      <path d="M7 -282 L13 -282 M35 -284 L44 -288" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
      <circle cx={-4} cy={-282} r={3.5} fill={INK} />
      <circle cx={24} cy={-282} r={3.5} fill={INK} />
      <path d={`M2 -258 Q14 ${-250 + 6 * smile} 28 -258`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <circle cx={-14} cy={-266} r={6} fill="#F0A98A" opacity={0.6 * smile} />
    </g>
  );
};

/** Care worker standing beside, slightly behind, one hand near 森田さん's back. Facing right. */
const Worker: React.FC<{ step: number }> = ({ step }) => {
  const a = Math.sin(step + 1.5) * 12;
  return (
    <g>
      <g transform={`rotate(${a} 0 -126)`}>
        <rect x={-16} y={-128} width={30} height={120} rx={12} fill={PANTS} />
        <ellipse cx={4} cy={-6} rx={24} ry={9} fill={INK} />
      </g>
      <g transform={`rotate(${-a} 0 -126)`}>
        <rect x={-16} y={-128} width={30} height={120} rx={12} fill={PANTS} />
        <ellipse cx={4} cy={-6} rx={24} ry={9} fill={INK} />
      </g>
      <rect x={-44} y={-262} width={88} height={146} rx={34} fill={SHIRT} />
      <path d="M-12 -258 L0 -236 L12 -258" fill="none" stroke="#5A7896" strokeWidth={5} strokeLinejoin="round" />
      <path d="M10 -236 Q60 -214 84 -196" fill="none" stroke={SHIRT} strokeWidth={26} strokeLinecap="round" />
      <circle cx={88} cy={-194} r={14} fill={SKIN} />
      <rect x={-12} y={-282} width={24} height={26} rx={9} fill={SKIN} />
      <circle cx={2} cy={-318} r={44} fill={SKIN} />
      <path d="M-42 -314 Q-46 -366 4 -366 Q46 -364 48 -326 Q30 -342 6 -340 Q-16 -338 -24 -306 L-26 -282 Q-44 -292 -42 -314 Z" fill={HAIR} />
      <circle cx={28} cy={-318} r={5.5} fill={INK} />
      <path d="M22 -296 Q32 -290 40 -298" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

const Flowers: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${GROUND})`}>
    {[-40, 0, 40].map((dx, i) => (
      <g key={i} transform={`translate(${dx} 0)`}>
        <path d={`M0 0 L0 ${-70 - (i % 2) * 22}`} stroke={STEM} strokeWidth={6} strokeLinecap="round" />
        {[0, 72, 144, 216, 288].map((r) => (
          <ellipse key={r} cx={0} cy={-92 - (i % 2) * 22} rx={9} ry={17} fill={PETAL} transform={`rotate(${r} 0 ${-78 - (i % 2) * 22})`} />
        ))}
        <circle cx={0} cy={-78 - (i % 2) * 22} r={9} fill={OD} />
      </g>
    ))}
  </g>
);

/** Ground ruler from x0 (0 m) to x1 (`max` m) with a tick every 5 m. */
const Ruler: React.FC<{ x0: number; x1: number; max: number; goal?: number }> = ({ x0, x1, max, goal }) => {
  const mx = (m: number) => x0 + ((x1 - x0) * m) / max;
  return (
    <g>
      <line x1={x0} x2={x1} y1={GROUND + 10} y2={GROUND + 10} stroke={GREY} strokeWidth={5} strokeLinecap="round" />
      {Array.from({ length: max / 5 + 1 }, (_, i) => (
        <line key={i} x1={mx(i * 5)} x2={mx(i * 5)} y1={GROUND + 2} y2={GROUND + 18} stroke={GREY} strokeWidth={4} />
      ))}
      {goal !== undefined && (
        <g transform={`translate(${mx(goal)} ${GROUND + 6})`}>
          <line x1={0} x2={0} y1={0} y2={-150} stroke={DIM} strokeWidth={6} strokeLinecap="round" />
          <path d="M0 -150 L52 -134 L0 -118 Z" fill={O} />
        </g>
      )}
    </g>
  );
};

type StageProps = {
  /** 森田さん's position in metres along the ruler (walk = changes over time). */
  pos?: number;
  walking?: boolean;
  smile?: number;
  flowers?: boolean;
  ruler?: { max: number; goal?: number };
  /** HTML labels placed on the stage (x,y in stage px). */
  labels?: { x: number; y: number; t: number; el: React.ReactNode }[];
  balloon?: { t: number; jp: string; id: string; x?: number; w?: number; size?: number };
};
/** The figures reach ~70 px above the stage box: the SVG is drawn taller instead of overflow:visible (render glitches). */
const SVG_PAD = 110;
const RX0 = 150;
const RX1 = 700;
const Stage: React.FC<StageProps & { t: number }> = ({ t, pos = 0, walking, smile = 0.6, flowers, ruler, labels = [], balloon }) => {
  const frame = useCurrentFrame();
  const step = walking ? frame / 4.2 : 0;
  const max = ruler?.max ?? 20;
  const mx = RX0 + ((RX1 - RX0) * pos) / max;
  const clay = useLook() === "clay";
  return (
    <div style={{ position: "relative", height: STAGE_H, ...still(popIn(t, 0.9), t) }}>
      <svg width={W} height={STAGE_H + SVG_PAD} viewBox={`0 ${-SVG_PAD} ${W} ${STAGE_H + SVG_PAD}`} style={{ position: "absolute", left: 0, top: -SVG_PAD }}>
        <line x1={20} x2={W - 20} y1={GROUND} y2={GROUND} stroke={LINE} strokeWidth={8} strokeLinecap="round" />
        {flowers && <Flowers x={W - 70} />}
        {ruler && <Ruler x0={RX0} x1={RX1} max={ruler.max} goal={ruler.goal} />}
        {clay ? (
          <>
            <g transform={`translate(${Math.max(84, mx - 112)} ${GROUND})`}>
              <ClayPerson role="staff" sex="m" hand="support" step={walking ? step + 1.5 : undefined} />
            </g>
            <g transform={`translate(${mx} ${GROUND})`}>
              <ClayPerson role="elder" sex="f" glasses step={walking ? step : undefined} smile={Math.min(1, smile * 0.7)} />
            </g>
          </>
        ) : (
          <>
            <g transform={`translate(${mx - 92} ${GROUND})`}>
              <Worker step={step} />
            </g>
            <g transform={`translate(${mx} ${GROUND})`}>
              <Morita step={step} smile={smile} />
            </g>
          </>
        )}
      </svg>
      {labels.map((l, i) => (
        <div key={i} style={{ position: "absolute", left: l.x, top: l.y, translate: "-50% 0", ...still({ scale: String(Math.max(0, l.t)) }, l.t), opacity: l.t > 0.02 ? 1 : 0, whiteSpace: "nowrap" }}>
          {l.el}
        </div>
      ))}
      {balloon && (
        <div style={{ position: "absolute", left: balloon.x ?? 300, top: -6, width: balloon.w ?? 540, ...still({ scale: String(Math.max(0, balloon.t)) }, balloon.t), opacity: balloon.t > 0.02 ? 1 : 0, transformOrigin: "0% 80%" }}>
          <div style={{ background: "#FFFFFF", border: `${clay ? 3 : 5}px solid ${O}`, borderRadius: clay ? 40 : 34, ...(clay ? { boxShadow: RAISED_SM } : {}), padding: "8px 18px 10px", textAlign: "center" }}>
            <TextPair jp={balloon.jp} id={balloon.id} size={balloon.size ?? 40} idSize={26} align="center" />
          </div>
          <svg width={60} height={40} style={{ position: "absolute", left: -2, bottom: -30 }} viewBox="0 0 60 40">
            <path d="M40 0 L4 36 L56 4" fill="#FFFFFF" stroke={O} strokeWidth={clay ? 3 : 5} strokeLinejoin="round" />
            <rect x={36} y={-6} width={24} height={10} fill="#FFFFFF" />
          </svg>
        </div>
      )}
    </div>
  );
};

/** Metre tag on the stage (no kanji). */
const Tag: React.FC<{ text: string; hl?: boolean }> = ({ text, hl }) => {
  const { clay, od } = useTone();
  return clay ? (
    <div style={{ background: hl ? clayFill(O) : CLAY_BG, color: hl ? "#FFFFFF" : od, boxShadow: hl ? CLAY_SHADOW : RAISED_SM, borderRadius: 22, padding: "4px 16px 6px", fontSize: 30, fontWeight: 900 }}>{text}</div>
  ) : (
    <div style={{ background: hl ? O : "#FFFFFF", color: hl ? "#FFFFFF" : OD, border: `4px solid ${O}`, borderRadius: 20, padding: "2px 14px 4px", fontSize: 30, fontWeight: 900 }}>{text}</div>
  );
};
const rulerX = (m: number, max: number) => RX0 + ((RX1 - RX0) * m) / max;

// ---------- scenes ----------
/** Scene 3a/3b: purpose. */
const Tujuan: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[介護過程|かいごかてい]の[目的|もくてき]" id="tujuan proses kaigo" gap={20}>
      <BigIcon t={a} kind="heart" size={180} />
      <At at={cue("mewujudkan")} icon="heart" jp={"[目的|もくてき]：[利用者|りようしゃ]が[望|のぞ]む\n[生活|せいかつ]の[実現|じつげん]"} id="mewujudkan kehidupan yang beliau inginkan" size={44} hl />
      <At at={cue("alasan")} icon="bulb" jp="[根拠|こんきょ]のある[介護|かいご]" id="bantuan yang punya dasar" size={46} />
      <At at={cue("disesuaikan")} icon="adult" jp="[個別|こべつ]ケア" id="sesuai orangnya" size={46} />
    </Scene>
  );
};

/** Scene 3c: the example person. */
const Contoh: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 4, 14);
  return (
    <Scene jp="[森田|もりた]さんの[例|れい]" id="contoh [森田|もりた]さん" gap={20}>
      <div style={{ height: 150 }} />
      <div style={{ scale: "1.35", transformOrigin: "50% 0%" }}>
        <Stage t={a} pos={11} />
      </div>
    </Scene>
  );
};

/** Scene 4a–4d: ① assessment. */
const Asesu: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const dua = useSpringAt(cue("dua") - 4, 14);
  const sub = cue("Subjektif");
  const obj = cue("Objektif");
  const hub = cue("Hubungkan");
  const s1 = useSpringAt(sub - 2, 14);
  const o1 = useSpringAt(obj - 2, 14);
  const h1 = useSpringAt(hub - 2, 14);
  const say = useSpringAt(cue(["Subjektif", "berkata"]) - 4, 12);
  const walkFrom = cue(["Objektif", "berjalan"]);
  const walkTo = cue(["Objektif", "lalu"]);
  const frame = useCurrentFrame();
  const pos = interpolate(frame, [walkFrom - 6, walkTo], [0, 10], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ten = useSpringAt(walkTo - 4, 12);
  const wish = useSpringAt(cue(["Hubungkan", "Morita-san"]) - 4, 12);
  const { clay } = useTone();
  return (
    <StepScene
      step={0}
      jp="① アセスメント"
      id="langkah pertama"
      pages={[
        {
          at: 0,
          top: 560,
          gap: 30,
          el: (
            <>
              <BigIcon t={a} kind="magnifier" size={200} />
              <Card accent={O} style={{ ...rise(a, 0, 40), padding: "14px 24px 18px", textAlign: "center" }}>
                <div style={{ fontSize: 44, fontWeight: 900, color: OD, lineHeight: 1.25 }}>
                  mengumpulkan informasi
                  <br />
                  dan menemukan kebutuhan
                </div>
              </Card>
              <div style={{ display: "flex", justifyContent: "center", gap: 26, ...rise(dua, 0, 30) }}>
                {["[主観的情報|しゅかんてきじょうほう]", "[客観的情報|きゃっかんてきじょうほう]"].map((s, i) => (
                  <div key={i} style={{ background: clay ? CLAY_EMPH : "#FFF0E6", border: `${clay ? 3 : 4}px solid ${O}`, ...(clay ? { boxShadow: RAISED_SM, borderRadius: 34 } : { borderRadius: 26 }), padding: "4px 22px 8px", fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.6 }}>
                    <Jp text={s} kanaColor={INK} />
                  </div>
                ))}
              </div>
            </>
          ),
        },
        {
          at: sub,
          el: (
            <>
              <PCard t={s1} icon="thought" jp={"[主観的情報|しゅかんてきじょうほう]\n＝[本人|ほんにん]の[言葉|ことば]・[思|おも]い"} id="ucapan dan perasaan beliau" size={44} hl />
              <div style={{ height: 70 }} />
              <Stage t={s1} pos={2} balloon={{ t: say, jp: "「[庭|にわ]の[花|はな]が[見|み]たいです」", id: "\"Saya ingin melihat\nbunga di taman\"", x: 330, w: 520 }} />
            </>
          ),
        },
        {
          at: obj,
          el: (
            <>
              <PCard t={o1} icon="magnifier" jp={"[客観的情報|きゃっかんてきじょうほう]\n＝[観察|かんさつ]・[測定|そくてい]の[結果|けっか]"} id="hasil pengamatan dan pengukuran" size={44} />
              <div style={{ height: 70 }} />
              <Stage
                t={o1}
                pos={pos}
                walking={frame >= walkFrom - 6 && frame < walkTo}
                ruler={{ max: 20 }}
                labels={[
                  { x: rulerX(0, 20), y: GROUND + 26, t: o1, el: <Tag text="0" /> },
                  { x: rulerX(10, 20), y: GROUND + 26, t: ten, el: <Tag text="10メートル" hl /> },
                ]}
              />
              <div style={{ height: 40 }} />
              <Note at={walkTo} jp="10メートル[歩|ある]くと[休憩|きゅうけい]が[必要|ひつよう]" id="berjalan 10 meter, lalu perlu beristirahat" />
            </>
          ),
        },
        {
          at: hub,
          el: (
            <>
              <PCard t={h1} icon="bulb" jp="[情報|じょうほう]をつなげて[考|かんが]える" id="hubungkan semua informasi" size={44} />
              <At at={cue(["Hubungkan", "seikatsu"])} jp="→ [生活課題|せいかつかだい]（ニーズ）" id="hal yang perlu diatasi" size={50} hl />
              <div style={{ height: 70 }} />
              <Stage t={h1} pos={2} flowers balloon={{ t: wish, jp: "「[庭|にわ]まで[歩|ある]けるようになりたい」", id: "\"Ingin bisa berjalan sampai ke taman\"", x: 250, w: 610, size: 36 }} />
            </>
          ),
        },
      ]}
    />
  );
};

/** Scene 5a–5e: ② plan. */
const Plan: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const pendek = cue("pendek");
  const shrink = useSpringAt(cue("panjang") - 12, 200, 14);
  const flag = useSpringAt(pendek - 4, 12);
  const kon = cue("konkret");
  const k1 = useSpringAt(kon - 2, 14);
  return (
    <StepScene
      step={1}
      jp="② [計画|けいかく]の[立案|りつあん]"
      id="membuat rencana"
      pages={[
        {
          at: 0,
          el: (
            <>
              <div style={{ height: 60 }} />
              <div style={still({ scale: String(1 + 0.3 * (1 - shrink)), translate: `${(1 - shrink) * 334}px ${(1 - shrink) * 90}px`, transformOrigin: "104px 0px" }, shrink)}>
              <Stage
                t={a}
                pos={0}
                flowers={shrink > 0.3}
                ruler={flag > 0.05 ? { max: 20, goal: 20 } : undefined}
                labels={flag > 0.05 ? [{ x: rulerX(20, 20), y: GROUND + 26, t: flag, el: <Tag text="20メートル" hl /> }] : []}
              />
              </div>
              <div style={{ height: 50 }} />
              <At at={cue("panjang")} icon="sun" jp="[長期目標|ちょうきもくひょう]：[庭|にわ]まで[歩|ある]いて[花|はな]を[見|み]る" id={"jangka panjang:\nberjalan ke taman & melihat bunga"} size={38} />
              <At at={pendek} icon="calendar" jp="[短期目標|たんきもくひょう]：1か[月後|げつご]に20メートル[歩|ある]ける" id="jangka pendek: sebulan lagi bisa berjalan 20 meter" size={38} hl />
            </>
          ),
        },
        {
          at: kon,
          gap: 22,
          el: (
            <>
              <BigIcon t={k1} kind="plan" size={170} />
              <PCard t={k1} icon="magnifier" jp="[具体的|ぐたいてき]・[測|はか]れる" id="konkret, bisa diukur" size={46} />
              <At at={cue("pelakunya")} icon="adult" jp="[主語|しゅご]は[利用者|りようしゃ]" id="pelakunya beliau, bukan petugas" size={46} />
              <At at={cue("Pastikan")} icon="contractOk" jp={"[本人|ほんにん]に[説明|せつめい]し、\n[同意|どうい]を[得|え]る"} id="jelaskan kepada beliau dan pastikan beliau setuju" size={44} hl />
            </>
          ),
        },
      ]}
    />
  );
};

/** Scene 6a/6b: ③ implementation. */
const Jisshi: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const a = useSpringAt(cue() + 2, 14);
  const go = cue("Bantu");
  const arrive = cue("tersenyum") - 4;
  const pos = interpolate(frame, [go - 10, arrive], [0, 15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const smileAt = cue("tersenyum");
  const smile = interpolate(frame, [smileAt - 6, smileAt + 6], [0.5, 1.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tag = useSpringAt(arrive, 12);
  const note = useSpringAt(smileAt - 4, 12);
  return (
    <StepScene
      step={2}
      jp="③ [実施|じっし]"
      id="pelaksanaan"
      pages={[
        {
          at: 0,
          el: (
            <>
              <div style={{ height: 60 }} />
              <Stage
                t={a}
                pos={pos}
                walking={frame >= go - 10 && frame < arrive}
                smile={smile}
                ruler={{ max: 20, goal: 20 }}
                labels={[
                  { x: rulerX(15, 20), y: GROUND + 26, t: tag, el: <Tag text="15メートル" hl /> },
                  { x: 200, y: 30, t: note, el: <TextPair jp="15メートル[歩|ある]いて[笑顔|えがお]" id="tersenyum setelah 15 meter" size={36} idSize={26} align="center" /> },
                ]}
              />
              <div style={{ height: 40 }} />
              <At at={cue(["Ketiga", "yaitu"])} icon="walkPair" jp="[計画|けいかく]にそって[支援|しえん]する" id="membantu sesuai rencana" size={44} />
              <At at={cue("Amati")} icon="clipboard" jp="[反応|はんのう]を[見|み]て、[記録|きろく]する" id="amati reaksi beliau, lalu catat" size={44} hl />
            </>
          ),
        },
      ]}
    />
  );
};

/** Cycle of the 4 steps (step ④ folds the bar into this). */
const Cycle: React.FC<{ t: number; back: number; spin: number }> = ({ t, back, spin }) => {
  const S = 560;
  const R = 190;
  const c = S / 2;
  const pos = [
    [c, c - R],
    [c + R, c],
    [c, c + R],
    [c - R, c],
  ];
  const arc = (i: number) => {
    const a0 = (-90 + i * 90 + 24) * (Math.PI / 180);
    const a1 = (-90 + (i + 1) * 90 - 24 - (i === 3 ? 14 : 0)) * (Math.PI / 180);
    return { d: `M${c + R * Math.cos(a0)} ${c + R * Math.sin(a0)} A${R} ${R} 0 0 1 ${c + R * Math.cos(a1)} ${c + R * Math.sin(a1)}`, end: a1 };
  };
  const head = (a: number, col: string) => {
    const x = c + R * Math.cos(a);
    const y = c + R * Math.sin(a);
    const tx = -Math.sin(a);
    const ty = Math.cos(a);
    const nx = Math.cos(a);
    const ny = Math.sin(a);
    return <path d={`M${x - 22 * tx + 14 * nx} ${y - 22 * ty + 14 * ny} L${x} ${y} L${x - 22 * tx - 14 * nx} ${y - 22 * ty - 14 * ny}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />;
  };
  const dotA = (-90 + spin * 360) * (Math.PI / 180);
  const { clay, od } = useTone();
  return (
    <div style={{ position: "relative", width: S, height: S, margin: "0 auto", scale: String(0.4 + 0.6 * t) }}>
      <svg width={S} height={S} style={{ position: "absolute", left: 0, top: 0 }}>
        {[0, 1, 2].map((i) => {
          const g = arc(i);
          return (
            <g key={i}>
              <path d={g.d} fill="none" stroke={GREY} strokeWidth={8} strokeLinecap="round" />
              {head(g.end, GREY)}
            </g>
          );
        })}
        {(() => {
          const g = arc(3);
          const len = 160;
          return (
            <g>
              <path d={g.d} fill="none" stroke={OD} strokeWidth={12} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - back)} />
              {back > 0.95 && head(g.end, OD)}
            </g>
          );
        })()}
        {spin > 0 && spin < 1 && <circle cx={c + R * Math.cos(dotA)} cy={c + R * Math.sin(dotA)} r={14} fill={O} />}
      </svg>
      {STEPS.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: pos[i][0],
            top: pos[i][1],
            translate: "-50% -50%",
            background: clay ? (i === 0 || i === 3 ? clayFill(O) : CLAY_BG) : i === 0 || i === 3 ? O : "#FFFFFF",
            color: i === 0 || i === 3 ? "#FFFFFF" : INK,
            ...(clay ? { boxShadow: i === 0 || i === 3 ? CLAY_SHADOW : RAISED_SM, border: i === 0 || i === 3 ? "none" : `3px solid ${O}` } : { border: `5px solid ${O}` }),
            borderRadius: 40,
            padding: i === 0 ? "10px 20px 12px" : "4px 26px 10px",
            fontSize: i === 0 ? 32 : 42,
            fontWeight: 900,
            lineHeight: 1.3,
            whiteSpace: "nowrap",
          }}
        >
          <Jp text={s} kanaColor={i === 0 || i === 3 ? "#FFFFFF" : INK} />
        </div>
      ))}
      <div style={{ position: "absolute", left: c, top: c, translate: "-50% -50%", fontSize: 32, fontWeight: 900, color: od, textAlign: "center", lineHeight: 1.2 }}>
        siklus yang
        <br />
        berputar
      </div>
    </div>
  );
};

/** Scene 7a–7c: ④ evaluation. */
const Hyouka: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const a = useSpringAt(cue() + 2, 14);
  const cmp = cue(["Keempat", "yaitu"]);
  const baru = cue("baru");
  const r = useSpringAt(baru - 4, 14);
  const belum = cue("belum");
  const b1 = useSpringAt(belum - 2, 14);
  const tel = cue("telusuri");
  const back = interpolate(frame, [tel, tel + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sampai = cue(["telusuri", "sampai"]);
  const fold = interpolate(frame, [sampai, sampai + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ases = cue(["telusuri", "asesumento"]);
  const cback = interpolate(frame, [ases - 8, ases + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const down = useSpringAt(sampai - 4, 200, 16);
  const ber = cue("berputar");
  const spin = interpolate(frame, [ber - 6, ber + 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const { clay } = useTone();
  const cell = (jp: string, id: string, hl: boolean) => (
    <div style={{ flex: 1, background: clay ? (hl ? CLAY_EMPH : CLAY_BG) : hl ? "#FFF0E6" : "#FFFFFF", border: `${clay ? 3 : 5}px solid ${O}`, ...(clay ? { boxShadow: RAISED_SM } : {}), borderRadius: clay ? 36 : 30, padding: "4px 12px 10px", textAlign: "center" }}>
      <TextPair jp={jp} id={id} size={44} idSize={28} align="center" />
    </div>
  );
  return (
    <StepScene
      step={3}
      jp="④ [評価|ひょうか]"
      id="evaluasi"
      bar={{ fold, back: back * (1 - fold) }}
      pages={[
        {
          at: 0,
          el: (
            <>
              <div style={{ height: 60 }} />
              <Stage
                t={a}
                pos={15}
                ruler={{ max: 20, goal: 20 }}
                labels={[
                  { x: rulerX(15, 20), y: GROUND + 26, t: a, el: <Tag text="15メートル" hl /> },
                  { x: rulerX(20, 20) + 30, y: GROUND - 210, t: a, el: <Tag text="20メートル" /> },
                ]}
              />
              <div style={{ height: 40 }} />
              <At at={cmp} icon="magnifier" jp="[目標|もくひょう]と[結果|けっか]を[比|くら]べる" id="bandingkan hasil dengan tujuan" size={44} hl />
              <div style={{ display: "flex", gap: 20, ...rise(r, 0, 30) }}>
                {cell("[結果|けっか]：15メートル", "hasil 15 meter", true)}
                {cell("[目標|もくひょう]：20メートル", "tujuan 20 meter", false)}
              </div>
            </>
          ),
        },
        {
          at: belum,
          top: 560,
          el: (
            <>
              <PCard t={b1} icon="question" jp={"[達成|たっせい]できなかった\n→ [各段階|かくだんかい]を[見直|みなお]す"} id="belum tercapai → periksa lagi tiap langkah" size={44} hl />
            </>
          ),
        },
        { at: sampai, top: 560, el: <Cycle t={1} back={cback} spin={spin} /> },
      ]}
      extra={
        <div style={{ position: "absolute", left: L, width: W, top: 800 + 330 * down, textAlign: "center", ...rise(b1, 0, 20) }}>
          <TextPair jp={"[達成|たっせい]できた →\n[続|つづ]ける[必要|ひつよう]があるか[考|かんが]える"} id="sudah tercapai → pikirkan apakah perlu dilanjutkan" size={38} idSize={26} align="center" />
        </div>
      }
    />
  );
};

export const SPEC76: UnitSpec = {
  num: 76,
  part: 1,
  series: "[介護過程|かいごかてい]①",
  seriesId: "Proses Kaigo",
  stars: 3,
  dir: "v76",
  musicSec: 200,
  terms: ["kaigo", "katei", "asesumento", "Asesumento", "seikatsu", "kadai", "jisshi", "Jisshi", "hyouka", "Hyouka", "Morita-san", "Yamaguchi-san"],
  spelling: [],
  keep: ["kaigo katei,", "seikatsu kadai,", "Morita-san", "Yamaguchi-san", "Teman Belajar"],
  cover: {
    jp: "すぐに[手伝|てつだ]う？\nその[前|まえ]に…",
    id: "Langsung membantu?\nKenali dulu keadaan beliau",
    icons: ["question"],
  },
  hookCue: "Ingin",
  title: { cue: "kaigo", jp: "[介護過程|かいごかてい]①\n4つの[段階|だんかい]", id: "Proses kaigo: empat langkah", icons: ["plan"], size: 60, beats: ["kaigo"], cardLead: 50 },
  scenes: [
    { id: "tujuan", cue: "Tujuannya", spec: { kind: "custom", C: Tujuan } },
    { id: "contoh", cue: "contoh", spec: { kind: "custom", C: Contoh }, enter: "slide" },
    { id: "asesu", cue: "Pertama", spec: { kind: "custom", C: Asesu }, enter: "slide" },
    { id: "plan", cue: "Kedua", spec: { kind: "custom", C: Plan }, enter: "slide" },
    { id: "jisshi", cue: "Ketiga", spec: { kind: "custom", C: Jisshi }, enter: "slide" },
    { id: "hyouka", cue: "Keempat", spec: { kind: "custom", C: Hyouka }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Asesumento", jp: "アセスメント → その[人|ひと]を[知|し]る", id: "kenali orangnya", size: 44 },
      { cue: "Rencana", jp: "[計画|けいかく] → [目標|もくひょう]は[本人|ほんにん]のもの", id: "tujuannya milik beliau", size: 44 },
      { cue: "Jisshi", jp: "[実施|じっし] → [支援|しえん]・[観察|かんさつ]・[記録|きろく]", id: "bantu, amati, catat", size: 44 },
      { cue: "Hyouka", jp: "[評価|ひょうか] → [目標|もくひょう]と[比|くら]べる", id: "cocokkan dengan tujuan", size: 44 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[山口|やまぐち]さん",
    lines: [
      "[入居者|にゅうきょしゃ]さんの[短期目標|たんきもくひょう]は",
      "「[週|しゅう]3[回|かい]、[食堂|しょくどう]で[食事|しょくじ]をする」。",
      "この1か[月|げつ]では、",
      "[全部|ぜんぶ]で2[回|かい]だけでした。",
    ],
    ask: "どうしますか？",
    idLines: ["Tujuan jangka pendek penghuni: makan di ruang makan 3 kali seminggu. Selama sebulan, hanya 2 kali.", "Apa yang dilakukan [山口|やまぐち]さん?"],
    askCue: "Apa",
    A: { jp: "[励|はげ]まして、[同|おな]じ[計画|けいかく]を\nもっと[熱心|ねっしん]に[続|つづ]ける", id: "menyemangati beliau, meneruskan rencana yang sama lebih giat", size: 32 },
    B: { jp: "[本人|ほんにん]やチームと[原因|げんいん]を[探|さぐ]り、\n[計画|けいかく]を[調整|ちょうせい]する", id: "mencari penyebabnya bersama beliau dan tim, lalu menyesuaikan rencananya", size: 32 },
    bEnd: "rencananya",
    pillDelay: 14,
    size: 34,
  },
  ctaCue: "Simpan",
  closing: "site",
};

const Base = makeUnitVideo(SPEC76);
/** Furigana never smaller than 18 px (small labels, quiz options). */
const RT_MIN = [
  "@property --rb { syntax: '<length>'; inherits: true; initial-value: 0px; }",
  "ruby { --rb: 1em; }",
  "rt { font-size: max(calc(var(--rb) * 0.36), 18px) !important; letter-spacing: clamp(-4px, calc((var(--rb) - 50px) * 0.16), 1px) !important; }",
].join("\n");
export const Video76: React.FC<UnitProps> = (p) => (
  <>
    <style>{RT_MIN}</style>
    <Base {...p} />
  </>
);
export const calculateVideo76Metadata = makeMetadata(SPEC76);
