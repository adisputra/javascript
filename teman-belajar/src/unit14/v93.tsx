import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { OrganImg } from "../components/materi/OrganImg";
import { Jp } from "../components/Furigana";
import { Col, Dim, L, Lbl, SubHead, TileRow, W, op, withRtMin } from "./kit";

// Video 93 · 喀痰吸引① 医療的ケアの基本 (★★, kuis B, jawaban di layar). For exam study, not a practice guide.
// Organ image only in the "batas" scene: Servier head section (public/organ/head_sagittal.png + hl/head_sagittal_pharynx.png),
// natural colours; our own dashed limit line + label in front of the pharynx. Credit on the closing card.

/** quiz: 菅原さん, staff (no uniform details) */
const SUGAWARA: ClayPersonProps = { role: "staff", sex: "f", hair: "bob", hairColor: "#3A2A21", shirt: "#B7C7B0", smile: 0.4 };

/** frame → which of the cues has passed (for tiles lighting up one by one) */
const usePassed = (cues: number[]) => {
  const frame = useCurrentFrame();
  return cues.map((c, i) => (frame >= c - 4 ? i : -1)).filter((i) => i >= 0);
};

// ---------- scene: study note + two kinds ----------
const Catatan: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[学習用|がくしゅうよう]" id="untuk belajar ujian" />
      <Col top={430} gap={30}>
        <Dim at={cue()} icon="doc" jp="[試験|しけん]のための[知識|ちしき]" id={"video ini untuk belajar ujian,\nbukan panduan praktik"} size={50} style={{ padding: "90px 28px 92px" }} />
        <Dim at={cue("Ada")} icon="medical" jp="[行為|こうい]は2[種類|しゅるい]" id="ada dua jenis tindakan" size={52} hl style={{ padding: "90px 28px 92px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene: suction ----------
const Kyuuin: React.FC = () => {
  const cue = useCue();
  const { od } = useTone();
  const active = usePassed([cue("mulut"), cue("hidung"), cue("kikan")]);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="① [喀痰吸引|かくたんきゅういん]" id="menyedot dahak" />
      <div style={{ position: "absolute", left: L, top: 357, width: W, textAlign: "center", fontSize: 34, fontWeight: 900, color: od, lineHeight: 1.5 }}>
        <Jp text="3か[所|しょ]" kanaColor={od} />
      </div>
      <TileRow
        top={440}
        height={300}
        jpSize={32}
        active={active}
        items={[
          { icon: "mouth", jp: "[口腔内|こうくうない]", id: "di dalam mulut" },
          { icon: "nose", jp: "[鼻腔内|びくうない]", id: "di dalam hidung" },
          { icon: "neck", jp: "[気管|きかん]カニューレ\n[内部|ないぶ]", id: "di selang leher" },
        ]}
      />
      <Col top={790}>
        <Dim at={cue("yaitu")} icon="neck" jp="[気管|きかん]カニューレ" id={"selang di leher\nyang dipasang untuk jalan napas"} size={48} hl style={{ padding: "60px 28px 62px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene: tube feeding ----------
const Keikan: React.FC = () => {
  const cue = useCue();
  const active = usePassed([cue("perut"), cue("hidung")]);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="② [経管栄養|けいかんえいよう]" id="memberi nutrisi lewat selang" />
      <TileRow
        top={440}
        height={400}
        jpSize={40}
        active={active}
        items={[
          { icon: "belly", jp: "[胃|い]ろう・[腸|ちょう]ろう", id: "lewat lubang kecil di perut" },
          { icon: "nose", jp: "[経鼻経管栄養|けいびけいかんえいよう]", id: "lewat hidung" },
        ]}
      />
    </AbsoluteFill>
  );
};

// ---------- scene: medical act ----------
const Ikoui: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[医行為|いこうい]" id="tindakan medis" />
      <Col top={420} gap={24}>
        <Dim at={cue("salah")} icon="alert" jp="[間違|まちが]えると[危険|きけん]" id="bila salah, akibatnya bisa berbahaya" size={50} style={{ padding: "50px 28px 52px" }} />
        <Dim at={cue("tidak")} icon="alert" jp="[誰|だれ]でもできるわけではない" id="tidak semua petugas boleh" size={48} hl style={{ padding: "50px 28px 52px" }} />
        <Dim at={cue("walaupun")} icon="people" jp="[経験|けいけん]が[長|なが]くても・[家族|かぞく]に[頼|たの]まれても" id={"walaupun sudah lama bekerja,\nwalaupun keluarga yang meminta"} size={40} style={{ padding: "50px 28px 52px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene: three conditions ----------
const Syarat: React.FC = () => {
  const cue = useCue();
  const active = usePassed([cue("Satu"), cue("Dua"), cue("Tiga")]);
  const all = useSpringAt(cue("Tiga") + 20, 12);
  const { od } = useTone();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="3つの[条件|じょうけん]" id="syaratnya ada tiga" />
      <TileRow
        top={400}
        height={380}
        jpSize={34}
        active={active}
        items={[
          { icon: "clipboard", jp: "①[研修|けんしゅう]を\n[修了|しゅうりょう]", id: "selesai pelatihan,\ntermasuk praktik\ndengan bimbingan" },
          { icon: "doc", jp: "②[医師|いし]の\n[文書|ぶんしょ]の[指示|しじ]", id: "instruksi\ntertulis\ndari dokter" },
          { icon: "medical", jp: "③[看護師|かんごし]と\n[連携|れんけい]", id: "bekerja sama\ndengan\nperawat" },
        ]}
      />
      <div style={{ position: "absolute", left: L, top: 800, width: W, textAlign: "center", fontSize: 34, fontWeight: 900, color: od, opacity: all }}>
        3つそろって、はじめてできる
        <div style={{ fontSize: 28 }}>boleh bila ketiganya lengkap,</div>
      </div>
      <Col top={930}>
        <Dim at={cue("Tempat")} icon="building" jp="[事業所|じぎょうしょ]も[都道府県|とどうふけん]に[登録|とうろく]" id="dan tempat kerja terdaftar di prefektur" size={44} hl style={{ padding: "44px 28px 46px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene: trap ----------
const Jebakan: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="ひっかけ" id="jebakannya" />
      <Col top={420} gap={30}>
        <Dim at={cue("sertifikat")} icon="card" jp="[資格|しかく]だけでは[不十分|ふじゅうぶん]" id="sertifikat saja belum cukup" size={52} style={{ padding: "90px 28px 92px" }} />
        <Dim at={cue("hanya")} icon="clipboard" jp="[実地研修|じっちけんしゅう]を[修了|しゅうりょう]した[行為|こうい]だけ" id={"hanya tindakan yang\npraktik bimbingannya sudah selesai"} size={44} hl style={{ padding: "90px 28px 92px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene: limit (organ image) ----------
const IMG_W = 600;
const CROP: [number, number, number, number] = [0, 200, 592, 420];
const Batas: React.FC = () => {
  const cue = useCue();
  const hl = useSpringAt(cue("intou") - 6, 12);
  const line = useSpringAt(cue("sebelum") - 4, 12);
  const k = IMG_W / CROP[2];
  const lx = (250 - CROP[0]) * k;
  const y0 = (300 - CROP[1]) * k;
  const y1 = (585 - CROP[1]) * k;
  const top = 372;
  const left = 70;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[吸引|きゅういん]の[範囲|はんい]" id="ada batasnya" />
      <div style={{ position: "absolute", left, top, width: IMG_W + 40, height: CROP[3] * k + 30, borderRadius: 32, background: CLAY_BG, boxShadow: RAISED_SM }} />
      <div style={{ position: "absolute", left: left + 20, top: top + 15 }}>
        <OrganImg name="head_sagittal" width={IMG_W} crop={CROP} hl={{ pharynx: hl }} />
        <svg width={IMG_W} height={CROP[3] * k} style={{ position: "absolute", left: 0, top: 0, opacity: line }}>
          <line x1={lx} y1={y0} x2={lx} y2={y1} stroke={O} strokeWidth={7} strokeDasharray="14 10" strokeLinecap="round" />
        </svg>
      </div>
      <Lbl jp="[咽頭|いんとう]" style={{ left: left + IMG_W + 70, top: top + (430 - CROP[1]) * k - 40, ...op(0.32 + 0.68 * hl) }} size={40} color={O} />
      <div style={{ position: "absolute", left: left + IMG_W + 70, top: top + (430 - CROP[1]) * k + 30, fontSize: 26, fontWeight: 900, color: "#C2410C", ...op(0.32 + 0.68 * hl) }}>tenggorokan</div>
      {(() => {
        const ix = left + 20;
        const iy = top + 15;
        const phx = ix + 318 * k;
        const phy = iy + (430 - CROP[1]) * k;
        const lbx = left + IMG_W + 62;
        const kx = ix + lx;
        const ky = iy + y1 - 10;
        const kly = top + 330;
        return (
          <>
            <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
              <line x1={lbx} y1={phy + 6} x2={phx} y2={phy + 6} stroke={O} strokeWidth={3} opacity={0.32 + 0.68 * hl} />
              <circle cx={phx} cy={phy + 6} r={6} fill={O} opacity={0.32 + 0.68 * hl} />
              <line x1={lbx} y1={kly + 30} x2={kx + 4} y2={ky} stroke="#C2410C" strokeWidth={3} opacity={line} />
            </svg>
            <Lbl jp="ここまで" style={{ left: lbx + 8, top: kly, opacity: line }} size={34} color="#C2410C" />
            <div style={{ position: "absolute", left: lbx + 8, top: kly + 52, fontSize: 26, fontWeight: 900, color: "#C2410C", opacity: line }}>sampai sini</div>
          </>
        );
      })()}
      <Col top={top + CROP[3] * k + 60} gap={16}>
        <Dim at={cue("sebelum")} icon="alert" jp="[口|くち]・[鼻|はな]：[咽頭|いんとう]の[手前|てまえ]まで" id={"di mulut dan hidung,\nhanya sampai sebelum tenggorokan"} size={42} hl />
        <Dim at={cue("Bila")} icon="phone" jp="[急変時|きゅうへんじ]→[医師|いし]・[看護師|かんごし]へ[連絡|れんらく]" id="kondisi berubah mendadak, segera hubungi" size={42} />
      </Col>
    </AbsoluteFill>
  );
};

export const SPEC93: UnitSpec = {
  num: 93,
  part: 1,
  series: "[喀痰吸引|かくたんきゅういん]①",
  seriesId: "Menyedot Dahak 1",
  stars: 2,
  dir: "v93",
  musicSec: 200,
  look: "clay",
  terms: ["kaigo", "fukushishi", "iryouteki", "kea", "kakutan", "kyuuin", "kikan", "kanyuure", "keikan", "eiyou", "ikoui", "jitchi", "kenshuu", "kenshuu-nya", "intou", "Sugawara-san"],
  spelling: [
    [/^kakutang/, "kakutan"],
    [/^kyuuing/, "kyuuin"],
    [/^kikang/, "kikan"],
    [/^keikang/, "keikan"],
  ],
  merge: [],
  keep: ["kaigo fukushishi", "iryouteki kea", "kakutan kyuuin", "kikan kanyuure", "keikan eiyou", "jitchi kenshuu", "jitchi kenshuu-nya", "Sugawara-san"],
  cover: { jp: "[介護福祉士|かいごふくしし]なら\n[喀痰吸引|かくたんきゅういん]ができる？", size: 70, id: "Lulus ujian,\nlangsung boleh menyedot dahak?", icons: ["question"] },
  hookCue: "Lulus",
  title: { cue: "Temanya", jp: "[医療的|いりょうてき]ケアの[基本|きほん]", id: "Dasar perawatan medis", icons: ["medical"], size: 70, cardLead: 30 },
  scenes: [
    { id: "catatan", cue: "Video", spec: { kind: "custom", C: Catatan }, enter: "slide" },
    { id: "kyuuin", cue: "Pertama", spec: { kind: "custom", C: Kyuuin }, enter: "slide" },
    { id: "keikan", cue: "Kedua", spec: { kind: "custom", C: Keikan }, enter: "slide" },
    { id: "ikoui", cue: "Keduanya", spec: { kind: "custom", C: Ikoui }, enter: "slide" },
    { id: "syarat", cue: "Syaratnya", spec: { kind: "custom", C: Syarat }, enter: "slide" },
    { id: "jebakan", cue: "Jebakannya", spec: { kind: "custom", C: Jebakan }, enter: "slide" },
    { id: "batas", cue: ["selesai", "Ada"], spec: { kind: "custom", C: Batas }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Tiga", jp: "[吸引|きゅういん]3か[所|しょ]＋[経管栄養|けいかんえいよう]", id: "tiga tempat menyedot, nutrisi lewat selang\n[口|くち]・[鼻|はな]は[咽頭|いんとう]の[手前|てまえ]まで", size: 44 },
      { cue: "Pelatihan", jp: "[研修|けんしゅう]・[指示|しじ]・[連携|れんけい]", id: "pelatihan, instruksi, kerja sama", size: 46 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: SUGAWARA,
    who: "[菅原|すがわら]さん",
    lines: ["[菅原|すがわら]さんは[介護福祉士|かいごふくしし]です。", "[実地研修|じっちけんしゅう]は[口|くち]と[鼻|はな]だけ[修了|しゅうりょう]しています。", "[気管|きかん]カニューレ[内部|ないぶ]の[吸引|きゅういん]が[必要|ひつよう]です。"],
    ask: "どうしますか。",
    idLines: ["[菅原|すがわら]さん adalah [介護福祉士|かいごふくしし]. Praktik bimbingannya", "baru selesai untuk mulut dan hidung.", "Kini ada dahak di selang leher seorang pengguna.", "Apa yang dilakukan?"],
    askCue: "Apa",
    A: { jp: "[医師|いし]の[指示|しじ]があるので、[吸引|きゅういん]する", id: "menyedotnya,\nkarena instruksi dokter sudah ada", size: 36 },
    B: { jp: "[吸引|きゅういん]しないで、すぐ[看護師|かんごし]に[連絡|れんらく]する", id: "tidak menyedot,\nsegera menghubungi perawat", size: 36 },
    bEnd: ["B", "perawat"],
    size: 34,
    answer: { letter: "B", why: "[研修|けんしゅう]を[修了|しゅうりょう]した[行為|こうい]だけ", whyId: "Hanya tindakan yang\npelatihannya sudah selesai" },
  },
  ctaCue: "Simpan",
  closing: "site",
  credit: "Ilustrasi organ: Servier Medical Art, CC BY-SA 3.0 (dimodifikasi)",
  creditSize: 28,
};

export const Video93 = withRtMin(makeUnitVideo(SPEC93));
export const calculateVideo93Metadata = makeMetadata(SPEC93);
