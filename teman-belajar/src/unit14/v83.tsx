import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Card, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { useSpringAt } from "../components/materi/motion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { Cue, UnitProps, UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { Head, INK, O, TextPair, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, CLAY_MUTED, CLAY_SHADOW, RAISED_SM, SUNKEN, clayFill } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { PCard } from "./v77";

// Video 83 · 高齢者福祉 · 老人福祉法と高齢者虐待防止法 (★★, kuis A, jawaban di layar). Unit 15 engine, look "clay",
// closing "site". Scene "gedung" (3a–4c): one plain clay building stays at the top; nameplate 1 特別養護老人ホーム (老人福祉法)
// lights up at "Salah satunya", nameplate 2 介護老人福祉施設 (介護保険法) is put up at "disebut".
// Scene "hou2" (5a–7b): cards only; the five kinds of abuse are neutral grey symbols (no event, no people drawn).
// Cards that come one after another are there dimmed from the start of their step (QA note v80); cards are large so
// less than ±200 px stays empty above the subtitle (QA note 82). Quiz: 福田さん.
// Furigana ≥ 18 px (RT_MIN). No purple/pink. Content above y 1350. Years: Western calendar only.

const L = SAFE.left;
const W = SAFE_WIDTH;
const DIM = 0.32;

/** quiz: 福田さん (resident, calm) */
const FUKUDA: ClayPersonProps = { role: "elder", sex: "m", hair: "short", hairColor: "#D9D5D0", glasses: true, shirt: "#9DB4C8", smile: 0.4 };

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
const useLit = (at: number) => DIM + (1 - DIM) * useSpringAt(at - 4, 12);
const op = (o: number): React.CSSProperties => (o < 0.999 ? { opacity: o } : {});
/** card dimmed from the start of its step, full at `at`; always large (padding 18/20, id 30 px) */
const Dim: React.FC<{ at: number } & Omit<React.ComponentProps<typeof PCard>, "t">> = ({ at, style, ...p }) => {
  const o = useLit(at);
  return <PCard t={1} idSize={30} {...p} style={{ padding: "18px 28px 20px", ...style, ...op(o) }} />;
};
const Col: React.FC<{ top: number; gap?: number; children: React.ReactNode }> = ({ top, gap = 18, children }) => (
  <div style={{ position: "absolute", top, left: L, width: W, display: "flex", flexDirection: "column", gap }}>{children}</div>
);

// ---------- building with two nameplates ----------
const B_TOP = 366;
const DETAIL_A = 700;
const Plate: React.FC<{ on: number; put: number; jp: string; law: string }> = ({ on, put, jp, law }) => {
  const { od } = useTone();
  const lit = on > 0.5;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, opacity: put, translate: put < 0.999 ? `0px ${(1 - put) * -30}px` : undefined }}>
      <div
        style={{
          flex: 1,
          padding: "0px 12px 4px",
          borderRadius: 16,
          textAlign: "center",
          background: lit ? clayFill(O) : CLAY_BG,
          boxShadow: lit ? CLAY_SHADOW : SUNKEN,
          fontSize: 36,
          fontWeight: 900,
          lineHeight: 1.55,
          color: lit ? "#FFFFFF" : CLAY_MUTED,
          whiteSpace: "nowrap",
        }}
      >
        <Jp text={jp} kanaColor={lit ? "#FFFFFF" : CLAY_MUTED} />
      </div>
      <div style={{ width: 200, fontSize: 28, fontWeight: 900, lineHeight: 1.5, color: lit ? od : CLAY_MUTED, whiteSpace: "nowrap" }}>
        <Jp text={law} kanaColor={lit ? INK : CLAY_MUTED} />
      </div>
    </div>
  );
};
const Building: React.FC<{ p1: number; p2on: number; p2put: number }> = ({ p1, p2on, p2put }) => {
  const bx = L + 20;
  const bw = 600;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 700 }}>
      <svg style={{ position: "absolute", left: bx - 20, top: B_TOP }} width={bw + 40} height={70} viewBox={`0 0 ${bw + 40} 70`}>
        <path d={`M10 66 L${(bw + 40) / 2} 8 L${bw + 30} 66 Z`} fill="#C9B8A6" stroke="#C9B8A6" strokeWidth={14} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: bx, top: B_TOP + 70, width: bw, height: 246, borderRadius: 26, background: CLAY_BG, boxShadow: RAISED_SM }} />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: "absolute", left: bx + 30 + i * 74, top: B_TOP + 248, width: 48, height: 40, borderRadius: 10, background: "#D8CABB", boxShadow: SUNKEN }} />
      ))}
      <div style={{ position: "absolute", left: bx + bw - 130, top: B_TOP + 232, width: 80, height: 84, borderRadius: "16px 16px 0 0", background: "#C9B8A6", boxShadow: SUNKEN }} />
      <div style={{ position: "absolute", left: bx + 22, top: B_TOP + 82, width: bw - 44 + 222, display: "flex", flexDirection: "column", gap: 8 }}>
        <Plate on={p1} put={1} jp="[特別養護老人|とくべつようごろうじん]ホーム" law="← [老人福祉法|ろうじんふくしほう]" />
        <Plate on={p2on} put={p2put} jp="[介護老人福祉施設|かいごろうじんふくししせつ]" law="← [介護保険法|かいごほけんほう]" />
      </div>
    </div>
  );
};

// ---------- cards ----------
const KindRow: React.FC<{ at: number; icon: Icon15Kind; jp: string; id: string }> = ({ at, icon, jp, id }) => {
  const o = useLit(at);
  return (
    <Card style={{ display: "flex", alignItems: "center", gap: 20, padding: "14px 24px 18px 28px", ...op(o) }}>
      <div style={{ filter: "grayscale(1)", opacity: 0.75 }}>
        <Icon15 kind={icon} size={84} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <TextPair jp={jp} id={id} size={44} idSize={28} />
      </div>
    </Card>
  );
};
const Equal: React.FC<{ at: number; on: boolean; title: string; sub: string; id: string; icon: Icon15Kind }> = ({ at, on, title, sub, id, icon }) => {
  const o = useLit(at);
  const { od } = useTone();
  return (
    <Card accent={O} style={{ flex: 1, padding: "14px 14px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, textAlign: "center", ...op(o), ...(on ? { background: CLAY_EMPH } : {}) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Icon15 kind={icon} size={76} />
        <div style={{ fontSize: 62, fontWeight: 900, color: O, lineHeight: 1.45 }}>
          <Jp text={title} kanaColor={INK} />
        </div>
      </div>
      <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
        <Jp text={sub} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 28, fontWeight: 900, color: od, lineHeight: 1.25, whiteSpace: "pre-line" }}>{id}</div>
    </Card>
  );
};
const Who: React.FC<{ at: number; icon: Icon15Kind; jp: string; id: string }> = ({ at, icon, jp, id }) => {
  const o = useLit(at);
  const { od } = useTone();
  return (
    <Card accent={O} style={{ flex: 1, padding: "28px 14px 32px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, textAlign: "center", ...op(o) }}>
      <Icon15 kind={icon} size={140} />
      <div style={{ fontSize: 56, fontWeight: 900, color: INK, lineHeight: 1.45, whiteSpace: "pre-line" }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 28, fontWeight: 900, color: od, lineHeight: 1.25, whiteSpace: "pre-line" }}>{id}</div>
    </Card>
  );
};

// ---------- scene A: one building, two names ----------
const Gedung: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const b = [cue(), cue("Salah"), cue("Lalu"), cue("Jadi"), cue("Cara")];
  const p1 = useSpringAt(b[1] - 4, 10);
  const p2put = useSpringAt(cue("disebut") - 6, 14);
  const p2on = frame >= cue("disebut") - 4 ? 1 : 0;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Building p1={p1} p2on={p2on} p2put={p2put} />

      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="① [老人福祉法|ろうじんふくしほう]" id="UU kesejahteraan lansia" />
        <Col top={DETAIL_A}>
          <Dim at={cue("1963")} icon="calendar" jp="1963[年|ねん]にできた" id="lahir tahun 1963" size={56} hl style={{ padding: "40px 28px 42px" }} />
          <Dim at={cue("Isinya")} icon="clipboard" jp={"[高齢者|こうれいしゃ]の[施設|しせつ]などを\n[決|き]める"} id="antara lain mengatur fasilitas untuk lansia" size={50} style={{ padding: "34px 28px 36px" }} />
        </Col>
      </Fader>

      <Fader from={b[1]} to={b[2]}>
        <SubHead jp="[特別養護老人|とくべつようごろうじん]ホーム" id="panti lansia khusus" cue="Salah" size={58} />
        <Col top={DETAIL_A}>
          <Dim at={cue("Singkatannya")} icon="house24" jp="[略|りゃく]して「[特養|とくよう]」" id="singkatannya: tokuyou" size={52} hl />
          <Dim at={cue("Penghuninya")} icon="contractOk" jp="いつも[介護|かいご]が[必要|ひつよう]" id="penghuni selalu membutuhkan perawatan" size={48} />
          <Dim at={cue("sulit")} icon="house" jp="[家|いえ]での[介護|かいご]が[難|むずか]しい" id="sulit dirawat di rumah" size={48} />
        </Col>
      </Fader>

      <Fader from={b[2]} to={b[3]}>
        <SubHead jp="もう[一|ひと]つの[名前|なまえ]は？" id="dari mana nama keduanya?" cue="Lalu" />
        <Col top={DETAIL_A}>
          <Dim at={cue("2000")} icon="calendar" jp="2000[年|ねん] [介護保険|かいごほけん]スタート" id="asuransi kaigo dimulai" size={46} />
          <Dim at={cue("Tokuyou")} icon="shield" jp={"[介護保険法|かいごほけんほう]の[指定|してい]を\n[受|う]けた[特養|とくよう]"} id="tokuyou yang ditunjuk dalam sistem itu" size={44} />
          <Dim at={cue("disebut")} icon="building" jp="→ [介護老人福祉施設|かいごろうじんふくししせつ]" id="kapasitas 30 orang ke atas" size={46} hl />
        </Col>
      </Fader>

      <Fader from={b[3]} to={b[4]}>
        <SubHead jp="[建物|たてもの]は[同|おな]じ" id="gedungnya sama" cue="Jadi" />
        <Col top={DETAIL_A}>
          <Dim at={b[3]} icon="building" jp={"[特養|とくよう]＝\n[介護老人福祉施設|かいごろうじんふくししせつ]"} id="satu gedung, dua nama" size={54} hl style={{ padding: "24px 28px 26px" }} />
          <Dim at={cue("Namanya")} icon="clipboard" jp={"[法律|ほうりつ]が[違|ちが]う\n→ [名前|なまえ]が[違|ちが]う"} id="undang-undang berbeda, nama berbeda" size={50} style={{ padding: "24px 28px 26px" }} />
        </Col>
      </Fader>

      <Fader from={b[4]}>
        <SubHead jp="[入|はい]り[方|かた]も[二|ふた]つ" id="cara masuknya juga ada dua" cue="Cara" />
        <Col top={DETAIL_A}>
          <div style={{ display: "flex", gap: 16 }}>
            <Equal at={cue("Umumnya")} on={frame >= cue("Umumnya") - 4 && frame < cue("Namun") - 4} icon="contractOk" title="[契約|けいやく]" sub="ふつうはこちら" id={"umumnya: kontrak\ndengan asuransi kaigo"} />
            <Equal at={cue("Namun")} on={frame >= cue("Namun") - 4} icon="cityHall" title="[措置|そち]" sub="[市町村|しちょうそん]が[決|き]める" id={"keadaan memaksa:\npemerintah kota memutuskan"} />
          </div>
          <Dim at={cue("Contohnya")} icon="shield" jp="[例|れい]：[虐待|ぎゃくたい]から[守|まも]るとき" id="contoh: perlu dilindungi dari kekerasan" size={44} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

/** small note under the "pelapor" card, lit together with it */
const Note: React.FC<{ at: number }> = ({ at }) => {
  const o = useLit(at);
  const { od } = useTone();
  return (
    <div className="tight" style={{ fontSize: 29, fontWeight: 800, color: CLAY_MUTED, textAlign: "right", lineHeight: 1.5, paddingBottom: 8, ...op(o) }}>
      <Jp text="※うその[通報|つうほう]などは[除|のぞ]く" kanaColor={CLAY_MUTED} />
      <div style={{ color: od, fontSize: 28 }}>kecuali laporan palsu dan sejenisnya</div>
    </div>
  );
};

// ---------- scene B: the second law ----------
const DETAIL_B = 400;
const Hou2: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Jenisnya"), cue("Bagaimana")];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="② [高齢者虐待防止法|こうれいしゃぎゃくたいぼうしほう]" id="UU pencegahan kekerasan terhadap lansia" size={54} />
        <Col top={DETAIL_B + 20}>
          <Dim at={cue("Tujuannya")} icon="shield" jp="65[歳|さい][以上|いじょう]の[人|ひと]を[守|まも]る" id="mencegah kekerasan terhadap lansia 65+" size={50} hl style={{ padding: "28px 28px 30px" }} />
          <div style={{ fontSize: 34, fontWeight: 900, color: CLAY_MUTED, padding: "4px 8px 0" }}>Pelakunya bisa:</div>
          <div style={{ display: "flex", gap: 16 }}>
            <Who at={cue("keluarga")} icon="family" jp="[養護者|ようごしゃ]" id={"keluarga atau\norang yang merawat"} />
            <Who at={cue(["Pelakunya", "petugas"])} icon="building" jp={"[施設|しせつ]などの\n[職員|しょくいん]"} id={"petugas fasilitas\ndan layanan"} />
          </div>
        </Col>
      </Fader>

      <Fader from={b[1]} to={b[2]}>
        <SubHead jp="[虐待|ぎゃくたい]は5[種類|しゅるい]" id="lima jenis kekerasan" cue="Jenisnya" />
        <Col top={DETAIL_B} gap={16}>
          <KindRow at={cue("Shintaiteki")} icon="body" jp="[身体的虐待|しんたいてきぎゃくたい]" id="menyakiti tubuh" />
          <KindRow at={cue("Houki")} icon="alert" jp="[介護|かいご]・[世話|せわ]の[放棄|ほうき]・[放任|ほうにん]" id="menelantarkan, mis. tidak cukup diberi makan" />
          <KindRow at={cue("Shinriteki")} icon="thought" jp="[心理的虐待|しんりてきぎゃくたい]" id="melukai perasaan, mis. menghina" />
          <KindRow at={cue("Seiteki")} icon="dignity" jp="[性的虐待|せいてきぎゃくたい]" id="pelecehan seksual" />
          <KindRow at={cue("Keizaiteki")} icon="wallet" jp="[経済的虐待|けいざいてきぎゃくたい]" id="memakai uang beliau tanpa izin" />
        </Col>
      </Fader>

      <Fader from={b[2]}>
        <SubHead jp="[職場|しょくば]で「[虐待|ぎゃくたい]かも」" id="dugaan kekerasan oleh petugas" cue="Bagaimana" size={60} />
        <Col top={DETAIL_B + 20}>
          <Dim at={cue("wajib")} icon="cityHall" jp={"[市町村|しちょうそん]へすぐ\n[通報|つうほう]する[義務|ぎむ]"} id="wajib segera lapor ke pemerintah kota" size={52} hl />
          <Dim at={cue("Buktinya")} icon="magnifier" jp={"[確|たし]かな[証拠|しょうこ]が\nなくても[通報|つうほう]"} id="bukti tidak harus pasti" size={46} />
          <Dim at={cue("Pelapor")} icon="shield" jp={"[通報|つうほう]した[職員|しょくいん]は\n[守|まも]られる"} id="pelapor pun dilindungi" size={46} />
          <Note at={cue("Pelapor")} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC83: UnitSpec = {
  num: 83,
  part: 1,
  series: "[高齢者福祉|こうれいしゃふくし]",
  seriesId: "Kesejahteraan Lansia",
  stars: 2,
  dir: "v83",
  musicSec: 200,
  look: "clay",
  terms: ["koureisha", "fukushi", "roujin", "hou", "tokubetsu", "yougo", "hoomu", "tokuyou", "kaigo", "shisetsu", "sochi", "gyakutai", "boushi", "shintaiteki", "houki", "hounin", "shinriteki", "seiteki", "keizaiteki", "shichouson", "Fukuda-san"],
  spelling: [
    [/^roujing/, "roujin"],
    [/^houning/, "hounin"],
    [/^shichousong/, "shichouson"],
  ],
  merge: [
    ["seribu sembilan ratus enam puluh tiga", "1963"],
    ["dua ribu", "2000"],
  ],
  keep: ["koureisha fukushi", "roujin fukushi hou", "tokubetsu yougo roujin hoomu", "kaigo roujin fukushi shisetsu", "koureisha gyakutai boushi hou", "houki hounin", "Fukuda-san", "panti lansia khusus", "asuransi kaigo", "pemerintah kota", "dua nama", "satu gedung"],
  cover: {
    jp: "[一|ひと]つの[建物|たてもの]に、\n[名前|なまえ]が[二|ふた]つ？",
    id: "Satu gedung,\nkok dua nama?",
    icons: ["house24"],
  },
  hookCue: "Satu",
  title: { cue: "Temanya", jp: "[高齢者福祉|こうれいしゃふくし] [二|ふた]つの[法律|ほうりつ]", id: "kesejahteraan lansia:\ndua undang-undang", icons: ["building"], size: 66, cardLead: 30 },
  scenes: [
    { id: "gedung", cue: "Mulai", spec: { kind: "custom", C: Gedung }, enter: "slide" },
    { id: "hou2", cue: "Undang-undang", spec: { kind: "custom", C: Hou2 }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Satu", jp: "[特養|とくよう]＝[介護老人福祉施設|かいごろうじんふくししせつ]", id: "satu gedung, dua nama", size: 40 },
      { cue: "Lima", jp: "[虐待|ぎゃくたい]は5[種類|しゅるい]", id: "lima jenis kekerasan", size: 44 },
      { cue: "Dugaan", jp: "[職場|しょくば]の[疑|うたが]い → [市町村|しちょうそん]へ[通報|つうほう]", id: "dugaan di tempat kerja, laporkan", size: 40 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: FUKUDA,
    avatarBadge: "alert",
    who: "[福田|ふくだ]さん",
    lines: [
      "[福田|ふくだ]さんは[施設|しせつ]で[暮|く]らしています。",
      "3[日間|みっかかん]、[高|たか]い[熱|ねつ]があります。",
      "[職員|しょくいん]は[知|し]っていますが、[看護師|かんごし]に",
      "[伝|つた]えず、[受診|じゅしん]もさせません。",
    ],
    ask: "どの[虐待|ぎゃくたい]ですか。",
    idLines: ["[福田|ふくだ]さん demam tinggi tiga hari.", "Petugas tahu, tetapi tidak memberi tahu perawat", "dan tidak membawanya ke dokter.", "Jenis yang mana?"],
    askCue: "Jenis",
    A: { jp: "[介護|かいご]・[世話|せわ]の[放棄|ほうき]・[放任|ほうにん]。[何|なに]もしなかったから", id: "menelantarkan,\nkarena petugas tidak bertindak", size: 32 },
    B: { jp: "[身体的虐待|しんたいてきぎゃくたい]。[体|からだ]の[具合|ぐあい]が[悪|わる]くなるから", id: "menyakiti tubuh,\nkarena kondisi tubuhnya memburuk", size: 32 },
    bEnd: ["B", "memburuk"],
    size: 34,
    answer: { letter: "A", why: "[必要|ひつよう]な[世話|せわ]をしない＝[放棄|ほうき]", whyId: "Tidak memberi perawatan yang perlu\nberarti menelantarkan" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

const Base = makeUnitVideo(SPEC83);
/** Furigana never smaller than 18 px (small labels, quiz options); `.tight` packs long readings over small kanji. */
const RT_MIN = [
  "@property --rb { syntax: '<length>'; inherits: true; initial-value: 0px; }",
  "ruby { --rb: 1em; }",
  "rt { font-size: max(calc(var(--rb) * 0.36), 18px) !important; letter-spacing: clamp(-4px, calc((var(--rb) - 50px) * 0.16), 1px) !important; }",
  ".tight rt { letter-spacing: -5px !important; }",
].join("\n");
export const Video83: React.FC<UnitProps> = (p) => (
  <>
    <style>{RT_MIN}</style>
    <Base {...p} />
  </>
);
export const calculateVideo83Metadata = makeMetadata(SPEC83);
