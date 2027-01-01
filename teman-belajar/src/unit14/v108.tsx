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
import { Col, Dim, Fader, L, SubHead, W, op, useLit, withRtMin } from "./kit";

// Video 108 · 医療保険の種類 (★, kuis A, jawaban di layar). DRAFT: cues from the script, timings from fakevo
// (check every cue against the real vo.json). Cards dimmed from the scene start, lit when named.
// Group 1: one big panel with three small cards; the premium row spans below them and lights all three.
// Scenes 5c/6a: no city-hall building, never "pegawai kantor kota" (quiz material).

const TANIGUCHI: ClayPersonProps = { role: "staff", sex: "m", hair: "short", hairColor: "#3E3530", shirt: "#A9B8C8", smile: 0.4 };

const Panel: React.FC<{ top: number; h: number; o?: number; children: React.ReactNode }> = ({ top, h, o = 1, children }) => (
  <div style={{ position: "absolute", left: L, top, width: W, height: h, borderRadius: 36, background: CLAY_BG, boxShadow: RAISED_SM, ...op(o) }}>{children}</div>
);

/** small dated note just above the subtitle box */
const Note: React.FC<{ at: number }> = ({ at }) => {
  const o = useLit(at);
  return (
    <div style={{ position: "absolute", left: L, top: 1282, width: W, textAlign: "center", fontSize: 28, fontWeight: 900, color: CLAY_MUTED, lineHeight: 1.5, ...op(o) }}>
      <Jp text="2027[年|ねん]1[月|がつ][現在|げんざい]" kanaColor={CLAY_MUTED} />
      <span style={{ marginLeft: 16 }}>per Januari 2027</span>
    </div>
  );
};

/** small card inside the group-1 panel */
const Mini: React.FC<{ o: number; icon: Icon15Kind; jp: string; id: string; size?: number }> = ({ o, icon, jp, id, size = 34 }) => {
  const { od } = useTone();
  return (
    <div style={{ flex: 1, height: 350, borderRadius: 28, background: CLAY_BG, boxShadow: RAISED_SM, outline: `3px solid ${O}`, outlineOffset: -3, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, padding: "0 8px 10px", boxSizing: "border-box", textAlign: "center", ...op(o) }}>
      <Icon15 kind={icon} size={80} />
      <div style={{ fontSize: size, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.25, whiteSpace: "pre-line" }}>{id}</div>
    </div>
  );
};

// ---------- scene 3: everybody is insured ----------
const Kaiho: React.FC = () => {
  const cue = useCue();
  const pad = { padding: "28px 28px 30px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[国民皆保険|こくみんかいほけん]" id="semua penduduk ikut asuransi" />
      <Col top={430} gap={20}>
        <Dim at={cue("semua")} icon="shield" jp="[全員|ぜんいん]が[加入|かにゅう]" id={"semua penduduk pada dasarnya ikut\nasuransi kesehatan umum"} size={48} hl style={pad} idLine={1.3} />
        <Dim at={cue("Orang")} icon="people" jp="[外国人|がいこくじん]もふつう[加入|かにゅう]" id={"orang asing yang bekerja di sini\numumnya juga ikut"} size={46} style={pad} idLine={1.3} />
        <Dim at={cue("Jenisnya")} icon="briefcase" jp="[仕事|しごと]と[年齢|ねんれい]で[決|き]まる" id="jenisnya ditentukan oleh pekerjaan dan umur" size={46} style={pad} idLine={1.3} />
        <Dim at={cue("Kelompok")} icon="medical" jp="[大|おお]きく3つ" id="kelompok besarnya ada tiga" size={48} style={pad} idLine={1.3} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 4 + 5a–5d: employee insurance ----------
const Hiyousha: React.FC = () => {
  const cue = useCue();
  const { od } = useTone();
  const all = useLit(cue("ketiganya"));
  const head = useLit(cue("Ini"));
  const m = [useLit(cue("Kyoukai")), useLit(cue(["menengah", "Kenpo"])), useLit(cue("Kyousai"))].map((x) => Math.max(x, all));
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="① [被用者保険|ひようしゃほけん]" id="asuransi untuk yang digaji" />
      <Panel top={420} h={850}>
        <div style={{ position: "absolute", left: 30, top: 24, right: 30, display: "flex", alignItems: "center", gap: 18, ...op(Math.max(head, all)) }}>
          <Icon15 kind="briefcase" size={80} />
          <div>
            <div style={{ fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
              <Jp text="[給料|きゅうりょう]をもらう[人|ひと]と[家族|かぞく]" kanaColor={INK} />
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.3, whiteSpace: "pre-line" }}>{"untuk orang yang digaji\ndan keluarga tanggungannya"}</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 24, right: 24, top: 200, display: "flex", gap: 14 }}>
          <Mini o={m[0]} icon="building" jp="[協会|きょうかい]けんぽ" id={"banyak dipakai\nperusahaan kecil\ndan menengah"} />
          <Mini o={m[1]} icon="people" jp="[健康保険組合|けんこうほけんくみあい]" id={"umumnya\nperusahaan besar"} size={32} />
          <Mini o={m[2]} icon="card" jp="[共済組合|きょうさいくみあい]" id={"pegawai negeri\ndan lainnya"} />
        </div>
        {/* premium row spanning the three cards */}
        <div style={{ position: "absolute", left: 24, right: 24, top: 574, height: 250, borderRadius: 28, background: all > 0.97 ? "#FFF3E2" : CLAY_BG, boxShadow: RAISED_SM, outline: `3px solid ${O}`, outlineOffset: -3, display: "flex", alignItems: "center", gap: 22, padding: "0 28px 8px", boxSizing: "border-box", ...op(all) }}>
          <Icon15 kind="coin" size={80} />
          <div>
            <div style={{ fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
              <Jp text="[保険料|ほけんりょう]は[職場|しょくば]と[分担|ぶんたん]" kanaColor={INK} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 900, color: od, lineHeight: 1.3, whiteSpace: "pre-line" }}>{"iuran dibagi dengan tempat kerja,\nberlaku untuk ketiganya"}</div>
          </div>
        </div>
      </Panel>
    </AbsoluteFill>
  );
};

// ---------- scene 6a: national health insurance ----------
const Kokuho: React.FC = () => {
  const cue = useCue();
  const pad = { padding: "44px 28px 46px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="② [国民健康保険|こくみんけんこうほけん]" id="untuk yang tidak masuk kelompok lain" />
      <Col top={430} gap={22}>
        <Dim at={cue("misalnya")} icon="adult" jp="[自営業|じえいぎょう]・[退職|たいしょく]した[人|ひと]" id={"pemilik usaha,\npensiunan di bawah usia 75 tahun"} size={46} style={pad} idLine={1.3} />
        <Dim at={cue("Pengelolanya")} icon="japan" jp="[都道府県|とどうふけん]と[市町村|しちょうそん]" id="dikelola prefektur dan kota" size={46} style={pad} idLine={1.3} />
        <Dim at={cue("Tiap")} icon="family" jp="[家族|かぞく]も[一人一人|ひとりひとり]が[加入者|かにゅうしゃ]" id={"tiap anggota keluarga\nmenjadi peserta"} size={42} hl style={pad} idLine={1.3} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 6b: 75 and over ----------
const Kouki: React.FC = () => {
  const cue = useCue();
  const { od } = useTone();
  const o = useLit(cue("usia"));
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="③ [後期高齢者医療制度|こうきこうれいしゃいりょうせいど]" id="asuransi kesehatan usia lanjut" size={58} />
      <Panel top={440} h={420} o={o}>
        <div style={{ position: "absolute", left: 40, right: 40, top: 60, display: "flex", height: 150, borderRadius: 24, overflow: "hidden" }}>
          <div style={{ flex: 3, background: "#EFE4D8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 900, color: CLAY_MUTED }}>①・②</div>
          <div style={{ flex: 2, background: O, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 56, fontWeight: 900, color: "#FFFFFF" }}>③</div>
        </div>
        <div style={{ position: "absolute", left: 40, top: 230, width: (W - 80) * 0.6, textAlign: "center", fontSize: 40, fontWeight: 900, color: CLAY_MUTED, lineHeight: 1.5 }}>
          <Jp text="〜74[歳|さい]" kanaColor={CLAY_MUTED} />
        </div>
        <div style={{ position: "absolute", left: 40 + (W - 80) * 0.6, top: 230, width: (W - 80) * 0.4, textAlign: "center", fontSize: 44, fontWeight: 900, color: od, lineHeight: 1.5 }}>
          <Jp text="75[歳|さい]〜" kanaColor={od} />
        </div>
      </Panel>
      <Col top={890} gap={0}>
        <Dim at={cue("usia")} icon="adult" jp="75[歳以上|さいいじょう]" id="usia 75 tahun ke atas" size={56} hl style={{ padding: "60px 28px 62px" }} idLine={1.3} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 7a–7b: paid at the counter, work injury ----------
const Madoguchi: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Satu")];
  const pad = { padding: "36px 28px 38px" };
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[窓口負担|まどぐちふたん]" id="bagian yang dibayar di loket" />
        <Col top={430} gap={20}>
          <Dim at={cue("Sampai")} icon="coin" jp="69[歳|さい]まで：3[割|わり]" id="sampai usia 69: 30%" size={52} style={pad} idLine={1.3} />
          <Dim at={cue(["persen", "Usia"])} icon="adult" jp="70〜74[歳|さい]：[原則|げんそく]2[割|わり]" id="usia 70–74: umumnya 20%" size={50} style={pad} idLine={1.3} />
          <Dim at={cue("Anak")} icon="family" jp="[小学校|しょうがっこう]に[入|はい]る[前|まえ]：2[割|わり]" id="sebelum masuk SD: 20%" size={46} style={pad} idLine={1.3} />
        </Col>
        <Note at={cue("Sampai")} />
      </Fader>
      <Fader from={b[1]}>
        <SubHead jp="[労災保険|ろうさいほけん]" id="asuransi kecelakaan kerja" cue="Satu" />
        <Col top={450} gap={28}>
          <Dim at={cue("Cedera")} icon="alert" jp="[仕事中|しごとちゅう]・[通勤中|つうきんちゅう]のけが" id={"cedera karena pekerjaan\natau di perjalanan kerja"} size={46} style={{ padding: "96px 28px 98px" }} idLine={1.3} />
          <Dim at={cue("rousai")} icon="shield" jp="→[労災保険|ろうさいほけん]" id="bukan asuransi kesehatan" size={52} hl style={{ padding: "96px 28px 98px" }} idLine={1.3} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC108: UnitSpec = {
  num: 108,
  part: 1,
  series: "[医療保険|いりょうほけん]",
  seriesId: "Asuransi Kesehatan",
  stars: 1,
  dir: "v108",
  musicSec: 200,
  look: "clay",
  terms: ["iryou", "hoken", "shurui", "kokumin", "hiyousha", "Kyoukai", "Kenpo", "kumiai", "Kyousai", "kenkou", "kouki", "koureisha", "seido", "rousai", "Taniguchi-san"],
  spelling: [
    [/^hokeng/, "hoken"],
    [/^kokuming/, "kokumin"],
    [/^Kokuming/, "Kokumin"],
    [/^[Kk]empo/, "Kenpo"],
  ],
  merge: [],
  keep: ["iryou hoken no shurui", "kokumin kai hoken", "hiyousha hoken", "Kyoukai Kenpo", "Kenpo kumiai", "Kyousai kumiai", "kokumin kenkou hoken", "Kokumin kenkou hoken", "kouki koureisha iryou seido", "rousai hoken", "Taniguchi-san"],
  cover: { jp: "[同|おな]じ[病院|びょういん]、\n[違|ちが]う[保険|ほけん]？", size: 74, id: "Tempat berobatnya sama,\nkenapa asuransinya berbeda?", icons: ["question"] },
  hookCue: "Dua",
  title: { cue: "Temanya", jp: "[医療保険|いりょうほけん]の[種類|しゅるい]", id: "Jenis asuransi kesehatan", icons: ["medical"], size: 62, cardLead: 30 },
  scenes: [
    { id: "kaiho", cue: "Di", spec: { kind: "custom", C: Kaiho }, enter: "slide" },
    { id: "hiyousha", cue: "Satu", spec: { kind: "custom", C: Hiyousha }, enter: "slide" },
    { id: "kokuho", cue: "Dua", spec: { kind: "custom", C: Kokuho }, enter: "slide" },
    { id: "kouki", cue: "Tiga", spec: { kind: "custom", C: Kouki }, enter: "slide" },
    { id: "madoguchi", cue: "Lalu", spec: { kind: "custom", C: Madoguchi }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    textIn: "right",
    rows: [{ cue: "Lihat", jp: "[仕事|しごと]と[年齢|ねんれい]で[決|き]まる", id: "ditentukan oleh pekerjaan dan umur", size: 58 }],
  },
  quiz: {
    cue: "Sekarang",
    person: TANIGUCHI,
    who: "[谷口|たにぐち]さん",
    lines: ["[谷口|たにぐち]さんは40[歳|さい]で、", "[市役所|しやくしょ]の[正職員|せいしょくいん]です。"],
    ask: "[医療保険|いりょうほけん]はどれですか。",
    idLines: ["[谷口|たにぐち]さん berusia 40 tahun,", "pegawai tetap di kantor kota.", "Asuransi kesehatannya yang mana?"],
    askCue: "Asuransi",
    A: { jp: "[共済組合|きょうさいくみあい]。[公務員|こうむいん]だから", id: "karena beliau pegawai negeri", size: 34 },
    B: { jp: "[国民健康保険|こくみんけんこうほけん]。[市|し]が[運営|うんえい]するから", id: "karena kota yang mengelolanya", size: 34 },
    bEnd: ["B", "mengelolanya"],
    size: 34,
    answer: { letter: "A", why: "[公務員|こうむいん]→[共済組合|きょうさいくみあい]", whyId: "Yang dilihat status pekerjaannya,\nbukan pengelolanya" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video108 = withRtMin(makeUnitVideo(SPEC108));
export const calculateVideo108Metadata = makeMetadata(SPEC108);
