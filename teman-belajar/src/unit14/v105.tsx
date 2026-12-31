import React from "react";
import { AbsoluteFill } from "remotion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_MUTED, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { Col, Dim, Fader, L, SubHead, W, op, useLit, withRtMin } from "./kit";

// Video 105 · 室内環境と住宅改修 (★★, kuis B, jawaban di layar). DRAFT: cues from the script, timings from fakevo
// (check every cue against the real vo.json). Cards dimmed from the scene start, lit when named.
// Stairs: handrails on both sides, never the words right/left (quiz). Quiz card: stairs without handrail.
// Renovation: 20万円 cap (not per year) and the five works of the script: 手すり・段差・床・扉・便器.

const ONO: ClayPersonProps = { role: "elder", sex: "f", hair: "bob", hairColor: "#D8D3CC", shirt: "#C3B4A3", smile: 0.3 };
const OD = "#C2410C";
const LINE = "#5A4638";

const Panel: React.FC<{ top: number; h: number; o?: number; children: React.ReactNode }> = ({ top, h, o = 1, children }) => (
  <div style={{ position: "absolute", left: L, top, width: W, height: h, borderRadius: 36, background: CLAY_BG, boxShadow: RAISED_SM, overflow: "hidden", ...op(o) }}>{children}</div>
);

/** small label with furigana inside a picture */
const Lbl: React.FC<{ jp: string; x: number; y: number; size?: number; c?: string }> = ({ jp, x, y, size = 30, c = INK }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, 0)", fontSize: size, fontWeight: 900, color: c, lineHeight: 1.5, whiteSpace: "nowrap" }}>
    <Jp text={jp} kanaColor={c} />
  </div>
);

/** room plan from above: two windows at diagonal corners, wind through the middle */
const RoomPlan: React.FC<{ top: number; o: number }> = ({ top, o }) => {
  const h = 360;
  const x0 = (W - 520) / 2;
  return (
    <Panel top={top} h={h} o={o}>
      <svg width={W} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <rect x={x0} y={40} width={520} height={250} rx={8} fill="#FBF3EA" stroke={LINE} strokeWidth={10} />
        {/* window top-left (gap in the top wall) and bottom-right (gap in the bottom wall) */}
        <line x1={x0 + 40} y1={40} x2={x0 + 170} y2={40} stroke="#FBF3EA" strokeWidth={14} />
        <line x1={x0 + 40} y1={40} x2={x0 + 170} y2={40} stroke="#8FB3CF" strokeWidth={6} strokeDasharray="14 8" />
        <line x1={x0 + 350} y1={290} x2={x0 + 480} y2={290} stroke="#FBF3EA" strokeWidth={14} />
        <line x1={x0 + 350} y1={290} x2={x0 + 480} y2={290} stroke="#8FB3CF" strokeWidth={6} strokeDasharray="14 8" />
        {/* wind */}
        <path d={`M${x0 + 105} 10 C${x0 + 120} 120, ${x0 + 400} 200, ${x0 + 415} 318`} stroke={O} strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d={`M${x0 + 393} 302 L${x0 + 417} 322 L${x0 + 432} 294`} stroke={O} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Lbl jp="[窓|まど]" x={x0 - 60} y={20} />
      <Lbl jp="[窓|まど]" x={x0 + 580} y={240} />
    </Panel>
  );
};

/** three doors seen from above (in = room side up, out = down) + lever handle */
type DoorKind = "slide" | "out" | "lever";
const DoorPic: React.FC<{ kind: DoorKind }> = ({ kind }) => (
  <svg width={190} height={150} viewBox="0 0 190 150">
    {kind !== "lever" && (
      <>
        <line x1={6} y1={56} x2={60} y2={56} stroke={LINE} strokeWidth={10} strokeLinecap="round" />
        <line x1={130} y1={56} x2={184} y2={56} stroke={LINE} strokeWidth={10} strokeLinecap="round" />
      </>
    )}
    {kind === "slide" && (
      <>
        <rect x={100} y={64} width={78} height={12} rx={3} fill={O} />
        <path d="M118 100 L162 100 M150 90 L162 100 L150 110" stroke={OD} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
    {kind === "out" && (
      <>
        {/* hinge on the left jamb, leaf swung out (down = outside), swing arc */}
        <line x1={60} y1={56} x2={60} y2={124} stroke={O} strokeWidth={12} strokeLinecap="round" />
        <path d="M130 56 A70 70 0 0 1 62 126" stroke={OD} strokeWidth={5} fill="none" strokeDasharray="10 8" />
      </>
    )}
    {kind === "lever" && (
      <>
        <rect x={60} y={20} width={46} height={110} rx={14} fill="#E3D3C1" stroke={LINE} strokeWidth={5} />
        <circle cx={83} cy={60} r={13} fill={LINE} />
        <rect x={80} y={52} width={92} height={16} rx={8} fill={O} />
        <path d="M150 84 L150 118 M138 106 L150 120 L162 106" stroke={OD} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
  </svg>
);

const DoorTile: React.FC<{ at: number; kind: DoorKind; jp: string; id: string }> = ({ at, kind, jp, id }) => {
  const { od } = useTone();
  const o = useLit(at);
  return (
    <div style={{ flex: 1, height: 316, borderRadius: 30, background: CLAY_BG, boxShadow: RAISED_SM, outline: `3px solid ${O}`, outlineOffset: -3, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 8px 18px", boxSizing: "border-box", textAlign: "center", position: "relative", ...op(o) }}>
      {kind !== "lever" && (
        <>
          <div style={{ position: "absolute", left: 18, top: 22, fontSize: 24, fontWeight: 900, color: CLAY_MUTED, lineHeight: 1.4 }}>
            <Jp text="[中|なか]" kanaColor={CLAY_MUTED} />
          </div>
          <div style={{ position: "absolute", left: 18, top: 148, fontSize: 24, fontWeight: 900, color: CLAY_MUTED, lineHeight: 1.4 }}>
            <Jp text="[外|そと]" kanaColor={CLAY_MUTED} />
          </div>
        </>
      )}
      <DoorPic kind={kind} />
      <div style={{ fontSize: 34, fontWeight: 900, color: INK, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 24, fontWeight: 900, color: od, lineHeight: 1.3 }}>{id}</div>
    </div>
  );
};

/** stairs seen from the front, a handrail on each side (no right/left words) */
const StairsPic: React.FC<{ w: number; h: number; rails: boolean }> = ({ w, h, rails }) => {
  const steps = 5;
  const cx = w / 2;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      {Array.from({ length: steps }).map((_, i) => {
        const y = h - 18 - (i + 1) * ((h - 40) / steps);
        const hw = (w * 0.36) * (1 - i * 0.09);
        return <rect key={i} x={cx - hw} y={y} width={hw * 2} height={(h - 40) / steps - 4} rx={4} fill={i % 2 ? "#E3D3C1" : "#EBDDCD"} stroke="#CDBCA9" strokeWidth={3} />;
      })}
      {rails && (
        <>
          <path d={`M${cx - w * 0.42} ${h - 40} L${cx - w * 0.27} 30`} stroke={OD} strokeWidth={12} strokeLinecap="round" />
          <path d={`M${cx + w * 0.42} ${h - 40} L${cx + w * 0.27} 30`} stroke={OD} strokeWidth={12} strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

/** work tile of the renovation list */
const WorkTile: React.FC<{ at: number; jp: string; id: string }> = ({ at, jp, id }) => {
  const { od } = useTone();
  const o = useLit(at);
  return (
    <div style={{ flex: 1, height: 200, borderRadius: 26, background: CLAY_BG, boxShadow: RAISED_SM, outline: `3px solid ${O}`, outlineOffset: -3, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: 14, boxSizing: "border-box", textAlign: "center", ...op(o) }}>
      <div style={{ fontSize: 46, fontWeight: 900, color: INK, lineHeight: 1.45, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 24, fontWeight: 900, color: od, lineHeight: 1.3, whiteSpace: "pre-line" }}>{id}</div>
    </div>
  );
};

// ---------- scenes 3a–3c ----------
const Kuuki: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Untuk")];
  const pad = { padding: "24px 28px 26px" };
  const sm = { padding: "16px 28px 20px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="① [部屋|へや]の[空気|くうき]" id="udara di dalam ruangan" />
      <Fader from={b[0]} to={b[1]} first>
        <Col top={430} gap={18}>
          <Dim idLine={1.3} at={cue("Shitsudo")} icon="drop" jp="[湿度|しつど] 40〜60％" id="kelembapan 40–60 persen" size={52} hl style={pad} />
          <Dim idLine={1.3} at={cue("Saat")} icon="aircon" jp="[冷房|れいぼう]" id="pendingin ruangan" size={50} style={pad} />
          <Dim idLine={1.3} at={cue("beda")} icon="sun" jp="[外|そと]との[差|さ]は5[度|ど][以内|いない]" id="beda dengan luar: maksimal 5 derajat" size={44} style={pad} />
          <Dim idLine={1.3} at={cue("Tetapi")} icon="alert" jp="[猛暑|もうしょ]は[熱中症予防|ねっちゅうしょうよぼう]を[優先|ゆうせん]" id={"sangat panas: utamakan mencegah\ngangguan akibat panas"} size={40} style={pad} />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <RoomPlan top={420} o={useLit(cue("buka"))} />
        <Col top={810} gap={14}>
          <Dim idLine={1.3} at={cue("kanki")} icon="wind" jp="[換気|かんき]" id="pertukaran udara" size={48} hl style={sm} />
          <Dim idLine={1.3} at={cue("buka")} icon="window" jp="[対角|たいかく]の[窓|まど]を2つ[開|あ]ける" id="dua jendela berseberangan diagonal" size={42} style={sm} />
          <Dim idLine={1.3} at={cue("setiap")} icon="clock" jp="1[時間|じかん]に5〜10[分|ぷん]" id="5–10 menit tiap jam" size={44} style={sm} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scene 4: doors ----------
const Tobira: React.FC = () => {
  const cue = useCue();
  const pad = { padding: "22px 28px 26px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="② [扉|とびら]" id="pintu" />
      <div style={{ position: "absolute", left: L, top: 420, width: W, display: "flex", gap: 14 }}>
        <DoorTile at={cue("hikido")} kind="slide" jp="[引|ひ]き[戸|ど]" id="pintu geser" />
        <DoorTile at={cue(["hikido", "luar"])} kind="out" jp="[外開|そとびら]き[戸|ど]" id="dibuka ke luar" />
        <DoorTile at={cue("rebaa")} kind="lever" jp="レバーハンドル" id="gagang tuas" />
      </div>
      <Col top={766} gap={16}>
        <Dim idLine={1.3} at={cue("hikido")} icon="slideDoor" jp="[引|ひ]き[戸|ど]がいちばん[楽|らく]" id="pintu geser paling mudah" size={44} hl style={pad} />
        <Dim idLine={1.3} at={cue("supaya")} icon="people" jp="[外開|そとびら]き→[助|たす]けに[入|はい]れる" id={"dibuka ke luar: kita tetap bisa\nmasuk menolong"} size={42} style={pad} />
        <Dim idLine={1.3} at={cue("rebaa")} icon="handSign" jp="レバーハンドル" id="gagang tuas: cukup ditekan" size={44} style={pad} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 5a–5b ----------
const Tesuri: React.FC = () => {
  const cue = useCue();
  const sm = { padding: "14px 28px 18px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="③ [手|て]すり・[廊下|ろうか]" id="pegangan & lorong" />
      <Panel top={420} h={216} o={useLit(cue("kedua"))}>
        <div style={{ position: "absolute", left: (W - 400) / 2, top: 8 }}>
          <StairsPic w={400} h={200} rails />
        </div>
      </Panel>
      <Col top={660} gap={12}>
        <Dim idLine={1.3} at={cue("Tingginya")} icon="stairs" jp="[手|て]すり：75〜80センチ" id="tinggi 75–80 cm, sesuai tubuh beliau" size={42} style={sm} />
        <Dim idLine={1.3} at={cue("kedua")} icon="stairs" jp="[階段|かいだん]は[両側|りょうがわ]" id="tangga: di kedua sisi" size={42} hl style={sm} />
        <Dim idLine={1.3} at={cue("Bila")} icon="alert" jp="[片側|かたがわ]だけ→[降|お]りるときの[利|き]くほうの[手|て]" id={"hanya satu: sisi tangan\nyang kuat saat turun"} size={35} style={sm} />
        <Dim idLine={1.3} at={cue("Lorong")} icon="wheelchair" jp="[廊下|ろうか]の[幅|はば]：80センチ[以上|いじょう]" id="lorong untuk kursi roda: minimal 80 cm" size={40} style={sm} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 6a–6b ----------
const Kaishuu: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Pengajuannya")];
  const pad = { padding: "26px 28px 28px" };
  const w = (word: string) => cue(["membantu", word]);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="④ [住宅改修|じゅうたくかいしゅう]" id="renovasi rumah" />
      <Col top={430} gap={18}>
        <Dim idLine={1.3} at={cue()} icon="house" jp="[介護保険|かいごほけん]で[住宅改修|じゅうたくかいしゅう]" id="asuransi membantu biaya renovasi" size={44} style={pad} />
      </Col>
      <Fader from={b[0]} to={b[1]} first>
        <div style={{ position: "absolute", left: L, top: 640, width: W, display: "flex", gap: 10 }}>
          <WorkTile at={w("pegangan")} jp="[手|て]すり" id="pegangan" />
          <WorkTile at={w("beda")} jp="[段差|だんさ]" id={"beda\ntinggi"} />
          <WorkTile at={w("bahan")} jp="[床|ゆか]" id={"bahan\nlantai"} />
          <WorkTile at={w("pintu")} jp="[扉|とびら]" id="pintu" />
          <WorkTile at={w("kloset")} jp="[便器|べんき]" id="kloset" />
        </div>
        <Col top={876} gap={18}>
          <Dim idLine={1.3} at={cue("Batasnya")} icon="coin" jp="20[万円|まんえん]まで" id={"batas 200.000 yen,\nbukan per tahun"} size={64} hl style={{ padding: "50px 28px 52px" }} />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <Col top={640} gap={26}>
          <Dim idLine={1.3} at={b[1]} icon="cityHall" jp="[工事|こうじ]の[前|まえ]に[申請|しんせい]" id={"ajukan ke kantor kota\nsebelum pekerjaan dimulai"} size={48} hl style={{ padding: "56px 28px 58px" }} />
          <Dim idLine={1.3} at={cue("bicarakan")} icon="consult" jp="ケアマネジャーに[相談|そうだん]" id="bicarakan dulu dengan care manager" size={46} style={{ padding: "56px 28px 58px" }} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

/** quiz art: stairs seen from the side, bigger, WITHOUT handrail (that is the question) */
const QuizStairs: React.FC = () => (
  <div style={{ width: 150, height: 150, borderRadius: 30, background: "#FFFDFB", boxShadow: RAISED_SM, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <svg width={124} height={124} viewBox="0 0 124 124">
      <path d="M8 112 L8 92 L32 92 L32 72 L56 72 L56 52 L80 52 L80 32 L104 32 L104 12 L116 12 L116 112 Z" fill="#E3D3C1" stroke={LINE} strokeWidth={5} strokeLinejoin="round" />
    </svg>
  </div>
);

export const SPEC105: UnitSpec = {
  num: 105,
  part: 1,
  series: "[住生活|じゅうせいかつ]",
  seriesId: "Kehidupan di Rumah",
  stars: 2,
  dir: "v105",
  musicSec: 200,
  look: "clay",
  terms: ["shitsunai", "kankyou", "juutaku", "kaishuu", "Shitsudo", "kanki", "hikido", "rebaa", "handoru", "tesuri", "manejaa", "Ono-san"],
  spelling: [],
  merge: [
    ["empat puluh sampai enam puluh persen", "40 sampai 60 persen"],
    ["lima derajat", "5 derajat"],
    ["lima sampai sepuluh menit", "5 sampai 10 menit"],
    ["tujuh puluh lima sampai delapan puluh sentimeter", "75 sampai 80 sentimeter"],
    ["delapan puluh sentimeter", "80 sentimeter"],
    ["dua ratus ribu yen", "200.000 yen"],
  ],
  keep: ["shitsunai kankyou to juutaku kaishuu", "rebaa handoru", "juutaku kaishuu", "kea manejaa", "Ono-san"],
  cover: { jp: "[内開|うちびら]きのドアは[危|あぶ]ない？", size: 70, id: "Pintu toilet yang dibuka ke dalam:\nkenapa berbahaya?", icons: ["alert"] },
  hookCue: "Pintu",
  title: { cue: "Temanya", jp: "[室内環境|しつないかんきょう]と[住宅改修|じゅうたくかいしゅう]", id: "Kondisi ruangan &\nrenovasi rumah", icons: ["house"], size: 58, cardLead: 30 },
  scenes: [
    { id: "kuuki", cue: "Pertama", spec: { kind: "custom", C: Kuuki }, enter: "slide" },
    { id: "tobira", cue: "Kedua", spec: { kind: "custom", C: Tobira }, enter: "slide" },
    { id: "tesuri", cue: "Ketiga", spec: { kind: "custom", C: Tesuri }, enter: "slide" },
    { id: "kaishuu", cue: "Keempat", spec: { kind: "custom", C: Kaishuu }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    textIn: "right",
    rows: [
      { cue: "Udara", jp: "[風|かぜ]が[通|とお]る", id: "udara mengalir", size: 60 },
      { cue: ["Udara", "pintu"], jp: "[開|あ]けやすいドア", id: "pintu mudah dibuka", size: 60, lead: 15 },
      { cue: ["Udara", "renovasi"], jp: "[改修|かいしゅう]は[先|さき]に[申請|しんせい]", id: "renovasi diajukan dulu", size: 58, lead: 24 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: ONO,
    who: "[小野|おの]さん",
    lines: ["[小野|おの]さんは[左片麻痺|ひだりかたまひ]です。", "[階段|かいだん]の[手|て]すりは", "[片側|かたがわ]にしか[付|つ]けられません。"],
    ask: "[降|お]りるとき、どちら[側|がわ]にあるとよいですか。",
    idLines: ["Tubuh [小野|おの]さん lumpuh di sisi kiri.", "Di tangga hanya bisa dipasang satu pegangan.", "Saat beliau turun,", "pegangan itu sebaiknya di sisi mana?"],
    askCue: "Saat",
    art: QuizStairs,
    A: { jp: "[左側|ひだりがわ]。[弱|よわ]いほうを[支|ささ]えるため", id: "kiri, untuk menopang sisi yang lemah", size: 34 },
    B: { jp: "[右側|みぎがわ]", id: "kanan", size: 34 },
    bEnd: ["B", "Kanan"],
    size: 34,
    answer: { letter: "B", why: "[降|お]りるとき、[右手|みぎて]で[持|も]つ", whyId: "Saat turun, tangan kanan\nyang kuat memegang" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video105 = withRtMin(makeUnitVideo(SPEC105));
export const calculateVideo105Metadata = makeMetadata(SPEC105);
