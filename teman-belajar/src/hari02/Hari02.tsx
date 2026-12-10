import React, { useMemo } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, FONT } from "../theme";
import { Jp } from "../components/Furigana";
import { WordSubtitle } from "../components/materi/WordSubtitle";
import { Card, MateriBg, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { CtaIcon } from "../components/materi/Icons";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { DangerIcon, Stage, STAGE_H, type HandPose } from "./Figures";
import { MUSIC_SEC, MUSIC_SRC, VO_OFFSET, VO_SRC, buildTimeline, type Hari02Props, type Timeline } from "./timeline";

// Hari 02 · Percakapan kaigo · Cara izin masuk kamar lansia (9:16). No quiz, no teaser.
// Door stage with the care worker (職員) and Tanaka-san; Japanese lines in speech balloons (kanji + furigana +
// Indonesian), narration subtitles word by word, dialog subtitles in romaji (allowed in the subtitle).
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const INK = BRAND.ink;
const STAGE_TOP = 600;
const FADE = 10;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const prog = (frame: number, start: number, dur: number) => clamp01((frame - start) / dur);

/** Romaji of the dialog in the subtitle (tinted). */
const JP_TERMS = ["Tanaka-san", "kaigo", "shokuin", "desu", "Haitte", "mo", "yoroshii", "ka", "Hai", "douzo", "Shitsurei", "shimasu"];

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
  T: { jp: "[田中|たなか]さん", id: "dari dalam kamar" },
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
const S_BAL = { left: SAFE.left, width: 720, tailX: 236 };
const T_BAL = { left: 1080 - SAFE.right - 520, width: 520, tailX: 250 };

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
          HARI 02
        </div>
        <div style={{ background: "#FFFFFF", border: `4px solid ${O}`, borderRadius: 999, padding: "4px 22px 8px", fontSize: 34, fontWeight: 900, color: INK, lineHeight: 1.15 }}>Percakapan kaigo</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- part 1: door (hook → knock → ask → wait → answer → enter) ----------
const TitleQ: React.FC = () => (
  <Box top={196}>
    <div style={{ fontSize: 96, fontWeight: 900, color: O, lineHeight: 1.3 }}>ノックだけでいい？</div>
    <div style={{ fontSize: 56, fontWeight: 900, color: INK, lineHeight: 1.3 }}>Ketuk saja cukup?</div>
  </Box>
);

const StepChip: React.FC<{ n: number; jp: string; id: string; t: number; on?: boolean }> = ({ n, jp, id, t, on = true }) => (
  <div style={{ ...rise(t, 20), display: "inline-flex", alignItems: "center", gap: 14, whiteSpace: "nowrap", opacity: on ? Math.min(1, t * 1.6) : 0.45 }}>
    <NumBadge n={n} size={64} bg={on ? O : "#CDBFB4"} />
    <span style={{ fontSize: 58, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
      <Jp text={jp} kanaColor={INK} />
    </span>
    <span style={{ fontSize: 34, fontWeight: 900, color: OD, marginTop: 24 }}>{id}</span>
  </div>
);

const DoorTitle: React.FC = () => {
  const b = useB();
  const frame = useCurrentFrame();
  const k = useSpringAt(b("knockLine") - 4, 14);
  const nm = useSpringAt(b("callName") - 4, 14);
  const pr = useSpringAt(b("peran") - 4, 14);
  const mi = useSpringAt(b("minta") - 4, 14);
  const tu = useSpringAt(b("tunggu") - 4, 14);
  const na = useSpringAt(b("noAns") - 4, 14);
  const di = useSpringAt(b("diam") - 4, 14);
  const ja = useSpringAt(b("jatuh") - 6, 14);
  const op = useSpringAt(b("open") - 4, 14);
  if (frame < b("knockLine") - 4) return <TitleQ />;
  if (frame < b("minta") - 4)
    return (
      <Box top={176}>
        {frame < b("callName") - 4 ? (
          <StepChip n={1} jp="ノック" id="ketuk pelan" t={k} />
        ) : (
          <StepChip n={2} jp="[役割|やくわり]を[伝|つた]える" id="sebut peran" t={nm} />
        )}
        <Card accent={O} style={{ ...rise(nm, 20), display: "inline-block", marginTop: 6, padding: "4px 26px 10px" }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" }}>
            <Jp text="[利用者|りようしゃ]の[名前|なまえ]" kanaColor={INK} />
            <span style={{ ...rise(pr, 0, -20), display: "inline-block", color: O }}>
              {" "}
              → <Jp text="[職員|しょくいん]の[役割|やくわり]" kanaColor={INK} />
            </span>
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, color: OD }}>
            Nama pengguna layanan <span style={{ opacity: Math.min(1, pr * 2) }}>→ Peran petugas</span>
          </div>
        </Card>
      </Box>
    );
  if (frame < b("noAns") - 4)
    return (
      <Box top={206} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <StepChip n={3} jp="[許可|きょか]を[求|もと]める" id="minta izin" t={mi} on={frame < b("tunggu") - 4} />
        <div style={{ opacity: Math.min(1, tu * 2), display: "flex", alignItems: "center", gap: 10 }}>
          <StepChip n={4} jp="[返事|へんじ]を[待|ま]つ" id="tunggu jawaban" t={tu} />
          <WaitDots start={b("tunggu")} end={b("t1")} />
        </div>
      </Box>
    );
  if (frame < b("open") - 4)
    return (
      <Box top={196}>
        <Card accent={O} style={{ ...rise(na, 20), padding: "10px 24px 12px", textAlign: "left", display: "flex", flexDirection: "column", gap: 4 }}>
          <NoAnsRow t={na} lead="Tidak ada jawaban" to="ketuk & panggil lagi" />
          <NoAnsRow t={di} lead="Tetap diam" to="ikuti aturan fasilitas" />
          <div style={{ ...rise(ja, 12), display: "flex", alignItems: "center", gap: 12, whiteSpace: "nowrap" }}>
            <DangerIcon size={50} />
            <span style={{ fontSize: 34, fontWeight: 900, color: INK }}>Suara jatuh / minta tolong</span>
            <span style={{ fontSize: 34, fontWeight: 900, color: BRAND.red }}>→ segera masuk!</span>
          </div>
        </Card>
      </Box>
    );
  return (
    <Box top={206} style={rise(op, 20)}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 18, whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 40, fontWeight: 900, color: INK, marginTop: 24 }}>Saat masuk</span>
        <span style={{ fontSize: 66, fontWeight: 900, color: O, lineHeight: 1.5 }}>
          <Jp text="[失礼|しつれい]します" kanaColor={INK} />
        </span>
        <span style={{ fontSize: 34, fontWeight: 900, color: OD, marginTop: 24 }}>permisi</span>
      </div>
      <div style={{ fontSize: 34, fontWeight: 900, color: INK, marginTop: 6 }}>Ucapkan saat membuka pintu</div>
    </Box>
  );
};
const NoAnsRow: React.FC<{ t: number; lead: string; to: string }> = ({ t, lead, to }) => (
  <div style={{ ...rise(t, 12), fontSize: 34, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
    {lead} <span style={{ color: O }}>→ {to}</span>
  </div>
);
const WaitDots: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const frame = useCurrentFrame();
  if (frame < start || frame > end + 6) return null;
  const n = Math.floor((frame - start) / 10) % 4;
  return <span style={{ fontSize: 60, fontWeight: 900, color: O, width: 90, textAlign: "left", marginTop: 10 }}>{".".repeat(n)}</span>;
};

const knockHit = (frame: number, k: number) => {
  // two knocks: at k and k + 10 frames (vo.wav: knock 0.32 s apart)
  const one = (c: number) => Math.max(0, 1 - Math.abs(frame - c) / 4);
  return Math.max(one(k), one(k + 10));
};

const DoorPart: React.FC = () => {
  const b = useB();
  const frame = useCurrentFrame();
  let pose: HandPose = "hover";
  if (frame >= b("knock") - 10) pose = "knock";
  if (frame >= b("knock") + 26) pose = "rest";
  if (frame >= b("s3") - 12) pose = "handle";
  const open = prog(frame, b("s3") + 4, 22);
  const knockFx = frame >= b("knock") - 1 && frame < b("knock") + 40 ? 1 - prog(frame, b("knock") + 24, 16) : 0;
  const hold = frame < b("knock") - 10 ? 1 : 0;
  // balloons: one at a time
  const s1 = useSpringAt(b("s1") - 4, 14);
  const s2 = useSpringAt(b("s2") - 4, 14);
  const t1 = useSpringAt(b("t1") - 4, 14);
  const s3 = useSpringAt(b("s3") - 4, 14);
  const outAt = (k: string) => prog(frame, b(k) - 6, 6);
  return (
    <AbsoluteFill>
      <DoorTitle />
      <div style={{ position: "absolute", top: STAGE_TOP, left: SAFE.left, width: SAFE_WIDTH, height: STAGE_H }}>
        <Stage pose={pose} hit={knockHit(frame, b("knock"))} knockFx={knockFx} open={open} hold={hold} wave={(frame - b("s3")) / 40} />
      </div>
      <Balloon who="S" t={s1} out={outAt("minta")} {...S_BAL}>
        <Line jp="[田中|たなか]さん、[介護職員|かいごしょくいん]です。" id="Tanaka-san, saya petugas kaigo." size={52} />
      </Balloon>
      <Balloon who="S" t={s2} out={outAt("t1")} {...S_BAL}>
        <Line jp="[入|はい]ってもよろしいですか。" id="Bolehkah saya masuk?" />
      </Balloon>
      <Balloon who="T" t={t1} out={outAt("noAns")} {...T_BAL}>
        <Line jp="はい、どうぞ。" id="Ya, silakan." />
      </Balloon>
      <Balloon who="S" t={s3} out={outAt("practice")} {...S_BAL}>
        <Line jp="[失礼|しつれい]します。" id="Permisi." />
      </Balloon>
    </AbsoluteFill>
  );
};

// ---------- part 2: practice (outside the door again, countdown 4-3-2-1) ----------
const PracticePart: React.FC = () => {
  const b = useB();
  const frame = useCurrentFrame();
  const head = useSpringAt(b("practice") - 2, 14);
  const jw = useSpringAt(b("jawab") - 4, 14);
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
        <div style={{ ...rise(jw, 12), fontSize: 36, fontWeight: 900, color: OD, marginTop: -4 }}>Kamu di depan pintu. Minta izin masuk!</div>
      </Box>
      <div style={{ position: "absolute", top: STAGE_TOP, left: SAFE.left, width: SAFE_WIDTH, height: STAGE_H }}>
        <Stage pose="rest" />
      </div>
      <Balloon who="S" t={Math.max(ask, 0)} {...S_BAL} idLabel="Kamu">
        {frame < b("ps2") - 4 ? (
          <div style={{ height: 136, display: "flex", alignItems: "center", justifyContent: "center", gap: 24 }}>
            {inCount && n >= 1 ? (
              <span style={{ fontSize: 120, fontWeight: 900, color: O, lineHeight: 1, scale: String(1.25 - 0.25 * Math.min(1, tick * 4)) }}>{n}</span>
            ) : (
              <span style={{ fontSize: 100, fontWeight: 900, color: "#D9C7B8", lineHeight: 1 }}>？</span>
            )}
          </div>
        ) : (
          <div style={{ scale: String(1 + 0.05 * Math.sin(Math.PI * clamp01(again)) * (frame >= b("ps2slow") - 4 ? 1 : 0)), ...popIn(ans, 0.85) }}>
            <Line jp="[入|はい]ってもよろしいですか。" id="Bolehkah saya masuk?" />
          </div>
        )}
      </Balloon>
      {frame >= b("slowN") - 4 && (
        <div style={{ position: "absolute", top: 444, left: SAFE.left + 470, ...popIn(slow, 0.6) }}>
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
  { beat: "st1", jp: "ノック", id: "ketuk" },
  { beat: "st2", jp: "[役割|やくわり]を[伝|つた]える", id: "sebut peran" },
  { beat: "st3", jp: "[許可|きょか]を[求|もと]める", id: "minta izin" },
  { beat: "st4", jp: "[返事|へんじ]を[待|ま]つ", id: "tunggu jawaban" },
];
const StepsPart: React.FC = () => {
  const b = useB();
  const head = useSpringAt(b("steps") - 2, 14);
  const pm = useSpringAt(b("stPermisi") - 4, 12);
  return (
    <AbsoluteFill>
      <Box top={196} style={{ ...rise(head, 20), fontSize: 64, fontWeight: 900, color: O, lineHeight: 1.3 }}>
        Ingat urutannya
      </Box>
      <div style={{ position: "absolute", top: 310, left: SAFE.left + 30, width: SAFE_WIDTH - 60, display: "flex", flexDirection: "column", gap: 18, fontFamily: FONT }}>
        {STEPS.map((s, i) => (
          <StepCard key={s.beat} n={i + 1} jp={s.jp} id={s.id} at={b(s.beat)} />
        ))}
        <div style={{ ...popIn(pm, 0.7), alignSelf: "center", marginTop: 10 }}>
          <Card accent={OD} style={{ display: "inline-flex", alignItems: "center", gap: 18, padding: "6px 34px 12px", background: "#FFF0E6" }}>
            <span style={{ fontSize: 40, fontWeight: 900, color: INK }}>Saat masuk</span>
            <span style={{ fontSize: 72, fontWeight: 900, color: O, lineHeight: 1.5, whiteSpace: "nowrap" }}>
              <Jp text="[失礼|しつれい]します" kanaColor={INK} />
            </span>
          </Card>
        </div>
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
  { beat: "ctaComment", kind: "comment", jp: "コメント", id: "Jawab di komentar" },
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

export const Hari02: React.FC<Hari02Props> = ({ captions, pages, marks }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const tl = useMemo(() => buildTimeline(captions, marks), [captions, marks]);
  const b = (k: string) => tl.beat[k];
  const pr = b("practice") - 4;
  return (
    <TlCtx.Provider value={tl}>
      <AbsoluteFill style={{ backgroundColor: BRAND.bg, fontFamily: FONT }}>
        <MateriBg />
        <Part from={0} to={pr} first>
          <DoorPart />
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
