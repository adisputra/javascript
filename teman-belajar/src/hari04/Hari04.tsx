import React, { useMemo } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, FONT } from "../theme";
import { Jp } from "../components/Furigana";
import { WordSubtitle } from "../components/materi/WordSubtitle";
import { Card, Mark, MateriBg, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { CtaIcon } from "../components/materi/Icons";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { Stage, STAGE_H } from "./Figures";
import { MUSIC_SEC, MUSIC_SRC, VO_OFFSET, VO_SRC, buildTimeline, type Hari04Props, type Timeline } from "./timeline";

// Hari 04 · Percakapan kaigo · Sapaan pagi: tanya kondisi, lalu laporkan (9:16). No quiz, no teaser.
// Room stage with morning light: care worker (職員, hands empty), Tanaka-san sitting on the edge of the bed; Japanese lines in
// speech balloons (kanji + furigana + Indonesian), narration subtitles word by word, dialog subtitles in romaji.
// Red only for the ✕ marks (never faded through opacity: grey until fully visible), green for ✓.
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const INK = BRAND.ink;
const STAGE_TOP = 600;
const FADE = 10;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const prog = (frame: number, start: number, dur: number) => clamp01((frame - start) / dur);

/** Romaji of the dialog in the subtitle (tinted). */
const JP_TERMS = ["Tanaka-san", "ohayou", "gozaimasu", "Yoku", "yoku", "nemuremashita", "ka", "Hai", "Dokoka", "itai", "tokoro", "wa", "arimasen", "Sukoshi", "hiza", "Hiza", "ga", "desu", "n", "ne", "Kangoshi", "ni", "tsutaemasu", "itsumo", "to", "chigau"];

const TlCtx = React.createContext<Timeline | null>(null);
const useB = () => {
  const tl = React.useContext(TlCtx);
  if (!tl) throw new Error("no timeline");
  return (k: string) => {
    const v = tl.beat[k];
    if (v === undefined) throw new Error(`beat ${k}`);
    return v;
  };
};

const Box: React.FC<{ top: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ top, children, style }) => (
  <div style={{ position: "absolute", top, left: SAFE.left, width: SAFE_WIDTH, textAlign: "center", fontFamily: FONT, ...style }}>{children}</div>
);
const Row: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 16, style }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap, ...style }}>{children}</div>
);

// ---------- speech balloon ----------
type Who = "S" | "T";
const WHO: Record<Who, { jp: string; id: string }> = {
  S: { jp: "[職員|しょくいん]", id: "Petugas" },
  T: { jp: "[田中|たなか]さん", id: "" },
};
const Balloon: React.FC<{
  who: Who;
  t: number;
  /** 0..1 fade-out */
  out?: number;
  left: number;
  width: number;
  tailX: number;
  children: React.ReactNode;
  idLabel?: string;
  top?: number;
  extra?: React.ReactNode;
}> = ({ who, t, out = 0, left, width, tailX, children, idLabel, top = 470, extra }) => {
  const vis = t * (1 - out);
  if (vis <= 0.01) return null;
  return (
    <div style={{ position: "absolute", top, left, width, fontFamily: FONT, ...popIn(t, 0.7), opacity: Math.min(1, vis * 2) }}>
      <div
        style={{
          position: "relative",
          background: "#FFFFFF",
          border: `6px ${who === "T" ? "dashed" : "solid"} ${who === "S" ? O : OD}`,
          borderRadius: 40,
          padding: "14px 26px 18px",
          boxShadow: "0 12px 0 rgba(120,60,20,0.08)",
        }}
      >
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: who === "S" ? O : OD, color: "#FFFFFF", borderRadius: 999, padding: "0 20px 6px", fontSize: 38, fontWeight: 900, lineHeight: 1.45 }}>
          <span>
            <Jp text={WHO[who].jp} kanaColor="#FFFFFF" />
          </span>
          {(idLabel ?? WHO[who].id) !== "" && <span style={{ fontSize: 28 }}>{idLabel ?? WHO[who].id}</span>}
        </div>
        <div style={{ marginTop: 4 }}>{children}</div>
        {extra}
        {/* tail */}
        <svg width={60} height={46} style={{ position: "absolute", left: tailX - 30, bottom: -44, overflow: "visible" }}>
          <path d="M8 0 L30 40 L52 0" fill="#FFFFFF" stroke={who === "S" ? O : OD} strokeWidth={6} strokeLinejoin="round" strokeDasharray={who === "T" ? "12 8" : undefined} />
          <rect x={10} y={-8} width={40} height={10} fill="#FFFFFF" />
        </svg>
      </div>
    </div>
  );
};
const Line: React.FC<{ jp: string; id: string; size?: number }> = ({ jp, id, size = 56 }) => (
  <>
    <div style={{ fontSize: size, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <Jp text={jp} kanaColor={INK} />
    </div>
    <div style={{ fontSize: 32, fontWeight: 900, color: OD, lineHeight: 1.2 }}>{id}</div>
  </>
);
const S_BAL = { left: SAFE.left, width: SAFE_WIDTH, tailX: 364 };
const T_BAL = { left: 1080 - SAFE.right - 520, width: 520, tailX: 310 };

// ---------- header ----------
const Header: React.FC<{ outroAt: number }> = ({ outroAt }) => {
  const frame = useCurrentFrame();
  const hide = interpolate(frame, [outroAt - 12, outroAt - 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (hide <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: hide, fontFamily: FONT, pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 12, background: "rgba(43,29,22,0.12)" }}>
        <div style={{ width: `${clamp01(frame / outroAt) * 100}%`, height: "100%", background: `linear-gradient(90deg, ${O}, ${OD})`, borderRadius: "0 6px 6px 0" }} />
      </div>
      <div style={{ position: "absolute", top: 48, left: SAFE.left, display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ background: O, color: "#FFFFFF", borderRadius: 999, padding: "6px 30px 10px", fontSize: 50, fontWeight: 900, letterSpacing: "0.04em", lineHeight: 1.15, boxShadow: "0 6px 0 rgba(194,65,12,0.25)" }}>
          HARI 04
        </div>
        <div style={{ background: "#FFFFFF", border: `4px solid ${O}`, borderRadius: 999, padding: "4px 22px 8px", fontSize: 34, fontWeight: 900, color: INK, lineHeight: 1.15 }}>Percakapan kaigo</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- part 1: dialog (hook → sapa → pilihan → tunggu → konfirmasi) ----------
/** Cover text: fully visible at frame 0 (no fade-in). */
const Hook: React.FC = () => (
  <Box top={190}>
    <div style={{ fontSize: 66, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>「おはようございます」</div>
    <div style={{ fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
      <Jp text="だけで[大丈夫|だいじょうぶ]？" kanaColor={INK} />
    </div>
    <div style={{ fontSize: 44, fontWeight: 900, color: OD, lineHeight: 1.3 }}>Cukup bilang selamat pagi?</div>
  </Box>
);

const StepChip: React.FC<{ n: number; jp: string; id: string; t: number }> = ({ n, jp, id, t }) => (
  <div style={{ ...rise(t, 20), display: "inline-flex", alignItems: "center", gap: 16, whiteSpace: "nowrap", opacity: Math.min(1, t * 1.6) }}>
    <NumBadge n={n} size={72} bg={n % 2 ? O : OD} />
    <span style={{ fontSize: 66, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
      <Jp text={jp} kanaColor={INK} />
    </span>
    <span style={{ fontSize: 40, fontWeight: 900, color: OD, marginTop: 26 }}>{id}</span>
  </div>
);

const DialogTitle: React.FC = () => {
  const b = useB();
  const frame = useCurrentFrame();
  const c1 = useSpringAt(b("step1") - 4, 14);
  const c2 = useSpringAt(b("step2") - 4, 14);
  const c3 = useSpringAt(b("step3") - 4, 14);
  const c4 = useSpringAt(b("step4") - 4, 14);
  if (frame < b("step1") - 4) return <Hook />;
  const [n, jp, id, t] =
    frame < b("step2") - 4
      ? [1, "[挨拶|あいさつ]する", "Sapa", c1]
      : frame < b("step3") - 4
        ? [2, "[様子|ようす]を[聞|き]く", "Tanyakan kondisi", c2]
        : frame < b("step4") - 4
          ? [3, "[話|はなし]を[聞|き]く", "Dengarkan", c3]
          : [4, "[報告|ほうこく]する", "Laporkan", c4];
  return (
    <Box top={230}>
      <StepChip n={n as number} jp={jp as string} id={id as string} t={t as number} />
    </Box>
  );
};

/** Small moon icon next to the sleep question (inside the balloon). */
const Moon: React.FC<{ t: number }> = ({ t }) =>
  t > 0.01 ? (
    <svg viewBox="0 0 100 100" width={96} height={96} style={{ position: "absolute", right: 34, top: 40, ...popIn(t, 0.5) }}>
      <path d="M62 14 A38 38 0 1 0 86 64 A30 30 0 1 1 62 14 Z" fill="#FFD27A" stroke={OD} strokeWidth={5} strokeLinejoin="round" />
    </svg>
  ) : null;

const DialogPart: React.FC = () => {
  const b = useB();
  const frame = useCurrentFrame();
  const s1 = useSpringAt(b("s1") - 4, 14);
  const s2 = useSpringAt(b("s2") - 4, 14);
  const t1 = useSpringAt(b("t1") - 4, 14);
  const s3 = useSpringAt(b("s3") - 4, 14);
  const t2 = useSpringAt(b("t2") - 4, 14);
  const s4 = useSpringAt(b("s4") - 4, 14);
  const near = useSpringAt(b("step1") - 2, 200, 24);
  const lean = useSpringAt(b("s1") - 10, 200, 14);
  const moon = useSpringAt(b("s2"), 14);
  const knee = useSpringAt(b("t2") + 20, 200, 16);
  const check = useSpringAt(b("s4End") - 4, 14);
  const outAt = (k: string) => prog(frame, b(k) - 6, 6);
  const dotsA = frame >= b("wait") && frame < b("t1") - 2 ? frame - b("wait") : -1;
  const dotsB = frame >= b("wait2") && frame < b("t2") - 2 ? frame - b("wait2") : -1;
  const nodAt = (s: string, e: string) => (frame >= b(s) && frame < b(e) ? Math.sin(((frame - b(s)) / 12) * Math.PI) ** 2 : 0);
  const nod = nodAt("t1", "t1End") + nodAt("t2", "t2End");
  return (
    <AbsoluteFill>
      <DialogTitle />
      <div style={{ position: "absolute", top: STAGE_TOP, left: SAFE.left, width: SAFE_WIDTH, height: STAGE_H }}>
        <Stage near={near} lean={lean} dots={Math.max(dotsA, dotsB)} nod={nod} knee={knee * (1 - outAt("rules"))} />
        {check > 0.01 && (
          <div style={{ position: "absolute", left: 530, top: 190, ...popIn(check, 0.4) }}>
            <Mark ok size={80} />
          </div>
        )}
      </div>
      <Balloon who="S" t={s1} out={outAt("s2")} {...S_BAL}>
        <Line jp="[田中|たなか]さん、おはようございます。" id="Selamat pagi, Tanaka-san." size={52} />
      </Balloon>
      <Balloon who="S" t={s2} out={outAt("wait")} {...S_BAL} extra={<Moon t={moon} />}>
        <Line jp="よく[眠|ねむ]れましたか。" id="Apakah tidurnya nyenyak?" />
      </Balloon>
      <Balloon who="T" t={t1} out={outAt("next")} {...T_BAL}>
        <Line jp="はい、よく[眠|ねむ]れました。" id="Ya, saya tidur nyenyak." size={46} />
      </Balloon>
      <Balloon who="S" t={s3} out={outAt("wait2")} {...S_BAL}>
        <Line jp="どこか[痛|いた]いところはありませんか。" id="Apakah ada bagian yang sakit?" size={50} />
      </Balloon>
      <Balloon who="T" t={t2} out={outAt("s4")} {...T_BAL}>
        <Line jp="[少|すこ]し、[膝|ひざ]が[痛|いた]いです。" id="Lutut saya sedikit sakit." size={46} />
      </Balloon>
      <Balloon who="S" t={s4} out={outAt("rules")} {...S_BAL} top={380}>
        <Line jp={"[膝|ひざ]が[痛|いた]いんですね。\n[看護師|かんごし]に[伝|つた]えますね。"} id="Lututnya sakit, ya. Akan saya sampaikan ke perawat." size={52} />
      </Balloon>
    </AbsoluteFill>
  );
};

// ---------- part 2: jangan menebak / dengarkan → laporkan / いつもと違う ----------
const NO_GREY = "#8A7D74";
/** ✕ mark: red only while fully visible (red faded through opacity turns pink), grey otherwise. */
const Cross: React.FC<{ red: boolean; size?: number }> = ({ red, size = 70 }) =>
  red ? (
    <Mark ok={false} size={size} />
  ) : (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ flexShrink: 0 }}>
      <circle cx={50} cy={50} r={46} fill={NO_GREY} />
      <path d="M33 33 L67 67 M67 33 L33 67" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
    </svg>
  );
const Face: React.FC = () => (
  <svg viewBox="0 0 100 100" width={96} height={96} style={{ flexShrink: 0 }}>
    <circle cx={50} cy={50} r={42} fill="#FFFFFF" stroke={O} strokeWidth={7} />
    <circle cx={36} cy={44} r={6} fill={INK} />
    <circle cx={64} cy={44} r={6} fill={INK} />
    <path d="M34 68 H66" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </svg>
);
const Wave: React.FC = () => (
  <svg viewBox="0 0 100 100" width={96} height={96} style={{ flexShrink: 0 }}>
    <path d="M10 50 H22 L30 30 L40 72 L50 20 L60 80 L70 36 L78 56 L84 50 H92" fill="none" stroke={O} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const RulesPart: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const b = useB();
  const frame = useCurrentFrame();
  const no = useSpringAt(b("rules") - 4, 14);
  const no1 = useSpringAt(b("rules") - 2, 14);
  const no2 = useSpringAt(b("rules") + 40, 14);
  const ok = useSpringAt(b("dengar") - 4, 14);
  const look = useSpringAt(b("wajah") - 4, 14);
  const beda = useSpringAt(b("beda") - 4, 14);
  const alert = useSpringAt(b("walau") - 4, 14);
  const live = frame >= from + FADE && frame < to - FADE;
  const xRow = (t: number, text: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 18, ...rise(t, 16) }}>
      <Cross red={live && t >= 0.63} size={66} />
      <span style={{ fontSize: 42, fontWeight: 900, color: INK, lineHeight: 1.3 }}>{text}</span>
    </div>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 210, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 26 }}>
        <Card style={{ ...rise(no, 0, 60), padding: "16px 28px 20px", display: "flex", flexDirection: "column", gap: 12, border: `5px solid ${NO_GREY}` }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: INK }}>Jangan:</div>
          {xRow(no1, "Menebak penyebab")}
          {xRow(no2, "Mengobati atas keputusan sendiri")}
        </Card>
        <Card accent={BRAND.green} style={{ ...rise(ok, 0, 60), padding: "16px 28px 20px", display: "flex", alignItems: "center", gap: 20 }}>
          <Mark ok size={70} />
          <div style={{ fontSize: 42, fontWeight: 900, color: INK, lineHeight: 1.3 }}>
            Dengarkan <span style={{ color: BRAND.green }}>→</span> Laporkan ke perawat / atasan
          </div>
        </Card>
        <Card accent={O} style={{ ...rise(look, 0, 60), padding: "14px 28px 18px", display: "flex", alignItems: "center", gap: 18, background: beda > 0.5 ? "#FFF0E6" : undefined }}>
          <Face />
          <Wave />
          <div>
            <div style={{ fontSize: 34, fontWeight: 900, color: INK, lineHeight: 1.3 }}>Perhatikan wajah &amp; suara</div>
            <div style={{ ...popIn(beda, 0.7), fontSize: 60, fontWeight: 900, color: O, lineHeight: 1.5, whiteSpace: "nowrap" }}>
              <Jp text="いつもと[違|ちが]う" kanaColor={INK} />
            </div>
            <div style={{ ...rise(beda, 10), fontSize: 34, fontWeight: 900, color: OD, lineHeight: 1.2 }}>Beda dari biasanya → laporkan</div>
          </div>
        </Card>
        <div style={{ ...rise(alert, 20), alignSelf: "center", background: INK, color: "#FFFFFF", borderRadius: 24, padding: "10px 28px 14px", fontSize: 36, fontWeight: 900, lineHeight: 1.3, textAlign: "center" }}>
          Sakit hebat atau tiba-tiba? Segera laporkan.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- part 3: practice (countdown 4-3-2-1) ----------
const PracticePart: React.FC = () => {
  const b = useB();
  const frame = useCurrentFrame();
  const head = useSpringAt(b("practice") - 2, 14);
  const jw = useSpringAt(b("practice") + 20, 14);
  const ask = useSpringAt(b("jawab") - 2, 14);
  const ans = useSpringAt(b("ps") - 4, 14);
  const slow = useSpringAt(b("slowN") - 4, 14);
  const again = useSpringAt(b("psSlow") - 4, 12);
  const c0 = b("count");
  const inCount = frame >= c0 && frame < b("ps") - 2;
  const n = 4 - Math.floor((frame - c0) / 30);
  const tick = ((frame - c0) % 30) / 30;
  return (
    <AbsoluteFill>
      <Box top={200}>
        <Row gap={18} style={popIn(head, 0.8)}>
          <span style={{ fontSize: 88, fontWeight: 900, color: O, lineHeight: 1.4 }}>
            <Jp text="[練習|れんしゅう]" kanaColor={INK} />
          </span>
          <span style={{ fontSize: 52, fontWeight: 900, color: INK, marginTop: 30 }}>Giliranmu!</span>
        </Row>
        <div style={{ ...rise(jw, 12), fontSize: 36, fontWeight: 900, color: OD, marginTop: -4 }}>Tanyakan: ada bagian yang sakit?</div>
      </Box>
      <div style={{ position: "absolute", top: STAGE_TOP, left: SAFE.left, width: SAFE_WIDTH, height: STAGE_H }}>
        <Stage lean={1} />
      </div>
      <Balloon who="S" t={Math.max(ask, 0)} {...S_BAL} idLabel="Kamu">
        {frame < b("ps") - 4 ? (
          <div style={{ height: 120, display: "flex", alignItems: "center", justifyContent: "center", gap: 24 }}>
            {inCount && n >= 1 ? (
              <span style={{ fontSize: 110, fontWeight: 900, color: O, lineHeight: 1, scale: String(1.25 - 0.25 * Math.min(1, tick * 4)) }}>{n}</span>
            ) : (
              <span style={{ fontSize: 96, fontWeight: 900, color: "#D9C7B8", lineHeight: 1 }}>？</span>
            )}
          </div>
        ) : (
          <div style={{ scale: String(1 + 0.04 * Math.sin(Math.PI * clamp01(again)) * (frame >= b("psSlow") - 4 ? 1 : 0)), ...popIn(ans, 0.85) }}>
            <Line jp="どこか[痛|いた]いところはありませんか。" id="Apakah ada bagian yang sakit?" size={50} />
          </div>
        )}
      </Balloon>
      {frame >= b("slowN") - 4 && (
        <div style={{ position: "absolute", top: 436, right: SAFE.right + 16, ...popIn(slow, 0.6) }}>
          <div style={{ background: OD, color: "#FFFFFF", borderRadius: 999, padding: "2px 22px 6px", fontSize: 38, fontWeight: 900, whiteSpace: "nowrap", rotate: "3deg" }}>
            ゆっくり <span style={{ fontSize: 28 }}>· lebih pelan</span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- part 3: steps ----------
const STEPS: { beat: string; jp: string; id: string }[] = [
  { beat: "st1", jp: "[挨拶|あいさつ]する", id: "Sapa" },
  { beat: "st2", jp: "[様子|ようす]を[聞|き]く", id: "Tanyakan kondisi" },
  { beat: "st3", jp: "[話|はなし]を[聞|き]く", id: "Dengarkan" },
  { beat: "st4", jp: "[報告|ほうこく]する", id: "Laporkan" },
];
const StepsPart: React.FC = () => {
  const b = useB();
  const head = useSpringAt(b("steps") - 2, 14);
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...rise(head, 20), fontSize: 64, fontWeight: 900, color: O, lineHeight: 1.3 }}>
        Ingat urutannya
      </Box>
      <div style={{ position: "absolute", top: 330, left: SAFE.left + 30, width: SAFE_WIDTH - 60, display: "flex", flexDirection: "column", gap: 26, fontFamily: FONT }}>
        {STEPS.map((s, i) => (
          <StepCard key={s.beat} n={i + 1} jp={s.jp} id={s.id} at={b(s.beat)} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
const StepCard: React.FC<{ n: number; jp: string; id: string; at: number }> = ({ n, jp, id, at }) => {
  const t = useSpringAt(at - 4, 14);
  return (
    <Card accent={t > 0.5 ? O : undefined} style={{ ...rise(t, 0, 90), display: "flex", alignItems: "center", gap: 24, padding: "6px 28px 10px" }}>
      <NumBadge n={n} size={78} bg={n % 2 ? O : OD} />
      <span style={{ fontSize: 60, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={INK} />
      </span>
      <span style={{ fontSize: 36, fontWeight: 900, color: OD, whiteSpace: "nowrap", marginTop: 22 }}>{id}</span>
    </Card>
  );
};

// ---------- part 4: CTA ----------
const CTA_ROWS: { beat: string; kind: "save" | "follow" | "comment"; jp: string; id: string }[] = [
  { beat: "cta", kind: "save", jp: "[保存|ほぞん]", id: "Simpan" },
  { beat: "ctaFollow", kind: "follow", jp: "フォロー", id: "Follow" },
  { beat: "ctaComment", kind: "comment", jp: "コメント", id: "Tulis di komentar" },
];
const CtaPart: React.FC = () => {
  const b = useB();
  const logo = useSpringAt(b("cta") - 6, 14);
  const ats = CTA_ROWS.map((r) => b(r.beat));
  return (
    <AbsoluteFill>
      <Box top={206} style={popIn(logo, 0.6)}>
        <Img src={staticFile("TB_logo_horizontal.png")} style={{ width: 470 }} />
      </Box>
      <div style={{ position: "absolute", top: 384, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 38 }}>
        {CTA_ROWS.map((r, i) => (
          <CtaRow key={r.beat} row={r} at={ats[i]} until={ats[i + 1] ?? 1e9} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
const CtaRow: React.FC<{ row: (typeof CTA_ROWS)[number]; at: number; until: number }> = ({ row, at, until }) => {
  const frame = useCurrentFrame();
  const t = useSpringAt(at - 4, 14);
  const on = frame >= at && frame < until;
  const glow = useSpringAt(at);
  const off = useSpringAt(until);
  const lit = on ? glow : Math.max(0, 1 - off);
  return (
    <Card accent={lit > 0.5 ? O : undefined} style={{ ...rise(t, 0, 110), display: "flex", alignItems: "center", gap: 34, padding: "22px 34px", scale: String(1 + 0.02 * lit) }}>
      <div style={{ width: 176, height: 176, borderRadius: 88, background: "#FFF0E6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <CtaIcon kind={row.kind} size={130} />
      </div>
      <div>
        <div style={{ fontSize: 80, fontWeight: 900, color: O, lineHeight: 1.3 }}>
          <Jp text={row.jp} kanaColor={INK} />
        </div>
        <div style={{ fontSize: 56, fontWeight: 900, color: INK, lineHeight: 1.2 }}>{row.id}</div>
      </div>
    </Card>
  );
};

// ---------- part 5: logo ----------
const OutroPart: React.FC = () => {
  const b = useB();
  const t = useSpringAt(b("outro"), 12);
  const line = useSpringAt(b("outro") + 10);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
      <div style={{ marginTop: -180, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <Img src={staticFile("TB_logo_horizontal.png")} style={{ width: 820, ...popIn(t, 0.7) }} />
        <div style={{ height: 12, width: 520 * line, borderRadius: 6, background: `linear-gradient(90deg, ${O}, ${OD})` }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- composition ----------
const Part: React.FC<{ from: number; to: number; first?: boolean; children: React.ReactNode }> = ({ from, to, first, children }) => {
  const frame = useCurrentFrame();
  // Sequential fades: the outgoing part is gone before the next one fades in (no overlapping layers).
  if (frame < from || frame >= to) return null;
  const inO = first ? 1 : interpolate(frame, [from, from + FADE], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const outO = interpolate(frame, [to - FADE, to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: Math.min(inO, outO) }}>{children}</AbsoluteFill>;
};

const Music: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const end = Math.min(durationInFrames, Math.floor(MUSIC_SEC * fps)) - 1;
  return (
    <Audio
      name="Musik latar"
      src={staticFile(MUSIC_SRC)}
      volume={interpolate(frame, [0, 0.5 * fps, end - 3 * fps, end], [0, 0.2, 0.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
  );
};

export const Hari04: React.FC<Hari04Props> = ({ captions, pages, marks }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const tl = useMemo(() => buildTimeline(captions, marks), [captions, marks]);
  const b = (k: string) => tl.beat[k];
  const pr = b("practice") - 4;
  return (
    <TlCtx.Provider value={tl}>
      <AbsoluteFill style={{ backgroundColor: BRAND.bg, fontFamily: FONT }}>
        <MateriBg />
        <Part from={0} to={b("rules") - 4} first>
          <DialogPart />
        </Part>
        <Part from={b("rules") - 4} to={pr}>
          <RulesPart from={b("rules") - 4} to={pr} />
        </Part>
        <Part from={pr} to={b("steps") - 4}>
          <PracticePart />
        </Part>
        <Part from={b("steps") - 4} to={b("cta") - 6}>
          <StepsPart />
        </Part>
        <Part from={b("cta") - 6} to={b("outro")}>
          <CtaPart />
        </Part>
        <Part from={b("outro")} to={durationInFrames + FADE}>
          <OutroPart />
        </Part>
        <Header outroAt={b("outro")} />
        <WordSubtitle pages={pages} terms={JP_TERMS} />
        <Audio name="Suara" src={staticFile(VO_SRC)} from={Math.round(VO_OFFSET * fps)} />
        <Music />
      </AbsoluteFill>
    </TlCtx.Provider>
  );
};
