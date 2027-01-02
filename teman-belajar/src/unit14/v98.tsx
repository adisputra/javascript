import React from "react";
import { AbsoluteFill } from "remotion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, CLAY_MUTED, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { Col, Dim, Fader, L, SubHead, W, op, useLit, withRtMin } from "./kit";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";

// Video 98 · 口腔ケア (★★, kuis A, jawaban di layar). DRAFT (cues from the script; check against vo.json).
// Cards are dimmed from the start of a scene and light up when named. Scene 4b never says right/left
// (that is the quiz): the lower side is 健側 (orange), the upper side 麻痺側 (grey). No gums/tongue drawn.

const MASUDA: ClayPersonProps = { role: "elder", sex: "f", hair: "bob", hairColor: "#D8D3CC", shirt: "#B7C2B4", smile: 0.3 };


// ---------- scene 3: purpose ----------
const Mokuteki: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[目的|もくてき]" id="tujuannya" />
      <Col top={430} gap={30}>
        <Dim at={cue()} icon="mouth" jp="[息|いき]をさわやかに…だけではない" id="bukan hanya supaya napas segar" size={46} style={{ padding: "100px 28px 102px" }} />
        <Dim at={cue("mencegah")} icon="shield" jp="[誤嚥性肺炎|ごえんせいはいえん]の[予防|よぼう]" id={"mencegah radang paru karena air liur\natau makanan masuk ke saluran napas"} size={50} hl style={{ padding: "108px 28px 110px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 4a/4b: position ----------
/** lying on the side (seen from the bedside, face towards us), head on a pillow: the upper half of the body is the
 * 麻痺側 (grey), the lower half against the mattress the 健側 (orange). Water runs down to the lower cheek. */
const SideLying: React.FC<{ on: number }> = ({ on }) => {
  const { od } = useTone();
  const w = W;
  const h = 280;
  const sy = 166; // split line: upper side / lower side
  const hx = 118;
  const hy = 166;
  return (
    <div style={{ position: "absolute", left: L, top: 780, width: w, height: h, borderRadius: 36, background: CLAY_BG, boxShadow: RAISED_SM, ...op(on) }}>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <clipPath id="v98top">
          <rect x={0} y={0} width={500} height={sy} />
        </clipPath>
        <clipPath id="v98bot">
          <rect x={0} y={sy} width={500} height={200} />
        </clipPath>
        {/* mattress + pillow */}
        <rect x={24} y={238} width={440} height={24} rx={12} fill="#D9CBBB" />
        <rect x={30} y={196} width={150} height={46} rx={22} fill="#EFE6DC" stroke="#D9CBBB" strokeWidth={4} />
        {/* body: capsule from the neck to the feet, knees slightly bent */}
        {[
          ["v98top", "#CFC6BD"],
          ["v98bot", O],
        ].map(([clip, fill]) => (
          <g key={clip} clipPath={`url(#${clip})`} fill={fill}>
            <rect x={168} y={108} width={212} height={130} rx={62} />
            <rect x={330} y={150} width={130} height={88} rx={44} />
            <circle cx={hx} cy={hy} r={62} />
          </g>
        ))}
        <line x1={50} y1={sy} x2={466} y2={sy} stroke="#FFFFFF" strokeWidth={6} />
        {/* face turned to us: eyes one above the other, mouth towards the body */}
        <circle cx={hx - 12} cy={hy - 26} r={6} fill={INK} />
        <circle cx={hx - 12} cy={hy + 24} r={6} fill={INK} />
        <path d={`M${hx + 26} ${hy - 14} Q${hx + 36} ${hy} ${hx + 26} ${hy + 14}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* water to the lower cheek */}
        <path d={`M${hx + 46} ${hy - 30} Q${hx + 66} ${hy + 4} ${hx + 48} ${hy + 44}`} stroke={CLAY_MUTED} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d={`M${hx + 32} ${hy + 34} L${hx + 48} ${hy + 50} L${hx + 64} ${hy + 34}`} stroke={CLAY_MUTED} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: 490, top: 28, fontSize: 38, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
        <Jp text="[上|うえ]：[麻痺側|まひそく]" kanaColor={INK} />
        <div style={{ fontSize: 26, color: CLAY_MUTED, lineHeight: 1.1 }}>sisi yang lumpuh di atas</div>
      </div>
      <div style={{ position: "absolute", left: 490, top: 160, fontSize: 38, fontWeight: 900, color: O, lineHeight: 1.5 }}>
        <Jp text="[下|した]：[健側|けんそく]" kanaColor={od} />
        <div style={{ fontSize: 26, color: od, lineHeight: 1.1 }}>sisi yang sehat di bawah</div>
      </div>
    </div>
  );
};

const Shisei: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Bila")];
  const side = useLit(cue("sehat"));
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="① [姿勢|しせい]" id="posisi" />
        <Col top={430} gap={30}>
          <Dim at={cue("duduk")} icon="body" jp="[座位|ざい]・あごを[引|ひ]く" id="duduk, dagu sedikit ditarik" size={52} hl style={{ padding: "76px 28px 78px" }} />
          <Dim at={cue("telentang")} icon="alert" jp="✕ [仰向|あおむ]け・あごが[上|あ]がる" id={"telentang, dagu terangkat:\nair mudah mengalir ke tenggorokan"} size={46} style={{ padding: "76px 28px 78px" }} />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <SubHead jp="① [姿勢|しせい]" id="posisi" cue="Bila" />
        <Col top={410} gap={20}>
          <Dim at={cue("menyamping")} icon="body" jp="[座|すわ]れないとき：[側臥位|そくがい]" id="tidak bisa duduk: berbaring menyamping" size={44} />
          <Dim at={cue("petugas")} icon="pair" jp="[介助|かいじょ]するとき" id="saat petugas yang membersihkan mulutnya" size={42} />
        </Col>
        <SideLying on={side} />
        <Col top={1090}>
          <Dim at={cue(["sehat", "mengalir"])} icon="magnifier" jp="[水|みず]と[汚|よご]れは[下|した]のほおへ" id={"air dan kotoran ke pipi bawah,\nlebih mudah dikeluarkan"} size={42} style={{ padding: "22px 28px 24px" }} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scene 5: teeth ----------
const Ha: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="② [歯|は]みがき" id="menyikat gigi" />
      <Col top={410} gap={20}>
        <Dim at={cue("Lepas")} icon="denture" jp="[入|い]れ[歯|ば]を[外|はず]す（[部分入|ぶぶんい]れ[歯|ば]も）" id="lepas gigi palsu, termasuk yang sebagian" size={42} style={{ padding: "28px 28px 30px" }} />
        <Dim at={cue("sikat")} icon="toothbrush" jp="1、2[本|ほん]ずつみがく" id={"sikat satu atau dua gigi,\nsedikit demi sedikit, dengan lembut"} size={46} style={{ padding: "28px 28px 30px" }} />
        <Dim at={cue("Di")} icon="magnifier" jp="[麻痺側|まひそく]のほおの[内側|うちがわ]" id="bagian dalam pipi di sisi yang lumpuh" size={46} hl style={{ padding: "28px 28px 30px" }} />
        <Dim at={cue("tertinggal")} icon="alert" jp="[食|た]べ[物|もの]が[残|のこ]りやすい" id={"sisa makanan mudah tertinggal:\nperiksa baik-baik"} size={46} style={{ padding: "28px 28px 30px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 6a: sponge brush ----------
type TileProps = { at: number; icon: Icon15Kind; jp: string; id: string };
/** step tile: dimmed from the scene start, lit (orange outline) at its cue */
const FlowTile: React.FC<TileProps> = ({ at, icon, jp, id }) => {
  const { od } = useTone();
  const o = useLit(at);
  const on = o > 0.98;
  return (
    <div style={{ flex: 1, height: 300, borderRadius: 28, background: on ? CLAY_EMPH : CLAY_BG, boxShadow: RAISED_SM, outline: `${on ? 6 : 3}px solid ${O}`, outlineOffset: on ? -6 : -3, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, textAlign: "center", ...op(o) }}>
      <Icon15 kind={icon} size={80} />
      <div style={{ fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 28, fontWeight: 900, color: od, lineHeight: 1.2 }}>{id}</div>
    </div>
  );
};
const Sponji: React.FC = () => {
  const cue = useCue();
  const tiles: TileProps[] = [
    { at: cue("Basahi"), icon: "glass", jp: "ぬらす", id: "basahi" },
    { at: cue("peras"), icon: "spongeDrop", jp: "しぼる", id: "peras" },
    { at: cue("peras") + 18, icon: "mouth", jp: "[使|つか]う", id: "pakai" },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="③ スポンジブラシ" id="sikat spons" />
      <Col top={420}>
        <Dim at={cue()} icon="box" jp="ほお・[歯|は]ぐきに[使|つか]う" id="untuk pipi dan gusi" size={50} style={{ padding: "50px 28px 52px" }} />
      </Col>
      <div style={{ position: "absolute", left: L, top: 680, width: W, display: "flex", gap: 12 }}>
        {tiles.map((t, k) => (
          <FlowTile key={k} {...t} />
        ))}
      </div>
      <Col top={1020}>
        <Dim at={cue("Jangan")} icon="alert" jp="✕ [乾|かわ]いたまま・[水|みず]がたれる" id={"jangan dipakai kering,\njangan sampai menetes"} size={44} style={{ padding: "50px 28px 52px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 6b/6c: full denture, check ----------
const Ireba: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="④ [総入|そうい]れ[歯|ば]" id="gigi palsu penuh" />
      <Col top={410} gap={20}>
        <Dim at={cue("Pasang")} icon="denture" jp="[上|うえ]から[入|い]れる・[下|した]から[外|はず]す" id="pasang dari atas, lepas dari bawah" size={44} hl style={{ padding: "44px 28px 46px" }} />
        <Dim at={cue("Cuci")} icon="glass" jp="[外|はず]して[洗|あら]う" id="dicuci di luar mulut" size={48} style={{ padding: "44px 28px 46px" }} />
        <Dim at={cue("Malam")} icon="moon" jp="[夜|よる]は[水|みず]の[中|なか]に[保管|ほかん]" id="malam hari disimpan di dalam air" size={46} style={{ padding: "44px 28px 46px" }} />
        <Dim at={cue("Lihat")} icon="alert" jp="[傷|きず]・[出血|しゅっけつ]→[報告|ほうこく]" id="ada luka atau darah: laporkan" size={48} style={{ padding: "44px 28px 46px" }} />
      </Col>
    </AbsoluteFill>
  );
};

export const SPEC98: UnitSpec = {
  num: 98,
  part: 1,
  series: "[口腔|こうくう]ケア",
  seriesId: "Perawatan Mulut",
  stars: 2,
  dir: "v98",
  musicSec: 200,
  look: "clay",
  terms: ["koukuu", "kea", "goensei", "haien", "suponji", "burashi", "Masuda-san"],
  spelling: [
    [/^goengsei/, "goensei"],
    [/^haieng/, "haien"],
  ],
  keep: ["koukuu kea", "goensei haien", "suponji burashi", "Masuda-san"],
  cover: { jp: "うがいをしたから、\nもうきれい？", size: 70, id: "Sudah berkumur,\nberarti mulut sudah bersih?", icons: ["question"] },
  hookCue: "Sudah",
  title: { cue: "Temanya", jp: "[口腔|こうくう]ケア", id: "Perawatan mulut", icons: ["mouth"], size: 76, cardLead: 30 },
  scenes: [
    { id: "mokuteki", cue: "Tujuannya", spec: { kind: "custom", C: Mokuteki }, enter: "slide" },
    { id: "shisei", cue: "Pertama", spec: { kind: "custom", C: Shisei }, enter: "slide" },
    { id: "ha", cue: "Kedua", spec: { kind: "custom", C: Ha }, enter: "slide" },
    { id: "sponji", cue: "Ketiga", spec: { kind: "custom", C: Sponji }, enter: "slide" },
    { id: "ireba", cue: "Keempat", spec: { kind: "custom", C: Ireba }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    textIn: "right",
    rows: [
      { cue: "Dagu", jp: "あごを[引|ひ]く", id: "dagu ditarik", size: 50 },
      { cue: ["Dagu", "Gigi"], jp: "[入|い]れ[歯|ば]は[外|はず]す", id: "gigi palsu dilepas", size: 50 },
      { cue: "Berkumur", jp: "うがいだけでは[不十分|ふじゅうぶん]", id: "berkumur saja tidak cukup", size: 48, lead: 20 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: MASUDA,
    who: "[増田|ますだ]さん",
    lines: ["{[左片麻痺|ひだりかたまひ]}の[増田|ますだ]さんは、[食後|しょくご]に", "うがいをして「もうきれい」と[言|い]いました。"],
    ask: "[特|とく]にていねいに[確認|かくにん]するのは、どちらですか。",
    idLines: ["Tubuh [増田|ますだ]さん lumpuh di sisi kiri.", "Setelah makan, beliau berkumur, lalu berkata,", "“Mulut saya sudah bersih.”", "Bagian mana yang diperiksa lebih teliti?"],
    askCue: "Bagian",
    A: { jp: "[左|ひだり]のほおの[内側|うちがわ]。[本人|ほんにん]が[何|なに]も[感|かん]じなくても", id: "pipi kiri,\nwalaupun beliau tidak merasakan apa-apa", size: 34 },
    B: { jp: "[右|みぎ]のほおの[内側|うちがわ]。[右|みぎ]でかむから", id: "pipi kanan,\nkarena beliau mengunyah di sisi itu", size: 34 },
    bEnd: ["B", "itu"],
    size: 34,
    answer: { letter: "A", why: "[麻痺側|まひそく]の[左|ひだり]に[残|のこ]りやすい", whyId: "Lumpuh kiri: sisa makanan\nmudah tertinggal di pipi kiri" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video98 = withRtMin(makeUnitVideo(SPEC98));
export const calculateVideo98Metadata = makeMetadata(SPEC98);
