import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Card, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { useSpringAt } from "../components/materi/motion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { Cue, UnitProps, UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15 } from "../unit15/Icons15";
import { Head, INK, O, TextPair, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, CLAY_MUTED, CLAY_SHADOW, RAISED_SM, SUNKEN, clayFill } from "../components/materi/look";
import { ClayAvatar, type ClayPersonProps } from "../components/materi/ClayPerson";
import { PCard, Pages, still } from "./v77";

// Video 81 · 社会保障② · 歴史 (★★, kuis A, jawaban di layar). Unit 15 engine, look "clay", closing "site".
// One scene "rel" (2b–6e): a clay toy-train timeline with three stations 助ける → みんな入る → 選ぶ stays at the top the
// whole time; the station being discussed is orange (the train stands there), the years 戦後 / 1961・1964 / 2000 appear
// big under their station when spoken. Cards that come one after another are all there dimmed from the start of their
// step (QA note v80) and come to full strength at their cue.
// 措置 vs 契約: two equal cards; "who decides" is their biggest line. Quiz: 三浦さん.
// Furigana ≥ 18 px (RT_MIN). No purple/pink. Content above y 1350. No Olympic symbol, no railway logo.

const L = SAFE.left;
const W = SAFE_WIDTH;
const DIM = 0.32;

const NENEK: ClayPersonProps = { role: "elder", sex: "f", hair: "bun", hairColor: "#D9D5D0", smile: 1, shirt: "#C7AE8A" };
/** quiz: 三浦さん */
const MIURA: ClayPersonProps = { role: "staff", sex: "m", hair: "short", hairColor: "#3A2A21", shirt: "#7C9A6E" };

// ---------- helpers ----------
const Fader: React.FC<{ from: number; to?: number; first?: boolean; children: React.ReactNode }> = ({ from, to, first, children }) => {
  const frame = useCurrentFrame();
  const fin = first ? 1 : interpolate(frame, [from - 4, from + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fout = to === undefined ? 1 : interpolate(frame, [to - 14, to - 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const o = Math.min(fin, fout);
  if (o <= 0) return null;
  return <AbsoluteFill style={o < 1 ? { opacity: o } : undefined}>{children}</AbsoluteFill>;
};
const SubHead: React.FC<{ jp: string; id: string; cue?: Cue; size?: number }> = ({ jp, id, cue, size = 68 }) => <Head head={{ jp, id, cue, size }} />;
/** dimmed from the start of its step, full at `at` */
const useLit = (at: number) => {
  const t = useSpringAt(at - 4, 12);
  return DIM + (1 - DIM) * t;
};
const Dim: React.FC<{ at: number } & Omit<React.ComponentProps<typeof PCard>, "t">> = ({ at, style, ...p }) => {
  const o = useLit(at);
  return <PCard t={1} {...p} style={{ ...style, ...(o < 0.999 ? { opacity: o } : {}) }} />;
};
const DETAIL = 690;
const Col: React.FC<{ top?: number; gap?: number; children: React.ReactNode }> = ({ top = DETAIL, gap = 14, children }) => (
  <div style={{ position: "absolute", top, left: L, width: W, display: "flex", flexDirection: "column", gap }}>{children}</div>
);

// ---------- timeline ----------
const STATIONS = [
  { jp: "[助|たす]ける", id: "menolong" },
  { jp: "みんな[入|はい]る", id: "semua ikut" },
  { jp: "[選|えら]ぶ", id: "memilih" },
];
const SX = [L + 140, L + W / 2, L + W - 140]; // station centres (x)
const RAIL_Y = 372;
/** small clay toy train (own drawing) */
const Train: React.FC = () => (
  <svg width={120} height={70} viewBox="0 0 120 70" style={{ overflow: "visible" }}>
    <rect x={6} y={16} width={80} height={36} rx={14} fill={O} />
    <rect x={70} y={4} width={40} height={48} rx={13} fill="#C2410C" />
    <rect x={16} y={24} width={20} height={14} rx={6} fill="#FFF4E6" />
    <rect x={44} y={24} width={20} height={14} rx={6} fill="#FFF4E6" />
    <rect x={78} y={12} width={24} height={15} rx={6} fill="#FFF4E6" />
    {[26, 58, 92].map((x) => (
      <circle key={x} cx={x} cy={56} r={10} fill="#5B606A" />
    ))}
  </svg>
);
type YearMark = { at: number; text: string; st: number };
const Timeline: React.FC<{ active: number; lit: boolean[]; years: YearMark[] }> = ({ active, lit, years }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 700 }}>
      {/* rail */}
      <div style={{ position: "absolute", left: SX[0] - 90, width: SX[2] - SX[0] + 180, top: RAIL_Y + 66, height: 14, borderRadius: 7, background: "#B9ADA5", boxShadow: RAISED_SM }} />
      {SX.map((x, i) => (
        <div key={i} style={{ position: "absolute", left: x - 13, top: RAIL_Y + 60, width: 26, height: 26, borderRadius: 13, background: i === active ? O : CLAY_BG, boxShadow: RAISED_SM }} />
      ))}
      {active >= 0 && (
        <div style={{ position: "absolute", left: SX[active] - 60, top: RAIL_Y - 6 }}>
          <Train />
        </div>
      )}
      {STATIONS.map((s, i) => {
        const on = i === active;
        const done = lit[i];
        const c = on ? "#FFFFFF" : done ? INK : CLAY_MUTED;
        return (
          <div key={i} style={{ position: "absolute", left: SX[i] - 140, width: 280, top: RAIL_Y + 100, display: "flex", justifyContent: "center" }}>
            <div
              style={{
                minWidth: 230,
                padding: "2px 16px 8px",
                borderRadius: 30,
                textAlign: "center",
                background: on ? clayFill(O) : CLAY_BG,
                boxShadow: on ? CLAY_SHADOW : done ? RAISED_SM : SUNKEN,
                color: c,
                fontWeight: 900,
              }}
            >
              <div style={{ fontSize: 34, lineHeight: 1.55, whiteSpace: "nowrap" }}>
                <Jp text={`${"①②③"[i]} ${s.jp}`} kanaColor={c} />
              </div>
              <div style={{ fontSize: 24, lineHeight: 1.1 }}>{s.id}</div>
            </div>
          </div>
        );
      })}
      {[0, 1, 2].map((st) => {
        const ys = years.filter((y) => y.st === st && frame >= y.at - 4);
        if (!ys.length) return null;
        return (
          <div key={st} style={{ position: "absolute", left: SX[st] - 160, width: 320, top: RAIL_Y + 214, height: 86, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 4 }}>
            {ys.map((y, k) => (
              <React.Fragment key={y.text}>
                {k > 0 && <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1.25, color: st === active ? "#C2410C" : CLAY_MUTED }}>・</div>}
                <Year at={y.at} text={y.text} on={st === active} />
              </React.Fragment>
            ))}
          </div>
        );
      })}
    </div>
  );
};
const Year: React.FC<{ at: number; text: string; on: boolean }> = ({ at, text, on }) => {
  const t = useSpringAt(at - 4, 12);
  const c = on ? "#C2410C" : CLAY_MUTED;
  return (
    <div style={{ fontSize: 50, fontWeight: 900, color: c, lineHeight: 1.25, ...still({ scale: String(0.6 + 0.4 * t), opacity: Math.min(1, t * 1.6) }, t) }}>
      <Jp text={text} kanaColor={c} />
    </div>
  );
};

// ---------- law cards ----------
const LawCard: React.FC<{ at: number; jp: string; id: string; size?: number }> = ({ at, jp, id, size = 34 }) => {
  const o = useLit(at);
  return (
    <Card accent={O} style={{ padding: "2px 20px 8px 34px", ...(o < 0.999 ? { opacity: o } : {}) }}>
      <TextPair jp={jp} id={id} size={size} idSize={26} />
    </Card>
  );
};

// ---------- 措置 / 契約 ----------
const Who: React.FC<{ o: number; on: boolean; other?: boolean; title: string; who: string; id: string; art: React.ReactNode }> = ({ o, on, other, title, who, id, art }) => {
  const { od } = useTone();
  return (
    <Card
      accent={O}
      style={{ flex: 1, padding: "6px 14px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, ...(o < 0.999 || other ? { opacity: other ? Math.min(o, 0.5) : o } : {}), ...(on ? { background: CLAY_EMPH, outline: `6px solid ${O}`, outlineOffset: -6 } : {}) }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        {art}
        <div style={{ fontSize: 54, fontWeight: 900, color: O, lineHeight: 1.45 }}>
          <Jp text={title} kanaColor={INK} />
        </div>
      </div>
      <div style={{ fontSize: 24, fontWeight: 900, color: CLAY_MUTED, lineHeight: 1.3 }}>yang menentukan:</div>
      <div style={{ fontSize: 42, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={who} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.2, textAlign: "center", whiteSpace: "pre-line" }}>{id}</div>
    </Card>
  );
};

// ---------- the scene ----------
const Rel: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const b = [cue("Cukup"), cue("Babak"), cue(["Lahirlah", "Babak"]), cue("Lalu"), cue(["Lalu", "Babak"])];
  const intro = [cue("Menolong"), cue(["Menolong", "semua"]), cue(["Menolong", "memilih"])];
  let active = -1;
  intro.forEach((f, i) => {
    if (frame >= f - 4) active = i;
  });
  if (frame >= b[1] - 4) active = 0;
  if (frame >= b[2] - 4) active = 1;
  if (frame >= b[4] - 4) active = 2;
  const lit = intro.map((f) => frame >= f - 4);
  const years: YearMark[] = [
    { at: cue(["Babak", "Setelah"]), text: "[戦後|せんご]", st: 0 },
    { at: cue("1961"), text: "1961", st: 1 },
    { at: cue("1964"), text: "1964", st: 1 },
    { at: cue("2000"), text: "2000", st: 2 },
  ];
  const whoO = useLit(cue(["2000", "sochi"]));
  const sochiOn = frame >= cue("Sochi") - 4 && frame < cue("Keiyaku") - 4;
  const keiOn = frame >= cue("Keiyaku") - 4 && frame < cue("Karena") - 4;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Timeline active={active} lit={lit} years={years} />

      {/* 2b: three acts */}
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[社会保障|しゃかいほしょう]の[歴史|れきし]" id="jaminan sosial: tiga babak" />
        <Col>
          <Dim at={cue("Menolong")} icon="heart" jp="① [助|たす]ける" id="menolong orang yang hidup susah" size={44} />
          <Dim at={cue(["Menolong", "semua"])} icon="people" jp="② みんな[入|はい]る" id="semua rakyat ikut asuransi" size={44} />
          <Dim at={cue(["Menolong", "memilih"])} icon="choose" jp="③ [選|えら]ぶ" id="lansia memilih layanannya" size={44} />
        </Col>
      </Fader>

      {/* 3a–3b: ① 助ける */}
      <Fader from={b[1]} to={b[2]}>
        <SubHead jp="① [助|たす]ける" id="menolong" cue="Babak" />
        <Col gap={10}>
          <Dim at={cue(["Babak", "Setelah"])} icon="heart" jp="[戦後|せんご]、[生活|せいかつ]に[困|こま]る[人|ひと]が[多|おお]かった" id="setelah perang, banyak orang hidup susah" size={36} style={{ padding: "6px 24px 8px" }} />
          <Dim at={cue("fukushi")} icon="gavel" jp="[福祉三法|ふくしさんぽう]" id="tiga undang-undang" size={46} hl style={{ padding: "6px 24px 8px" }} />
          <LawCard at={cue(["fukushi", "anak"])} jp="[児童福祉法|じどうふくしほう]" id="anak" />
          <LawCard at={cue(["fukushi", "fisik"])} jp="[身体障害者福祉法|しんたいしょうがいしゃふくしほう]" id="disabilitas fisik" />
          <LawCard at={cue(["fukushi", "kesulitan"])} jp="[生活保護法|せいかつほごほう]" id="kesulitan biaya hidup" />
        </Col>
      </Fader>

      {/* 4a–4c: ② みんな入る */}
      <Fader from={b[2]} to={b[3]}>
        <SubHead jp="② みんな[入|はい]る" id="semua ikut" cue={["Lahirlah", "Babak"]} />
        <Col>
          <div style={{ display: "flex", gap: 14 }}>
            <Dim at={cue("kokumin")} icon="medical" jp="[国民皆保険|こくみんかいほけん]" id="asuransi kesehatan" size={36} idSize={24} style={{ flex: 1, padding: "10px 14px 12px", gap: 10 }} />
            <Dim at={cue(["kokumin", "nenkin"])} icon="coin" jp="[国民皆年金|こくみんかいねんきん]" id="pensiun" size={36} idSize={24} style={{ flex: 1, padding: "10px 14px 12px", gap: 10 }} />
          </div>
          <Dim at={cue("Kai")} icon="people" jp="[皆|かい]＝みんな" id="semua (seluruh rakyat)" size={44} hl />
          <Dim at={cue("termasuk")} icon="house" jp="[農家|のうか]や[自営業|じえいぎょう]の[人|ひと]も" id="petani dan pemilik usaha kecil juga" size={38} />
          <Dim at={cue("Pengingatnya")} icon="bulb" jp="61 → みんな、[一|ひと]つに" id={"\u201cEnam satu, semua jadi satu\u201d"} size={42} hl />
        </Col>
      </Fader>

      {/* 5: 三法 → 六法 */}
      <Fader from={b[3]} to={b[4]}>
        <SubHead jp="[三法|さんぽう] → [六法|ろっぽう]" id="tiga jadi enam undang-undang" cue="Lalu" />
        <div style={{ position: "absolute", top: DETAIL, left: L, width: W, display: "flex", gap: 14 }}>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
            <LawCard at={b[3]} jp="[児童福祉法|じどうふくしほう]" id="anak" size={30} />
            <LawCard at={b[3]} jp="[身体障害者福祉法|しんたいしょうがいしゃふくしほう]" id="disabilitas fisik" size={28} />
            <LawCard at={b[3]} jp="[生活保護法|せいかつほごほう]" id="kesulitan biaya hidup" size={30} />
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
            <LawCard at={cue("intelektual")} jp="＋[知的障害者|ちてきしょうがいしゃ]" id="disabilitas intelektual" size={30} />
            <LawCard at={cue(["intelektual", "lansia"])} jp="＋[老人|ろうじん]" id="lansia" size={30} />
            <LawCard at={cue(["intelektual", "ibu"])} jp="＋[母子|ぼし]" id="ibu dan anak" size={30} />
          </div>
        </div>
        <Col top={1078}>
          <Dim at={cue("roppou")} icon="gavel" jp="[福祉六法|ふくしろっぽう]（1964[年|ねん]）" id="enam undang-undang" size={38} hl />
        </Col>
      </Fader>

      {/* 6a–6e: ③ 選ぶ */}
      <Fader from={b[4]}>
        <SubHead jp="③ [選|えら]ぶ" id="memilih" cue={["Lalu", "Babak"]} />
        <Pages
          top={DETAIL}
          pages={[
            {
              at: 0,
              gap: 14,
              el: (
                <>
                  <Dim at={cue("2000")} icon="shield" jp="2000[年|ねん] [介護保険|かいごほけん]スタート" id="asuransi kaigo dimulai" size={38} hl />
                  <div style={{ display: "flex", gap: 14 }}>
                    <Who o={whoO} on={sochiOn} other={keiOn} title="[措置|そち]" who="[行政|ぎょうせい]が[決|き]める" id={"pemerintah daerah\nmenentukan"} art={<Icon15 kind="cityHall" size={72} />} />
                    <Who o={whoO} on={keiOn} other={sochiOn} title="[契約|けいやく]" who="[本人|ほんにん]が[選|えら]ぶ" id={"beliau memilih,\nlalu membuat kontrak"} art={<ClayAvatar size={76} person={NENEK} />} />
                  </div>
                  <Dim at={cue("Karena")} icon="contractOk" jp="[説明|せつめい]と[同意|どうい]が[大切|たいせつ]" id="penjelasan dan persetujuan itu penting" size={40} />
                </>
              ),
            },
            {
              at: cue("Tetapi"),
              gap: 16,
              el: (
                <>
                  <Dim at={cue("Tetapi")} icon="cityHall" jp="[措置|そち]は[今|いま]も[残|のこ]っている" id="masih ada sampai sekarang" size={44} hl />
                  <Dim at={cue(["Tetapi", "Misalnya"])} icon="alert" jp={"[例|れい]：[虐待|ぎゃくたい]などで\n[契約|けいやく]が[難|むずか]しいとき"} id="misalnya kekerasan, saat kontrak sulit dibuat" size={40} />
                  <Dim at={cue(["Tetapi", "Pemerintah"])} icon="house" jp="[行政|ぎょうせい]が[決|き]めることもある" id="pemerintah daerah tetap bisa menentukan" size={40} />
                </>
              ),
            },
          ]}
        />
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC81: UnitSpec = {
  num: 81,
  part: 2,
  series: "[社会保障|しゃかいほしょう]②",
  seriesId: "Jaminan Sosial",
  stars: 2,
  dir: "v81",
  musicSec: 200,
  look: "clay",
  terms: ["shakai", "hoshou", "fukushi", "sanpou", "roppou", "kokumin", "kai", "hoken", "nenkin", "kaigo", "sochi", "keiyaku", "Miura-san"],
  spelling: [
    [/^sampou/, "sanpou"],
    [/^kokuming/, "kokumin"],
    [/^hokeng/, "hoken"],
    [/^nenking/, "nenkin"],
  ],
  merge: [
    ["seribu sembilan ratus enam puluh satu", "1961"],
    ["seribu sembilan ratus sembilan puluh lima", "1995"],
    ["enam puluh empat", "1964"],
    ["dua ribu", "2000"],
  ],
  keep: ["shakai hoshou", "fukushi sanpou", "fukushi roppou", "kokumin kai hoken", "kai nenkin", "kaigo hoken", "Olimpiade Tokyo", "enam satu", "enam empat", "panti lansia khusus", "tiga undang-undang", "penyedia layanan", "yang kesulitan", "kesulitan biaya hidup"],
  cover: {
    jp: "[昔|むかし]、[介護|かいご]サービスは\nだれが[決|き]めた？",
    id: "Dulu, siapa yang menentukan\nlayanan kaigo untuk lansia?",
    icons: ["question"],
  },
  hookCue: "Dulu",
  title: { cue: "Temanya", jp: "[社会保障|しゃかいほしょう]② [歴史|れきし]", id: "sejarah jaminan sosial", icons: ["calendar"], size: 76, cardLead: 30 },
  scenes: [{ id: "rel", cue: "Cukup", spec: { kind: "custom", C: Rel }, enter: "slide" }],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Setelah", jp: "[戦後|せんご] → [福祉三法|ふくしさんぽう]", id: "tiga undang-undang", size: 42 },
      { cue: "Enam", jp: "1961 → [皆保険|かいほけん]・[皆年金|かいねんきん]", id: "semua ikut", size: 40 },
      { cue: "empat", jp: "1964 → [福祉六法|ふくしろっぽう]", id: "enam undang-undang", size: 42 },
      { cue: "2000", jp: "2000 → [介護保険|かいごほけん]", id: "asuransi kaigo", size: 42 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: MIURA,
    who: "[三浦|みうら]さん",
    lines: ["[三浦|みうら]さんの[祖母|そぼ]は、1995[年|ねん]に", "[特別養護老人|とくべつようごろうじん]ホームに[入|はい]りました。"],
    ask: "そのころ、ホームはどのように[決|き]まりましたか。",
    idLines: ["Nenek [三浦|みうら]さん masuk panti lansia khusus", "pada tahun 1995.", "Waktu itu, bagaimana tempatnya ditentukan?"],
    askCue: "Waktu",
    A: { jp: "[市|し]が[入|はい]る[施設|しせつ]を[決|き]めた", id: "kantor kota memutuskan fasilitasnya", size: 36 },
    B: { jp: "[祖母|そぼ]が[施設|しせつ]を[比|くら]べて、[申|もう]し[込|こ]んだ", id: "nenek membandingkan beberapa fasilitas, lalu mendaftar sendiri", size: 34 },
    bEnd: ["B", "sendiri"],
    size: 34,
    answer: { letter: "A", why: "1995[年|ねん]は、まだ[措置|そち]", whyId: "Kontrak layanan kaigo baru dimulai tahun 2000" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

const Base = makeUnitVideo(SPEC81);
/** Furigana never smaller than 18 px (small labels, quiz options). */
const RT_MIN = [
  "@property --rb { syntax: '<length>'; inherits: true; initial-value: 0px; }",
  "ruby { --rb: 1em; }",
  "rt { font-size: max(calc(var(--rb) * 0.36), 18px) !important; letter-spacing: clamp(-4px, calc((var(--rb) - 50px) * 0.16), 1px) !important; }",
].join("\n");
export const Video81: React.FC<UnitProps> = (p) => (
  <>
    <style>{RT_MIN}</style>
    <Base {...p} />
  </>
);
export const calculateVideo81Metadata = makeMetadata(SPEC81);
