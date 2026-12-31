import React from "react";
import { AbsoluteFill } from "remotion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, CLAY_MUTED, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { Col, Dim, SubHead, op, useLit, withRtMin } from "./kit";

// Video 100 · 福祉用具 (★★, kuis A, jawaban di layar).
// Rule years in the Western calendar (2024年4月). No wheelchair before the quiz. Tools drawn as simple own
// clay shapes, no brands. 歩行器 = four legs, no wheels; 単点杖 = one-tip crutch with a forearm cuff (not a T cane,
// not an underarm crutch).

const ARAI: ClayPersonProps = { role: "elder", sex: "f", hair: "bob", hairColor: "#D8D3CC", shirt: "#C9B8A6", smile: 0.3 };
const OD = "#C2410C";
const G = "#B9ADA5";

type GearKind = "bed" | "rail" | "bathChair" | "pToilet" | "slope" | "walker" | "crutch" | "quad" | "platform";
const GEAR: Record<GearKind, React.ReactNode> = {
  bed: (
    <g>
      <path d="M10 70 L90 70" stroke={OD} strokeWidth={7} strokeLinecap="round" />
      <path d="M14 70 L14 86 M86 70 L86 86" stroke={OD} strokeWidth={7} strokeLinecap="round" />
      <path d="M40 64 L84 64 Q88 64 88 60 L88 56 L40 56 Z" fill={O} />
      <path d="M16 64 L22 34 Q24 28 30 30 L42 56 L40 64 Z" fill={O} />
      <circle cx={32} cy={22} r={8} fill={G} />
    </g>
  ),
  rail: (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 90 L94 90" stroke={G} strokeWidth={6} />
      <path d="M18 84 L18 40 Q18 30 28 30 L72 30 Q82 30 82 40 L82 84" stroke={O} strokeWidth={10} />
      <path d="M8 86 L28 86 M72 86 L92 86" stroke={OD} strokeWidth={9} />
    </g>
  ),
  bathChair: (
    <g strokeLinecap="round">
      <path d="M22 18 L22 52" stroke={OD} strokeWidth={8} />
      <rect x={18} y={48} width={64} height={12} rx={6} fill={O} />
      <path d="M26 60 L22 90 M74 60 L78 90 M40 60 L38 90 M60 60 L62 90" stroke={OD} strokeWidth={6} />
      <path d="M62 16 Q66 26 62 30 Q58 26 62 16 Z M76 26 Q80 36 76 40 Q72 36 76 26 Z" fill={G} />
    </g>
  ),
  pToilet: (
    <g strokeLinecap="round" strokeLinejoin="round">
      <rect x={18} y={14} width={14} height={40} rx={6} fill={OD} />
      <rect x={18} y={46} width={66} height={14} rx={7} fill={O} />
      <path d="M30 60 L34 88 L70 88 L74 60" fill="#FFE6D3" stroke={OD} strokeWidth={6} />
      <ellipse cx={52} cy={46} rx={18} ry={4} fill="#FFFFFF" />
    </g>
  ),
  slope: (
    <g>
      <path d="M6 84 L94 84 L94 52 Z" fill={O} stroke={OD} strokeWidth={5} strokeLinejoin="round" />
      {[30, 48, 66, 84].map((x) => (
        <path key={x} d={`M${x} ${84 - (x - 6) * 0.36 + 4} L${x} 80`} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
      ))}
    </g>
  ),
  walker: (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* seen at an angle: two side frames (each with a handgrip on top), four legs, no wheels */}
      <path d="M40 82 L44 22 L80 22 L84 82" stroke={OD} strokeWidth={6} opacity={0.75} />
      <path d="M10 94 L16 32 L56 32 L62 94" stroke={O} strokeWidth={8} />
      <path d="M16 32 L44 22 M15 56 L42 48 M56 32 L80 22 M59 56 L82 48" stroke={OD} strokeWidth={5} opacity={0.75} />
      <path d="M22 32 L50 32" stroke={INK} strokeWidth={10} />
      <path d="M50 22 L74 22" stroke={INK} strokeWidth={8} opacity={0.75} />
      <path d="M4 95 L16 95 M56 95 L68 95 M36 83 L46 83 M78 83 L90 83" stroke={INK} strokeWidth={6} />
    </g>
  ),
  crutch: (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* side view: shaft, handgrip pointing forward, upper bar leaning back to an open forearm cuff; one tip */}
      <path d="M50 95 L50 54" stroke={O} strokeWidth={9} />
      <path d="M50 54 L38 20" stroke={O} strokeWidth={8} />
      <path d="M50 54 L76 54" stroke={INK} strokeWidth={11} />
      <path d="M23 8 A14 14 0 0 0 51 8" stroke={OD} strokeWidth={9} />
      <path d="M38 20 L37 22" stroke={OD} strokeWidth={9} />
      <path d="M42 96 L58 96" stroke={INK} strokeWidth={7} />
    </g>
  ),
  quad: (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* cane with a base of several feet */}
      <path d="M36 14 L58 14 Q64 14 64 20" stroke={OD} strokeWidth={9} />
      <path d="M58 16 L58 70" stroke={O} strokeWidth={9} />
      <path d="M36 72 L80 72" stroke={O} strokeWidth={9} />
      <path d="M38 72 L32 90 M52 72 L50 90 M66 72 L68 90 M78 72 L84 90" stroke={OD} strokeWidth={6} />
    </g>
  ),
  platform: (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* forearm trough on top, vertical handle, one shaft */}
      <path d="M18 18 Q18 28 28 28 L64 28 Q74 28 74 18" stroke={OD} strokeWidth={8} />
      <path d="M70 28 L70 90" stroke={O} strokeWidth={9} />
      <path d="M30 30 L30 52" stroke={OD} strokeWidth={9} />
      <path d="M64 92 L76 92" stroke={INK} strokeWidth={7} />
    </g>
  ),
};
const Gear: React.FC<{ kind: GearKind; size?: number }> = ({ kind, size = 96 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    {GEAR[kind]}
  </svg>
);

/** a tool tile, dimmed until its cue */
const GearTile: React.FC<{ kind: GearKind; jp: string; id: string; at: number; w: number | string; h: number; jpSize?: number; gear?: number; hl?: boolean }> = ({ kind, jp, id, at, w, h, jpSize = 40, gear = 110, hl }) => {
  const { od } = useTone();
  const o = useLit(at);
  return (
    <div style={{ width: w, height: h, borderRadius: 30, background: hl ? CLAY_EMPH : CLAY_BG, boxShadow: RAISED_SM, outline: hl ? `6px solid ${O}` : "none", outlineOffset: -6, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, padding: "10px 14px 18px", boxSizing: "border-box", textAlign: "center", ...op(o) }}>
      <Gear kind={kind} size={gear} />
      <div style={{ fontSize: jpSize, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "pre-line" }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.15, whiteSpace: "pre-line" }}>{id}</div>
    </div>
  );
};

const Note: React.FC<{ jp: string; id: string; at: number }> = ({ jp, id, at }) => {
  const o = useLit(at);
  return (
    <div style={{ textAlign: "center", ...op(o) }}>
      <div style={{ fontSize: 34, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 28, fontWeight: 900, color: CLAY_MUTED, lineHeight: 1.2 }}>{id}</div>
    </div>
  );
};
const Row: React.FC<{ gap?: number; wrap?: boolean; children: React.ReactNode }> = ({ gap = 20, wrap, children }) => (
  <div style={{ display: "flex", gap, flexWrap: wrap ? "wrap" : undefined }}>{children}</div>
);

// ---------- scene 3: 貸与 ----------
const Taiyo: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="① [貸与|たいよ]" id="sewa" />
      <Col top={430} gap={26}>
        <Dim at={cue("Ini")} icon="doc" jp="[貸与|たいよ]＝[原則|げんそく]" id="sewa adalah aturan dasarnya" size={54} hl style={{ padding: "28px 28px 30px" }} />
        <Dim at={cue("Tubuh")} icon="refund" jp="[体|からだ]の[変化|へんか]に[合|あ]わせて[交換|こうかん]" id={"ditukar mengikuti\nperubahan tubuh"} size={44} style={{ padding: "28px 28px 30px" }} />
        <Row>
          <GearTile kind="bed" jp="[特殊寝台|とくしゅしんだい]" id="tempat tidur khusus" at={cue("Contohnya")} w="50%" h={330} gear={130} />
          <GearTile kind="rail" jp="[手|て]すり" id={"pegangan, dipasang\ntanpa pekerjaan bangunan"} at={cue(["Contohnya", "pegangan"])} w="50%" h={330} gear={130} />
        </Row>
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 4: 販売 ----------
const Hanbai: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="② [販売|はんばい]" id="beli" />
      <Col top={430} gap={18}>
        <Dim at={cue("Ini")} icon="coin" jp="[販売|はんばい]＝[例外|れいがい]" id={"pengecualian: alat yang tidak nyaman\ndipakai bergantian dengan orang lain"} size={50} hl />
        <Row>
          <GearTile kind="bathChair" jp="[入浴用|にゅうよくよう]いす" id="kursi mandi" at={cue("Contohnya")} w="50%" h={180} jpSize={36} gear={78} />
          <GearTile kind="pToilet" jp="ポータブルトイレ" id="toilet portabel" at={cue(["Contohnya", "toilet"])} w="50%" h={180} jpSize={36} gear={78} />
        </Row>
        <Dim at={cue("Batasnya")} icon="calendar" jp="[年間|ねんかん]10[万円|まんえん]まで" id="batas 100.000 yen per tahun" size={46} />
        <Note at={cue("Batasnya")} jp="[年度|ねんど]＝4[月|がつ]〜3[月|がつ]" id="per tahun anggaran (April–Maret)" />
        <Dim at={cue("Dari")} icon="wallet" jp="[一部|いちぶ]は[自己負担|じこふたん]" id="beliau tetap membayar sebagian" size={44} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 5a: 選択制 ----------
const Sentaku: React.FC = () => {
  const cue = useCue();
  const half = "calc(50% - 8px)";
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="③ [選択制|せんたくせい]" id="sewa atau beli, boleh dipilih" />
      <Col top={430} gap={22}>
        <Dim at={cue("sejak")} icon="calendar" jp="2024[年|ねん]4[月|がつ]から" id="sejak April 2024: empat alat" size={50} hl style={{ padding: "16px 28px 18px" }} />
        <Row gap={16} wrap>
          <GearTile kind="slope" jp="[固定用|こていよう]スロープ" id="landaian tetap" at={cue("Landaian")} w={half} h={240} jpSize={36} gear={96} />
          <GearTile kind="walker" jp="[歩行器|ほこうき]" id={"alat jalan berkaki empat,\ntanpa roda"} at={cue(["Landaian", "alat"])} w={half} h={240} jpSize={36} gear={108} />
          <GearTile kind="crutch" jp="[単点杖|たんてんつえ]（クラッチ）" id="tongkat satu kaki" at={cue(["Landaian", "tongkat"])} w={half} h={240} jpSize={34} gear={136} />
          <GearTile kind="quad" jp="[多点杖|たてんつえ]" id="tongkat berkaki banyak" at={cue("berkaki")} w={half} h={240} jpSize={36} gear={96} />
        </Row>
        <Note at={cue("Tongkat")} jp="✕ T[字杖|じつえ]は[対象外|たいしょうがい]" id="tongkat biasa berbentuk T tidak termasuk" />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 5b: how to choose ----------
const Erabu: React.FC = () => {
  const cue = useCue();
  const pad = { padding: "74px 28px 76px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[選|えら]び[方|かた]" id="cara memilih" />
      <Col top={450} gap={40}>
        <Dim at={cue("Petugas")} icon="consult" jp="[専門職|せんもんしょく]が[説明|せつめい]" id={"tenaga ahli menjelaskan\nuntung dan ruginya"} size={54} style={pad} />
        <Dim at={cue("lalu")} icon="choose" jp="[本人|ほんにん]が[選|えら]ぶ" id="beliau yang memilih" size={56} hl style={pad} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 6: match the body ----------
const Match: React.FC<{ card: React.ReactNode; tile: React.ReactNode }> = ({ card, tile }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
    <div style={{ flex: 1, minWidth: 0 }}>{card}</div>
    <div style={{ fontSize: 52, fontWeight: 900, color: O }}>→</div>
    {tile}
  </div>
);

const Karada: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="④ [体|からだ]に[合|あ]わせる" id="cocokkan dengan kondisi tubuh" />
      <Col top={430} gap={26}>
        <Match
          card={<Dim at={cue("Bila")} icon="body" jp={"[歩行|ほこう]が\n[不安定|ふあんてい]"} id="jalannya goyah" size={46} style={{ padding: "34px 22px 36px" }} />}
          tile={<GearTile kind="quad" jp="[多点杖|たてんつえ]" id={"tongkat berkaki\nbanyak: stabil"} at={cue("tatentsue")} w={280} h={270} jpSize={40} gear={104} />}
        />
        <Match
          card={<Dim at={cue(["goyah", "Bila"])} icon="handSign" jp={"[指|ゆび]・[手首|てくび]の[変形|へんけい]\n（[関節|かんせつ]リウマチなど）"} id={"jari atau pergelangan\nberubah bentuk"} size={34} style={{ padding: "30px 22px 32px" }} />}
          tile={<GearTile kind="platform" jp={"プラットホーム\nクラッチ"} id={"ditopang dengan\nlengan bawah"} at={cue("purattohoomu")} w={280} h={300} jpSize={32} gear={96} />}
        />
        <Dim at={cue("Jangan")} icon="people" jp="[専門職|せんもんしょく]と[相談|そうだん]" id={"jangan memutuskan sendiri:\npilih bersama tenaga ahli"} size={48} hl style={{ padding: "26px 28px 28px" }} />
      </Col>
    </AbsoluteFill>
  );
};

export const SPEC100: UnitSpec = {
  num: 100,
  part: 1,
  series: "[福祉用具|ふくしようぐ]",
  seriesId: "Alat Bantu",
  stars: 2,
  dir: "v100",
  musicSec: 200,
  look: "clay",
  terms: ["fukushi", "yougu", "taiyo", "hanbai", "tatentsue", "purattohoomu", "kuracchi", "kaigo", "Arai-san"],
  spelling: [[/^hambai/, "hanbai"]],
  merge: [
    ["seratus ribu yen", "100.000 yen"],
    ["dua ribu dua puluh empat", "2024"],
  ],
  keep: ["fukushi yougu", "purattohoomu kuracchi", "100.000 yen", "April 2024", "Arai-san"],
  cover: { jp: "[借|か]りる？ [買|か]う？", size: 90, id: "Tempat tidur, kursi mandi, tongkat:\nsewa atau beli?", icons: ["question"] },
  hookCue: "Tempat",
  title: { cue: "Temanya", jp: "[福祉用具|ふくしようぐ]", id: "Alat bantu", icons: ["house"], size: 80, cardLead: 30 },
  scenes: [
    { id: "taiyo", cue: "Pertama", spec: { kind: "custom", C: Taiyo }, enter: "slide" },
    { id: "hanbai", cue: "Kedua", spec: { kind: "custom", C: Hanbai }, enter: "slide" },
    { id: "sentaku", cue: "Ketiga", spec: { kind: "custom", C: Sentaku }, enter: "slide" },
    { id: "erabu", cue: "Petugas", spec: { kind: "custom", C: Erabu }, enter: "slide" },
    { id: "karada", cue: "Keempat", spec: { kind: "custom", C: Karada }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Dasarnya", jp: "[貸与|たいよ]が[原則|げんそく]", id: "dasarnya sewa", size: 60 },
      { cue: "Beli", jp: "[販売|はんばい]は[例外|れいがい]", id: "beli itu pengecualian", size: 60 },
      { cue: "Alatnya", jp: "[体|からだ]に[合|あ]う[用具|ようぐ]", id: "alatnya cocok dengan tubuh", size: 60, lead: 20 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: ARAI,
    who: "[新井|あらい]さん",
    lines: ["[新井|あらい]さんは[歩|ある]くことができず、", "[車|くるま]いすを[何年|なんねん]も[使|つか]う[予定|よてい]です。", "[家族|かぞく]は{[介護保険|かいごほけん]で}[買|か]いたいと[言|い]っています。"],
    ask: "[正|ただ]しいのはどちらですか。",
    idLines: ["[新井|あらい]さん tidak bisa berjalan.", "Kursi rodanya akan dipakai bertahun-tahun,", "keluarganya ingin membeli dengan [介護保険|かいごほけん].", "Mana yang benar?"],
    askCue: "Mana",
    A: { jp: "[車|くるま]いすは[貸与|たいよ]", id: "kursi roda tetap disewa", size: 34 },
    B: { jp: "[制度|せいど]が[変|か]わったので、[購入|こうにゅう]も[選|えら]べる", id: "boleh memilih beli,\nkarena aturannya sudah berubah", size: 34 },
    bEnd: ["B", "berubah"],
    size: 34,
    answer: { letter: "A", why: "[車|くるま]いすは[選択制|せんたくせい]の[対象外|たいしょうがい]", whyId: "Kursi roda tidak termasuk\nalat yang boleh dipilih" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video100 = withRtMin(makeUnitVideo(SPEC100));
export const calculateVideo100Metadata = makeMetadata(SPEC100);
