import React, { useMemo } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, FONT } from "../theme";
import { Jp } from "../components/Furigana";
import { WordSubtitle } from "../components/materi/WordSubtitle";
import { Card, Mark, MateriBg, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { CtaIcon } from "../components/materi/Icons";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { Stage, STAGE_H, TANAKA_HEAD_X, WORKER_HEAD_X } from "./Figures";
import { MUSIC_SEC, MUSIC_SRC, VO_OFFSET, VO_SRC, buildTimeline, type Hari09Props, type Timeline } from "./timeline";

// Hari 09 · Percakapan kaigo · Meminta beliau menunggu dengan sopan (9:16). No quiz, no teaser. 5 dialog lines.
// Plain room: Tanaka-san (no glasses) on a chair, a small table with a plain empty tray, the care worker (plain clothes).
// Hook: the worker stands holding the tray, Tanaka-san raises his hand. Then the tray goes on the table and the worker
// sits beside him (eye level). After お待ちいただけますか Tanaka-san nods, the worker leaves, a flat clock runs 5 minutes,
// the worker comes back without the tray (お待たせしました, green ✓).
// Red only for the bar of the "Jangan minta menunggu" card; green only for the ✓ on お待たせしました and the
// "Dahulukan beliau" card. No people falling or in pain: text and neutral icons only.
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const INK = BRAND.ink;
const STAGE_TOP = 680;
const FADE = 10;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const prog = (frame: number, start: number, dur: number) => clamp01((frame - start) / dur);

/** Romaji of the dialog in the subtitle (tinted). */
const JP_TERMS = ["Sumimasen", "chotto", "ii", "desu", "ka", "Hai", "Tanaka-san", "Dou", "saremashita", "Megane", "ga", "mitsukaranakute", "gofun", "hodo", "omachi", "Omachi", "itadakemasu", "Omatase", "shimashita", "Issho", "ni", "sagashimashou"];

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
    {jp.split("\n").map((l) => (
      <div key={l} style={{ fontSize: size, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={l} kanaColor={INK} />
      </div>
    ))}
    <div style={{ fontSize: 32, fontWeight: 900, color: OD, lineHeight: 1.25, whiteSpace: "pre-line" }}>{id}</div>
  </>
);
const S_BAL = { left: SAFE.left, width: SAFE_WIDTH, tailX: WORKER_HEAD_X };
const T_BAL = { left: SAFE.left, width: 540, tailX: TANAKA_HEAD_X };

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
          HARI 09
        </div>
        <div style={{ background: "#FFFFFF", border: `4px solid ${O}`, borderRadius: 999, padding: "4px 22px 8px", fontSize: 34, fontWeight: 900, color: INK, lineHeight: 1.15 }}>Percakapan kaigo</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- part 1: dialog ----------
/** Cover text: fully visible at frame 0 (no fade-in). */
const Hook: React.FC = () => (
  <Box top={180}>
    <div style={{ fontSize: 66, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" }}>
      <Jp text="「ちょっと[待|ま]って」" kanaColor={INK} />
    </div>
    <div style={{ fontSize: 80, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
      <Jp text="だけで[大丈夫|だいじょうぶ]？" kanaColor={INK} />
    </div>
    <div style={{ fontSize: 40, fontWeight: 900, color: OD, lineHeight: 1.3 }}>
      Cukup bilang
      <br />
      "tunggu sebentar"?
    </div>
  </Box>
);

const StepChip: React.FC<{ n: number; jp: string; id: string; t: number }> = ({ n, jp, id, t }) => (
  <div style={{ ...rise(t, 20), display: "inline-flex", alignItems: "center", gap: 16, whiteSpace: "nowrap", opacity: Math.min(1, t * 1.6) }}>
    <NumBadge n={n} size={72} bg={n % 2 ? O : OD} />
    <span style={{ fontSize: 60, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
      <Jp text={jp} kanaColor={INK} />
    </span>
    <span style={{ fontSize: 34, fontWeight: 900, color: OD, marginTop: 26, whiteSpace: "pre-line", textAlign: "left", lineHeight: 1.15 }}>{id}</span>
  </div>
);

const STEPS: { beat: string; jp: string; id: string }[] = [
  { beat: "step1", jp: "まず[返事|へんじ]をする", id: "Jawab\ndulu" },
  { beat: "dou", jp: "[用件|ようけん]を[聞|き]く", id: "Tanyakan\nkeperluannya" },
  { beat: "step3", jp: "[待|ま]つ[時間|じかん]を[伝|つた]える", id: "Sebutkan\nberapa lama" },
  { beat: "step4", jp: "[必|かなら]ず[戻|もど]る", id: "Benar-benar\nkembali" },
];

const DialogTitle: React.FC = () => {
  const b = useB();
  const frame = useCurrentFrame();
  const ts = [useSpringAt(b("step1") - 4, 14), useSpringAt(b("dou") - 4, 14), useSpringAt(b("step3") - 4, 14), useSpringAt(b("step4") - 4, 14)];
  if (frame < b("t1") - 6) return <Hook />;
  if (frame < b("step1") - 4) return null;
  let k = 0;
  STEPS.forEach((st, i) => {
    if (frame >= b(st.beat) - 4) k = i;
  });
  return (
    <Box top={160}>
      <StepChip n={k + 1} jp={STEPS[k].jp} id={STEPS[k].id} t={ts[k]} />
    </Box>
  );
};

/** Small hint card under the step chip (one at a time). */
const Hint: React.FC<{ t: number; out: number; children: React.ReactNode }> = ({ t, out, children }) => {
  const vis = t * (1 - out);
  if (vis <= 0.01) return null;
  return (
    <Box top={286} style={{ ...rise(t, 16), opacity: Math.min(1, vis * 1.6) }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 18, background: "#FFFFFF", border: `5px solid ${O}`, borderRadius: 26, padding: "4px 26px 8px" }}>{children}</div>
    </Box>
  );
};

/** Flat clock: orange 5-minute arc from 12 o'clock, minute hand at `min` minutes (0..5). */
const Clock: React.FC<{ t: number; min: number; size?: number }> = ({ t, min, size = 70 }) => {
  const a = (min / 60) * 2 * Math.PI;
  const r = 34;
  const x = 50 + r * Math.sin((5 / 60) * 2 * Math.PI);
  const y = 50 - r * Math.cos((5 / 60) * 2 * Math.PI);
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ flexShrink: 0, ...popIn(t, 0.5) }}>
      <circle cx={50} cy={50} r={44} fill="#FFFFFF" stroke={O} strokeWidth={8} />
      <path d={`M50 50 L50 ${50 - r} A${r} ${r} 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Z`} fill="#FFD8BF" />
      <path d="M50 50 L50 30" stroke={OD} strokeWidth={8} strokeLinecap="round" transform="rotate(0 50 50)" />
      <path d="M50 50 L50 18" stroke={O} strokeWidth={6} strokeLinecap="round" transform={`rotate(${(a * 180) / Math.PI} 50 50)`} />
      <circle cx={50} cy={50} r={6} fill={OD} />
    </svg>
  );
};

/** Glasses icon with a dashed outline ("not found"). */
const LostGlasses: React.FC = () => (
  <svg viewBox="0 0 140 70" width={150} height={75} style={{ flexShrink: 0 }}>
    <circle cx={38} cy={36} r={24} fill="none" stroke={OD} strokeWidth={7} strokeDasharray="9 7" />
    <circle cx={102} cy={36} r={24} fill="none" stroke={OD} strokeWidth={7} strokeDasharray="9 7" />
    <path d="M62 34 Q70 26 78 34" fill="none" stroke={OD} strokeWidth={7} strokeDasharray="6 5" />
  </svg>
);

const DialogPart: React.FC = () => {
  const b = useB();
  const frame = useCurrentFrame();
  const t1 = useSpringAt(b("t1") - 4, 14);
  const s1 = useSpringAt(b("s1") - 4, 14);
  const t2 = useSpringAt(b("t2") - 4, 14);
  const s2 = useSpringAt(b("s2") - 4, 14);
  const s3 = useSpringAt(b("s3") - 4, 14);
  const okS3 = useSpringAt(b("s3End") + 4, 14);
  const hDou = useSpringAt(b("dou") - 4, 14);
  const hUrgent = useSpringAt(b("dengar") - 4, 14);
  const hLost = useSpringAt(b("t2") - 4, 14);
  const hOmachi = useSpringAt(b("omachi") - 4, 14);
  const hLater = useSpringAt(b("art5") - 4, 14);
  const hOmatase = useSpringAt(b("s3") + 6, 14);
  const outAt = (k: string) => prog(frame, b(k) - 6, 6);
  const stand = frame < b("s1") - 4;
  const trayP = prog(frame, b("t1") - 4, 10);
  const sitP = prog(frame, b("s1") - 8, 10);
  // worker leaves after the nod, comes back just before お待たせしました
  const leaveAt = b("omachi");
  const backAt = b("s3") - 16;
  const worker = frame < leaveAt ? 1 : frame < backAt ? 1 - prog(frame, leaveAt, 10) : prog(frame, backAt, 10);
  const nodding = frame >= b("nod") && frame < b("nod") + 24;
  const nod = nodding ? Math.sin(((frame - b("nod")) / 12) * Math.PI) ** 2 : 0;
  const unsure = frame >= b("t2") - 4 && frame < b("s2");
  // clock: shown from the request until お待たせしました; the hand runs 0 → 5 min while the worker is away
  const clockT = useSpringAt(b("s2") + 6, 14);
  const clockOut = prog(frame, b("rules") - 10, 6);
  const min = 5 * prog(frame, leaveAt, Math.max(1, backAt - leaveAt));
  return (
    <AbsoluteFill>
      <DialogTitle />
      <div style={{ position: "absolute", top: STAGE_TOP, left: SAFE.left, width: SAFE_WIDTH, height: STAGE_H }}>
        <Stage sit={sitP} tray={trayP} worker={worker} raise={stand} nod={nod} unsure={unsure} />
        {clockT * (1 - clockOut) > 0.01 && (
          <div style={{ position: "absolute", left: 438 - 75, top: 300, opacity: 1 - clockOut }}>
            <Clock t={clockT} min={min} size={150} />
          </div>
        )}
      </div>
      <Hint t={hDou} out={outAt("dengar")}>
        <span style={{ fontSize: 50, fontWeight: 900, color: O, lineHeight: 1.5, whiteSpace: "nowrap" }}>どうされましたか</span>
        <span style={{ fontSize: 32, fontWeight: 900, color: OD, marginTop: 20, lineHeight: 1.15, textAlign: "left" }}>
          Menanyakan
          <br />
          keperluan
        </span>
      </Hint>
      <Hint t={hUrgent} out={outAt("t2")}>
        <span style={{ fontSize: 42, fontWeight: 900, color: INK, lineHeight: 1.3, textAlign: "center" }}>
          Mendesak
          <br />
          atau tidak?
        </span>
      </Hint>
      <Hint t={hLost} out={outAt("s2")}>
        <LostGlasses />
        <span style={{ fontSize: 50, fontWeight: 900, color: OD, lineHeight: 1.2 }}>?</span>
      </Hint>
      <Hint t={hOmachi} out={outAt("s3")}>
        <span style={{ fontSize: 48, fontWeight: 900, color: O, lineHeight: 1.6, whiteSpace: "nowrap" }}>
          <Jp text="お[待|ま]ちいただけますか" kanaColor={INK} />
        </span>
        <span style={{ fontSize: 30, fontWeight: 900, color: OD, marginTop: 20, lineHeight: 1.15, textAlign: "left" }}>
          Meminta menunggu
          <br />
          dengan sopan
        </span>
      </Hint>
      <Hint t={hOmatase} out={outAt("art5")}>
        <span style={{ fontSize: 48, fontWeight: 900, color: O, lineHeight: 1.6, whiteSpace: "nowrap" }}>
          <Jp text="お[待|ま]たせしました" kanaColor={INK} />
        </span>
        <span style={{ fontSize: 30, fontWeight: 900, color: OD, marginTop: 20, lineHeight: 1.15, textAlign: "left" }}>
          Diucapkan saat
          <br />
          kembali
        </span>
      </Hint>
      <Hint t={hLater} out={outAt("rules")}>
        <span style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.3, textAlign: "left" }}>
          Belum selesai?
          <br />
          <span style={{ color: OD }}>Kabari beliau lagi.</span>
        </span>
      </Hint>
      <Balloon who="T" t={t1} out={outAt("s1")} {...T_BAL}>
        <Line jp={"すみません、\nちょっといいですか。"} id={"Permisi,\nboleh minta waktu sebentar?"} size={44} />
      </Balloon>
      <Balloon who="S" t={s1} out={outAt("wait")} {...S_BAL}>
        <Line jp={"はい、[田中|たなか]さん。\nどうされましたか。"} id={"Ya, Tanaka-san.\nAda apa?"} size={48} />
      </Balloon>
      <Balloon who="T" t={t2} out={outAt("s2")} {...T_BAL}>
        <Line jp={"めがねが\n[見|み]つからなくて…。"} id={"Kacamata saya\ntidak ketemu…"} size={44} />
      </Balloon>
      <Balloon who="S" t={s2} out={outAt("omachi")} {...S_BAL}>
        <Line jp={"すみません、[五分|ごふん]ほど\nお[待|ま]ちいただけますか。"} id={"Maaf, bisakah menunggu\nsekitar lima menit?"} size={48} />
      </Balloon>
      <Balloon
        who="S"
        t={s3}
        out={outAt("rules")}
        {...S_BAL}
        extra={
          okS3 > 0.01 ? (
            <div style={{ position: "absolute", right: 26, top: 22, ...popIn(okS3, 0.4) }}>
              <Mark ok size={76} />
            </div>
          ) : null
        }
      >
        <Line jp={"お[待|ま]たせしました。\n[一緒|いっしょ]に[探|さが]しましょう。"} id={"Maaf membuat Bapak menunggu.\nAyo kita cari bersama."} size={48} />
      </Balloon>
    </AbsoluteFill>
  );
};

// ---------- part 2: safety (when NOT to ask to wait) ----------
const RED = "#D32F2F";
const DARK = "#2B2B2B";
const ROWS: { beat: string; text: string }[] = [
  { beat: "r1", text: "Mau berdiri sendiri" },
  { beat: "r2", text: "Kesakitan" },
  { beat: "r3", text: "Mau ke toilet" },
  { beat: "r4", text: "Tampak tidak seperti biasa" },
];
const SafeRow: React.FC<{ at: number; text: string }> = ({ at, text }) => {
  const t = useSpringAt(at - 4, 14);
  if (t <= 0.001) return null;
  return (
    <div style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 20 }}>
      <div style={{ width: 22, height: 22, borderRadius: 11, background: OD, flexShrink: 0 }} />
      <span style={{ fontSize: 48, fontWeight: 900, color: INK, lineHeight: 1.35 }}>{text}</span>
    </div>
  );
};
const RulesPart: React.FC = () => {
  const b = useB();
  const frame = useCurrentFrame();
  const head = useSpringAt(b("rules") - 4, 14);
  const ok = useSpringAt(b("dahulu") - 4, 14);
  // red only while fully opaque (red faded through opacity turns pink): grey during the part fades and the pop-in
  const live = head >= 0.97 && frame >= b("rules") - 4 + FADE && frame < b("practice") - 4 - FADE;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 210, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 30 }}>
        <div
          style={{
            ...rise(head, 0, 50),
            position: "relative",
            background: "#FFFFFF",
            borderRadius: 32,
            border: `5px solid ${DARK}`,
            padding: "22px 30px 26px 66px",
            boxShadow: "0 14px 0 rgba(120,85,30,0.08), 0 24px 50px rgba(120,85,30,0.10)",
            overflow: "hidden",
          }}
        >
          {/* red bar, separated from white by a dark band (no pink fringe) */}
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 30, background: live ? RED : "#8A7D74", borderRight: `5px solid ${DARK}` }} />
          <div style={{ fontSize: 54, fontWeight: 900, color: INK, lineHeight: 1.3, marginBottom: 16 }}>Jangan minta menunggu:</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {ROWS.map((r) => (
              <SafeRow key={r.beat} at={b(r.beat)} text={r.text} />
            ))}
          </div>
        </div>
        <Card accent={BRAND.green} style={{ ...rise(ok, 0, 50), padding: "16px 30px 18px", display: "flex", alignItems: "center", gap: 22, boxShadow: "0 14px 0 rgba(120,85,30,0.08), 0 24px 50px rgba(120,85,30,0.10)" }}>
          <Mark ok size={74} />
          <div style={{ fontSize: 50, fontWeight: 900, color: INK, lineHeight: 1.3 }}>
            Dahulukan beliau,
            <br />
            <span style={{ color: BRAND.green }}>atau panggil rekan.</span>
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
  const ask = useSpringAt(b("coba") - 2, 14);
  const ans = useSpringAt(b("ps") - 4, 14);
  const slow = useSpringAt(b("yukkuri") - 4, 14);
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
        <div style={{ ...rise(jw, 12), fontSize: 36, fontWeight: 900, color: OD, marginTop: -4 }}>Minta Pak Tanaka menunggu 5 menit</div>
      </Box>
      <div style={{ position: "absolute", top: STAGE_TOP, left: SAFE.left, width: SAFE_WIDTH, height: STAGE_H }}>
        <Stage sit={1} unsure />
        <div style={{ position: "absolute", left: WORKER_HEAD_X - 130, top: 200, width: 260, textAlign: "center", ...popIn(head, 0.7) }}>
          <span style={{ background: OD, color: "#FFFFFF", borderRadius: 999, padding: "2px 20px 6px", fontSize: 34, fontWeight: 900, whiteSpace: "nowrap" }}>Kamu (petugas)</span>
        </div>
      </div>
      <Balloon who="S" t={Math.max(ask, 0)} {...S_BAL} idLabel="Kamu (petugas)">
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
            <Line jp={"すみません、[五分|ごふん]ほど\nお[待|ま]ちいただけますか。"} id={"Maaf, bisakah menunggu\nsekitar lima menit?"} size={50} />
          </div>
        )}
      </Balloon>
      {frame >= b("yukkuri") - 4 && (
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
const STEPS_END: { beat: string; jp: string; id: string }[] = [
  { beat: "st1", jp: "まず[返事|へんじ]をする", id: "Jawab dulu" },
  { beat: "st2", jp: "[用件|ようけん]を[聞|き]く", id: "Tanyakan keperluannya" },
  { beat: "st3", jp: "[待|ま]つ[時間|じかん]を[伝|つた]える", id: "Sebutkan berapa lama" },
  { beat: "st4", jp: "[必|かなら]ず[戻|もど]る", id: "Benar-benar kembali" },
];
const StepsPart: React.FC = () => {
  const b = useB();
  const head = useSpringAt(b("steps") - 2, 14);
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...rise(head, 20), fontSize: 64, fontWeight: 900, color: O, lineHeight: 1.3 }}>
        Ingat urutannya
      </Box>
      <div style={{ position: "absolute", top: 320, left: SAFE.left + 30, width: SAFE_WIDTH - 60, display: "flex", flexDirection: "column", gap: 22, fontFamily: FONT }}>
        {STEPS_END.map((s, i) => (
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
      <div>
        <div style={{ fontSize: 58, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text={jp} kanaColor={INK} />
        </div>
        <div style={{ fontSize: 36, fontWeight: 900, color: OD, whiteSpace: "nowrap", lineHeight: 1.2, marginTop: -4, marginBottom: 6 }}>{id}</div>
      </div>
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

export const Hari09: React.FC<Hari09Props> = ({ captions, pages, marks }) => {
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
          <RulesPart />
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
