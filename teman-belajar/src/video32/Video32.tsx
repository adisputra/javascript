import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from "remotion";
import { BRAND, FONT } from "../theme";
import { Jp } from "../components/Furigana";
import { CueScene, useCues } from "../components/materi/cues";
import { SeriesHeader } from "../components/materi/Header";
import { Subtitle } from "../components/materi/Subtitle";
import { Card, MateriBg, Mark, NumBadge, SAFE, SAFE_WIDTH, Tag, pop, slide, useEnter } from "../components/materi/ui";
import { Avatar, CryingFaces, CtaIcon, Mirror, PrincipleIcon, TwoPeople } from "../components/materi/Icons";
import { LogoCard } from "../components/LogoCard";
import { CUES, JP_TERMS, SCENES } from "./script";

const SERIES = "[介護|かいご]の[基本|きほん]⑤";
const STARS = 2;

// ---------- shared bits ----------
const Box: React.FC<{ top: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ top, children, style }) => (
  <div style={{ position: "absolute", top, left: SAFE.left, width: SAFE_WIDTH, textAlign: "center", fontFamily: FONT, ...style }}>
    {children}
  </div>
);

/** Scene content entrance (background stays, so there is never an empty frame). */
const Enter: React.FC<{ children: React.ReactNode; instant?: boolean }> = ({ children, instant }) => {
  const t = useEnter(0, 7, false);
  return <AbsoluteFill style={instant ? undefined : slide(t, 0, 40)}>{children}</AbsoluteFill>;
};

// ---------- 1 · Hook (frame 0 = sampul) ----------
const Hook: React.FC = () => {
  const { frame, at } = useCues();
  const q = 1 + 0.05 * Math.sin(frame / 5);
  const warn = useEnter(at("hook-3"), 9);
  return (
    <AbsoluteFill>
      <MateriBg />
      <Box top={232} style={{ fontSize: 150, fontWeight: 900, lineHeight: 1.22, color: BRAND.orange }}>
        <Jp text="[一緒|いっしょ]に[泣|な]く" kanaColor={BRAND.ink} />
        <br />
        <span style={{ color: BRAND.ink }}>＝</span>
        <Jp text="[共感|きょうかん]" kanaColor={BRAND.ink} />
        <span style={{ display: "inline-block", color: BRAND.orangeDeep, transform: `scale(${q})` }}>？</span>
      </Box>
      <Box top={760} style={{ fontSize: 66, fontWeight: 900, color: BRAND.ink, whiteSpace: "nowrap" }}>
        Ikut menangis <span style={{ color: BRAND.orangeDeep }}>= empati?</span>
      </Box>
      <Box top={880}>
        <CryingFaces frame={frame} width={680} />
      </Box>
      <Box top={1262} style={pop(warn)}>
        <Tag bg={BRAND.ink} size={50}>
          Hati-hati: <span style={{ color: "#FFC078" }}>jebakan ujian!</span>
        </Tag>
      </Box>
    </AbsoluteFill>
  );
};

// ---------- 2 · Judul ----------
const Title: React.FC = () => {
  const people = useEnter(10, 10);
  return (
    <AbsoluteFill>
      <MateriBg />
      <Enter>
        <Box top={236}>
          <Tag bg={BRAND.orange} size={44}>Hari ini</Tag>
        </Box>
        <Box top={350} style={{ fontSize: 180, fontWeight: 900, lineHeight: 1.2, color: BRAND.orange }}>
          <Jp text="[援助関係|えんじょかんけい]" kanaColor={BRAND.ink} />
        </Box>
        <Box top={650} style={{ fontSize: 76, fontWeight: 900, lineHeight: 1.22, color: BRAND.ink }}>
          Hubungan <span style={{ color: BRAND.orangeDeep }}>perawat</span>
          <br />
          dan <span style={{ color: BRAND.orangeDeep }}>pengguna</span>
        </Box>
        <Box top={900} style={pop(people)}>
          <TwoPeople width={600} />
          <PeopleLabels />
        </Box>
      </Enter>
    </AbsoluteFill>
  );
};

const PeopleLabels: React.FC = () => (
  <div style={{ display: "flex", justifyContent: "center", gap: 170, marginTop: 6 }}>
    <Tag bg={BRAND.orange} size={40}>Perawat</Tag>
    <Tag bg={BRAND.orangeDeep} size={40}>Pengguna</Tag>
  </div>
);

// ---------- 3 · Rapport ----------
const Rapport: React.FC = () => {
  const { frame, at } = useCues();
  const link = interpolate(frame, [12, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const beat = 1 + 0.08 * Math.max(0, Math.sin((frame - 30) / 4));
  const without = useEnter(at("rap-2"), 9);
  return (
    <AbsoluteFill>
      <MateriBg />
      <Enter>
        <Box top={226} style={{ fontSize: 150, fontWeight: 900, lineHeight: 1.2, color: BRAND.orange }}>
          ラポール
        </Box>
        <Box top={420} style={{ fontSize: 128, fontWeight: 900, lineHeight: 1.2, color: BRAND.orangeDeep }}>
          <span style={{ color: BRAND.ink }}>＝</span>
          <Jp text="[信頼関係|しんらいかんけい]" kanaColor={BRAND.ink} />
        </Box>
        <Box top={668} style={{ fontSize: 70, fontWeight: 900, color: BRAND.ink }}>
          Rasa saling percaya
        </Box>
        <Box top={800}>
          <TwoPeople width={560} link={link} beat={beat} />
        </Box>
        <Box top={1134} style={{ ...slide(without, 0, 30), display: "flex", justifyContent: "center" }}>
          <Card style={{ display: "flex", alignItems: "center", gap: 24, padding: "20px 34px", textAlign: "left" }}>
            <Mark ok={false} size={70} />
            <div style={{ fontSize: 48, fontWeight: 900, color: BRAND.ink, lineHeight: 1.25 }}>
              Tanpa ラポール,
              <br />
              <span style={{ color: BRAND.orangeDeep }}>bantuan sulit diterima</span>
            </div>
          </Card>
        </Box>
      </Enter>
    </AbsoluteFill>
  );
};

// ---------- 4–5 · Tujuh prinsip Biestek ----------
type Principle = {
  n: number;
  cue: string;
  term: string;
  size: number;
  meaning: string;
  point: string;
  mark?: boolean;
  pointAt?: string;
};

const PRINCIPLES: Principle[] = [
  { n: 1, cue: "p1", term: "[個別化|こべつか]", size: 150, meaning: "Setiap orang unik", point: "Jangan disamakan dengan orang lain" },
  { n: 2, cue: "p2", term: "[意図的|いとてき]な\n[感情表出|かんじょうひょうしゅつ]", size: 96, meaning: "Beri ruang mengungkapkan perasaan", point: "Termasuk perasaan negatif", mark: true },
  { n: 3, cue: "p3a", term: "[統制|とうせい]された\n[情緒的関与|じょうちょてきかんよ]", size: 96, meaning: "Kendalikan emosimu sendiri", point: "Ikut terbawa emosi", mark: false, pointAt: "p3b" },
  { n: 4, cue: "p4a", term: "[受容|じゅよう]", size: 150, meaning: "Terima apa adanya", point: "Menerima ≠ menyetujui semua perilaku", pointAt: "p4b" },
  { n: 5, cue: "p5", term: "[非審判的態度|ひしんぱんてきたいど]", size: 120, meaning: "Jangan menghakimi", point: "Menilai benar/salah, menyalahkan", mark: false },
  { n: 6, cue: "p6a", term: "[自己決定|じこけってい]", size: 150, meaning: "Pengguna yang memutuskan", point: "Perawat: beri info & pilihan", mark: true, pointAt: "p6b" },
  { n: 7, cue: "p7", term: "[秘密保持|ひみつほじ]", size: 150, meaning: "Jaga rahasia", point: "Rahasia pribadi wajib dijaga", mark: true },
];

const PAYOFF = ["pay-1", "pay-2", "pay-3"];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Biestek: React.FC = () => {
  const { frame, at, endOf, active } = useCues();
  // m: 0 = intro layout (big title + 7 big chips), 1 = compact layout (row of chips + big card)
  const m = interpolate(frame, [at("p1"), at("p1") + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  let idx = -1;
  PRINCIPLES.forEach((p, i) => {
    if (frame >= at(p.cue)) idx = i;
  });
  const payoff = active !== null && PAYOFF.includes(active);
  const often = useEnter(at("b-often"), 9);
  const introTitle = useEnter(0, 8, false);

  return (
    <AbsoluteFill>
      <MateriBg />
      {/* intro title */}
      <div style={{ opacity: Math.max(0, 1 - 2.5 * m) }}>
        <Box top={230} style={{ ...slide(introTitle, 0, 40), fontSize: 124, fontWeight: 900, lineHeight: 1.2, color: BRAND.ink }}>
          バイステックの
          <br />
          <span style={{ color: BRAND.orange, fontSize: 150 }}>
            7<Jp text="[原則|げんそく]" kanaColor={BRAND.ink} />
          </span>
        </Box>
        <Box top={622} style={{ ...slide(introTitle, 0, 40), fontSize: 66, fontWeight: 900, color: BRAND.orangeDeep }}>
          7 prinsip Biestek
        </Box>
        <Box top={1170} style={pop(often)}>
          <Tag bg={BRAND.orangeDeep} size={52}>★ Sering keluar di ujian!</Tag>
        </Box>
      </div>
      {/* compact title */}
      <Box top={196} style={{ opacity: m, fontSize: 60, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>
        バイステックの<span style={{ color: BRAND.orange }}>7<Jp text="[原則|げんそく]" kanaColor={BRAND.ink} /></span>
      </Box>
      <Chips m={m} idx={idx} />
      {/* principle card / payoff card */}
      {idx >= 0 && (
        <div style={{ position: "absolute", top: 462, left: SAFE.left, width: SAFE_WIDTH, height: 880, opacity: Math.max(0, Math.min(1, (m - 0.4) / 0.6)) }}>
          {payoff ? (
            <PayoffCard from={at("pay-1")} p2={at("pay-2")} p3={at("pay-3")} />
          ) : (
            <PrincipleCard
              key={idx}
              p={PRINCIPLES[idx]}
              from={at(PRINCIPLES[idx].cue)}
              pointFrom={
                PRINCIPLES[idx].pointAt
                  ? at(PRINCIPLES[idx].pointAt!)
                  : Math.round(lerp(at(PRINCIPLES[idx].cue), endOf(PRINCIPLES[idx].cue), 0.45))
              }
            />
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

const Chips: React.FC<{ m: number; idx: number }> = ({ m, idx }) => {
  const frame = useCurrentFrame();
  const cx = SAFE.left + SAFE_WIDTH / 2;
  return (
    <>
      {PRINCIPLES.map((p, i) => {
        // intro: 4 + 3 grid of big chips; compact: one row
        const row = i < 4 ? 0 : 1;
        const col = i < 4 ? i - 1.5 : i - 5;
        const ix = cx + col * 200;
        const iy = 830 + row * 196;
        const iSize = 168;
        const tx = cx + (i - 3) * 122;
        const ty = 352;
        const isActive = i === idx;
        const tSize = 100 * (isActive ? 1.22 : 1);
        const size = lerp(iSize, tSize, m);
        const x = lerp(ix, tx, m);
        const y = lerp(iy, ty, m);
        const enter = interpolate(frame, [10 + i * 4, 20 + i * 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.back(2)),
        });
        let bg = "#FFFFFF";
        let color = BRAND.orange;
        let border = BRAND.orange;
        if (m > 0.5) {
          if (isActive) {
            bg = BRAND.orange;
            color = "#FFFFFF";
            border = BRAND.orange;
          } else if (i < idx) {
            bg = "#FFE3EC";
            color = BRAND.orangeDeep;
            border = BRAND.orangeDeep;
          } else {
            bg = "#FFFFFF";
            color = "#C9B8AC";
            border = "#E9DED6";
          }
        }
        return (
          <div
            key={p.n}
            style={{
              position: "absolute",
              left: x - size / 2,
              top: y - size / 2,
              ...pop(enter),
              filter: isActive && m > 0.5 ? "drop-shadow(0 8px 14px rgba(232,89,12,0.45))" : undefined,
            }}
          >
            <NumBadge n={p.n} size={size} bg={bg} color={color} border={border} />
          </div>
        );
      })}
    </>
  );
};

const PrincipleCard: React.FC<{ p: Principle; from: number; pointFrom: number }> = ({ p, from, pointFrom }) => {
  const t = useEnter(from, 8);
  const pt = useEnter(pointFrom, 8);
  return (
    <Card
      accent={BRAND.orange}
      style={{
        ...slide(t, 90, 0),
        height: "100%",
        boxSizing: "border-box",
        padding: "30px 28px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 22,
        textAlign: "center",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
        <NumBadge n={p.n} size={104} />
        <PrincipleIcon n={p.n} size={p.term.includes("\n") ? 140 : 180} />
      </div>
      <div style={{ fontSize: p.size, fontWeight: 900, lineHeight: 1.2, color: BRAND.orange, whiteSpace: "nowrap" }}>
        <Jp text={p.term} kanaColor={BRAND.ink} />
      </div>
      <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.2, color: BRAND.orangeDeep }}>{p.meaning}</div>
      <div
        style={{
          ...slide(pt, 0, 24),
          display: "flex",
          alignItems: "center",
          gap: 18,
          background: "#FFF3EA",
          borderRadius: 24,
          padding: "16px 28px",
          fontSize: 44,
          fontWeight: 900,
          color: BRAND.ink,
          lineHeight: 1.25,
          textAlign: "left",
        }}
      >
        {p.mark !== undefined && <Mark ok={p.mark} size={58} />}
        <span>{p.point}</span>
      </div>
    </Card>
  );
};

const PayoffCard: React.FC<{ from: number; p2: number; p3: number }> = ({ from, p2, p3 }) => {
  const t = useEnter(from, 8);
  const r1 = useEnter(from + 2, 8);
  const r2 = useEnter(from + 24, 8);
  const r3 = useEnter(p3, 8);
  const glow = useEnter(p2, 10, false);
  const row: React.CSSProperties = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 };
  return (
    <Card
      accent={BRAND.orangeDeep}
      style={{
        ...pop(t),
        height: "100%",
        boxSizing: "border-box",
        padding: "40px 44px 30px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 14,
        textAlign: "left",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <Tag bg={BRAND.orangeDeep} size={42}>Jebakan ujian!</Tag>
      </div>
      <div style={slide(r1, -60, 0)}>
        <div style={row}>
          <div style={{ fontSize: 88, fontWeight: 900, color: BRAND.ink, lineHeight: 1.15 }}>
            <Jp text="[一緒|いっしょ]に[泣|な]く" kanaColor={BRAND.muted} />
          </div>
          <Mark ok={false} size={86} />
        </div>
        <div style={{ fontSize: 42, fontWeight: 900, color: BRAND.red }}>= terbawa emosi</div>
      </div>
      <div
        style={{
          ...slide(r2, -60, 0),
          background: `rgba(47,158,68,${0.1 * glow})`,
          borderRadius: 26,
          margin: "0 -20px",
          padding: "6px 20px",
        }}
      >
        <div style={row}>
          <div style={{ fontSize: 88, fontWeight: 900, color: BRAND.orange, lineHeight: 1.15 }}>
            <Jp text="[共感|きょうかん]" kanaColor={BRAND.ink} />
          </div>
          <Mark ok size={86} />
        </div>
        <div style={{ fontSize: 42, fontWeight: 900, color: BRAND.green }}>= pahami, tetap tenang</div>
      </div>
      <div style={{ ...slide(r3, 0, 30), borderTop: "5px dashed #F3DFD0", paddingTop: 14 }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: BRAND.muted, marginBottom: 8 }}>Yang dikendalikan:</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ ...row, justifyContent: "flex-start", fontSize: 50, fontWeight: 900, color: BRAND.ink }}>
            <Mark ok size={56} /> Emosi perawat
          </div>
          <div style={{ ...row, justifyContent: "flex-start", fontSize: 50, fontWeight: 900, color: BRAND.muted }}>
            <Mark ok={false} size={56} /> Emosi pengguna
          </div>
        </div>
      </div>
    </Card>
  );
};

// ---------- 6 · 自己覚知 ----------
const Kakuchi: React.FC = () => {
  const { frame, at } = useCues();
  const shine = interpolate(frame % 75, [0, 30], [0, 1], { extrapolateRight: "clamp" });
  const mirror = useEnter(8, 10);
  const items = ["Nilai", "Kebiasaan", "Emosi"];
  return (
    <AbsoluteFill>
      <MateriBg variant="dark" />
      <Enter>
        <Box top={228}>
          <Tag bg="#E5DBFF" color="#3B2A78" size={40}>
            Tambahan · bukan bagian 7 prinsip
          </Tag>
        </Box>
        <Box top={330} style={{ fontSize: 168, fontWeight: 900, lineHeight: 1.2, color: "#FFFFFF" }}>
          <Jp text="[自己覚知|じこかくち]" kanaColor="#FFC078" />
        </Box>
        <Box top={612} style={{ fontSize: 72, fontWeight: 900, color: "#FFC9DE" }}>
          Kenali dirimu sendiri
        </Box>
        <Box top={730} style={pop(mirror)}>
          <Mirror width={276} shine={shine} />
        </Box>
        <Box top={1150} style={{ display: "flex", justifyContent: "center", gap: 22 }}>
          {items.map((it, i) => (
            <KkChip key={it} text={it} at={at("kk-2") + i * 9} />
          ))}
        </Box>
      </Enter>
    </AbsoluteFill>
  );
};

const KkChip: React.FC<{ text: string; at: number }> = ({ text, at }) => {
  const t = useEnter(at, 8);
  return (
    <div style={{ ...pop(t) }}>
      <Tag bg="#FFFFFF" color="#3B2A78" size={50}>
        {text}
      </Tag>
    </div>
  );
};

// ---------- 7 · 覚えよう ----------
const RECAP = [
  { n: 4, text: "Terima orangnya" },
  { n: 3, text: "Kendalikan emosimu" },
  { n: 6, text: "Hormati keputusannya" },
];

const Recap: React.FC = () => {
  const { at } = useCues();
  const card = useEnter(at("rc-2"), 9);
  return (
    <AbsoluteFill>
      <MateriBg />
      <Enter>
        <Box top={220} style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 28 }}>
          <div style={{ fontSize: 136, fontWeight: 900, color: BRAND.orange, lineHeight: 1.2 }}>
            <Jp text="[覚|おぼ]えよう" kanaColor={BRAND.ink} />
          </div>
          <Tag bg={BRAND.orangeDeep} size={52} style={{ marginBottom: 28 }}>
            INGAT!
          </Tag>
        </Box>
        <Box top={520} style={{ ...slide(card, 0, 40) }}>
          <Card
            accent={BRAND.orange}
            style={{ padding: "40px 44px", display: "flex", flexDirection: "column", gap: 30, textAlign: "left" }}
          >
            <div style={{ fontSize: 92, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2, textAlign: "center" }}>
              ラポール <span style={{ color: BRAND.orangeDeep }}>→</span>{" "}
              <span style={{ color: BRAND.orange }}>
                7<Jp text="[原則|げんそく]" kanaColor={BRAND.ink} />
              </span>
            </div>
            <div style={{ borderTop: "5px dashed #F3DFD0" }} />
            {RECAP.map((r, i) => (
              <RecapRow key={r.n} n={r.n} text={r.text} at={at("rc-3") + i * 14} />
            ))}
          </Card>
        </Box>
      </Enter>
    </AbsoluteFill>
  );
};

const RecapRow: React.FC<{ n: number; text: string; at: number }> = ({ n, text, at }) => {
  const t = useEnter(at, 8);
  return (
    <div style={{ ...slide(t, -60, 0), display: "flex", alignItems: "center", gap: 26 }}>
      <NumBadge n={n} size={92} />
      <div style={{ fontSize: 54, fontWeight: 900, color: BRAND.ink, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

// ---------- 8 · Kuis ----------
const Quiz: React.FC = () => {
  const { at, endOf } = useCues();
  const info = useEnter(at("qz-2"), 8);
  const ito = useEnter(at("qz-3"), 9);
  const nurse = useEnter(at("qz-4"), 9);
  const q = useEnter(at("qz-5"), 8);
  const a = useEnter(at("qz-a"), 9);
  const b = useEnter(at("qz-b"), 9);
  const hold = endOf("qz-b") - 45; // 1.5 s hold after the last option
  const ask = useEnter(hold, 9);
  return (
    <AbsoluteFill>
      <MateriBg />
      <Enter>
        <div
          style={{
            position: "absolute",
            top: 206,
            left: SAFE.left,
            width: SAFE_WIDTH,
            display: "flex",
            flexDirection: "column",
            gap: 16,
            fontFamily: FONT,
          }}
        >
          <div style={{ textAlign: "center" }}>
            <Tag bg={BRAND.orangeDeep} size={54}>クイズ</Tag>
          </div>
          <Card style={{ padding: "20px 30px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
              <Avatar size={128} upset />
              <div>
                <div style={{ fontSize: 70, fontWeight: 900, color: BRAND.ink, lineHeight: 1.15 }}>
                  <Jp text="[伊藤|いとう]さん" kanaColor={BRAND.orange} />
                </div>
                <div style={{ fontSize: 48, fontWeight: 900, color: BRAND.orangeDeep, lineHeight: 1.15 }}>Menolak mandi</div>
              </div>
            </div>
            <div
              style={{
                ...slide(info, 0, 20),
                display: "flex",
                alignItems: "center",
                gap: 16,
                background: "#EBFBEE",
                borderRadius: 20,
                padding: "10px 22px",
                fontSize: 42,
                fontWeight: 900,
                color: BRAND.ink,
              }}
            >
              <Mark ok size={50} /> Sudah ditawari jam mandi sore
            </div>
            <Bubble t={ito} color={BRAND.orangeDeep} bg="#FFF4E6" align="left">
              <span style={{ fontSize: 60, color: BRAND.ink }}>
                「お<Jp text="[風呂|ふろ]は[嫌|いや]" kanaColor={BRAND.orangeDeep} />！」
              </span>
            </Bubble>
            <Bubble t={nurse} color={BRAND.orange} bg="#FFF4E6" align="right">
              <span style={{ fontSize: 30, color: BRAND.orange }}>Perawat:</span>
              <br />
              <span style={{ fontSize: 44, color: BRAND.ink, whiteSpace: "nowrap" }}>“Menolak terus itu salah, Bu.”</span>
            </Bubble>
          </Card>
          <div style={{ ...slide(q, 0, 20), textAlign: "center", fontSize: 52, fontWeight: 900, color: BRAND.ink }}>
            Prinsip mana yang <span style={{ color: BRAND.orangeDeep }}>dilanggar?</span>
          </div>
          <div style={{ display: "flex", gap: 24 }}>
            <Option t={a} letter="A" term="[個別化|こべつか]" color={BRAND.orange} />
            <Option t={b} letter="B" term="[非審判的態度|ひしんぱんてきたいど]" color={BRAND.orangeDeep} />
          </div>
          <div style={{ ...pop(ask), textAlign: "center" }}>
            <Tag bg={BRAND.ink} size={46}>
              Jawab di komentar! <span style={{ color: "#FFC078" }}>A</span> / <span style={{ color: "#FFC078" }}>B</span>
            </Tag>
          </div>
        </div>
      </Enter>
    </AbsoluteFill>
  );
};

const Bubble: React.FC<{ t: number; color: string; bg: string; align: "left" | "right"; children: React.ReactNode }> = ({
  t,
  color,
  bg,
  align,
  children,
}) => (
  <div style={{ display: "flex", justifyContent: align === "left" ? "flex-start" : "flex-end", ...pop(t) }}>
    <div
      style={{
        position: "relative",
        background: bg,
        border: `5px solid ${color}`,
        borderRadius: 30,
        padding: "8px 28px 10px",
        fontWeight: 900,
        lineHeight: 1.2,
        marginLeft: align === "left" ? 30 : 0,
        marginRight: align === "right" ? 10 : 0,
      }}
    >
      {children}
      <div
        style={{
          position: "absolute",
          top: -20,
          [align === "left" ? "left" : "right"]: 46,
          width: 30,
          height: 30,
          background: bg,
          borderLeft: `5px solid ${color}`,
          borderTop: `5px solid ${color}`,
          transform: "rotate(45deg)",
        }}
      />
    </div>
  </div>
);

const Option: React.FC<{ t: number; letter: string; term: string; color: string }> = ({ t, letter, term, color }) => (
  <Card
    accent={color}
    style={{
      ...pop(t),
      flex: 1,
      padding: "16px 12px 20px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 6,
    }}
  >
    <NumBadge n={letter} size={70} bg={color} />
    <div style={{ fontSize: 62, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2, whiteSpace: "nowrap" }}>
      <Jp text={term} kanaColor={color} />
    </div>
  </Card>
);

// ---------- 9 · CTA ----------
const CTA_ROWS: { cue: string; kind: "save" | "follow" | "comment"; jp: string; id: React.ReactNode }[] = [
  { cue: "cta-1", kind: "save", jp: "[保存|ほぞん]", id: "Simpan" },
  { cue: "cta-2", kind: "follow", jp: "フォロー", id: "Follow" },
  {
    cue: "cta-3",
    kind: "comment",
    jp: "コメント",
    id: (
      <>
        <span style={{ color: BRAND.orange }}>A</span> か <span style={{ color: BRAND.orangeDeep }}>B</span>？
      </>
    ),
  },
];

const Cta: React.FC = () => {
  const { at, active } = useCues();
  return (
    <AbsoluteFill>
      <MateriBg />
      <Enter>
        <div
          style={{
            position: "absolute",
            top: 372,
            left: SAFE.left,
            width: SAFE_WIDTH,
            display: "flex",
            flexDirection: "column",
            gap: 52,
          }}
        >
          {CTA_ROWS.map((r) => (
            <CtaRow key={r.cue} row={r} at={at(r.cue)} on={active === r.cue} />
          ))}
        </div>
      </Enter>
    </AbsoluteFill>
  );
};

const CtaRow: React.FC<{ row: (typeof CTA_ROWS)[number]; at: number; on: boolean }> = ({ row, at, on }) => {
  const t = useEnter(at, 9);
  return (
    <Card
      accent={on ? BRAND.orange : undefined}
      style={{
        ...slide(t, 80, 0),
        display: "flex",
        alignItems: "center",
        gap: 36,
        padding: "26px 36px",
        transform: `${slide(t, 80, 0).transform} scale(${on ? 1.03 : 1})`,
      }}
    >
      <div
        style={{
          width: 190,
          height: 190,
          borderRadius: 95,
          background: "#FFF0E6",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <CtaIcon kind={row.kind} size={140} />
      </div>
      <div>
        <div style={{ fontSize: 84, fontWeight: 900, color: BRAND.orange, lineHeight: 1.2 }}>
          <Jp text={row.jp} kanaColor={BRAND.ink} />
        </div>
        <div style={{ fontSize: 60, fontWeight: 900, color: BRAND.ink, lineHeight: 1.2 }}>{row.id}</div>
      </div>
    </Card>
  );
};

// ---------- composition ----------
const SCENE_COMPONENTS: Record<string, React.FC> = {
  hook: Hook,
  title: Title,
  rapport: Rapport,
  biestek: Biestek,
  kakuchi: Kakuchi,
  recap: Recap,
  quiz: Quiz,
  cta: Cta,
  logo: LogoCard,
};

const LOGO_FROM = SCENES.find((s) => s.scene === "logo")!.from;

export const Video32: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.bg, fontFamily: FONT }}>
      {SCENES.map((span) => {
        const C = SCENE_COMPONENTS[span.scene];
        return (
          <CueScene key={span.scene} span={span} cues={CUES}>
            <C />
          </CueScene>
        );
      })}
      {frame < LOGO_FROM && <SeriesHeader series={SERIES} stars={STARS} progress={frame / (LOGO_FROM - 1)} />}
      <Subtitle cues={CUES} terms={JP_TERMS} hideBefore={3} />
    </AbsoluteFill>
  );
};
