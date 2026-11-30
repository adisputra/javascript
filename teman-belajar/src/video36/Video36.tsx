import React, { createContext, useContext, useMemo } from "react";
import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, FONT } from "../theme";
import { Jp } from "../components/Furigana";
import { SeriesHeader, StarPill } from "../components/materi/Header";
import { WordSubtitle } from "../components/materi/WordSubtitle";
import { Card, Mark, MateriBg, NumBadge, SAFE, SAFE_WIDTH, Tag } from "../components/materi/ui";
import { CtaIcon } from "../components/materi/Icons";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { Balance, Carer, CommIcon, DigHeart, EarHeart, Elder, EyeLevel, LongAnswer, SkillIcon, TalkArt, TeaCup, WarnSign } from "./Icons36";
import {
  MUSIC_SEC,
  MUSIC_SRC,
  TRANSITION,
  T_FRAMES,
  VO_OFFSET,
  VO_SRC,
  buildTimeline,
  sequenceLayout,
  type SceneId,
  type Timeline,
  type Video36Props,
} from "./timeline";

const SERIES = "コミュニケーション[技術|ぎじゅつ]①";
const STARS = 3;
/** Romaji in the narration, tinted in the subtitle. */
const JP_TERMS = [
  "komyunikeeshon gijutsu",
  "keichou",
  "hirakareta shitsumon",
  "tojirareta shitsumon",
  "kyou wa donna ichinichi deshita ka",
  "ocha ni shimasu ka",
  "naze",
  "doushite",
  "okuchi ni aimasen ka",
  "aizuchi",
  "hai",
  "sou desu ka",
  "unazuki",
  "kurikaeshi",
  "gengoteki",
  "higengoteki",
  "Yamada-san",
  "doko ga donna fuu ni itai desu ka",
  "itai no wa ashi desu ka",
];

const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const RED = BRAND.red;

// ---------- scene timing context ----------
const SceneCtx = createContext<{ tl: Timeline; from: number }>({ tl: { sceneAt: {} as Timeline["sceneAt"], beat: {}, total: 1 }, from: 0 });
const useBeat = () => {
  const { tl, from } = useContext(SceneCtx);
  return (key: string) => {
    const v = tl.beat[key];
    if (v === undefined) throw new Error(`Unknown beat ${key}`);
    return v - from;
  };
};

// ---------- shared layout ----------
const Box: React.FC<{ top: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ top, children, style }) => (
  <div style={{ position: "absolute", top, left: SAFE.left, width: SAFE_WIDTH, textAlign: "center", fontFamily: FONT, ...style }}>{children}</div>
);

const Row: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 20, style }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap, ...style }}>{children}</div>
);

/** Big term heading with a number badge (①②③). */
const TermHead: React.FC<{ n?: string; t: number; jp: string; size?: number; color?: string; badge?: string }> = ({ n, t, jp, size = 84, color = O, badge = OD }) => (
  <Row gap={18} style={{ ...popIn(t, 0.7) }}>
    {n && <NumBadge n={n} size={size * 1.02} bg={badge} />}
    <span style={{ fontSize: size, fontWeight: 900, color, lineHeight: 1.42, whiteSpace: "nowrap" }}>
      <Jp text={jp} kanaColor={BRAND.ink} />
    </span>
  </Row>
);

/** Speech bubble (div, so Japanese text with furigana fits). Tail at the bottom-left or bottom-right. */
const Bubble: React.FC<{
  children: React.ReactNode;
  border?: string;
  bg?: string;
  tail?: "left" | "right" | "none";
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, border = O, bg = "#FFFFFF", tail = "left", size = 60, style }) => (
  <div
    style={{
      position: "relative",
      display: "inline-block",
      background: bg,
      border: `6px solid ${border}`,
      borderRadius: 40,
      padding: `${size * 0.12}px ${size * 0.5}px ${size * 0.2}px`,
      fontSize: size,
      fontWeight: 900,
      color: BRAND.ink,
      lineHeight: 1.5,
      whiteSpace: "nowrap",
      boxShadow: "0 10px 0 rgba(120,60,20,0.08)",
      fontFamily: FONT,
      ...style,
    }}
  >
    {children}
    {tail !== "none" && (
      <svg
        width={44}
        height={36}
        viewBox="0 0 44 36"
        style={{ position: "absolute", bottom: -32, [tail === "left" ? "left" : "right"]: 56, overflow: "visible" }}
      >
        <path d={tail === "left" ? "M4 0 L8 32 L36 0" : "M8 0 L36 32 L40 0"} fill={bg} stroke={border} strokeWidth={6} strokeLinejoin="round" />
        <rect x={0} y={-8} width={44} height={8} fill={bg} />
      </svg>
    )}
  </div>
);

/** はい / いいえ button. */
const Btn: React.FC<{ t: number; children: React.ReactNode; bg: string; size?: number }> = ({ t, children, bg, size = 64 }) => (
  <div
    style={{
      ...popIn(t, 0.5),
      background: bg,
      color: "#FFFFFF",
      borderRadius: 30,
      border: `6px solid ${BRAND.ink}`,
      boxShadow: `0 10px 0 ${BRAND.ink}`,
      padding: `${size * 0.1}px ${size * 0.55}px ${size * 0.18}px`,
      fontSize: size,
      fontWeight: 900,
      lineHeight: 1.3,
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

/** Option chip (お茶 / コーヒー). */
const Chip: React.FC<{ t: number; children: React.ReactNode; size?: number }> = ({ t, children, size = 50 }) => (
  <div
    style={{
      ...popIn(t, 0.5),
      background: "#FFFFFF",
      color: BRAND.ink,
      borderRadius: 24,
      border: `5px solid ${O}`,
      padding: `${size * 0.04}px ${size * 0.45}px ${size * 0.14}px`,
      fontSize: size,
      fontWeight: 900,
      lineHeight: 1.5,
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

const DownArrow: React.FC<{ t: number; size?: number }> = ({ t, size = 90 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ ...popIn(t, 0.5), overflow: "visible" }}>
    <path d="M50 8 V70 M22 46 L50 80 L78 46" fill="none" stroke={O} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ---------- custom transition: soft rise + fade (same as video 33–35) ----------
const RiseFade: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({ children, presentationDirection, presentationProgress: p }) => (
  <AbsoluteFill
    style={
      presentationDirection === "entering"
        ? { opacity: p, translate: `0px ${(1 - p) * 70}px`, scale: String(0.97 + 0.03 * p) }
        : { opacity: 1 - p, scale: String(1 + 0.03 * p) }
    }
  >
    {children}
  </AbsoluteFill>
);
const riseFade = (): TransitionPresentation<Record<string, never>> => ({ component: RiseFade, props: {} });

const ENTER_WITH: Partial<Record<SceneId, "slide">> = { open: "slide", closed: "slide", keichou: "slide", verbal: "slide", quiz: "slide" };

const HOOK_Q = "「なぜ[食|た]べないんですか？」";

// ---------- 0 · Cover (frame 0 = sampul) ----------
const Cover: React.FC = () => (
  <AbsoluteFill>
    <Box top={206}>
      <Row gap={18}>
        <Tag bg={O} size={50}>
          #36
        </Tag>
        <Tag bg={BRAND.ink} size={40}>
          Seri baru
        </Tag>
        <StarPill stars={STARS} size={40} />
      </Row>
    </Box>
    <Box top={310} style={{ fontSize: 60, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
      <Jp text="コミュニケーション[技術|ぎじゅつ]①" kanaColor={BRAND.ink} />
    </Box>
    <Box top={430} style={{ fontSize: 104, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
      <Jp text="[質問|しつもん]の[技法|ぎほう]と[傾聴|けいちょう]" kanaColor={BRAND.ink} />
    </Box>
    <Box top={612} style={{ fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
      Cara bertanya &amp; mendengarkan
      <br />
      <span style={{ color: OD }}>dengan sepenuh hati</span>
    </Box>
    <Box top={790}>
      <Bubble size={56} border={O}>
        <Jp text={HOOK_Q} kanaColor={O} />
      </Bubble>
    </Box>
    <Box top={950}>
      <Row gap={10} style={{ alignItems: "flex-end" }}>
        <Elder size={250} mood="tense" />
        <TalkArt width={520} />
      </Row>
    </Box>
  </AbsoluteFill>
);

// ---------- 1 · Hook ----------
const Hook: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const q = useSpringAt(b("hkKenapa") - 6, 12);
  const lansia = useSpringAt(b("hkLansia") - 3);
  const tense = frame >= b("hkTegang");
  const salah = useSpringAt(b("hkSalah"), 12);
  const shake = tense ? 2.5 * Math.sin((frame - b("hkTegang")) / 1.6) * Math.max(0, 1 - (frame - b("hkTegang")) / 40) : 0;
  const dots = Math.floor(Math.max(0, frame - b("hkLansia")) / 8) % 4;
  return (
    <AbsoluteFill>
      <Box top={210}>
        <Row gap={14} style={{ alignItems: "flex-start" }}>
          <div style={popIn(q, 0.6)}>
            <Carer size={160} />
          </div>
          <div style={{ ...popIn(q, 0.5), marginTop: 6 }}>
            <Bubble size={72} border={O} tail="left">
              <Jp text={"「なぜ[食|た]べない\nんですか？」"} kanaColor={O} />
            </Bubble>
          </div>
        </Row>
      </Box>
      <Box top={520} style={{ ...rise(q, 24), fontSize: 46, fontWeight: 900, color: OD }}>
        “Kenapa tidak makan?”
      </Box>
      <Box top={610}>
        <div style={{ position: "relative", display: "inline-block", ...rise(lansia, 40) }}>
          <div style={{ translate: `${shake}px 0px` }}>
            <Elder size={320} mood={tense ? "tense" : "calm"} mouthDots />
          </div>
          <div style={{ position: "absolute", right: -190, top: 30 }}>
            <Bubble size={64} border={BRAND.muted} tail="left" style={{ minWidth: 150, textAlign: "left" }}>
              …<span style={{ opacity: dots > 0 ? 1 : 0.2 }}>…</span>
            </Bubble>
          </div>
        </div>
      </Box>
      <Box top={960} style={{ ...rise(lansia, 30), fontSize: 84, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45 }}>
        <Jp text="[黙|だま]ってしまった…" kanaColor={O} />
      </Box>
      <Box top={1110} style={{ ...rise(lansia, 20), fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
        Lansia malah diam.
        <br />
        <span style={{ ...popIn(salah, 0.6), display: "inline-block", color: O, fontSize: 54 }}>Apa yang salah?</span>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 2 · Title ----------
const Title: React.FC = () => {
  const b = useBeat();
  const seri = useSpringAt(b("tiSeri") - 4, 12);
  const topik = useSpringAt(b("tiTopik") - 3, 12);
  const c = useSpringAt(b("tiCara") - 4);
  const id = useSpringAt(b("tiKeichou") - 3);
  const art = useSpringAt(b("tiKeichou") + 6, 14);
  return (
    <AbsoluteFill>
      <Box top={214} style={popIn(seri, 0.6)}>
        <Tag bg={O} size={50}>
          Seri baru
        </Tag>
      </Box>
      <Box top={320} style={{ ...rise(seri, 30), fontSize: 74, fontWeight: 900, color: OD, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text="コミュニケーション[技術|ぎじゅつ]" kanaColor={BRAND.ink} />
      </Box>
      <Box top={500} style={popIn(topik, 0.6)}>
        <Tag bg={BRAND.ink} size={44}>
          Topik <span style={{ color: "#FFC078" }}>①</span>
        </Tag>
      </Box>
      <Box top={600}>
        <Card accent={O} style={{ ...rise(c, 0, 120), padding: "20px 20px 28px", textAlign: "center" }}>
          <div style={{ fontSize: 96, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
            <Jp text="[質問|しつもん]の[技法|ぎほう]と[傾聴|けいちょう]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ ...rise(id, 20), fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3, marginTop: 4 }}>
            Cara bertanya &amp;
            <br />
            <span style={{ color: OD }}>mendengarkan dengan sepenuh hati</span>
          </div>
        </Card>
      </Box>
      <Box top={1000} style={popIn(art, 0.6)}>
        <TalkArt width={480} />
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 3–4 · ① 開かれた質問 ----------
const Open: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const term = useSpringAt(b("opTerm") - 4, 12);
  const terbuka = useSpringAt(b("opTerbuka") - 3);
  const bebas = useSpringAt(b("opBebas") - 3);
  const lines = interpolate(frame, [b("opBebas"), b("opEx") - 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ex = useSpringAt(b("opEx") - 4, 13);
  const exId = useSpringAt(b("opExId") - 3);
  const use = useSpringAt(b("opUse") - 4, 13);
  const use2 = useSpringAt(b("opUse2") - 3);
  return (
    <AbsoluteFill>
      <Box top={200}>
        <TermHead n="1" t={Math.max(head * 0.35, term)} jp="[開|ひら]かれた[質問|しつもん]" size={92} color={O} badge={O} />
      </Box>
      <Box top={352} style={{ ...rise(terbuka, 24), fontSize: 54, fontWeight: 900, color: BRAND.ink }}>
        Pertanyaan <span style={{ color: O }}>terbuka</span>
      </Box>
      <Box top={440}>
        <Row gap={18} style={{ ...rise(bebas, 40) }}>
          <Elder size={190} mood="smile" />
          <LongAnswer width={400} p={lines} />
        </Row>
      </Box>
      <Box top={730} style={{ ...rise(bebas, 20), fontSize: 48, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
        <span style={{ color: O }}>Jawaban bebas</span>,
        <br />
        dengan kata-kata sendiri
      </Box>
      <Box top={880}>
        <div style={popIn(ex, 0.6)}>
          <Bubble size={58} border={O} tail="right">
            <Jp text="「[今日|きょう]はどんな[一日|いちにち]でしたか」" kanaColor={O} />
          </Bubble>
        </div>
      </Box>
      <Box top={1040} style={{ ...rise(exId, 16), fontSize: 44, fontWeight: 900, color: OD }}>
        “Hari ini bagaimana?”
      </Box>
      <Box top={1130}>
        <Row gap={20} style={{ ...rise(use, 30) }}>
          <DigHeart size={130} />
          <div style={{ textAlign: "left", fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
            → untuk menggali
            <br />
            <span style={{ color: O }}>perasaan</span>
            <span style={{ ...rise(use2, 10), display: "inline-block", color: O }}>&nbsp;&amp; keinginan</span>
          </div>
        </Row>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 5–6 · ② 閉じられた質問 ----------
const UseRow: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => (
  <div style={{ ...rise(t, 0, 70), display: "flex", alignItems: "center", gap: 18, textAlign: "left" }}>
    <div style={{ width: 22, height: 22, borderRadius: 11, background: OD, flexShrink: 0 }} />
    <div style={{ fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>{children}</div>
  </div>
);

const Closed: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const term = useSpringAt(b("clTerm") - 4, 12);
  const tertutup = useSpringAt(b("clTertutup") - 3);
  const ya = useSpringAt(b("clYa") - 3, 11);
  const tidak = useSpringAt(b("clTidak") - 3, 11);
  const pilih = useSpringAt(b("clPilih") - 4, 12);
  const ex = useSpringAt(b("clEx") - 4, 13);
  const exId = useSpringAt(b("clExId") - 3);
  const cocok = useSpringAt(b("clCocok") - 4);
  const r = [useSpringAt(b("cl1") - 3), useSpringAt(b("cl2") - 3), useSpringAt(b("cl3") - 3)];
  return (
    <AbsoluteFill>
      <Box top={200}>
        <TermHead n="2" t={Math.max(head * 0.35, term)} jp="[閉|と]じられた[質問|しつもん]" size={88} color={OD} badge={OD} />
      </Box>
      <Box top={350} style={{ ...rise(tertutup, 24), fontSize: 54, fontWeight: 900, color: BRAND.ink }}>
        Pertanyaan <span style={{ color: OD }}>tertutup</span>
      </Box>
      <Box top={440}>
        <Row gap={26} style={{ ...rise(Math.max(tertutup, ya), 30) }}>
          <Elder size={190} mood="calm" />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 22 }}>
            <Row gap={20}>
              <Btn t={ya} bg={O}>
                はい
              </Btn>
              <Btn t={tidak} bg={OD}>
                いいえ
              </Btn>
            </Row>
            <Row gap={14}>
              <Chip t={pilih}>
                <Jp text="お[茶|ちゃ]" kanaColor={O} />
              </Chip>
              <span style={{ ...popIn(pilih, 0.5), fontSize: 40, fontWeight: 900, color: BRAND.muted }}>/</span>
              <Chip t={pilih}>コーヒー</Chip>
            </Row>
          </div>
        </Row>
      </Box>
      <Box top={705} style={{ ...rise(ya, 16), fontSize: 46, fontWeight: 900, color: BRAND.ink }}>
        Ya / tidak, <span style={{ ...rise(pilih, 10), display: "inline-block", color: OD }}>atau memilih</span>
      </Box>
      <Box top={790}>
        <Row gap={16} style={popIn(ex, 0.6)}>
          <Bubble size={64} border={OD} tail="right">
            <Jp text="「お[茶|ちゃ]にしますか」" kanaColor={OD} />
          </Bubble>
          <TeaCup size={120} />
        </Row>
      </Box>
      <Box top={942} style={{ ...rise(exId, 16), fontSize: 44, fontWeight: 900, color: OD }}>
        “Mau teh?”
      </Box>
      <Box top={1020}>
        <Card accent={cocok > 0.5 ? OD : undefined} style={{ ...rise(cocok, 40), padding: "14px 30px 16px", display: "flex", flexDirection: "column", gap: 2, textAlign: "left" }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: OD, lineHeight: 1.3 }}>→ Cocok untuk:</div>
          <UseRow t={r[0]}>Orang yang sulit berbicara</UseRow>
          <UseRow t={r[1]}>
            <span style={{ color: OD }}>
              <Jp text="[認知症|にんちしょう]" kanaColor={BRAND.ink} />
            </span>{" "}
            berat
          </UseRow>
          <UseRow t={r[2]}>Memastikan sesuatu</UseRow>
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 6b · berdampingan: tidak ada yang lebih baik ----------
const Compare: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const baik = useSpringAt(b("cmBaik") - 4, 12);
  const pakai = useSpringAt(b("cmPakai") - 3, 12);
  const l = useSpringAt(T_FRAMES - 2);
  const r = useSpringAt(T_FRAMES + 4);
  const colStyle: React.CSSProperties = { flex: 1, padding: "22px 12px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 };
  return (
    <AbsoluteFill>
      <Box top={206} style={{ ...rise(head, 30), fontSize: 64, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
        Tidak ada yang
        <br />
        <span style={{ color: O }}>lebih baik</span>
      </Box>
      <Box top={390} style={popIn(baik, 0.6)}>
        <Balance size={200} />
      </Box>
      <div style={{ position: "absolute", top: 570, left: SAFE.left, width: SAFE_WIDTH, display: "flex", gap: 24, alignItems: "stretch", fontFamily: FONT }}>
        <Card accent={O} style={{ ...rise(l, 40), ...colStyle }}>
          <Row gap={10}>
            <NumBadge n="1" size={56} bg={O} />
            <span style={{ fontSize: 52, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
              <Jp text="[開|ひら]かれた[質問|しつもん]" kanaColor={BRAND.ink} />
            </span>
          </Row>
          <LongAnswer width={300} />
          <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>Jawaban bebas</div>
        </Card>
        <Card accent={OD} style={{ ...rise(r, 40), ...colStyle }}>
          <Row gap={10}>
            <NumBadge n="2" size={56} bg={OD} />
            <span style={{ fontSize: 50, fontWeight: 900, color: OD, lineHeight: 1.45, whiteSpace: "nowrap" }}>
              <Jp text="[閉|と]じられた[質問|しつもん]" kanaColor={BRAND.ink} />
            </span>
          </Row>
          <div style={{ height: 200, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
            <Row gap={14}>
              <Btn t={1} bg={O} size={44}>
                はい
              </Btn>
              <Btn t={1} bg={OD} size={44}>
                いいえ
              </Btn>
            </Row>
            <Row gap={10}>
              <Chip t={1} size={36}>
                <Jp text="お[茶|ちゃ]" kanaColor={O} />
              </Chip>
              <Chip t={1} size={36}>
                コーヒー
              </Chip>
            </Row>
          </div>
          <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>Ya / tidak / pilih</div>
        </Card>
      </div>
      <Box top={1040} style={{ opacity: Math.min(1, pakai * 2), scale: String(1.4 - 0.4 * pakai) }}>
        <Tag bg={BRAND.ink} size={46}>
          Pakai sesuai <span style={{ color: "#FFC078" }}>orang &amp; keadaan</span>
        </Tag>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 7 · ⚠ なぜ／どうして ----------
const Naze: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const naze = useSpringAt(b("nzNaze") - 4, 11);
  const dou = useSpringAt(b("nzDoushite") - 4, 11);
  const kenapa = useSpringAt(b("nzKenapa") - 3);
  const salah = useSpringAt(b("nzSalah") - 4, 12);
  const tadi = useSpringAt(b("nzTadi") - 3);
  const blink = 0.85 + 0.15 * Math.sin(frame / 4);
  return (
    <AbsoluteFill>
      <Box top={200} style={{ ...popIn(head, 0.5) }}>
        <div style={{ display: "inline-block", scale: String(blink) }}>
          <WarnSign size={150} />
        </div>
      </Box>
      <Box top={380}>
        <Row gap={24}>
          <div style={popIn(naze, 0.5)}>
            <Bubble size={62} border={RED} tail="left">
              「なぜ？」
            </Bubble>
          </div>
          <div style={popIn(dou, 0.5)}>
            <Bubble size={62} border={RED} tail="right">
              「どうして？」
            </Bubble>
          </div>
        </Row>
      </Box>
      <Box top={540} style={{ ...rise(kenapa, 20), fontSize: 48, fontWeight: 900, color: BRAND.ink }}>
        Artinya: “Kenapa?”
      </Box>
      <Box top={640}>
        <Card accent={salah > 0.5 ? RED : undefined} style={{ ...rise(salah, 40), padding: "20px 30px 24px" }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>Bisa terdengar seperti</div>
          <div style={{ fontSize: 76, fontWeight: 900, color: RED, lineHeight: 1.25 }}>menyalahkan</div>
        </Card>
      </Box>
      <Box top={880} style={popIn(tadi, 0.6)}>
        <Tag bg={BRAND.ink} size={42}>
          Tadi…
        </Tag>
      </Box>
      <Box top={970}>
        <Row gap={18} style={{ ...rise(tadi, 30) }}>
          <Bubble size={44} border={RED} tail="right">
            <Jp text={HOOK_Q} kanaColor={O} />
          </Bubble>
          <Elder size={190} mood="tense" mouthDots />
        </Row>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 7b · → お口に合いませんか ----------
const Better: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const arrow = useSpringAt(b("btTanya") - 8, 12);
  const tanya = useSpringAt(b("btTanya") - 3, 12);
  const ex = useSpringAt(b("btEx") - 4, 12);
  const exId = useSpringAt(b("btExId") - 3);
  const happy = frame >= b("btExId");
  return (
    <AbsoluteFill>
      <Box top={206}>
        <Card style={{ ...rise(head, 30), padding: "14px 26px", display: "inline-flex", alignItems: "center", gap: 18, opacity: 0.85 }}>
          <Mark ok={false} size={70} />
          <span style={{ fontSize: 50, fontWeight: 900, color: BRAND.muted, lineHeight: 1.5, whiteSpace: "nowrap" }}>
            <Jp text={HOOK_Q} kanaColor={BRAND.muted} />
          </span>
        </Card>
      </Box>
      <Box top={360}>
        <DownArrow t={arrow} size={90} />
      </Box>
      <Box top={470} style={popIn(tanya, 0.6)}>
        <Tag bg={OD} size={50}>
          Tanyakan keadaannya
        </Tag>
      </Box>
      <Box top={580}>
        <Card accent={BRAND.green} style={{ ...popIn(ex, 0.7), padding: "22px 26px 26px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <Row gap={18}>
            <Mark ok size={72} />
            <span style={{ fontSize: 62, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>
              <Jp text="「お[口|くち]に[合|あ]いませんか」" kanaColor={O} />
            </span>
          </Row>
          <div style={{ ...rise(exId, 16), fontSize: 44, fontWeight: 900, color: OD, lineHeight: 1.2 }}>“Tidak cocok dengan seleranya?”</div>
        </Card>
      </Box>
      <Box top={880} style={{ ...rise(ex, 30) }}>
        <Elder size={300} mood={happy ? "smile" : "calm"} />
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 8 · ③ 傾聴 ----------
const Keichou: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const term = useSpringAt(b("kcTerm") - 4, 12);
  const def = useSpringAt(b("kcDef") - 3);
  const hati = useSpringAt(b("kcHati") - 3, 12);
  const bukan = useSpringAt(b("kcBukan") - 3, 11);
  const beat = 1 + 0.08 * Math.max(0, Math.sin(frame / 4.5)) * hati;
  return (
    <AbsoluteFill>
      <Box top={196}>
        <TermHead n="3" t={Math.max(head * 0.35, term)} jp="[傾聴|けいちょう]" size={130} />
      </Box>
      <Box top={420} style={{ ...rise(def, 24), fontSize: 58, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
        Mendengarkan
        <br />
        dengan <span style={{ color: O }}>sepenuh hati</span>
      </Box>
      <Box top={600} style={{ ...popIn(Math.max(def * 0.6, hati), 0.6) }}>
        <EarHeart size={380} beat={beat} />
      </Box>
      <Box top={1030} style={{ opacity: Math.min(1, bukan * 2), scale: String(1.4 - 0.4 * bukan) }}>
        <Tag bg={BRAND.ink} size={52}>
          Bukan <span style={{ color: "#FFC078" }}>sekadar diam</span>
        </Tag>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 9 · 相づち・うなずき・繰り返し ----------
const SkillCard: React.FC<{ at: number; until: number; icon: React.ReactNode; jp: string; children: React.ReactNode }> = ({ at, until, icon, jp, children }) => {
  const frame = useCurrentFrame();
  const t = useSpringAt(at - 4, 14);
  const glow = useSpringAt(at);
  const off = useSpringAt(until);
  const lit = frame >= at && frame < until ? glow : Math.max(0, 1 - off);
  return (
    <Card
      accent={lit > 0.5 ? O : undefined}
      style={{ ...rise(t, 0, 110), display: "flex", alignItems: "center", gap: 26, padding: "18px 28px", scale: String(1 + 0.025 * lit), textAlign: "left" }}
    >
      {icon}
      <div>
        <div style={{ fontSize: 68, fontWeight: 900, color: lit > 0.5 ? O : BRAND.ink, lineHeight: 1.45, whiteSpace: "nowrap" }}>
          <Jp text={jp} kanaColor={lit > 0.5 ? BRAND.ink : O} />
        </div>
        {children}
      </div>
    </Card>
  );
};

const Skills: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const hai = useSpringAt(b("sk1Hai") - 3, 11);
  const sou = useSpringAt(b("sk1Sou") - 3, 11);
  const nodOn = frame >= b("sk2") && frame < b("sk3");
  const nod = nodOn ? 14 * Math.max(0, Math.sin((frame - b("sk2")) / 3.2)) : 0;
  const idStyle: React.CSSProperties = { fontSize: 40, fontWeight: 900, color: OD, lineHeight: 1.25 };
  return (
    <AbsoluteFill>
      <Box top={204}>
        <Row gap={20} style={{ ...rise(head, 30) }}>
          <span style={{ fontSize: 72, fontWeight: 900, color: O, lineHeight: 1.45 }}>
            <Jp text="[傾聴|けいちょう]" kanaColor={BRAND.ink} />
          </span>
          <Tag bg={BRAND.ink} size={44}>
            Caranya
          </Tag>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 370, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 30, fontFamily: FONT }}>
        <SkillCard at={b("sk1")} until={b("sk2")} icon={<SkillIcon kind="aizuchi" size={150} />} jp="[相|あい]づち">
          <div style={idStyle}>Sahutan</div>
          <Row gap={12} style={{ justifyContent: "flex-start", marginTop: 12 }}>
            <span style={{ ...popIn(hai, 0.5), display: "inline-block" }}>
              <Bubble size={40} border={O} tail="none" style={{ borderWidth: 5 }}>
                「はい」
              </Bubble>
            </span>
            <span style={{ ...popIn(sou, 0.5), display: "inline-block" }}>
              <Bubble size={40} border={O} tail="none" style={{ borderWidth: 5 }}>
                「そうですか」
              </Bubble>
            </span>
          </Row>
        </SkillCard>
        <SkillCard at={b("sk2")} until={b("sk3")} icon={<SkillIcon kind="unazuki" size={150} nod={nod} />} jp="うなずき">
          <div style={idStyle}>Mengangguk</div>
        </SkillCard>
        <SkillCard at={b("sk3")} until={1e9} icon={<SkillIcon kind="kurikaeshi" size={150} />} jp="[繰|く]り[返|かえ]し">
          <div style={idStyle}>
            Mengulang kata penting
            <br />
            lawan bicara
          </div>
        </SkillCard>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 10 · 言語的／非言語的 ----------
const NvCell: React.FC<{ t: number; kind: "face" | "eye" | "gesture" | "position"; label: React.ReactNode }> = ({ t, kind, label }) => (
  <div style={{ ...popIn(t, 0.5), display: "flex", flexDirection: "column", alignItems: "center", gap: 6, width: 180 }}>
    <CommIcon kind={kind} size={130} />
    <div style={{ fontSize: 32, fontWeight: 900, color: BRAND.ink, lineHeight: 1.15, textAlign: "center" }}>{label}</div>
  </div>
);

const Verbal: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const dua = useSpringAt(b("vbDua") - 3, 12);
  const g = useSpringAt(b("vbG") - 4);
  const h = useSpringAt(b("vbH") - 4);
  const n = [useSpringAt(b("vb1") - 3, 12), useSpringAt(b("vb2") - 3, 12), useSpringAt(b("vb3") - 3, 12), useSpringAt(b("vb4") - 3, 12)];
  const colStyle: React.CSSProperties = { flex: 1, padding: "20px 10px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 };
  return (
    <AbsoluteFill>
      <Box top={206}>
        <Row gap={18} style={{ ...rise(head, 30) }}>
          <span style={{ fontSize: 70, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>コミュニケーション</span>
          <span style={{ ...popIn(dua, 0.5), display: "inline-block" }}>
            <Tag bg={OD} size={42}>
              2 jenis
            </Tag>
          </span>
        </Row>
      </Box>
      <div style={{ position: "absolute", top: 340, left: SAFE.left, width: SAFE_WIDTH, display: "flex", gap: 22, alignItems: "stretch", fontFamily: FONT }}>
        <Card accent={g > 0.5 ? O : undefined} style={{ ...rise(g, 40), ...colStyle }}>
          <div style={{ fontSize: 70, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
            <Jp text="[言語的|げんごてき]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>Lewat kata-kata</div>
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CommIcon kind="words" size={250} />
          </div>
        </Card>
        <Card accent={h > 0.5 ? OD : undefined} style={{ ...rise(h, 40), ...colStyle }}>
          <div style={{ fontSize: 70, fontWeight: 900, color: OD, lineHeight: 1.45, whiteSpace: "nowrap" }}>
            <Jp text="[非言語的|ひげんごてき]" kanaColor={BRAND.ink} />
          </div>
          <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>Tanpa kata-kata</div>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "18px 4px", marginTop: 14 }}>
            <NvCell
              t={n[0]}
              kind="face"
              label={
                <>
                  Ekspresi
                  <br />
                  wajah
                </>
              }
            />
            <NvCell
              t={n[1]}
              kind="eye"
              label={
                <>
                  Kontak
                  <br />
                  mata
                </>
              }
            />
            <NvCell
              t={n[2]}
              kind="gesture"
              label={
                <>
                  Gerak
                  <br />
                  tubuh
                </>
              }
            />
            <NvCell t={n[3]} kind="position" label="Posisi" />
          </div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 11 · 目線の高さを合わせる ----------
const Eye: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const ok = useSpringAt(T_FRAMES);
  const line = interpolate(frame, [T_FRAMES + 4, T_FRAMES + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const mata = useSpringAt(b("eyMata") - 3, 12);
  const ng = useSpringAt(b("eyJangan") - 4, 12);
  const cardStyle: React.CSSProperties = { flex: 1, padding: "18px 10px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, position: "relative" };
  return (
    <AbsoluteFill>
      <Box top={200} style={{ ...popIn(head, 0.7), fontSize: 78, fontWeight: 900, color: O, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <Jp text="[目線|めせん]の[高|たか]さを[合|あ]わせる" kanaColor={BRAND.ink} />
      </Box>
      <Box top={352} style={{ ...rise(Math.max(head * 0.5, mata), 20), fontSize: 54, fontWeight: 900, color: BRAND.ink }}>
        Mata <span style={{ color: O }}>sejajar</span>
      </Box>
      <div style={{ position: "absolute", top: 450, left: SAFE.left, width: SAFE_WIDTH, display: "flex", gap: 22, alignItems: "stretch", fontFamily: FONT }}>
        <Card accent={BRAND.green} style={{ ...rise(ok, 40), ...cardStyle }}>
          <EyeLevel width={380} kind="crouch" line={line} />
          <div style={{ position: "absolute", right: -10, top: -18 }}>
            <Mark ok size={86} />
          </div>
          <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>Sejajar</div>
        </Card>
        <Card accent={ng > 0.5 ? RED : undefined} style={{ ...rise(ng, 40), ...cardStyle }}>
          <EyeLevel width={380} kind="stand" line={1} />
          <div style={{ position: "absolute", right: -10, top: -18 }}>
            <Mark ok={false} size={86} />
          </div>
          <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>Dari atas</div>
        </Card>
      </div>
      <Box top={1000} style={{ ...rise(ng, 24), fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.3 }}>
        Jangan bicara dari atas
        <br />
        <span style={{ color: OD }}>sambil berdiri</span>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 12 · 覚えよう ----------
const RecapRow: React.FC<{ n: number; t: number; t2?: number; l1: React.ReactNode; l2?: React.ReactNode; id: React.ReactNode; bg?: string }> = ({ n, t, t2 = 1, l1, l2, id, bg = O }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 22, ...rise(t, 0, -70) }}>
    <NumBadge n={n} size={76} bg={bg} />
    <div style={{ textAlign: "left" }}>
      <div style={{ fontSize: 54, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>{l1}</div>
      {l2 && <div style={{ ...rise(t2, 0, -40), fontSize: 54, fontWeight: 900, color: BRAND.ink, lineHeight: 1.5, whiteSpace: "nowrap" }}>{l2}</div>}
      <div style={{ fontSize: 36, fontWeight: 900, color: OD, lineHeight: 1.2 }}>{id}</div>
    </div>
  </div>
);

const Recap: React.FC = () => {
  const b = useBeat();
  const head = useSpringAt(T_FRAMES - 6, 12);
  const r1 = useSpringAt(b("rc1") - 3);
  const r2 = useSpringAt(b("rc2") - 3);
  const r3 = useSpringAt(b("rc3") - 3);
  const r3b = useSpringAt(b("rc3b") - 3);
  return (
    <AbsoluteFill>
      <Box top={210} style={popIn(head, 0.7)}>
        <Row gap={28} style={{ alignItems: "flex-end" }}>
          <span style={{ fontSize: 124, fontWeight: 900, color: O, lineHeight: 1.25 }}>
            <Jp text="[覚|おぼ]えよう" kanaColor={BRAND.ink} />
          </span>
          <Tag bg={OD} size={52} style={{ marginBottom: 26 }}>
            INGAT!
          </Tag>
        </Row>
      </Box>
      <Box top={470}>
        <Card accent={O} style={{ padding: "30px 30px", display: "flex", flexDirection: "column", gap: 22 }}>
          <RecapRow
            n={1}
            t={r1}
            t2={r1}
            l1={<Jp text="[開|ひら]かれた[質問|しつもん]＝" kanaColor={O} />}
            l2={
              <span style={{ color: O }}>
                <Jp text="[自由|じゆう]に[答|こた]える" kanaColor={BRAND.ink} />
              </span>
            }
            id="Jawaban bebas"
          />
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow
            n={2}
            t={r2}
            t2={r2}
            bg={OD}
            l1={<Jp text="[閉|と]じられた[質問|しつもん]＝" kanaColor={O} />}
            l2={
              <span style={{ color: OD }}>
                <Jp text="はい・いいえ・[選|えら]ぶ" kanaColor={BRAND.ink} />
              </span>
            }
            id="Ya / tidak / pilih"
          />
          <div style={{ borderTop: "5px dashed #F3DFD0" }} />
          <RecapRow
            n={3}
            t={r3}
            t2={r3b}
            l1={
              <>
                <Jp text="[傾聴|けいちょう]＝" kanaColor={O} />
                <span style={{ color: O }}>
                  <Jp text="[相|あい]づち・" kanaColor={BRAND.ink} />
                </span>
              </>
            }
            l2={
              <span style={{ color: O }}>
                <Jp text="うなずき・[繰|く]り[返|かえ]し" kanaColor={BRAND.ink} />
              </span>
            }
            id="Sahutan, mengangguk, mengulang"
          />
        </Card>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 13–14 · Kuis (answer NOT revealed, both options the same colour) ----------
const Option: React.FC<{ t: number; tId: number; letter: string; jp: string; id: string }> = ({ t, tId, letter, jp, id }) => (
  <Card accent={O} style={{ ...rise(t, 0, 90), padding: "10px 22px 14px", display: "flex", alignItems: "center", gap: 14, textAlign: "left" }}>
    <NumBadge n={letter} size={68} bg={O} />
    <div>
      <div style={{ fontSize: 42, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={O} />
      </div>
      <div style={{ ...rise(tId, 8), fontSize: 38, fontWeight: 900, color: OD, lineHeight: 1.2 }}>{id}</div>
    </div>
  </Card>
);

const Quiz: React.FC = () => {
  const b = useBeat();
  const frame = useCurrentFrame();
  const tag = useSpringAt(0, 10);
  const scene = useSpringAt(b("qzSetelah") - 4);
  const yamada = useSpringAt(b("qzYamada") - 3);
  const mengerti = useSpringAt(b("qzMengerti") - 3);
  const sakit = useSpringAt(b("qzSakit") - 3);
  const ask = useSpringAt(b("qzAsk") - 3);
  const a = useSpringAt(b("qzA"), 14);
  const aId = useSpringAt(b("qzAId") - 3);
  const bb = useSpringAt(b("qzB"), 14);
  const bId = useSpringAt(b("qzBId") - 3);
  const comment = useSpringAt(b("qzBEnd") + 4, 10);
  const K = O;
  const dots = Math.floor(frame / 10) % 3;
  const jpLine: React.CSSProperties = { fontSize: 46, fontWeight: 900, color: BRAND.ink, lineHeight: 1.55, whiteSpace: "nowrap", textAlign: "left" };
  const idLine: React.CSSProperties = { fontSize: 32, fontWeight: 900, color: BRAND.ink, lineHeight: 1.45 };
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 196, left: SAFE.left, width: SAFE_WIDTH, display: "flex", flexDirection: "column", gap: 16, fontFamily: FONT }}>
        <div style={{ textAlign: "center", ...popIn(tag, 0.5) }}>
          <Tag bg={OD} size={54}>
            クイズ
          </Tag>
        </div>
        <Card style={{ ...rise(scene, 40), padding: "14px 24px 18px", display: "flex", flexDirection: "column", gap: 2 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ position: "relative", ...popIn(Math.max(scene * 0.6, yamada), 0.6) }}>
              <Elder size={140} mood="calm" mouthDots />
              <div style={{ position: "absolute", left: -14, top: -16, background: "#FFFFFF", border: `4px solid ${BRAND.muted}`, borderRadius: 18, padding: "0 10px 4px", fontSize: 32, fontWeight: 900, color: BRAND.muted, lineHeight: 1.2 }}>
                {"・".repeat(dots + 1)}
              </div>
            </div>
            <div>
              <div style={jpLine}>
                <Jp text="[脳卒中|のうそっちゅう]の[後|あと]、" kanaColor={K} />
              </div>
              <div style={jpLine}>
                <Jp text="[話|はな]すのがとても[難|むずか]しい" kanaColor={K} />
              </div>
            </div>
          </div>
          <div style={{ ...jpLine, ...rise(yamada, 12) }}>
            <span style={{ color: OD }}>
              <Jp text="[山田|やまだ]さん" kanaColor={BRAND.ink} />
            </span>
            <span style={{ ...rise(mengerti, 8), display: "inline-block" }}>
              <Jp text="（[言葉|ことば]は[理解|りかい]できる）。" kanaColor={K} />
            </span>
          </div>
          <div style={{ ...jpLine, ...rise(sakit, 12) }}>
            <Jp text="[痛|いた]い[場所|ばしょ]を[知|し]りたい。" kanaColor={K} />
            <span style={{ ...rise(ask, 8), display: "inline-block" }}>
              <Jp text="[適切|てきせつ]な[質問|しつもん]は？" kanaColor={K} />
            </span>
          </div>
          <div style={{ ...rise(scene, 12), alignSelf: "stretch", marginTop: 8, background: "#FFF3EA", borderRadius: 20, padding: "8px 18px 10px", textAlign: "left" }}>
            <div style={idLine}>
              Setelah strok, <Jp text="[山田|やまだ]さん" kanaColor={O} /> sangat sulit berbicara
            </div>
            <div style={{ ...idLine, ...rise(mengerti, 6) }}>(tetapi mengerti). Ingin tahu bagian yang sakit.</div>
            <div style={{ ...idLine, ...rise(ask, 6) }}>Pertanyaan yang tepat?</div>
          </div>
        </Card>
        <Option t={a} tId={aId} letter="A" jp="「どこが、どんなふうに[痛|いた]いですか」" id="Sakitnya di mana dan seperti apa?" />
        <Option t={bb} tId={bId} letter="B" jp="「[痛|いた]いのは[足|あし]ですか」" id="Yang sakit kakinya?" />
        <div style={{ ...popIn(comment, 0.5), textAlign: "center" }}>
          <Tag bg={BRAND.ink} size={48}>
            Jawab di komentar! <span style={{ color: "#FFC078" }}>A</span> / <span style={{ color: "#FFC078" }}>B</span>
          </Tag>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 15 · CTA (same as video 33–35) ----------
const CTA_ROWS: { beat: string; kind: "save" | "follow" | "comment"; jp: string; jpExtra?: React.ReactNode; id: React.ReactNode }[] = [
  { beat: "ctaSave", kind: "save", jp: "[保存|ほぞん]", id: "Simpan" },
  { beat: "ctaFollow", kind: "follow", jp: "フォロー", id: "Follow" },
  {
    beat: "ctaComment",
    kind: "comment",
    jp: "コメント",
    jpExtra: (
      <span style={{ fontSize: 60, color: BRAND.ink }}>
        {" "}
        <span style={{ color: O }}>A</span> か <span style={{ color: O }}>B</span>？
      </span>
    ),
    id: "Jawab di komentar",
  },
];

const CtaRow: React.FC<{ row: (typeof CTA_ROWS)[number]; at: number; until: number }> = ({ row, at, until }) => {
  const frame = useCurrentFrame();
  const t = useSpringAt(at - 4, 14);
  const on = frame >= at && frame < until;
  const glow = useSpringAt(at);
  const off = useSpringAt(until);
  const lit = on ? glow : Math.max(0, 1 - off);
  return (
    <Card
      accent={lit > 0.5 ? O : undefined}
      style={{ ...rise(t, 0, 110), display: "flex", alignItems: "center", gap: 34, padding: "22px 34px", scale: String(1 + 0.02 * lit) }}
    >
      <div style={{ width: 176, height: 176, borderRadius: 88, background: "#FFF0E6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <CtaIcon kind={row.kind} size={130} />
      </div>
      <div>
        <div style={{ fontSize: 80, fontWeight: 900, color: O, lineHeight: 1.3 }}>
          <Jp text={row.jp} kanaColor={BRAND.ink} />
          {row.jpExtra}
        </div>
        <div style={{ fontSize: 56, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>{row.id}</div>
      </div>
    </Card>
  );
};

const Cta: React.FC = () => {
  const b = useBeat();
  const logo = useSpringAt(T_FRAMES - 6, 14);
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

// ---------- Penutup ----------
const Outro: React.FC = () => {
  const t = useSpringAt(T_FRAMES - 4, 12);
  const line = useSpringAt(T_FRAMES + 8);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
      <div style={{ marginTop: -180, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <Img src={staticFile("TB_logo_horizontal.png")} style={{ width: 820, ...popIn(t, 0.7) }} />
        <div style={{ height: 12, width: 520 * line, borderRadius: 6, background: `linear-gradient(90deg, ${O}, ${OD})` }} />
      </div>
    </AbsoluteFill>
  );
};

const SCENES: Record<SceneId, React.FC> = {
  cover: Cover,
  hook: Hook,
  title: Title,
  open: Open,
  closed: Closed,
  compare: Compare,
  naze: Naze,
  better: Better,
  keichou: Keichou,
  skills: Skills,
  verbal: Verbal,
  eye: Eye,
  recap: Recap,
  quiz: Quiz,
  cta: Cta,
  outro: Outro,
};

// ---------- overlays ----------
const Music: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  // music.wav (170 s) is longer than the video, so the 3.5 s fade-out ends with the video (under the logo).
  const end = Math.min(durationInFrames, Math.floor(MUSIC_SEC * fps)) - 1;
  return (
    <Audio
      name="Musik latar"
      src={staticFile(MUSIC_SRC)}
      volume={interpolate(frame, [0, 0.5 * fps, end - 3.5 * fps, end], [0, 0.23, 0.23, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}
    />
  );
};

const Header: React.FC<{ outroAt: number }> = ({ outroAt }) => {
  const frame = useCurrentFrame();
  const hide = interpolate(frame, [outroAt - T_FRAMES, outroAt - T_FRAMES / 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (hide <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: hide }}>
      <SeriesHeader series={SERIES} stars={STARS} progress={frame / outroAt} />
    </AbsoluteFill>
  );
};

// ---------- composition ----------
export const Video36: React.FC<Video36Props> = ({ captions, pages }) => {
  const { fps } = useVideoConfig();
  const tl = useMemo(() => buildTimeline(captions), [captions]);
  const layout = useMemo(() => sequenceLayout(tl), [tl]);
  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.bg, fontFamily: FONT }}>
      <MateriBg />
      <TransitionSeries name="Adegan">
        {layout.map((seq, i) => {
          const C = SCENES[seq.id];
          const items = [];
          if (i > 0) {
            items.push(
              ENTER_WITH[seq.id] === "slide" ? (
                <TransitionSeries.Transition key={`t-${seq.id}`} presentation={slide({ direction: "from-right" })} timing={TRANSITION} />
              ) : (
                <TransitionSeries.Transition key={`t-${seq.id}`} presentation={riseFade()} timing={TRANSITION} />
              ),
            );
          }
          items.push(
            <TransitionSeries.Sequence key={seq.id} name={seq.id} durationInFrames={seq.durationInFrames}>
              <SceneCtx.Provider value={{ tl, from: seq.from }}>
                <C />
              </SceneCtx.Provider>
            </TransitionSeries.Sequence>,
          );
          return items;
        })}
      </TransitionSeries>
      <Header outroAt={tl.sceneAt.outro} />
      <WordSubtitle pages={pages} terms={JP_TERMS} />
      <Audio name="Narasi" src={staticFile(VO_SRC)} from={VO_OFFSET * fps} />
      <Music />
    </AbsoluteFill>
  );
};
