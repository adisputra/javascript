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
import { MUSIC_SEC, MUSIC_SRC, VO_OFFSET, VO_SRC, buildTimeline, type Hari06Props, type Timeline } from "./timeline";

// Hari 06 · Percakapan kaigo · Memberi tahu keluarga datang / 面会 (9:16). No quiz, no teaser.
// Plain room: Tanaka-san on a chair, care worker (職員, hands empty), closed plain door with the family as two faceless grey
// silhouettes (door never opened). Japanese lines in speech balloons (kanji + furigana + Indonesian, meanings split by hand),
// narration subtitles word by word, dialog subtitles in romaji. 来ました in grey (no ✕), いらっしゃいました in orange.
// Red only for the ✕ marks (never faded through opacity: grey until fully visible), green for ✓.
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const INK = BRAND.ink;
const STAGE_TOP = 600;
const FADE = 10;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const prog = (frame: number, start: number, dur: number) => clamp01((frame - start) / dur);

/** Romaji of the dialog in the subtitle (tinted). */
const JP_TERMS = ["Tanaka-san", "gokazoku", "Gokazoku", "ga", "irasshaimashita", "Irasshaimashita", "Kimashita", "Oai", "ni", "narimasu", "ka", "Hai", "aitai", "desu", "Dewa", "goannai", "Goannai", "shimasu"];
const GREY_TXT = "#8A7D74";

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
          HARI 06
        </div>
        <div style={{ background: "#FFFFFF", border: `4px solid ${O}`, borderRadius: 999, padding: "4px 22px 8px", fontSize: 34, fontWeight: 900, color: INK, lineHeight: 1.15 }}>Percakapan kaigo</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- part 1: dialog (hook → pelan → tunggu → tanya berdiri → pergi bersama) ----------
/** Cover text: fully visible at frame 0 (no fade-in). */
const Hook: React.FC = () => (
  <Box top={180}>
    <div style={{ fontSize: 66, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
      <Jp text="「[家族|かぞく][来|き]たよ！」" kanaColor={INK} />
    </div>
    <div style={{ fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
      <Jp text="で[大丈夫|だいじょうぶ]？" kanaColor={INK} />
    </div>
    <div style={{ fontSize: 40, fontWeight: 900, color: OD, lineHeight: 1.3 }}>
      Cukup seru:
      <br />
      "keluarga sudah datang!"
    </div>
  </Box>
);

const StepChip: React.FC<{ n: number; jp: string; id: string; t: number }> = ({ n, jp, id, t }) => (
  <div style={{ ...rise(t, 20), display: "inline-flex", alignItems: "center", gap: 16, whiteSpace: "nowrap", opacity: Math.min(1, t * 1.6) }}>
    <NumBadge n={n} size={72} bg={n % 2 ? O : OD} />
    <span style={{ fontSize: 62, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
      <Jp text={jp} kanaColor={INK} />
    </span>
    <span style={{ fontSize: 34, fontWeight: 900, color: OD, marginTop: 26, whiteSpace: "pre-line", textAlign: "left", lineHeight: 1.15 }}>{id.replace(" ", "\n")}</span>
  </div>
);

const STEPS: { beat: string; jp: string; id: string }[] = [
  { beat: "step1", jp: "そっと[伝|つた]える", id: "Beri tahu pelan" },
  { beat: "step2", jp: "[敬語|けいご]で[言|い]う", id: "Bahasa hormat" },
  { beat: "step3", jp: "[会|あ]うか[聞|き]く", id: "Tanya mau bertemu" },
  { beat: "step4", jp: "[一緒|いっしょ]にご[案内|あんない]", id: "Antar bersama" },
];

const DialogTitle: React.FC = () => {
  const b = useB();
  const frame = useCurrentFrame();
  const ts = [useSpringAt(b("step1") - 4, 14), useSpringAt(b("step2") - 4, 14), useSpringAt(b("step3") - 4, 14), useSpringAt(b("step4") - 4, 14)];
  if (frame < b("step1") - 4) return <Hook />;
  let k = 0;
  STEPS.forEach((st, i) => {
    if (frame >= b(st.beat) - 4) k = i;
  });
  return (
    <Box top={226}>
      <StepChip n={k + 1} jp={STEPS[k].jp} id={STEPS[k].id} t={ts[k]} />
    </Box>
  );
};

/** Small hint card under the step chip (one at a time). */
const Hint: React.FC<{ t: number; out: number; children: React.ReactNode }> = ({ t, out, children }) => {
  const vis = t * (1 - out);
  if (vis <= 0.01) return null;
  return (
    <Box top={340} style={{ ...rise(t, 16), opacity: Math.min(1, vis * 1.6) }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 18, background: "#FFFFFF", border: `5px solid ${O}`, borderRadius: 26, padding: "4px 26px 8px" }}>{children}</div>
    </Box>
  );
};

const DialogPart: React.FC = () => {
  const b = useB();
  const frame = useCurrentFrame();
  const s1 = useSpringAt(b("s1") - 4, 14);
  const s2 = useSpringAt(b("s2") - 4, 14);
  const t1 = useSpringAt(b("t1") - 4, 14);
  const s3 = useSpringAt(b("s3") - 4, 14);
  const near = useSpringAt(b("step1") - 2, 200, 30);
  const lean = useSpringAt(b("pelan") - 10, 200, 14);
  const stand = useSpringAt(b("step4") - 2, 200, 10);
  const walkT = interpolate(frame, [b("s3End"), b("s3End") + 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const walk = walkT * walkT * (3 - 2 * walkT);
  const check = useSpringAt(b("s3End") + 40, 14);
  const askOk = useSpringAt(b("s2End") + 4, 14);
  const hPelan = useSpringAt(b("pelan") - 4, 14);
  const hKeigo = useSpringAt(b("step2") - 4, 14);
  const hNo = useSpringAt(b("jangan") - 4, 14);
  const outAt = (k: string) => prog(frame, b(k) - 6, 6);
  const dots = frame >= b("wait") && frame < b("t1") - 2 ? frame - b("wait") : -1;
  const nod = frame >= b("t1") && frame < b("t1End") ? Math.sin(((frame - b("t1")) / 12) * Math.PI) ** 2 : 0;
  const waveBig = frame < b("step1") ? 0.6 + 0.4 * Math.abs(Math.sin(frame / 6)) : 1 - prog(frame, b("step1") - 4, 8);
  const waveSmall = frame >= b("s1") - 2 && frame < b("s1End") + 4 ? 0.5 + 0.5 * Math.abs(Math.sin((frame - b("s1")) / 5)) : 0;
  const surprise = frame < b("step1") ? 1 : 1 - prog(frame, b("step1") - 4, 8);
  const noLive = frame < b("n4") - 8;
  return (
    <AbsoluteFill>
      <DialogTitle />
      <div style={{ position: "absolute", top: STAGE_TOP, left: SAFE.left, width: SAFE_WIDTH, height: STAGE_H }}>
        <Stage near={near} lean={lean * (1 - stand)} dots={dots} nod={nod} crowd={1 - prog(frame, b("step1") - 4, 10)} waveBig={waveBig} waveSmall={waveSmall} stand={stand} walk={walk} surprise={surprise} />
        {check > 0.01 && (
          <div style={{ position: "absolute", left: 600, top: 300, ...popIn(check, 0.4) }}>
            <Mark ok size={84} />
          </div>
        )}
      </div>
      <Hint t={hPelan} out={outAt("art1")}>
        <span style={{ fontSize: 50, fontWeight: 900, color: O, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text="[小|ちい]さな[声|こえ]で" kanaColor={INK} />
        </span>
        <span style={{ fontSize: 34, fontWeight: 900, color: OD, marginTop: 20 }}>Suara pelan</span>
      </Hint>
      <Hint t={hKeigo} out={outAt("step3")}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: GREY_TXT, lineHeight: 1.5, whiteSpace: "nowrap" }}>
            <Jp text="[来|き]ました" kanaColor={GREY_TXT} />
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, color: GREY_TXT }}>sopan biasa</div>
        </div>
        <span style={{ fontSize: 44, fontWeight: 900, color: OD }}>→</span>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: O, lineHeight: 1.5, whiteSpace: "nowrap", marginTop: 14 }}>いらっしゃいました</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: OD }}>hormat</div>
        </div>
      </Hint>
      <Hint t={hNo} out={outAt("n4")}>
        <Cross red={noLive && hNo >= 0.63} size={62} />
        <span style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" }}>Langsung membawa tamu</span>
      </Hint>
      <Balloon who="S" t={s1} out={outAt("step2")} {...S_BAL}>
        <Line jp="[田中|たなか]さん、ご[家族|かぞく]がいらっしゃいました。" id={"Tanaka-san,\nkeluarga Anda sudah datang."} size={42} />
      </Balloon>
      <Balloon
        who="S"
        t={s2}
        out={outAt("wait")}
        {...S_BAL}
        extra={
          askOk > 0.01 ? (
            <div style={{ position: "absolute", right: 26, top: 22, ...popIn(askOk, 0.4) }}>
              <Mark ok size={76} />
            </div>
          ) : null
        }
      >
        <Line jp="お[会|あ]いになりますか。" id={"Apakah Anda\nmau bertemu?"} size={60} />
      </Balloon>
      <Balloon who="T" t={t1} out={outAt("step4")} {...T_BAL}>
        <Line jp="はい、[会|あ]いたいです。" id="Ya, saya ingin bertemu." size={44} />
      </Balloon>
      <Balloon who="S" t={s3} out={outAt("rules")} {...S_BAL}>
        <Line jp="では、ご[案内|あんない]します。" id={"Kalau begitu,\nsaya antar."} size={56} />
      </Balloon>
    </AbsoluteFill>
  );
};

// ---------- part 2: martabat, ajakan, jangan memaksa, tawarkan lagi, rencana perawatan ----------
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
const Note: React.FC = () => (
  <svg viewBox="0 0 100 100" width={76} height={76} style={{ flexShrink: 0 }}>
    <rect x={18} y={10} width={64} height={80} rx={10} fill="#FFFFFF" stroke={OD} strokeWidth={6} />
    <path d="M32 34 H68 M32 50 H68 M32 66 H54" stroke={O} strokeWidth={7} strokeLinecap="round" />
  </svg>
);

const KEIGO: { beat: string; jp: string; kind: string; use: string }[] = [
  { beat: "r1", jp: "いらっしゃいました", kind: "hormat", use: "untuk orang lain" },
  { beat: "r2", jp: "お[会|あ]いになりますか", kind: "hormat", use: "menanyakan kemauan" },
  { beat: "r3", jp: "ご[案内|あんない]します", kind: "merendah", use: "tindakan sendiri" },
];
const KeigoRow: React.FC<{ at: number; jp: string; kind: string; use: string }> = ({ at, jp, kind, use }) => {
  const t = useSpringAt(at - 4, 14);
  return (
    <div style={{ ...rise(t, 16), display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ fontSize: 46, fontWeight: 900, color: O, lineHeight: 1.5, whiteSpace: "nowrap", flex: "0 0 auto" }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 30, fontWeight: 900, color: INK, lineHeight: 1.2, marginTop: 14 }}>
        {kind}
        <br />
        <span style={{ color: OD }}>{use}</span>
      </div>
    </div>
  );
};
const RulesPart: React.FC<{ from: number; to: number }> = () => {
  const b = useB();
  const head = useSpringAt(b("rules") - 4, 14);
  const paksa = useSpringAt(b("paksa") - 4, 14);
  const lapor = useSpringAt(b("lapor") - 4, 14);
  const jam = useSpringAt(b("jam") - 4, 14);
  const note = (t: number, l1: string, l2: string) => (
    <Card style={{ ...rise(t, 0, 50), padding: "10px 24px 12px", display: "flex", alignItems: "center", gap: 18, border: `4px solid ${OD}` }}>
      <Note />
      <div style={{ fontSize: 38, fontWeight: 900, color: INK, lineHeight: 1.3 }}>
        {l1}
        <br />
        <span style={{ color: OD }}>{l2}</span>
      </div>
    </Card>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 200, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 18 }}>
        <Card accent={O} style={{ ...rise(head, 0, 50), padding: "6px 26px 14px", background: "#FFF0E6" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <span style={{ fontSize: 60, fontWeight: 900, color: O, lineHeight: 1.5 }}>
              <Jp text="[敬語|けいご]" kanaColor={INK} />
            </span>
            <span style={{ fontSize: 34, fontWeight: 900, color: INK, marginTop: 22 }}>Bahasa hormat</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {KEIGO.map((k) => (
              <KeigoRow key={k.beat} at={b(k.beat)} jp={k.jp} kind={k.kind} use={k.use} />
            ))}
          </div>
        </Card>
        <Card accent={BRAND.green} style={{ ...rise(paksa, 0, 50), padding: "12px 26px 14px", display: "flex", alignItems: "center", gap: 18 }}>
          <Mark ok size={62} />
          <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.3 }}>
            Ragu atau menolak?
            <br />
            <span style={{ color: BRAND.green }}>Jangan dipaksa.</span>
          </div>
        </Card>
        {note(lapor, "Beliau menolak/tampak lelah?", "Sampaikan ke perawat atau atasan.")}
        {note(jam, "Jam & aturan kunjungan:", "ikuti petunjuk di tempat kerjamu.")}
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
        <div style={{ ...rise(jw, 12), fontSize: 36, fontWeight: 900, color: OD, marginTop: -4 }}>Beri tahu Pak Tanaka: keluarganya datang</div>
      </Box>
      <div style={{ position: "absolute", top: STAGE_TOP, left: SAFE.left, width: SAFE_WIDTH, height: STAGE_H }}>
        <Stage lean={1} />
        <div style={{ position: "absolute", left: WORKER_HEAD_X - 130, top: 26, width: 260, textAlign: "center", ...popIn(head, 0.7) }}>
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
            <Line jp="ご[家族|かぞく]がいらっしゃいました。" id="Keluarga Anda sudah datang." size={52} />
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
  { beat: "st1", jp: "そっと[伝|つた]える", id: "Beri tahu dengan pelan" },
  { beat: "st2", jp: "[敬語|けいご]で[言|い]う", id: "Pakai bahasa hormat" },
  { beat: "st3", jp: "[会|あ]うか[聞|き]く", id: "Tanya mau bertemu" },
  { beat: "st4", jp: "[一緒|いっしょ]にご[案内|あんない]", id: "Antar bersama" },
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

export const Hari06: React.FC<Hari06Props> = ({ captions, pages, marks }) => {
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
