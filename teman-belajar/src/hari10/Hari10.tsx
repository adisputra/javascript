import React, { useMemo } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, FONT } from "../theme";
import { Jp } from "../components/Furigana";
import { WordSubtitle } from "../components/materi/WordSubtitle";
import { Card, Mark, MateriBg, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { CtaIcon } from "../components/materi/Icons";
import { Icon15 } from "../unit15/Icons15";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { Stage, STAGE_H, TANAKA_HEAD_X, WORKER_FAR_HEAD_X, WORKER_HEAD_X } from "./Figures";
import { MUSIC_SEC, MUSIC_SRC, VO_OFFSET, VO_SRC, buildTimeline, type Hari10Props, type Timeline } from "./timeline";

// Hari 10 · Percakapan kaigo · Tidak menangkap ucapan beliau? Tanya ulang dengan sopan (9:16). No quiz, no teaser.
// Plain room: Tanaka-san (sitting upright) on a chair, a small table, the care worker (plain clothes). Hook: the worker
// stands a little away with a small "?". Tanaka-san's first line is faint (balloon あの……を…… with grey dotted gaps, no
// meaning, no blanket icon). The worker walks beside him and sits at eye level, asks again (もう一度おっしゃっていただけますか);
// the second line is clear (orange waves, folded blanket appears), the worker repeats (ひざかけですね, green ✓) and the
// blanket goes on his lap. Red only for the bar of the "Jangan menebak" card; green only for the ✓ and the
// "Pastikan lagi" card. Ear + waves icon floats between them, never on Tanaka-san's ear.
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const INK = BRAND.ink;
const STAGE_TOP = 680;
const FADE = 10;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const prog = (frame: number, start: number, dur: number) => clamp01((frame - start) / dur);

/** Romaji of the dialog in the subtitle (tinted). */
const JP_TERMS = ["Ano...", "Sumimasen", "mou", "ichido", "osshatte", "Osshatte", "itadakemasu", "ka", "Hizakake", "onegai", "shimasu", "desu", "Desu", "ne", "Sugu", "omochi", "Arigatou"];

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
          HARI 10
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
    <div style={{ fontSize: 66, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" }}>「はい、はい」</div>
    <div style={{ fontSize: 80, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
      <Jp text="だけで[大丈夫|だいじょうぶ]？" kanaColor={INK} />
    </div>
    <div style={{ fontSize: 40, fontWeight: 900, color: OD, lineHeight: 1.3 }}>
      Cukup jawab
      <br />
      "ya, ya"?
    </div>
  </Box>
);

/** Small hint card (one at a time). */
const Hint: React.FC<{ t: number; out: number; children: React.ReactNode; top?: number }> = ({ t, out, children, top = 200 }) => {
  const vis = t * (1 - out);
  if (vis <= 0.01) return null;
  return (
    <Box top={top} style={{ ...rise(t, 16), opacity: vis > 0.2 ? 1 : 0 }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 18, background: "#FFFFFF", border: `5px solid ${O}`, borderRadius: 26, padding: "6px 28px 10px" }}>{children}</div>
    </Box>
  );
};
const HintText: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = INK, size = 44 }) => (
  <span style={{ fontSize: size, fontWeight: 900, color, lineHeight: 1.25, textAlign: "center" }}>{children}</span>
);
const HintKey: React.FC<{ jp: string; id: React.ReactNode; size?: number }> = ({ jp, id, size = 46 }) => (
  <>
    <span style={{ fontSize: size, fontWeight: 900, color: O, lineHeight: 1.55, whiteSpace: "nowrap", textAlign: "left" }}>
      {jp.split("\n").map((l) => (
        <div key={l}>
          <Jp text={l} kanaColor={INK} />
        </div>
      ))}
    </span>
    <span style={{ fontSize: 30, fontWeight: 900, color: OD, marginTop: 20, lineHeight: 1.15, textAlign: "left", whiteSpace: "nowrap" }}>{id}</span>
  </>
);

/** Grey dotted gap inside the faint balloon (the part that could not be heard). */
const Gap: React.FC<{ w?: number }> = ({ w = 96 }) => (
  <span style={{ display: "inline-block", width: w, height: 10, margin: "0 8px", verticalAlign: "middle", borderBottom: "8px dotted #B5A89E" }} />
);
const FaintLine: React.FC<{ size?: number; gap?: number }> = ({ size = 50, gap = 96 }) => (
  <div style={{ fontSize: size, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" }}>
    あの
    <Gap w={gap} />
    を
    <Gap w={gap} />
  </div>
);

/** Small "?" above the worker's head. */
const Puzzled: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) =>
  t > 0.01 ? (
    <div style={{ position: "absolute", left: x - 30, top: y, width: 60, height: 60, borderRadius: 30, background: "#FFFFFF", border: `5px solid ${OD}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 900, color: OD, ...popIn(t, 0.4) }}>
      ?
    </div>
  ) : null;

const DialogPart: React.FC = () => {
  const b = useB();
  const frame = useCurrentFrame();
  const t1 = useSpringAt(b("t1") - 4, 14);
  const s1 = useSpringAt(b("s1") - 4, 14);
  const t2 = useSpringAt(b("t2") - 4, 14);
  const s2 = useSpringAt(b("s2") - 4, 14);
  const t3 = useSpringAt(b("t3") - 4, 14);
  const okS2 = useSpringAt(b("s2End") + 4, 14);
  const hMiss = useSpringAt(b("minta") - 4, 14);
  const hFaint = useSpringAt(b("t1") - 4, 14);
  const hOk = useSpringAt(b("itu") - 4, 14);
  const hNear = useSpringAt(b("dekat") - 4, 14);
  const hKey = useSpringAt(b("ossh") - 4, 14);
  const hDesu = useSpringAt(b("desu") - 4, 14);
  const outAt = (k: string) => prog(frame, b(k) - 6, 6);
  const near = prog(frame, b("dekat"), 10);
  const sit = prog(frame, b("sejajar"), 10);
  const ear = useSpringAt(b("t1") - 4, 14) * (1 - prog(frame, b("s2End") - 2, 6));
  const clear = frame >= b("t2") - 4 ? 1 : 0;
  const blanket = useSpringAt(b("t2") + 6, 14);
  const give = prog(frame, b("s2End") + 4, 35);
  const speaking = (a: string, e: string) => frame >= b(a) && frame < b(e);
  const talkT = speaking("t1", "t1End") || speaking("t2", "t2End") || (frame < b("minta") && frame > 8);
  const talk = talkT ? Math.abs(Math.sin(frame / 3.2)) : 0;
  const puzzled = 1 - prog(frame, b("dekat") - 6, 6);
  const smile = prog(frame, b("t3"), 10);
  return (
    <AbsoluteFill>
      {frame < b("minta") - 4 && <Hook />}
      <div style={{ position: "absolute", top: STAGE_TOP, left: SAFE.left, width: SAFE_WIDTH, height: STAGE_H }}>
        <Stage near={near} sit={sit} talk={talk} smile={smile} blanket={blanket} give={give} ear={ear} clear={clear} />
        <Puzzled t={puzzled} x={WORKER_FAR_HEAD_X + (WORKER_HEAD_X + 40 - WORKER_FAR_HEAD_X) * near} y={70} />
      </div>
      <Hint t={hMiss} out={outAt("t1")}>
        <HintText>
          Permintaan
          <br />
          <span style={{ color: OD }}>bisa terlewat</span>
        </HintText>
      </Hint>
      <Hint t={hFaint} out={outAt("itu")}>
        <HintText>
          Suaranya
          <br />
          <span style={{ color: OD }}>belum jelas</span>
        </HintText>
      </Hint>
      <Hint t={hOk} out={outAt("ossh")}>
        <HintText size={52}>Itu wajar</HintText>
      </Hint>
      <Hint t={hNear} out={outAt("ossh")} top={306}>
        <HintText>
          Mendekat
          <br />
          <span style={{ color: OD }}>dan dengarkan</span>
        </HintText>
      </Hint>
      <Hint t={hKey} out={outAt("t2")}>
        <HintKey jp={"もう[一度|いちど]\nおっしゃっていただけますか"} id={<>Meminta ulang<br />dengan sopan</>} size={40} />
      </Hint>
      <Hint t={hDesu} out={outAt("t3")}>
        <HintKey jp="〜ですね" id={<>Memastikan</>} size={56} />
      </Hint>
      <Balloon who="T" t={t1} out={outAt("dekat")} {...T_BAL}>
        <FaintLine />
      </Balloon>
      <Balloon who="S" t={s1} out={outAt("t2")} {...S_BAL}>
        <Line jp={"すみません、もう[一度|いちど]\nおっしゃっていただけますか。"} id={"Maaf, bisakah Bapak\nmengatakannya sekali lagi?"} size={48} />
      </Balloon>
      <Balloon who="T" t={t2} out={outAt("s2")} {...T_BAL}>
        <Line jp={"ひざかけ、\nお[願|ねが]いします。"} id={"Tolong\nselimut lututnya."} size={46} />
      </Balloon>
      <Balloon
        who="S"
        t={s2}
        out={outAt("t3")}
        {...S_BAL}
        extra={
          okS2 > 0.01 ? (
            <div style={{ position: "absolute", right: 26, top: 22, ...popIn(okS2, 0.4) }}>
              <Mark ok size={76} />
            </div>
          ) : null
        }
      >
        <Line jp={"ひざかけですね。\nすぐお[持|も]ちします。"} id={"Selimut lutut, ya.\nSegera saya ambilkan."} size={48} />
      </Balloon>
      <Balloon who="T" t={t3} out={outAt("rules")} {...T_BAL}>
        <Line jp="ありがとう。" id="Terima kasih." size={48} />
      </Balloon>
    </AbsoluteFill>
  );
};

// ---------- part 2: not understood yet / safety ----------
const RED = "#D32F2F";
const DARK = "#2B2B2B";
const ROWS: { beat: string; text: string }[] = [
  { beat: "r1", text: "Sakit" },
  { beat: "r2", text: "Tidak enak badan" },
];
const SafeRow: React.FC<{ at: number; text: string }> = ({ at, text }) => {
  const t = useSpringAt(at - 4, 14);
  if (t <= 0.001) return null;
  return (
    <div style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 20 }}>
      <div style={{ width: 22, height: 22, borderRadius: 11, background: OD, flexShrink: 0 }} />
      <span style={{ fontSize: 50, fontWeight: 900, color: INK, lineHeight: 1.35 }}>{text}</span>
    </div>
  );
};
const RulesPart: React.FC = () => {
  const b = useB();
  const frame = useCurrentFrame();
  const help = useSpringAt(b("rules") - 2, 14);
  const help2 = useSpringAt(b("bantuan") - 4, 14);
  const head = useSpringAt(b("kalau") - 4, 14);
  const ok = useSpringAt(b("pastikan") - 4, 14);
  // red only while fully opaque (red faded through opacity turns pink): grey during the fades and the pop-in
  const live = head >= 0.97 && frame >= b("kalau") - 4 + FADE && frame < b("practice") - 4 - FADE;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {frame < b("kalau") - 4 && (
        <div style={{ position: "absolute", top: 560, left: SAFE.left, width: SAFE_WIDTH, display: "flex", justifyContent: "center", gap: 40, opacity: help * (1 - prog(frame, b("kalau") - 14, 9)) }}>
          <Icon15 kind="question" size={230} />
          <Icon15 kind="consult" size={230} />
        </div>
      )}
      <div style={{ position: "absolute", top: 200, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 30 }}>
        <Card accent={O} style={{ ...rise(help, 0, 50), padding: "16px 30px 18px", display: "flex", alignItems: "center", gap: 24 }}>
          <CtaIcon kind="comment" size={96} />
          <div style={{ fontSize: 46, fontWeight: 900, color: INK, lineHeight: 1.3 }}>
            Belum paham?
            <br />
            Tidak memalukan.
            <div style={{ opacity: help2, height: 76 * help2, overflow: "hidden", display: "flex", alignItems: "flex-end", gap: 14, marginTop: 4 * help2 }}>
              <span style={{ fontSize: 46, color: O, lineHeight: 1.55, whiteSpace: "nowrap" }}>
                <Jp text="[迷|まよ]ったら[相談|そうだん]" kanaColor={INK} />
              </span>
              <span style={{ fontSize: 32, color: OD, lineHeight: 1.2, paddingBottom: 10 }}>Minta bantuan rekan</span>
            </div>
          </div>
        </Card>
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
          <div style={{ fontSize: 54, fontWeight: 900, color: INK, lineHeight: 1.25, marginBottom: 16 }}>
            Jangan menebak
            <br />
            kalau soal:
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {ROWS.map((r) => (
              <SafeRow key={r.beat} at={b(r.beat)} text={r.text} />
            ))}
          </div>
        </div>
        <Card accent={BRAND.green} style={{ ...rise(ok, 0, 50), padding: "16px 30px 18px", display: "flex", alignItems: "center", gap: 22, boxShadow: "0 14px 0 rgba(120,85,30,0.08), 0 24px 50px rgba(120,85,30,0.10)" }}>
          <Mark ok size={74} />
          <div style={{ fontSize: 50, fontWeight: 900, color: INK, lineHeight: 1.3 }}>
            Pastikan lagi,
            <br />
            <span style={{ color: BRAND.green }}>dan beri tahu perawat.</span>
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
  const tq = useSpringAt(b("practice") + 30, 14);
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
      <Box top={176}>
        <Row gap={18} style={popIn(head, 0.8)}>
          <span style={{ fontSize: 80, fontWeight: 900, color: O, lineHeight: 1.4 }}>
            <Jp text="[練習|れんしゅう]" kanaColor={INK} />
          </span>
          <span style={{ fontSize: 50, fontWeight: 900, color: INK, marginTop: 28 }}>Giliranmu!</span>
        </Row>
        <div style={{ ...rise(jw, 12), fontSize: 34, fontWeight: 900, color: OD, marginTop: -6 }}>Minta Pak Tanaka mengulang dengan sopan</div>
      </Box>
      <div style={{ position: "absolute", top: STAGE_TOP, left: SAFE.left, width: SAFE_WIDTH, height: STAGE_H }}>
        <Stage sit={1} ear={1} clear={0} />
        <div style={{ position: "absolute", left: WORKER_HEAD_X - 130, top: 196, width: 260, textAlign: "center", ...popIn(head, 0.7) }}>
          <span style={{ background: OD, color: "#FFFFFF", borderRadius: 999, padding: "2px 20px 6px", fontSize: 34, fontWeight: 900, whiteSpace: "nowrap" }}>Kamu (petugas)</span>
        </div>
      </div>
      <Balloon who="T" t={tq} left={SAFE.left} width={330} tailX={TANAKA_HEAD_X} top={420}>
        <FaintLine size={38} gap={52} />
      </Balloon>
      <Balloon who="S" t={Math.max(ask, 0)} left={SAFE.left + 346} width={SAFE_WIDTH - 346} tailX={WORKER_HEAD_X - 346} idLabel="Kamu (petugas)" top={420}>
        {frame < b("ps") - 4 ? (
          <div style={{ height: 150, display: "flex", alignItems: "center", justifyContent: "center", gap: 24 }}>
            {inCount && n >= 1 ? (
              <span style={{ fontSize: 110, fontWeight: 900, color: O, lineHeight: 1, scale: String(1.25 - 0.25 * Math.min(1, tick * 4)) }}>{n}</span>
            ) : (
              <span style={{ fontSize: 96, fontWeight: 900, color: "#D9C7B8", lineHeight: 1 }}>？</span>
            )}
          </div>
        ) : (
          <div style={{ scale: String(1 + 0.04 * Math.sin(Math.PI * clamp01(again)) * (frame >= b("psSlow") - 4 ? 1 : 0)), ...popIn(ans, 0.85) }}>
            <Line jp={"すみません、\nもう[一度|いちど]おっしゃって\nいただけますか。"} id={"Maaf, bisakah Bapak\nmengatakannya\nsekali lagi?"} size={40} />
          </div>
        )}
      </Balloon>
      {frame >= b("yukkuri") - 4 && (
        <div style={{ position: "absolute", top: 654, left: SAFE.left, ...popIn(slow, 0.6) }}>
          <div style={{ background: OD, color: "#FFFFFF", borderRadius: 999, padding: "2px 18px 6px", fontSize: 32, fontWeight: 900, whiteSpace: "nowrap" }}>
            ゆっくり <span style={{ fontSize: 24 }}>· lebih pelan</span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- part 3: steps ----------
const STEPS_END: { beat: string; jp: string; id: string }[] = [
  { beat: "st1", jp: "[近|ちか]づいて[聞|き]く", id: "Mendekat dan dengarkan" },
  { beat: "st2", jp: "[丁寧|ていねい]に[聞|き]き[返|かえ]す", id: "Minta ulang dengan sopan" },
  { beat: "st3", jp: "くり[返|かえ]して[確|たし]かめる", id: "Ulangi untuk memastikan" },
  { beat: "st4", jp: "[迷|まよ]ったら[相談|そうだん]する", id: "Masih ragu? Minta bantuan" },
];
const StepsPart: React.FC = () => {
  const b = useB();
  const head = useSpringAt(b("steps") - 2, 14);
  const cards = useSpringAt(b("steps") + 2, 14);
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...rise(head, 20), fontSize: 64, fontWeight: 900, color: O, lineHeight: 1.3 }}>
        Ingat urutannya
      </Box>
      <div style={{ position: "absolute", top: 320, left: SAFE.left + 30, width: SAFE_WIDTH - 60, display: "flex", flexDirection: "column", gap: 22, fontFamily: FONT, ...rise(cards, 0, 60) }}>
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
    <Card accent={t > 0.5 ? O : undefined} style={{ opacity: 0.3 + 0.7 * t, scale: String(0.97 + 0.03 * t), display: "flex", alignItems: "center", gap: 24, padding: "6px 28px 10px" }}>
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

export const Hari10: React.FC<Hari10Props> = ({ captions, pages, marks }) => {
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
