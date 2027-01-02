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

// Video 109 · 後期高齢者医療制度と高額療養費 (★, kuis B, jawaban di layar). DRAFT: cues from the script,
// timings from fakevo (check every cue against the real vo.json). Cards dimmed from the scene start, lit when named.
// Funding bar 5:4:1 (dark orange, orange, grey). Calendar: ONE page, no month name (quiz material).
// Dates carry their number inside the furigana: [1日|ついたち], [20日|はつか], [10日|とおか]. No yen amounts on screen.

const MURATA: ClayPersonProps = { role: "elder", sex: "m", hair: "short", hairColor: "#D9D5D0", glasses: true, shirt: "#B9A88F", smile: 0.3 };
const OD = "#C2410C";
const GREY = "#BDB0A5";

const Panel: React.FC<{ top: number; h: number; o?: number; children: React.ReactNode }> = ({ top, h, o = 1, children }) => (
  <div style={{ position: "absolute", left: L, top, width: W, height: h, borderRadius: 36, background: CLAY_BG, boxShadow: RAISED_SM, overflow: "hidden", ...op(o) }}>{children}</div>
);

const Note: React.FC<{ at: number }> = ({ at }) => {
  const o = useLit(at);
  return (
    <div style={{ position: "absolute", left: L, top: 1282, width: W, textAlign: "center", fontSize: 28, fontWeight: 900, color: CLAY_MUTED, lineHeight: 1.5, ...op(o) }}>
      <Jp text="2027[年|ねん]1[月|がつ][現在|げんざい]" kanaColor={CLAY_MUTED} />
      <span style={{ marginLeft: 16 }}>per Januari 2027</span>
    </div>
  );
};

// ---------- scenes 3a–3c ----------
const Kouki: React.FC = () => {
  const cue = useCue();
  const pad = { padding: "28px 28px 30px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="① [後期高齢者医療制度|こうきこうれいしゃいりょうせいど]" id="asuransi kesehatan usia 75+" size={58} />
      <Col top={430} gap={18}>
        <Dim at={cue("Pesertanya")} icon="adult" jp="75[歳以上|さいいじょう]" id="usia 75 tahun ke atas" size={52} hl style={pad} idLine={1.3} />
        <Dim at={cue("Usia")} icon="card" jp="65〜74[歳|さい]・[一定|いってい]の[障害|しょうがい]" id={"usia 65–74 dengan disabilitas tertentu:\nbisa ikut bila diakui"} size={42} style={pad} idLine={1.3} />
        <Dim at={cue("Di")} icon="adult" jp="[働|はたら]いていても[移|うつ]る" id={"pindah ke sini,\nwalaupun masih bekerja"} size={46} style={pad} idLine={1.3} />
        <Dim at={cue("Pengelolanya")} icon="cityHall" jp="[広域連合|こういきれんごう]" id={"gabungan semua kota\ndi satu prefektur"} size={50} style={pad} idLine={1.3} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 4: funding 5:4:1 ----------
type Part = { jp: string; id: string; c: string; cue: string | string[]; flex: number; share: string };
const Legend: React.FC<{ p: Part; o: number }> = ({ p, o }) => {
  const { od } = useTone();
  return (
    <div style={{ width: W, borderRadius: 30, background: CLAY_BG, boxShadow: RAISED_SM, outline: `3px solid ${O}`, outlineOffset: -3, display: "flex", alignItems: "center", gap: 22, padding: "26px 28px 28px", boxSizing: "border-box", ...op(o) }}>
      <div style={{ width: 70, height: 70, borderRadius: 20, background: p.c, flexShrink: 0, boxShadow: "inset -3px -4px 8px rgba(120,80,50,0.2)" }} />
      <div>
        <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text={`${p.jp}　${p.share}`} kanaColor={INK} />
        </div>
        <div style={{ fontSize: 28, fontWeight: 900, color: od, lineHeight: 1.3 }}>{p.id}</div>
      </div>
    </div>
  );
};
const Dana: React.FC = () => {
  const cue = useCue();
  const parts: Part[] = [
    { jp: "[公費|こうひ]", share: "[約|やく]5[割|わり]", id: "dana pajak, sekitar 50%", c: OD, cue: "pajak", flex: 5 },
    { jp: "[後期高齢者支援金|こうきこうれいしゃしえんきん]", share: "[約|やく]4[割|わり]", id: "iuran generasi muda, sekitar 40%", c: O, cue: "generasi", flex: 4 },
    { jp: "[高齢者|こうれいしゃ]の[保険料|ほけんりょう]", share: "[約|やく]1[割|わり]", id: "iuran lansia, sekitar 10%", c: GREY, cue: ["generasi", "lansia"], flex: 1 },
  ];
  const lit = parts.map((p) => useLit(cue(p.cue)));
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[財源|ざいげん]" id="di luar bayar di loket: tiga sumber dana" />
      <Panel top={420} h={200}>
        <div style={{ position: "absolute", left: 30, right: 30, top: 45, height: 110, display: "flex", gap: 6 }}>
          {parts.map((p, i) => (
            <div key={i} style={{ flex: p.flex, borderRadius: 20, background: p.c, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 54, fontWeight: 900, color: "#FFFFFF", ...op(lit[i]) }}>
              {p.flex}
            </div>
          ))}
        </div>
      </Panel>
      <Col top={650} gap={18}>
        {parts.map((p, i) => (
          <Legend key={i} p={p} o={lit[i]} />
        ))}
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 5: paid at the counter ----------
const Madoguchi: React.FC = () => {
  const cue = useCue();
  const big = { padding: "104px 28px 106px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[窓口負担|まどぐちふたん]" id="bayar di loket (usia 75 ke atas)" />
      <Col top={440} gap={28}>
        <Dim at={cue("sepuluh")} icon="coin" jp="[原則|げんそく]1[割|わり]" id="umumnya 10%" size={60} hl style={big} idLine={1.3} />
        <Dim at={cue("Bila")} icon="coin" jp="[所得|しょとく]により2[割|わり]・3[割|わり]" id={"penghasilan lebih tinggi:\n20% atau 30%"} size={50} style={big} idLine={1.3} />
      </Col>
      <Note at={cue("sepuluh")} />
    </AbsoluteFill>
  );
};

// ---------- one calendar page, no month name ----------
const Calendar: React.FC<{ top: number; o: number }> = ({ top, o }) => {
  const { od } = useTone();
  const start = 3;
  const days = 31;
  const cell = 54;
  const gx = (W - cell * 7) / 2;
  const rows = Math.ceil((start + days) / 7);
  const last = start + days - 1;
  return (
    <Panel top={top} h={rows * cell + 44} o={o}>
      {Array.from({ length: days }).map((_, d) => {
        const k = start + d;
        const x = gx + (k % 7) * cell;
        const y = 22 + Math.floor(k / 7) * cell;
        const edge = d === 0 || d === days - 1;
        return (
          <div key={d} style={{ position: "absolute", left: x + 4, top: y + 4, width: cell - 8, height: cell - 8, borderRadius: 14, background: edge ? O : "#FBE3CC", color: edge ? "#FFFFFF" : INK, fontSize: 26, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {d + 1}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 18, top: 22 + Math.floor(start / 7) * cell - 14, fontSize: 32, fontWeight: 900, color: od, lineHeight: 1.5 }}>
        <Jp text="[1日|ついたち]" kanaColor={od} />
      </div>
      <div style={{ position: "absolute", right: 18, top: 22 + Math.floor(last / 7) * cell - 14, fontSize: 32, fontWeight: 900, color: od, lineHeight: 1.5 }}>
        <Jp text="[月末|げつまつ]" kanaColor={od} />
      </div>
    </Panel>
  );
};

// ---------- scenes 6a–6c: high-cost medical expense ----------
const Kougaku: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Dengan")];
  const sm = { padding: "20px 28px 22px" };
  const big = { padding: "104px 28px 106px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="② [高額療養費|こうがくりょうようひ]" id="batas biaya berobat, untuk semua umur" />
      <Fader from={b[0]} to={b[1]} first>
        <Calendar top={420} o={useLit(cue("tanggal"))} />
        <Col top={766} gap={12}>
          <Dim at={cue("melewati")} icon="refund" jp="[上限|じょうげん]を[超|こ]えた[分|ぶん]は[戻|もど]る" id={"lewat batas: kelebihannya kembali,\nbiasanya setelah mengajukan"} size={38} style={sm} idLine={1.3} />
          <Dim at={cue("Batas")} icon="adult" jp="[上限|じょうげん]は[年齢|ねんれい]と[所得|しょとく]で[違|ちが]う" id="batasnya menurut umur dan penghasilan" size={38} style={sm} idLine={1.3} />
          <Dim at={cue("tanggal")} icon="calendar" jp="[月|つき]の[上限|じょうげん]：[1日|ついたち]から[月末|げつまつ]まで" id={"batas bulanan:\ntanggal 1 sampai akhir bulan"} size={36} hl style={sm} idLine={1.3} />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <Col top={450} gap={28}>
          <Dim at={cue("maina")} icon="card" jp="マイナ[保険証|ほけんしょう]" id="bayar sampai batasnya saja" size={54} hl style={big} idLine={1.3} />
          <Dim at={cue("Tetapi")} icon="contractNo" jp="[食事代|しょくじだい]・[差額|さがく]ベッド[代|だい]は[対象外|たいしょうがい]" id={"biaya makan dan tambahan kamar khusus\ntidak termasuk"} size={38} style={big} idLine={1.3} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC109: UnitSpec = {
  num: 109,
  part: 2,
  series: "[医療保険|いりょうほけん]",
  seriesId: "Asuransi Kesehatan",
  stars: 1,
  dir: "v109",
  musicSec: 200,
  look: "clay",
  terms: ["kouki", "koureisha", "iryou", "seido", "kougaku", "ryouyouhi", "kouiki", "rengou", "maina", "hokenshou", "Murata-san"],
  spelling: [],
  merge: [["dua ribu dua puluh tujuh", "2027"]],
  keep: ["kouki koureisha iryou seido", "kougaku ryouyouhi", "kouiki rengou", "maina hokenshou", "Murata-san"],
  cover: { jp: "[大|おお]きな[手術|しゅじゅつ]、\n[全部|ぜんぶ]\u2005[自分|じぶん]で[払|はら]う？", size: 70, id: "Biaya operasinya besar:\ndibayar sendiri semuanya?", icons: ["question"] },
  hookCue: "Operasi",
  title: { cue: "Temanya", jp: "[後期高齢者医療制度|こうきこうれいしゃいりょうせいど]と\n[高額療養費|こうがくりょうようひ]", id: "Asuransi kesehatan usia 75+\n& batas biaya berobat", icons: ["medical"], size: 50, cardLead: 30 },
  scenes: [
    { id: "kouki", cue: "Pertama", spec: { kind: "custom", C: Kouki }, enter: "slide" },
    { id: "dana", cue: "luar", spec: { kind: "custom", C: Dana }, enter: "slide" },
    { id: "madoguchi", cue: ["sepuluh", "Di"], spec: { kind: "custom", C: Madoguchi }, enter: "slide" },
    { id: "kougaku", cue: "Kedua", spec: { kind: "custom", C: Kougaku }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    textIn: "right",
    rows: [
      { cue: "Usia", jp: "75[歳|さい]から[別|べつ]の[制度|せいど]", id: "usia 75: asuransinya tersendiri", size: 56 },
      { cue: ["Usia", "Biaya"], jp: "[医療費|いりょうひ]には[上限|じょうげん]", id: "biaya berobat ada batasnya", size: 58, lead: 20 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: MURATA,
    who: "[村田|むらた]さん",
    lines: ["[村田|むらた]さんは、1[月|がつ][20日|はつか]から", "2[月|がつ][10日|とおか]まで[入院|にゅういん]しました。"],
    ask: "[高額療養費|こうがくりょうようひ]はどう[計算|けいさん]しますか。",
    idLines: ["[村田|むらた]さん dirawat di rumah sakit", "dari 20 Januari sampai 10 Februari.", "Bagaimana batas biayanya dihitung?"],
    askCue: "Bagaimana",
    A: { jp: "[合|あ]わせて[計算|けいさん]。[入院|にゅういん]は1[回|かい]だから", id: "digabung, karena rawat inapnya satu kali", size: 34 },
    B: { jp: "[分|わ]けて[計算|けいさん]。[月|つき]が[違|ちが]うから", id: "dipisah, karena bulannya berbeda", size: 34 },
    bEnd: ["B", "berbeda"],
    size: 34,
    answer: { letter: "B", why: "[月|つき]の[上限|じょうげん]は[別々|べつべつ]に[計算|けいさん]", whyId: "Batas bulanan dihitung per bulan,\nbukan per rawat inap" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video109 = withRtMin(makeUnitVideo(SPEC109));
export const calculateVideo109Metadata = makeMetadata(SPEC109);
