import React from "react";
import { AbsoluteFill } from "remotion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, CLAY_MUTED, RAISED_SM } from "../components/materi/look";
import { ClayAvatar, type ClayPersonProps } from "../components/materi/ClayPerson";
import { Col, Dim, Fader, L, SubHead, W, op, useLit, withRtMin } from "./kit";

// Video 99 · 着脱の介護 (★★, kuis B, jawaban di layar).
// Sides: 健側 orange, 患側 grey, the same in every picture. Figures face the viewer and the grey side is
// always on the viewer's left (= the person's right), the same side as the quiz (右片麻痺の千葉さん).
// Scenes 4–6 never write right/left. Figures keep their undershirt on.

const CHIBA: ClayPersonProps = { role: "elder", sex: "m", hair: "short", hairColor: "#D9D5D0", shirt: "#B7C2A8", smile: 0.3 };
const STAFF: ClayPersonProps = { role: "staff", sex: "f", hair: "bob", hairColor: "#3A2A21", shirt: "#9DB4C8", smile: 0.5 };
const GREY = "#CFC6BD";
const GREY_D = "#A89E95";
const SKIN = "#F1D3BC";

// ---------- front-facing figure, split: viewer's left = 患側 (grey), viewer's right = 健側 (orange) ----------
const Figure: React.FC<{ cx: number; top: number; s?: number }> = ({ cx, top, s = 1 }) => (
  <g transform={`translate(${cx} ${top}) scale(${s})`}>
    <clipPath id="v99l">
      <rect x={-200} y={-20} width={200} height={320} />
    </clipPath>
    <clipPath id="v99r">
      <rect x={0} y={-20} width={200} height={320} />
    </clipPath>
    {/* head */}
    <circle cx={0} cy={28} r={30} fill={SKIN} />
    <path d="M-30 22 Q-28 -4 0 -3 Q28 -4 30 22 Q16 10 0 12 Q-16 10 -30 22 Z" fill="#D9D5D0" />
    {/* body (undershirt) + arms, each half in its side colour */}
    {[
      { clip: "url(#v99l)", fill: GREY, stroke: GREY_D },
      { clip: "url(#v99r)", fill: O, stroke: "#C2410C" },
    ].map((h, i) => (
      <g key={i} clipPath={h.clip}>
        <path d="M-58 132 L-78 214" stroke={h.fill} strokeWidth={24} strokeLinecap="round" />
        <path d="M58 132 L78 214" stroke={h.fill} strokeWidth={24} strokeLinecap="round" />
        <path d="M-50 70 Q0 58 50 70 Q66 76 66 100 L62 196 Q60 210 46 210 L-46 210 Q-60 210 -62 196 L-66 100 Q-66 76 -50 70 Z" fill={h.fill} />
        <path d="M-40 210 L-40 262 M40 210 L40 262" stroke={h.fill} strokeWidth={30} strokeLinecap="round" />
      </g>
    ))}
    <path d="M-16 66 Q0 84 16 66" stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />
    <line x1={0} y1={86} x2={0} y2={268} stroke="#FFFFFF" strokeWidth={5} strokeDasharray="10 9" />
  </g>
);

/** panel with the split figure and the two side labels (no right/left words) */
const BodyPanel: React.FC<{ top: number; h?: number; kan: number; ken: number; on?: number; staff?: number }> = ({ top, h = 290, kan, ken, on = 1, staff }) => {
  const lt = staff !== undefined ? 30 : h / 2 - 70;
  const { od } = useTone();
  const cx = W / 2;
  const sc = (h - 30) / 280;
  return (
    <div style={{ position: "absolute", left: L, top, width: W, height: h, borderRadius: 36, background: CLAY_BG, boxShadow: RAISED_SM, ...op(on) }}>
      <svg width={W} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <Figure cx={cx} top={18} s={sc} />
      </svg>
      <div style={{ position: "absolute", right: cx + 110 * sc, top: lt, textAlign: "right", ...op(kan) }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
          <Jp text="[患側|かんそく]" kanaColor={INK} />
        </div>
        <div style={{ fontSize: 28, fontWeight: 900, color: CLAY_MUTED, lineHeight: 1.15 }}>sisi yang lumpuh</div>
      </div>
      <div style={{ position: "absolute", left: cx + 110 * sc, top: lt, ...op(ken) }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: O, lineHeight: 1.5 }}>
          <Jp text="[健側|けんそく]" kanaColor={od} />
        </div>
        <div style={{ fontSize: 28, fontWeight: 900, color: od, lineHeight: 1.15 }}>sisi yang sehat</div>
      </div>
      <div style={{ position: "absolute", right: 22, bottom: 12, textAlign: "right", fontSize: 22, fontWeight: 900, color: CLAY_MUTED, lineHeight: 1.4 }}>
        <Jp text="[前|まえ]から[見|み]た[図|ず]" kanaColor={CLAY_MUTED} />
        <div style={{ fontSize: 20, lineHeight: 1.0 }}>dilihat dari depan</div>
      </div>
      {staff !== undefined && (
        <div style={{ position: "absolute", left: cx - 110 * sc - 140, top: h - 182, display: "flex", flexDirection: "column", alignItems: "center", ...op(staff) }}>
          <ClayAvatar size={110} person={STAFF} />
          <div style={{ fontSize: 24, fontWeight: 900, color: INK, lineHeight: 1.5, marginTop: -4 }}>
            <Jp text="[介護職|かいごしょく]" kanaColor={INK} />
          </div>
        </div>
      )}
    </div>
  );
};

// ---------- scene 3: before starting ----------
const Junbi: React.FC = () => {
  const cue = useCue();
  const pad = { padding: "52px 28px 54px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[始|はじ]める[前|まえ]に" id="sebelum mulai" />
      <Col top={440} gap={34}>
        <Dim at={cue("jelaskan")} icon="consult" jp="[説明|せつめい]と[同意|どうい]" id="jelaskan, minta persetujuan" size={54} style={pad} />
        <Dim at={cue("Hangatkan")} icon="house" jp="[室温|しつおん]・カーテン" id="ruangan hangat, tirai ditutup" size={54} style={pad} />
        <Dim at={cue("ajak")} icon="choose" jp="[服|ふく]は[本人|ほんにん]が[選|えら]ぶ" id="beliau memilih bajunya sendiri" size={54} hl style={pad} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 4: 脱健着患 ----------
const Letter: React.FC<{ jp: string; id: string; at: number; grey?: boolean }> = ({ jp, id, at, grey }) => {
  const { od } = useTone();
  const o = useLit(at);
  return (
    <div style={{ width: 196, height: 158, borderRadius: 28, background: grey ? CLAY_BG : CLAY_EMPH, boxShadow: RAISED_SM, outline: `6px solid ${grey ? GREY_D : O}`, outlineOffset: -6, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: 16, boxSizing: "border-box", ...op(o) }}>
      <div style={{ fontSize: 64, fontWeight: 900, color: grey ? INK : O, lineHeight: 1.4 }}>
        <Jp text={jp} kanaColor={grey ? INK : od} />
      </div>
      <div style={{ fontSize: 26, fontWeight: 900, color: grey ? CLAY_MUTED : od, lineHeight: 1.1, marginTop: -2 }}>{id}</div>
    </div>
  );
};
const Rule: React.FC<{ top: number; a: React.ReactNode; b: React.ReactNode; text: string; at: number }> = ({ top, a, b, text, at }) => {
  const o = useLit(at);
  return (
    <div style={{ position: "absolute", left: L, top, width: W, display: "flex", alignItems: "center", gap: 14 }}>
      {a}
      <div style={{ fontSize: 52, fontWeight: 900, color: O }}>→</div>
      {b}
      <div style={{ flex: 1, marginLeft: 8, fontSize: 32, fontWeight: 900, color: INK, lineHeight: 1.25, whiteSpace: "pre-line", ...op(o) }}>{text}</div>
    </div>
  );
};

const Junban: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[順番|じゅんばん]" id="urutannya" />
      <Col top={430}>
        <Dim at={cue("dakken")} icon="body" jp="[脱健着患|だっけんちゃっかん]" id={"rumus empat huruf\nuntuk lumpuh di satu sisi"} size={62} hl style={{ padding: "16px 28px 20px" }} />
      </Col>
      <BodyPanel top={672} h={266} kan={useLit(cue("Kan"))} ken={useLit(cue("Ken"))} />
      <Rule
        top={962}
        at={cue("Jadi")}
        a={<Letter jp="[脱|だつ]" id="melepas" at={cue("Datsu")} />}
        b={<Letter jp="[健|けん]" id="sisi sehat" at={cue("Ken")} />}
        text={"melepas:\nmulai dari\nsisi yang sehat"}
      />
      <Rule
        top={1140}
        at={cue(["Chaku", "Jadi"])}
        a={<Letter jp="[着|ちゃく]" id="memakai" at={cue("Chaku")} />}
        b={<Letter jp="[患|かん]" id="sisi lumpuh" at={cue("Kan")} grey />}
        text={"memakai:\nmulai dari\nsisi yang lumpuh"}
      />
    </AbsoluteFill>
  );
};

// ---------- scene 5: why ----------
const Naze: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="なぜ？" id="mengapa begitu?" />
      <BodyPanel top={430} h={300} kan={useLit(cue("Dengan"))} ken={useLit(cue("Sisi"))} />
      <Col top={770} gap={30}>
        <Dim at={cue("Sisi")} icon="run" jp="[健側|けんそく]は[動|うご]かしやすい" id="sisi yang sehat lebih mudah digerakkan" size={48} style={{ padding: "40px 28px 42px" }} />
        <Dim at={cue("Dengan")} icon="bulb" jp="[患側|かんそく]の[負担|ふたん]が[少|すく]ない" id={"sisi yang lumpuh\ntidak banyak ditekuk atau ditarik"} size={48} hl style={{ padding: "40px 28px 42px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 6a: front-opening shirt ----------
const ShirtPanel: React.FC<{ top: number; one: number; two: number }> = ({ top, one, two }) => {
  const { od } = useTone();
  const h = 360;
  const cx = W / 2;
  return (
    <div style={{ position: "absolute", left: L, top, width: W, height: h, borderRadius: 36, background: CLAY_BG, boxShadow: RAISED_SM }}>
      <svg width={W} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform={`translate(${cx} 40)`}>
          {/* body of the shirt */}
          <path d="M-70 0 Q0 30 70 0 L90 20 L90 280 L-90 280 L-90 20 Z" fill="#FFF3E8" stroke={CLAY_MUTED} strokeWidth={5} strokeLinejoin="round" />
          <line x1={0} y1={22} x2={0} y2={280} stroke={CLAY_MUTED} strokeWidth={4} />
          {[70, 140, 210].map((y) => (
            <circle key={y} cx={12} cy={y} r={7} fill={CLAY_MUTED} />
          ))}
          {/* sleeves: viewer's left = 患側 (grey, first), viewer's right = 健側 (orange, second) */}
          <path d="M-90 20 L-200 170 L-160 200 L-90 110 Z" fill={GREY} stroke={GREY_D} strokeWidth={5} strokeLinejoin="round" style={op(one)} />
          <path d="M90 20 L200 170 L160 200 L90 110 Z" fill={O} stroke="#C2410C" strokeWidth={5} strokeLinejoin="round" style={op(two)} />
          {/* arm goes in up to the shoulder */}
          <path d="M-235 240 L-120 80" stroke={INK} strokeWidth={9} strokeLinecap="round" style={op(one)} />
          <path d="M-142 76 L-116 74 L-120 100" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" style={op(one)} />
          <path d="M235 240 L120 80" stroke={od} strokeWidth={9} strokeLinecap="round" style={op(two)} />
          <path d="M142 76 L116 74 L120 100" stroke={od} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" style={op(two)} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 30, top: 24, display: "flex", alignItems: "center", gap: 10, ...op(one) }}>
        <div style={{ width: 62, height: 62, borderRadius: 31, background: GREY_D, color: "#FFFFFF", fontSize: 40, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>1</div>
        <div style={{ fontSize: 38, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
          <Jp text="[患側|かんそく]" kanaColor={INK} />
        </div>
      </div>
      <div style={{ position: "absolute", right: 30, top: 24, display: "flex", alignItems: "center", gap: 10, ...op(two) }}>
        <div style={{ fontSize: 38, fontWeight: 900, color: O, lineHeight: 1.5 }}>
          <Jp text="[健側|けんそく]" kanaColor={od} />
        </div>
        <div style={{ width: 62, height: 62, borderRadius: 31, background: O, color: "#FFFFFF", fontSize: 40, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>2</div>
      </div>
    </div>
  );
};

const Maeaki: React.FC = () => {
  const cue = useCue();
  const one = useLit(cue("masukkan"));
  const two = useLit(cue("Setelah"));
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[例|れい]：[前開|まえあ]きの[服|ふく]" id="contoh: kemeja berkancing depan" />
      <ShirtPanel top={430} one={one} two={two} />
      <Col top={820} gap={26}>
        <Dim at={cue("masukkan")} icon="shirt" jp="[患側|かんそく]の[腕|うで]を[肩|かた]まで[通|とお]す" id={"lengan yang lumpuh\nmasuk sampai ke bahu"} size={46} hl style={{ padding: "28px 28px 30px" }} />
        <Dim at={cue("Setelah")} icon="shirt" jp="それから[健側|けんそく]の[腕|うで]" id="setelah itu, lengan yang sehat" size={46} style={{ padding: "28px 28px 30px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 6b/6c: sitting, staff on the 患側; do not pull ----------
const Suwaru: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Jangan")];
  const staff = useLit(cue("petugas"));
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[介護職|かいごしょく]の[位置|いち]" id="posisi petugas" />
        <Col top={430}>
          <Dim at={cue("Beliau")} icon="sit" jp="[座|すわ]った[姿勢|しせい]が[安定|あんてい]" id="beliau duduk dengan stabil" size={48} style={{ padding: "26px 28px 28px" }} />
        </Col>
        <BodyPanel top={624} h={350} kan={1} ken={1} staff={staff} />
        <Col top={1004}>
          <Dim at={cue("petugas")} icon="people" jp="[介護職|かいごしょく]は[患側|かんそく]に[位置|いち]する" id={"petugas di sisi yang lumpuh:\ntubuh mudah miring ke sana"} size={46} hl style={{ padding: "30px 28px 32px" }} />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <SubHead jp="[注意|ちゅうい]" id="hati-hati" cue="Jangan" />
        <Col top={450} gap={40}>
          <Dim at={cue("Jangan")} icon="alert" jp="[腕|うで]を[引|ひ]っぱらない" id="jangan menarik lengannya" size={56} hl style={{ padding: "76px 28px 78px" }} />
          <Dim at={cue(["Jangan", "Bila"])} icon="consult" jp="[痛|いた]いとき→[止|と]めて[報告|ほうこく]" id={"terasa sakit:\nberhenti, lalu laporkan"} size={52} style={{ padding: "76px 28px 78px" }} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scene 7: clothes that make it easier ----------
const Fuku: React.FC = () => {
  const cue = useCue();
  const pad = { padding: "36px 28px 38px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[着|き]やすい[服|ふく]" id="baju yang memudahkan" />
      <Col top={430} gap={28}>
        <Dim at={cue("Bila")} icon="magnet" jp="マグネットボタン" id={"kancing magnet,\nuntuk jari yang sulit bergerak"} size={50} style={pad} />
        <Dim at={cue("Untuk")} icon="medical" jp={"ペースメーカーの[人|ひと]→\n[医師|いし]・[看護師|かんごし]に[確認|かくにん]"} id={"memakai alat pacu jantung:\ntanya dokter atau perawat dulu"} size={44} hl style={pad} />
        <Dim at={cue(["Untuk", "Bila"])} icon="shirt" jp="うすい[服|ふく]を[重|かさ]ねる" id={"baju tipis berlapis,\nsupaya hangat"} size={50} style={pad} />
      </Col>
    </AbsoluteFill>
  );
};

export const SPEC99: UnitSpec = {
  num: 99,
  part: 1,
  series: "[着脱|ちゃくだつ]の[介護|かいご]",
  seriesId: "Bantuan Ganti Pakaian",
  stars: 2,
  dir: "v99",
  musicSec: 200,
  look: "clay",
  terms: ["chakudatsu", "kaigo", "dakken", "chakkan", "Datsu", "Ken", "Chaku", "Kan", "Chiba-san"],
  spelling: [
    [/^dakkeng/, "dakken"],
    [/^chakkang/, "chakkan"],
    [/^Keng/, "Ken"],
    [/^Kang/, "Kan"],
  ],
  keep: ["chakudatsu no kaigo", "dakken chakkan", "Chiba-san"],
  cover: { jp: "[服|ふく]を[着|き]るとき、\nどちらの[腕|うで]が[先|さき]？", size: 70, id: "Saat memakai baju,\nlengan mana yang masuk dulu?", icons: ["question"] },
  hookCue: "Lengan",
  title: { cue: "Temanya", jp: "[着脱|ちゃくだつ]の[介護|かいご]", id: "Bantuan ganti pakaian", icons: ["shirt"], size: 76, cardLead: 30 },
  scenes: [
    { id: "junbi", cue: "Sebelum", spec: { kind: "custom", C: Junbi }, enter: "slide" },
    { id: "junban", cue: "Lalu", spec: { kind: "custom", C: Junban }, enter: "slide" },
    { id: "naze", cue: "Mengapa", spec: { kind: "custom", C: Naze }, enter: "slide" },
    { id: "maeaki", cue: "Contohnya", spec: { kind: "custom", C: Maeaki }, enter: "slide" },
    { id: "suwaru", cue: "Beliau", spec: { kind: "custom", C: Suwaru }, enter: "slide" },
    { id: "fuku", cue: "Pilih", spec: { kind: "custom", C: Fuku }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Hafalkan", jp: "[脱健着患|だっけんちゃっかん]", id: "hafalkan empat hurufnya", size: 84 },
      { cue: "Yang", jp: "できることは[自分|じぶん]で", id: "yang bisa dilakukan sendiri,\nbeliau lakukan sendiri", size: 66 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: CHIBA,
    who: "[千葉|ちば]さん",
    lines: ["{[右片麻痺|みぎかたまひ]}の[千葉|ちば]さんが、", "[座|すわ]ってズボンをはきます。"],
    ask: "[先|さき]に[通|とお]す[足|あし]はどちらですか。",
    idLines: ["Tubuh [千葉|ちば]さん lumpuh di sisi kanan.", "Sambil duduk, beliau mau memakai celana.", "Kaki mana yang masuk dulu?"],
    askCue: "Kaki",
    A: { jp: "[左足|ひだりあし]。[力|ちから]があって[動|うご]かしやすいから", id: "kaki kiri,\nkarena lebih kuat dan mudah bergerak", size: 34 },
    B: { jp: "[右足|みぎあし]", id: "kaki kanan", size: 34 },
    bEnd: ["B", "kanan"],
    size: 34,
    answer: { letter: "B", why: "はくとき→[患側|かんそく]の[右|みぎ]から", whyId: "Memakai: mulai dari\nsisi kanan yang lumpuh" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video99 = withRtMin(makeUnitVideo(SPEC99));
export const calculateVideo99Metadata = makeMetadata(SPEC99);
