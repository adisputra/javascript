import React, { useMemo } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, FONT } from "../theme";
import { Jp } from "../components/Furigana";
import { WordSubtitle } from "../components/materi/WordSubtitle";
import { Card, Mark, MateriBg, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { CtaIcon } from "../components/materi/Icons";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { CUP, GLASS, Stage, STAGE_H } from "./Figures";
import { Icon15 } from "../unit15/Icons15";
import { MUSIC_SEC, MUSIC_SRC, VO_OFFSET, VO_SRC, buildTimeline, type Hari03Props, type Timeline } from "./timeline";

// Hari 03 · Percakapan kaigo · Teh atau air? Menawarkan minum dengan pilihan (9:16). No quiz, no teaser.
// Room stage: care worker (職員, hands empty while asking), trolley with tea + water behind her, Tanaka-san seated; Japanese lines in speech balloons (kanji + furigana +
// Indonesian), narration subtitles word by word, dialog subtitles in romaji (allowed in the subtitle).
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const INK = BRAND.ink;
const STAGE_TOP = 600;
const FADE = 10;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const prog = (frame: number, start: number, dur: number) => clamp01((frame - start) / dur);

/** Romaji of the dialog in the subtitle (tinted). */
const JP_TERMS = ["Tanaka-san", "onomimono", "wa", "ikaga", "desu", "ka", "Ocha", "to", "omizu", "dochira", "ga", "ii", "ne", "Omochi", "shimasu", "kaigo", "jiko", "kettei"];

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
}> = ({ who, t, out = 0, left, width, tailX, children, idLabel }) => {
  const vis = t * (1 - out);
  if (vis <= 0.01) return null;
  return (
    <div style={{ position: "absolute", top: 470, left, width, fontFamily: FONT, ...popIn(t, 0.7), opacity: Math.min(1, vis * 2) }}>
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
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: who === "S" ? O : OD, color: "#FFFFFF", borderRadius: 999, padding: "0 20px 6px", fontSize: 36, fontWeight: 900, lineHeight: 1.45 }}>
          <Jp text={WHO[who].jp} kanaColor="#FFFFFF" />
          <span style={{ fontSize: 28 }}>{idLabel ?? WHO[who].id}</span>
        </div>
        <div style={{ marginTop: 4 }}>{children}</div>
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
          HARI 03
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
    <div style={{ fontSize: 62, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
      <Jp text="「お[飲|の]み[物|もの]は[何|なに]がいいですか？」" kanaColor={INK} />
    </div>
    <div style={{ fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
      <Jp text="で[大丈夫|だいじょうぶ]？" kanaColor={INK} />
    </div>
    <div style={{ fontSize: 44, fontWeight: 900, color: OD, lineHeight: 1.3 }}>Cukup tanya &quot;mau minum apa?&quot;</div>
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
      ? [1, "[声|こえ]をかける", "Sapa", c1]
      : frame < b("step3") - 4
        ? [2, "[選択肢|せんたくし]を[示|しめ]す", "Beri pilihan", c2]
        : frame < b("step4") - 4
          ? [3, "[返事|へんじ]を[待|ま]つ", "Tunggu jawaban", c3]
          : [4, "[確認|かくにん]する", "Konfirmasi", c4];
  return (
    <Box top={230}>
      <StepChip n={n as number} jp={jp as string} id={id as string} t={t as number} />
    </Box>
  );
};

/** Labels above the teacup / glass on the trolley (stage coordinates). */
const ItemLabels: React.FC<{ t: number; pick: number; check: number }> = ({ t, pick, check }) => {
  if (t <= 0.01) return null;
  const lab = (x: number, y: number, jp: string, id: string, dim: number) => (
    <div style={{ position: "absolute", left: x - 70, top: y, width: 140, textAlign: "center", ...popIn(t, 0.6), opacity: Math.min(1, t * 2) * (1 - 0.6 * dim) }}>
      <div style={{ fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1, marginTop: -4 }}>{id}</div>
    </div>
  );
  return (
    <>
      {lab(CUP.x, CUP.y - 156, "お[茶|ちゃ]", "teh", 0)}
      {lab(GLASS.x, GLASS.y - 128, "お[水|みず]", "air", pick)}
      {check > 0.01 && (
        <div style={{ position: "absolute", left: CUP.x - 34, top: CUP.y - 232, ...popIn(check, 0.4) }}>
          <Mark ok size={68} />
        </div>
      )}
    </>
  );
};

const DialogPart: React.FC = () => {
  const b = useB();
  const frame = useCurrentFrame();
  const s1 = useSpringAt(b("s1") - 4, 14);
  const s2 = useSpringAt(b("s2") - 4, 14);
  const t1 = useSpringAt(b("t1") - 4, 14);
  const s3 = useSpringAt(b("s3") - 4, 14);
  const items = useSpringAt(b("step2") - 2, 14);
  const pick = useSpringAt(b("s3") + 4, 16);
  const check = useSpringAt(b("s3") + 10, 14);
  const outAt = (k: string) => prog(frame, b(k) - 6, 6);
  const turn = frame >= b("s3End") + 4 ? 1 : 0;
  const dots = frame >= b("step3") && frame < b("t1") - 2 ? frame - b("step3") : -1;
  const nod = frame >= b("t1") && frame < b("t1End") ? Math.sin(((frame - b("t1")) / 12) * Math.PI) ** 2 : 0;
  return (
    <AbsoluteFill>
      <DialogTitle />
      <div style={{ position: "absolute", top: STAGE_TOP, left: SAFE.left, width: SAFE_WIDTH, height: STAGE_H }}>
        <Stage pose="reach" turn={turn} pick={pick} dots={dots} nod={nod} />
        <ItemLabels t={items} pick={pick} check={check} />
      </div>
      <Balloon who="S" t={s1} out={outAt("s2")} {...S_BAL}>
        <Line jp="[田中|たなか]さん、お[飲|の]み[物|もの]はいかがですか。" id="Tanaka-san, mau minum sesuatu?" size={48} />
      </Balloon>
      <Balloon who="S" t={s2} out={outAt("step3")} {...S_BAL}>
        <Line jp="お[茶|ちゃ]とお[水|みず]、どちらがいいですか。" id="Teh atau air, mana yang Anda mau?" size={48} />
      </Balloon>
      <Balloon who="T" t={t1} out={outAt("s3")} {...T_BAL}>
        <Line jp="お[茶|ちゃ]がいいです。" id="Saya mau teh." />
      </Balloon>
      <Balloon who="S" t={s3} out={outAt("respect")} {...S_BAL}>
        <Line jp="お[茶|ちゃ]ですね。お[持|も]ちしますね。" id="Teh ya. Saya ambilkan, ya." size={52} />
      </Balloon>
    </AbsoluteFill>
  );
};

// ---------- part 2: 自己決定 + notes ----------
const RespectPart: React.FC = () => {
  const b = useB();
  const who = useSpringAt(b("respect") - 2, 14);
  const jk = useSpringAt(b("jiko") - 4, 14);
  const tl = useSpringAt(b("tolak") - 4, 14);
  const ck = useSpringAt(b("aturan") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Box top={196} style={popIn(jk, 0.7)}>
        <div style={{ fontSize: 112, fontWeight: 900, color: O, lineHeight: 1.45 }}>
          <Jp text="[自己決定|じこけってい]" kanaColor={INK} />
        </div>
        <div style={{ fontSize: 52, fontWeight: 900, color: INK, lineHeight: 1.2 }}>Keputusan sendiri</div>
      </Box>
      <div style={{ position: "absolute", top: 480, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 36 }}>
        <Card accent={O} style={{ ...rise(who, 0, 60), display: "flex", alignItems: "center", gap: 24, padding: "12px 28px 16px" }}>
          <Icon15 kind="adult" size={110} />
          <div>
            <div style={{ fontSize: 48, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
              Yang memilih: <Jp text="[田中|たなか]さん" kanaColor={INK} />
            </div>
            <div style={{ fontSize: 36, fontWeight: 900, color: OD, lineHeight: 1.2 }}>bukan petugas</div>
          </div>
        </Card>
        <Card accent={O} style={{ ...rise(tl, 0, 60), display: "flex", alignItems: "center", gap: 24, padding: "14px 28px 18px" }}>
          <Icon15 kind="consult" size={110} />
          <div>
            <div style={{ fontSize: 50, fontWeight: 900, color: O, lineHeight: 1.3 }}>Menolak?</div>
            <div style={{ fontSize: 42, fontWeight: 900, color: INK, lineHeight: 1.3 }}>Tanyakan alasannya, laporkan ke atasan/perawat.</div>
          </div>
        </Card>
        <Card accent={O} style={{ ...rise(ck, 0, 60), display: "flex", alignItems: "center", gap: 24, padding: "14px 28px 18px" }}>
          <Icon15 kind="clipboard" size={110} />
          <div>
            <div style={{ fontSize: 46, fontWeight: 900, color: O, lineHeight: 1.3 }}>Sebelum menawarkan:</div>
            <div style={{ fontSize: 39, fontWeight: 900, color: INK, lineHeight: 1.3, whiteSpace: "nowrap" }}>ada aturan minum / sulit menelan?</div>
            <div style={{ fontSize: 39, fontWeight: 900, color: OD, lineHeight: 1.3, whiteSpace: "nowrap" }}>Cek dan ikuti rencana perawatan.</div>
          </div>
        </Card>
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
  const ans = useSpringAt(b("ps2") - 4, 14);
  const slow = useSpringAt(b("slowN") - 4, 14);
  const again = useSpringAt(b("ps2slow") - 4, 12);
  const c0 = b("count");
  const inCount = frame >= c0 && frame < b("ps2") - 2;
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
        <div style={{ ...rise(jw, 12), fontSize: 36, fontWeight: 900, color: OD, marginTop: -4 }}>Tawarkan teh atau air!</div>
      </Box>
      <div style={{ position: "absolute", top: STAGE_TOP, left: SAFE.left, width: SAFE_WIDTH, height: STAGE_H }}>
        <Stage />
        <ItemLabels t={1} pick={0} check={0} />
      </div>
      <Balloon who="S" t={Math.max(ask, 0)} {...S_BAL} idLabel="Kamu">
        {frame < b("ps2") - 4 ? (
          <div style={{ height: 120, display: "flex", alignItems: "center", justifyContent: "center", gap: 24 }}>
            {inCount && n >= 1 ? (
              <span style={{ fontSize: 110, fontWeight: 900, color: O, lineHeight: 1, scale: String(1.25 - 0.25 * Math.min(1, tick * 4)) }}>{n}</span>
            ) : (
              <span style={{ fontSize: 96, fontWeight: 900, color: "#D9C7B8", lineHeight: 1 }}>？</span>
            )}
          </div>
        ) : (
          <div style={{ scale: String(1 + 0.04 * Math.sin(Math.PI * clamp01(again)) * (frame >= b("ps2slow") - 4 ? 1 : 0)), ...popIn(ans, 0.85) }}>
            <Line jp="お[茶|ちゃ]とお[水|みず]、どちらがいいですか。" id="Teh atau air, mana yang Anda mau?" size={48} />
          </div>
        )}
      </Balloon>
      {frame >= b("slowN") - 4 && (
        <div style={{ position: "absolute", top: 440, left: SAFE.left + 560, ...popIn(slow, 0.6) }}>
          <div style={{ background: OD, color: "#FFFFFF", borderRadius: 999, padding: "2px 22px 6px", fontSize: 34, fontWeight: 900, whiteSpace: "nowrap", rotate: "4deg" }}>
            ゆっくり <span style={{ fontSize: 26 }}>· lebih pelan</span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- part 3: steps ----------
const STEPS: { beat: string; jp: string; id: string }[] = [
  { beat: "st1", jp: "[声|こえ]をかける", id: "Sapa" },
  { beat: "st2", jp: "[選択肢|せんたくし]を[示|しめ]す", id: "Beri pilihan" },
  { beat: "st3", jp: "[返事|へんじ]を[待|ま]つ", id: "Tunggu jawaban" },
  { beat: "st4", jp: "[確認|かくにん]する", id: "Konfirmasi" },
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
  if (frame < from - FADE || frame >= to + FADE) return null;
  const inO = first ? 1 : interpolate(frame, [from - FADE, from], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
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

export const Hari03: React.FC<Hari03Props> = ({ captions, pages, marks }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const tl = useMemo(() => buildTimeline(captions, marks), [captions, marks]);
  const b = (k: string) => tl.beat[k];
  const pr = b("practice") - 4;
  return (
    <TlCtx.Provider value={tl}>
      <AbsoluteFill style={{ backgroundColor: BRAND.bg, fontFamily: FONT }}>
        <MateriBg />
        <Part from={0} to={b("respect") - 4} first>
          <DialogPart />
        </Part>
        <Part from={b("respect") - 4} to={pr}>
          <RespectPart />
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
