import React from "react";
import { AbsoluteFill } from "remotion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { CLAY_BG, CLAY_MUTED, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { Col, Dim, L, SubHead, W, op, useLit, withRtMin } from "./kit";

// Video 110 · 年金保険 (★, kuis A, jawaban di layar). DRAFT: cues from the script, timings from fakevo
// (check every cue against the real vo.json). Cards dimmed from the scene start, lit when named.
// THREE-storey house: 1F wide, 2F narrower, 3F narrowest, no gaps, lit bottom-up; 1F/2F orange (public pension),
// 3F grey with a dashed outline (not public, not everybody). Group 3 joined by a line to group 2 only;
// no shop-owner couple drawn (quiz material).

const UENO: ClayPersonProps = { role: "staff", sex: "f", hair: "bob", hairColor: "#4A3A30", shirt: "#C9B8A6", smile: 0.4 };
const OD = "#C2410C";
const GREY = "#BDB0A5";

// ---------- scenes 3a–3c: three-storey house ----------
const House: React.FC<{ top: number; lit: number[] }> = ({ top, lit }) => {
  const h = 380;
  const fh = 100;
  const base = h - 24;
  const floors = [
    { w: W - 80, jp: "1[階|かい]：[国民年金|こくみんねんきん]", c: O, txt: "#FFFFFF" },
    { w: W - 260, jp: "2[階|かい]：[厚生年金|こうせいねんきん]", c: OD, txt: "#FFFFFF" },
    { w: W - 400, jp: "3[階|がい]：[企業年金|きぎょうねんきん]など", c: "#E9E1D8", txt: CLAY_MUTED },
  ];
  return (
    <div style={{ position: "absolute", left: L, top, width: W, height: h, borderRadius: 36, background: CLAY_BG, boxShadow: RAISED_SM }}>
      {floors.map((f, i) => {
        const y = base - (i + 1) * fh;
        const third = i === 2;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (W - f.w) / 2,
              top: y,
              width: f.w,
              height: fh,
              boxSizing: "border-box",
              borderRadius: i === 0 ? "0 0 18px 18px" : third ? "18px 18px 0 0" : 0,
              background: f.c,
              border: third ? `4px dashed ${GREY}` : "none",
              borderBottom: third ? "none" : undefined,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 38,
              fontWeight: 900,
              color: f.txt,
              lineHeight: 1.5,
              ...op(lit[i]),
            }}
          >
            <span>
              <Jp text={f.jp} kanaColor={f.txt} />
            </span>
          </div>
        );
      })}
    </div>
  );
};

const Rumah: React.FC = () => {
  const cue = useCue();
  const lit = [useLit(cue("kokumin")), useLit(cue("kousei")), useLit(cue("tambahan"))];
  const sm = { padding: "18px 28px 20px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[年金|ねんきん]は3[階建|がいだ]て" id="seperti rumah tiga lantai" />
      <House top={420} lit={lit} />
      <Col top={820} gap={12}>
        <Dim at={cue("kokumin")} icon="house" jp="[国民年金|こくみんねんきん]" id={"usia 20–59 yang tinggal di Jepang,\npada dasarnya semua ikut"} size={40} style={sm} idLine={1.3} idSize={26} />
        <Dim at={cue("kousei")} icon="building" jp="[厚生年金|こうせいねんきん]" id="pegawai perusahaan, pegawai negeri" size={40} style={sm} idLine={1.3} idSize={26} />
        <Dim at={cue("tambahan")} icon="coin" jp="[企業年金|きぎょうねんきん]など" id="pensiun tambahan, misalnya dari perusahaan" size={40} style={sm} idLine={1.3} idSize={26} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 4a–4c: three groups ----------
const GolCard: React.FC<{ o: number; icon: Icon15Kind; n: number; who: string; whoJp?: string; jp: string; id: string; w: number }> = ({ o, icon, n, who, whoJp, jp, id, w }) => {
  const { od } = useTone();
  return (
    <div style={{ width: w, height: 256, borderRadius: 32, background: CLAY_BG, boxShadow: RAISED_SM, outline: `3px solid ${O}`, outlineOffset: -3, display: "flex", alignItems: "center", gap: 18, padding: "0 22px", boxSizing: "border-box", ...op(o) }}>
      <Icon15 kind={icon} size={80} />
      <div style={{ width: 280, flexShrink: 0, display: "flex", flexDirection: "column", paddingBottom: 6 }}>
        <div style={{ fontSize: 50, fontWeight: 900, color: O, lineHeight: 1.45 }}>
          <Jp text={`[第|だい]${n}[号|ごう]`} kanaColor={od} />
        </div>
        <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.25, whiteSpace: "pre-line" }}>{who}</div>
        {whoJp && (
          <div style={{ fontSize: 32, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
            <Jp text={whoJp} kanaColor={INK} />
          </div>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", paddingBottom: 6 }}>
        <div style={{ fontSize: 32, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text={jp} kanaColor={INK} />
        </div>
        <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.25, whiteSpace: "pre-line" }}>{id}</div>
      </div>
    </div>
  );
};

const Golongan: React.FC = () => {
  const cue = useCue();
  const o = [useLit(cue("ichigou")), useLit(cue("nigou")), useLit(cue("sangou"))];
  const cw = W - 80;
  const top = 430;
  const hh = 256;
  const gap = 20;
  const mid = (i: number) => top + i * (hh + gap) + hh / 2;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[加入者|かにゅうしゃ]の[種類|しゅるい]" id="pesertanya tiga golongan" />
      <div style={{ position: "absolute", left: L, top, display: "flex", flexDirection: "column", gap }}>
        <GolCard o={o[0]} icon="coin" n={1} who={"pemilik usaha,\nmahasiswa,\ndan lainnya"} jp="[自分|じぶん]で[払|はら]う" id={"iurannya\ndibayar sendiri"} w={cw} />
        <GolCard o={o[1]} icon="briefcase" n={2} who="peserta" whoJp="[厚生年金|こうせいねんきん]" jp="[職場|しょくば]と[半分|はんぶん]ずつ" id={"iurannya dibagi dua\ndengan tempat kerja"} w={cw} />
        <GolCard o={o[2]} icon="family" n={3} who={"suami atau istri\nyang ditanggung\ngolongan 2"} jp="[自分|じぶん]では[払|はら]わない" id={"tidak membayar\niuran sendiri"} w={cw} />
      </div>
      {/* connector: group 3 -> group 2 only */}
      <svg width={80} height={1920} style={{ position: "absolute", left: L + cw, top: 0, ...op(o[2]) }}>
        <path d={`M2 ${mid(2)} L46 ${mid(2)} L46 ${mid(1)} L2 ${mid(1)}`} stroke={OD} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={6} cy={mid(1)} r={9} fill={OD} />
        <circle cx={6} cy={mid(2)} r={9} fill={OD} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- scenes 5a–5c: three benefits ----------
const Detail: React.FC<{ jp: string; id: string }> = ({ jp, id }) => {
  const { od } = useTone();
  return (
    <div style={{ flex: 1, borderRadius: 22, background: "#FBF3EA", padding: "8px 14px 12px", boxSizing: "border-box" }}>
      <div style={{ fontSize: 30, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.25, whiteSpace: "pre-line" }}>{id}</div>
    </div>
  );
};
const BenCard: React.FC<{ at: number; icon: Icon15Kind; jp: string; id: string; details?: { jp: string; id: string }[] }> = ({ at, icon, jp, id, details }) => {
  const { od } = useTone();
  const o = useLit(at);
  return (
    <div style={{ width: W, borderRadius: 32, background: CLAY_BG, boxShadow: RAISED_SM, outline: `3px solid ${O}`, outlineOffset: -3, padding: "20px 24px 22px", boxSizing: "border-box", ...op(o) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Icon15 kind={icon} size={80} />
        <div>
          <div style={{ fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
            <Jp text={jp} kanaColor={INK} />
          </div>
          <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.3 }}>{id}</div>
        </div>
      </div>
      {details && (
        <div style={{ display: "flex", gap: 12, marginTop: 14 }}>
          {details.map((d, i) => (
            <Detail key={i} {...d} />
          ))}
        </div>
      )}
    </div>
  );
};

const Manfaat: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[給付|きゅうふ]の[種類|しゅるい]" id="manfaatnya juga ada tiga" />
      <Col top={430} gap={18}>
        <BenCard
          at={cue("Rourei")}
          icon="adult"
          jp="[老齢年金|ろうれいねんきん]"
          id="untuk hari tua"
          details={[
            { jp: "[原則|げんそく]65[歳|さい]から", id: "umumnya mulai usia 65" },
            { jp: "10[年以上|ねんいじょう]の[加入|かにゅう]", id: "minimal 10 tahun, termasuk\nmasa pembebasan iuran" },
          ]}
        />
        <BenCard
          at={cue("Shougai")}
          icon="wheelchair"
          jp="[障害年金|しょうがいねんきん]"
          id="untuk disabilitas"
          details={[
            { jp: "[基礎|きそ]：1[級|きゅう]・2[級|きゅう]", id: "dari lantai satu:\ntingkat 1 dan 2" },
            { jp: "[厚生|こうせい]：3[級|きゅう]もある", id: "dari lantai dua:\nada juga tingkat 3" },
          ]}
        />
        <BenCard at={cue("Izoku")} icon="people" jp="[遺族年金|いぞくねんきん]" id="untuk keluarga yang ditinggalkan" />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 6: exemption ----------
const Menjo: React.FC = () => {
  const cue = useCue();
  const big = { padding: "112px 28px 114px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[保険料|ほけんりょう]が[払|はら]えないとき" id="bila iuran terasa berat" />
      <Col top={450} gap={28}>
        <Dim at={cue("jangan")} icon="alert" jp="[払|はら]わないままにしない" id="jangan dibiarkan" size={50} style={big} idLine={1.3} />
        <Dim at={cue("Ajukan")} icon="cityHall" jp="[第|だい]1[号|ごう]：[免除|めんじょ]・[猶予|ゆうよ]の[申請|しんせい]" id={"golongan 1: ajukan pembebasan\natau penundaan ke kantor kota"} size={42} hl style={big} idLine={1.3} />
      </Col>
    </AbsoluteFill>
  );
};

export const SPEC110: UnitSpec = {
  num: 110,
  part: 1,
  series: "[年金保険|ねんきんほけん]",
  seriesId: "Asuransi Pensiun",
  stars: 1,
  dir: "v110",
  musicSec: 200,
  look: "clay",
  terms: ["nenkin", "hoken", "kokumin", "kousei", "kigyou", "ichigou", "nigou", "sangou", "Rourei", "Shougai", "Izoku", "Ueno-san"],
  spelling: [
    [/^nenking/, "nenkin"],
    [/^hokeng/, "hoken"],
    [/^kokuming/, "kokumin"],
    [/^sanggou/, "sangou"],
  ],
  merge: [],
  keep: ["nenkin hoken", "kokumin nenkin", "kousei nenkin", "kigyou nenkin", "Dai ichigou", "Dai nigou", "Dai sangou", "dai nigou", "dai ichigou", "Rourei nenkin", "Shougai nenkin", "Izoku nenkin", "Ueno-san"],
  cover: { jp: "[年金|ねんきん]は[高齢者|こうれいしゃ]だけ？", size: 74, id: "Uang pensiun\nhanya untuk hari tua?", icons: ["question"] },
  hookCue: "Uang",
  title: { cue: "Temanya", jp: "[年金保険|ねんきんほけん]", id: "Asuransi pensiun", icons: ["calendar"], size: 70, cardLead: 30 },
  scenes: [
    { id: "rumah", cue: "Bentuknya", spec: { kind: "custom", C: Rumah }, enter: "slide" },
    { id: "golongan", cue: "Pesertanya", spec: { kind: "custom", C: Golongan }, enter: "slide" },
    { id: "manfaat", cue: "Manfaatnya", spec: { kind: "custom", C: Manfaat }, enter: "slide" },
    { id: "menjo", cue: "Bila", spec: { kind: "custom", C: Menjo }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    textIn: "right",
    rows: [
      { cue: "Pesertanya", jp: "[加入者|かにゅうしゃ]は3[種類|しゅるい]", id: "pesertanya tiga golongan", size: 58 },
      { cue: "manfaatnya", jp: "[給付|きゅうふ]も3[種類|しゅるい]", id: "manfaatnya tiga jenis", size: 58, lead: 15 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: UENO,
    who: "[上野|うえの]さん",
    lines: ["[上野|うえの]さんは40[歳|さい]で、[働|はたら]いていません。", "[夫|おっと]は[自分|じぶん]の[店|みせ]を[持|も]ち、", "[国民年金|こくみんねんきん]だけに[入|はい]っています。"],
    ask: "[上野|うえの]さんはどれですか。",
    idLines: ["[上野|うえの]さん berusia 40 tahun dan tidak bekerja.", "Suaminya punya toko sendiri,", "dan hanya ikut [国民年金|こくみんねんきん].", "[上野|うえの]さん termasuk golongan mana?"],
    askCue: "termasuk",
    A: { jp: "[第|だい]1[号|ごう]。[夫|おっと]が[国民年金|こくみんねんきん]だけだから", id: "karena suaminya hanya ikut [国民年金|こくみんねんきん]", size: 34 },
    B: { jp: "[第|だい]3[号|ごう]。[夫|おっと]に[養|やしな]われているから", id: "karena ditanggung oleh suaminya", size: 34 },
    bEnd: ["B", "suaminya"],
    size: 34,
    answer: { letter: "A", why: "[第|だい]3[号|ごう]は[第|だい]2[号|ごう]の[配偶者|はいぐうしゃ]だけ", whyId: "Golongan 3 hanya untuk\npasangan peserta golongan 2" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video110 = withRtMin(makeUnitVideo(SPEC110));
export const calculateVideo110Metadata = makeMetadata(SPEC110);
