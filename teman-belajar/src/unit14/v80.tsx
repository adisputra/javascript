import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Card, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { useSpringAt } from "../components/materi/motion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { Cue, UnitProps, UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { Head, O, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";
import { CLAY_BG, CLAY_MUTED, CLAY_SHADOW, RAISED, clayFill } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { At, PCard, Pages, Stage, still } from "./v77";

// Video 80 · 社会保障① · しくみ (★★, kuis B, jawaban di layar). Unit 15 engine, look "clay", closing "site".
// Scene "lapis" (3a–4b): one stack of four clay layers 自助・互助・共助・公助 (no gaps) stays in the same place;
// the layer being discussed is orange, the others grey. The same stack returns small in scene 6 (公助 lit).
// Scene "hoken" (5a–5f): five equal rows (same chip, same colour); the one being spoken gets an orange frame.
// Quiz: 岡本さん (staff, own hair/colour). Furigana ≥ 18 px (RT_MIN). No purple/pink. Content above y 1350.

const L = SAFE.left;
const W = SAFE_WIDTH;

/** "kamu": young worker in casual clothes */
const KAMU: ClayPersonProps = { role: "staff", sex: "f", hair: "bob", hairColor: "#3A2A21", shirt: "#A3B18A", pants: "#5B6470" };
const TEMAN: ClayPersonProps = { role: "staff", sex: "m", hair: "short", hairColor: "#5A3D2B", shirt: "#6F8FAF", pants: "#4A4E57" };
/** quiz: 岡本さん */
const OKAMOTO: ClayPersonProps = { role: "staff", sex: "f", hair: "side", hairColor: "#4A3426", shirt: "#B98B5E" };

// ---------- helpers ----------
const Fader: React.FC<{ from: number; to?: number; first?: boolean; children: React.ReactNode }> = ({ from, to, first, children }) => {
  const frame = useCurrentFrame();
  const fin = first ? 1 : interpolate(frame, [from - 4, from + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fout = to === undefined ? 1 : interpolate(frame, [to - 14, to - 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const o = Math.min(fin, fout);
  if (o <= 0) return null;
  return <AbsoluteFill style={o < 1 ? { opacity: o } : undefined}>{children}</AbsoluteFill>;
};
const SubHead: React.FC<{ jp: string; id: string; cue?: Cue; size?: number }> = ({ jp, id, cue, size = 66 }) => <Head head={{ jp, id, cue, size }} />;
/** HTML icon placed inside a Stage (x, y = top-left, stage pixels) */
const Prop: React.FC<{ kind: Icon15Kind; x: number; y: number; size?: number; t?: number }> = ({ kind, x, y, size = 120, t = 1 }) =>
  t <= 0.02 ? null : (
    <div style={{ position: "absolute", left: x, top: y, ...still({ opacity: Math.min(1, t * 1.6), scale: String(0.6 + 0.4 * t) }, t) }}>
      <Icon15 kind={kind} size={size} />
    </div>
  );

// ---------- the four layers ----------
const LAYERS = [
  { jp: "[自助|じじょ]", id: "menolong diri sendiri" },
  { jp: "[互助|ごじょ]", id: "saling menolong, sukarela" },
  { jp: "[共助|きょうじょ]", id: "ditanggung bersama lewat iuran" },
  { jp: "[公助|こうじょ]", id: "bantuan pemerintah dari pajak" },
];
/** Stack of four layers without gaps. `on` = lit layers, `ids` = how many Indonesian meanings are shown (by layer). */
const Stack: React.FC<{ top: number; left?: number; width?: number; rowH?: number; size?: number; idSize?: number; on: number[]; ids: boolean[]; t?: number }> = ({
  top,
  left = L,
  width = W,
  rowH = 92,
  size = 46,
  idSize = 28,
  on,
  ids,
  t = 1,
}) => {
  if (t <= 0.02) return null;
  return (
    <div style={{ position: "absolute", top, left, width, borderRadius: 34, boxShadow: RAISED, overflow: "hidden", ...still({ opacity: Math.min(1, t * 1.6), translate: `0px ${(1 - t) * 30}px` }, t) }}>
      {LAYERS.map((l, i) => {
        const lit = on.includes(i);
        return (
          <div
            key={i}
            style={{
              height: rowH,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              gap: 20,
              padding: "0 28px",
              background: lit ? clayFill(O) : CLAY_BG,
              boxShadow: lit ? CLAY_SHADOW : undefined,
              borderTop: i > 0 ? "3px solid #DCC8B4" : undefined,
              position: "relative",
              zIndex: lit ? 1 : 0,
            }}
          >
            <div style={{ fontSize: size, fontWeight: 900, color: lit ? "#FFFFFF" : CLAY_MUTED, lineHeight: 1.45, whiteSpace: "nowrap", width: size * 2.6 }}>
              <Jp text={l.jp} kanaColor={lit ? "#FFFFFF" : CLAY_MUTED} />
            </div>
            <div style={{ fontSize: idSize, fontWeight: 900, color: lit ? "#FFFFFF" : CLAY_MUTED, lineHeight: 1.2, opacity: ids[i] ? 1 : 0 }}>{l.id}</div>
          </div>
        );
      })}
    </div>
  );
};

/** clay thermometer (HTML, 130×150) */
const Thermo: React.FC = () => (
  <svg width={130} height={150} viewBox="0 0 130 150">
    <g transform="rotate(-24 65 75)">
      <rect x={50} y={8} width={30} height={106} rx={15} fill="#FFFFFF" stroke="#B9ADA5" strokeWidth={5} />
      <rect x={58} y={40} width={14} height={76} rx={7} fill={O} />
      <circle cx={65} cy={120} r={22} fill={O} />
      {[30, 50, 70].map((y) => (
        <rect key={y} x={80} y={y} width={12} height={5} rx={2} fill="#B9ADA5" />
      ))}
    </g>
  </svg>
);
/** simple clay bed (bottom at y 0) */
const Bed: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={-150} y={-120} width={300} height={44} rx={20} fill="#FFFFFF" stroke="#E3D3C2" strokeWidth={4} />
    <rect x={-160} y={-80} width={320} height={30} rx={14} fill="#D9AE7C" />
    <rect x={-150} y={-54} width={18} height={54} rx={8} fill="#C59A6A" />
    <rect x={132} y={-54} width={18} height={54} rx={8} fill="#C59A6A" />
    <rect x={-170} y={-190} width={28} height={190} rx={12} fill="#C59A6A" />
  </g>
);
/** grocery bag (bottom at y 0) */
const Bag: React.FC<{ x: number; y?: number }> = ({ x, y = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-16 -58 Q-16 -80 0 -80 Q16 -80 16 -58" fill="none" stroke="#8A6E58" strokeWidth={7} strokeLinecap="round" />
    <rect x={-32} y={-62} width={64} height={62} rx={12} fill="#D9AE7C" />
    <circle cx={-10} cy={-66} r={10} fill="#E8590C" />
  </g>
);

const DETAIL = 860;
const STAGE_H = 330;

// ---------- 3a–4b ----------
const Lapis: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const at = [cue("Pertama"), cue("Kedua"), cue("Ketiga"), cue("Keempat")];
  const ter = cue("tertukar");
  const inti = cue("Inti");
  const stack = useSpringAt(cue() + 2, 14);
  let on: number[] = [];
  at.forEach((f, i) => {
    if (frame >= f - 4) on = [i];
  });
  if (frame >= ter - 4) on = [1, 2];
  if (frame >= inti - 4) on = [2];
  const ids = [true, true, true, true]; // all meanings visible (no half-empty rows); the discussed layer is lit
  const sick = useSpringAt(cue() - 4, 14);
  const fig = [useSpringAt(at[0] - 4, 14), useSpringAt(at[1] - 4, 14), useSpringAt(at[2] - 4, 14), useSpringAt(at[3] - 4, 14)];
  const gojo = useSpringAt(cue(["tertukar", "Gojo"]) - 4, 14);
  const kyou = useSpringAt(cue(["tertukar", "Kyoujo"]) - 4, 14);
  const cmp = (t: number, icon: Icon15Kind, jp: string, id: string) => (
    <Card accent={O} style={{ flex: 1, padding: "18px 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, ...still({ opacity: Math.min(1, t * 1.6), translate: `0px ${(1 - t) * 30}px` }, t), opacity: t > 0.02 ? undefined : 0 }}>
      <Icon15 kind={icon} size={110} />
      <TextPair jp={jp} id={id} size={42} idSize={30} align="center" />
    </Card>
  );
  const detail = (t: number, icon: Icon15Kind, jp: string, id: string, stage: React.ReactNode) => (
    <>
      <PCard t={t} icon={icon} jp={jp} id={id} size={42} hl />
      {stage}
    </>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={0} to={ter} first>
        <SubHead jp="[熱|ねつ]が[出|で]た。だれが[助|たす]ける？" id="Kamu demam. Siapa yang menolong?" />
      </Fader>
      <Fader from={ter} to={inti}>
        <SubHead jp="[互助|ごじょ]と[共助|きょうじょ]のちがい" id="beda saling menolong dan iuran bersama" cue="tertukar" />
      </Fader>
      <Fader from={inti}>
        <SubHead jp="[共助|きょうじょ]の[中心|ちゅうしん]" id="inti dari iuran bersama" cue="Inti" />
      </Fader>
      <Stack top={430} on={on} ids={ids} t={stack} />
      <Pages
        top={DETAIL}
        pages={[
          {
            at: 0,
            el: (
              <Stage
                h={STAGE_H + 140}
                scale={1}
                back={<Bed x={430} />}
                figs={[{ x: 470, p: { ...KAMU, pose: "sit", facing: 1, smile: 0 }, t: sick }]}
              >
                <div style={{ position: "absolute", left: 640, top: 50, ...still({ opacity: Math.min(1, sick * 1.6) }, sick) }}>
                  <Thermo />
                </div>
                <Prop kind="question" x={180} y={60} size={130} t={sick} />
              </Stage>
            ),
          },
          {
            at: at[0],
            el: detail(
              fig[0],
              "adult",
              "[休|やす]む・[薬|くすり]を[買|か]う",
              "beristirahat, membeli obat",
              <Stage h={STAGE_H} scale={0.95} back={<Bed x={420} />} figs={[{ x: 460, p: { ...KAMU, pose: "sit", facing: 1, smile: 0.4 }, t: fig[0] }]}>
                <Prop kind="pill" x={640} y={70} size={120} t={fig[0]} />
              </Stage>,
            ),
          },
          {
            at: at[1],
            el: detail(
              fig[1],
              "people",
              "[友|とも]だちが[食|た]べ[物|もの]を[届|とど]ける",
              "teman mengantar makanan",
              <Stage
                h={STAGE_H}
                scale={0.95}
                back={<Bed x={300} />}
                front={<Bag x={590 / 0.95} y={-150} />}
                figs={[
                  { x: 300, p: { ...KAMU, pose: "sit", facing: 1, smile: 0.8 }, t: fig[1] },
                  { x: 660, p: { ...TEMAN, facing: -1, hand: "support", smile: 0.9 }, t: fig[1] },
                ]}
              />,
            ),
          },
          {
            at: at[2],
            el: detail(
              fig[2],
              "coin",
              "[健康保険|けんこうほけん]で[受診|じゅしん]",
              "berobat dengan asuransi kesehatan",
              <Stage h={STAGE_H} scale={0.95} figs={[{ x: 300, p: { ...KAMU, facing: 1, smile: 0.6 }, t: fig[2] }]}>
                <Prop kind="medical" x={470} y={40} size={150} t={fig[2]} />
                <Prop kind="card" x={660} y={70} size={120} t={fig[2]} />
              </Stage>,
            ),
          },
          {
            at: at[3],
            el: detail(
              fig[3],
              "cityHall",
              "[例|れい]：[生活保護|せいかつほご]",
              "contoh: bantuan biaya hidup",
              <Stage h={STAGE_H} scale={0.95} figs={[{ x: 640, p: { ...KAMU, facing: -1, smile: 0.6 }, t: fig[3] }]}>
                <Prop kind="cityHall" x={160} y={10} size={190} t={fig[3]} />
                <Prop kind="coin" x={390} y={90} size={110} t={fig[3]} />
              </Stage>,
            ),
          },
          {
            at: ter,
            el: (
              <div style={{ display: "flex", gap: 20, marginTop: 10 }}>
                {cmp(gojo, "people", "[互助|ごじょ] → [自発的|じはつてき]", "sukarela")}
                {cmp(kyou, "scale", "[共助|きょうじょ] → [制度|せいど]がある", "ada sistemnya")}
              </div>
            ),
          },
          {
            at: inti,
            el: (
              <>
                <At at={inti} icon="shield" jp="[共助|きょうじょ]の[中心|ちゅうしん]＝[社会保険|しゃかいほけん]" id="asuransi sosial" size={40} hl />
                <At at={cue(["Inti", "wajib"])} icon="contractOk" jp="[法律|ほうりつ]で[加入|かにゅう]が[義務|ぎむ]" id="ikut serta diwajibkan hukum" size={40} hl />
                <At at={cue(["Inti", "swasta"])} icon="choose" jp="[民間保険|みんかんほけん]は[自分|じぶん]で[選|えら]ぶ" id="asuransi swasta: dipilih sendiri" size={34} idSize={26} />
              </>
            ),
          },
        ]}
      />
    </AbsoluteFill>
  );
};

// ---------- 5a–5f: five social insurances ----------
const HOKEN: { cue: Cue; icon: Icon15Kind; jp: string; id: string }[] = [
  { cue: "Iryou", icon: "medical", jp: "[医療保険|いりょうほけん]", id: "sakit atau cedera di luar pekerjaan" },
  { cue: "Nenkin", icon: "calendar", jp: "[年金保険|ねんきんほけん]", id: "hari tua, disabilitas, keluarga yang ditinggalkan" },
  { cue: "Kaigo", icon: "heart", jp: "[介護保険|かいごほけん]", id: "saat membutuhkan perawatan" },
  { cue: "Koyou", icon: "briefcase", jp: "[雇用保険|こようほけん]", id: "misalnya kehilangan pekerjaan" },
  { cue: "Rousai", icon: "walkPair", jp: "[労災保険|ろうさいほけん]", id: "sakit atau cedera karena pekerjaan" },
];
/** Row: all five are there (dimmed) from the start of the scene; each comes to full strength at its cue. */
const HokenRow: React.FC<{ base: number; t: number; on: boolean; icon: Icon15Kind; jp: string; id: string }> = ({ base, t, on, icon, jp, id }) => {
  const o = base * (0.32 + 0.68 * t);
  return (
  <Card
    accent={on ? O : undefined}
    style={{ height: 118, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 16, padding: "0 20px 12px", ...(o < 0.995 ? { opacity: o } : {}), ...still({ translate: `${(1 - base) * 40}px 0px` }, base) }}
  >
    <Icon15 kind={icon} size={76} />
    <div style={{ minWidth: 0 }}>
      <TextPair jp={jp} id={id} size={36} idSize={id.length > 40 ? 23 : 26} />
    </div>
  </Card>
  );
};
const Hoken: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const at = HOKEN.map((h) => cue(h.cue));
  const base = useSpringAt(cue() + 2, 14);
  const t = [useSpringAt(at[0] - 4, 14), useSpringAt(at[1] - 4, 14), useSpringAt(at[2] - 4, 14), useSpringAt(at[3] - 4, 14), useSpringAt(at[4] - 4, 14)];
  let on = -1;
  at.forEach((f, i) => {
    if (frame >= f - 4) on = i;
  });
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[社会保険|しゃかいほけん]は5つ" id="asuransi sosial ada lima" />
      <div style={{ position: "absolute", top: 392, left: L, width: W, display: "flex", flexDirection: "column", gap: 10 }}>
        {HOKEN.map((h, i) => (
          <HokenRow key={i} base={base} t={t[i]} on={on === i} icon={h.icon} jp={h.jp} id={h.id} />
        ))}
      </div>
      <div style={{ position: "absolute", top: 1036, left: L, width: W, display: "flex", flexDirection: "column", gap: 12 }}>
        <At at={at[4] + 10} icon="walkPair" jp="[仕事|しごと]や[通勤|つうきん]が[原因|げんいん]" id="karena pekerjaan, atau pergi-pulang kerja" size={38} hl />
        <At at={cue(["Rousai", "Iurannya"])} icon="briefcase" jp="[保険料|ほけんりょう]は[全額|ぜんがく]、[事業主|じぎょうぬし]" id="iuran seluruhnya dari pemberi kerja" size={38} hl />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 6: social assistance ----------
const Fujo: React.FC = () => {
  const cue = useCue();
  const st = useSpringAt(cue() - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[社会扶助|しゃかいふじょ]" id="bantuan sosial" size={76} />
      <div style={{ position: "absolute", top: 410, left: L, width: W, display: "flex", flexDirection: "column", gap: 16 }}>
        <At at={cue() + 6} icon="cityHall" jp="[社会扶助|しゃかいふじょ]" id="bantuan sosial" size={46} hl />
        <At at={cue("Dananya")} icon="coin" jp="[主|おも]に[税金|ぜいきん]" id="terutama dari pajak" size={46} hl />
        <At at={cue("Contohnya")} icon="child" jp="[例|れい]：[生活保護|せいかつほご]・[児童福祉|じどうふくし]" id="contoh: biaya hidup, kesejahteraan anak" size={40} />
      </div>
      <Stack top={960} on={[3]} ids={[true, true, true, true]} rowH={84} size={42} idSize={26} t={st} />
    </AbsoluteFill>
  );
};

export const SPEC80: UnitSpec = {
  num: 80,
  part: 1,
  series: "[社会保障|しゃかいほしょう]①",
  seriesId: "Jaminan Sosial",
  stars: 2,
  dir: "v80",
  musicSec: 220,
  look: "clay",
  terms: ["shakai", "hoshou", "jijo", "gojo", "kyoujo", "koujo", "seikatsu", "hogo", "hoken", "iryou", "nenkin", "kaigo", "koyou", "rousai", "fujo", "Okamoto-san"],
  spelling: [
    [/^hokeng/, "hoken"],
    [/^koo-jo/, "koujo"],
    [/^Nenking/, "Nenkin"],
    [/^nenking/, "nenkin"],
  ],
  keep: ["shakai hoshou,", "shakai hoken,", "Shakai hoken", "seikatsu hogo,", "seikatsu hogo", "shakai fujo.", "Iryou hoken,", "Nenkin hoken,", "Kaigo hoken,", "Koyou hoken,", "Rousai hoken,", "Okamoto-san,", "pemberi kerja", "Teman Belajar"],
  cover: {
    jp: "[給料|きゅうりょう]から[引|ひ]かれるお[金|かね]、\n[何|なに]になる？",
    id: "Potongan di slip gajimu,\nmenjadi apa?",
    icons: ["doc", "wallet"],
  },
  hookCue: "Di",
  title: { cue: "Temanya", jp: "[社会保障|しゃかいほしょう]のしくみ", id: "jaminan sosial: cara kerjanya", icons: ["shield"], size: 76, cardLead: 30 },
  scenes: [
    { id: "lapis", cue: "Bayangkan", spec: { kind: "custom", C: Lapis }, enter: "slide" },
    { id: "hoken", cue: "Shakai", spec: { kind: "custom", C: Hoken }, enter: "slide" },
    { id: "fujo", cue: "Berbeda", spec: { kind: "custom", C: Fujo }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Jijo", jp: "[自助|じじょ] → [自分|じぶん]", id: "diri sendiri", size: 42 },
      { cue: "Gojo", jp: "[互助|ごじょ] → [自発的|じはつてき]", id: "sukarela", size: 42 },
      { cue: "Kyoujo", jp: "[共助|きょうじょ] → [保険料|ほけんりょう]", id: "iuran", size: 42 },
      { cue: "Koujo", jp: "[公助|こうじょ] → [税金|ぜいきん]", id: "pajak", size: 42 },
      { cue: "Shakai", jp: "[社会保険|しゃかいほけん] → 5つ", id: "ada lima", size: 42 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: OKAMOTO,
    who: "[岡本|おかもと]さん",
    lines: ["[雪|ゆき]の[朝|あさ]、[介護職|かいごしょく]の[岡本|おかもと]さんは、", "[家|いえ]から[施設|しせつ]へまっすぐ[歩|ある]く[途中|とちゅう]で", "すべり、[足首|あしくび]をけがしました。"],
    ask: "[基本的|きほんてき]に、どの[保険|ほけん]ですか。",
    idLines: ["Pagi bersalju, [岡本|おかもと]さん berjalan langsung dari rumah ke fasilitas, lalu terpeleset. Pergelangan kakinya cedera.", "Pada dasarnya, asuransi yang mana?"],
    askCue: "Pada",
    A: { jp: "[医療保険|いりょうほけん]。まだ[勤務|きんむ]の[前|まえ]だから", id: "asuransi kesehatan,\nkarena jam kerjanya belum mulai", size: 34 },
    B: { jp: "[労災保険|ろうさいほけん]。[施設|しせつ]の[外|そと]でも[対象|たいしょう]", id: "asuransi kecelakaan kerja,\nwalaupun di luar fasilitas", size: 34 },
    bEnd: ["B", "fasilitas"],
    size: 31,
    answer: { letter: "B", why: "[通勤中|つうきんちゅう]のけがも[対象|たいしょう]", whyId: "Cedera saat berangkat kerja pun termasuk" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

const Base = makeUnitVideo(SPEC80);
/** Furigana never smaller than 18 px (small labels, quiz options). */
const RT_MIN = [
  "@property --rb { syntax: '<length>'; inherits: true; initial-value: 0px; }",
  "ruby { --rb: 1em; }",
  "rt { font-size: max(calc(var(--rb) * 0.36), 18px) !important; letter-spacing: clamp(-4px, calc((var(--rb) - 50px) * 0.16), 1px) !important; }",
].join("\n");
export const Video80: React.FC<UnitProps> = (p) => (
  <>
    <style>{RT_MIN}</style>
    <Base {...p} />
  </>
);
export const calculateVideo80Metadata = makeMetadata(SPEC80);
