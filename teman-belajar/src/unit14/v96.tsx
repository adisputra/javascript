import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { makeUnitVideo, useCue } from "../unit15/Unit15";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { Col, Dim, Fader, SubHead, TileRow, op, useLit, withRtMin } from "./kit";
import { Jp } from "../components/Furigana";
import { CLAY_MUTED } from "../components/materi/look";

// Video 96 · 社会福祉士及び介護福祉士法 · 介護福祉士の定義と義務 (★★, kuis A, jawaban di layar). DRAFT (cues from the
// script; check against vo.json). Cards are dimmed from the start of a scene and light up when named
// (two tasks in 3a, five duties in 5: "Satu" … "Lima").

const KOUNO: ClayPersonProps = { role: "staff", sex: "m", hair: "short", hairColor: "#3E3530", shirt: "#B5C3B0", smile: 0.4 };

const usePassed = (cues: number[]) => {
  const frame = useCurrentFrame();
  return cues.map((c, i) => (frame >= c - 4 ? i : -1)).filter((i) => i >= 0);
};

// ---------- scene 3a/3b: definition ----------
const Teigi: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Jadi")];
  const flow = usePassed([cue(["Jadi", "lulus"]), cue("daftar"), cue("resmi")]);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[定義|ていぎ]" id="siapa itu, menurut undang-undang" />
        <Col top={400} gap={16}>
          <Dim at={b[0]} icon="doc" jp="[社会福祉士及|しゃかいふくししおよ]び[介護福祉士法|かいごふくししほう]" id="nama undang-undangnya" size={40} />
          <Dim at={cue("terdaftar")} icon="card" jp="[登録|とうろく]した[専門職|せんもんしょく]" id="orang terdaftar dengan keahlian khusus" size={46} />
          <Dim at={cue("Memberi")} icon="people" jp="[心身|しんしん]の[状況|じょうきょう]に[応|おう]じた[介護|かいご]" id="perawatan sesuai kondisi tubuh dan pikiran" size={42} hl />
          <Dim at={cue("bimbingan")} icon="consult" jp="[本人|ほんにん]と[介護者|かいごしゃ]への[指導|しどう]" id={"bimbingan bagi beliau\ndan orang yang merawat, misalnya keluarga"} size={42} hl />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <SubHead jp="[合格|ごうかく]だけでは[名乗|なの]れない" id="lulus ujian saja belum cukup" cue="Jadi" />
        <TileRow
          top={430}
          height={330}
          jpSize={42}
          active={flow}
          items={[
            { icon: "clipboard", jp: "[合格|ごうかく]", id: "lulus ujian" },
            { icon: "pen", jp: "[登録|とうろく]", id: "masuk daftar resmi" },
            { icon: "card", jp: "[介護福祉士|かいごふくしし]", id: "baru memakai namanya" },
          ]}
        />
        <Col top={810}>
          <Dim at={cue("resmi")} icon="card" jp="[名乗|なの]れるのは[登録後|とうろくご]" id="nama ini boleh dipakai setelah terdaftar" size={50} hl style={{ padding: "70px 28px 72px" }} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- scene 4: protected name ----------
const Meishou: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[名称独占|めいしょうどくせん]" id="nama yang dilindungi" />
      <Col top={420} gap={30}>
        <Dim at={cue("Artinya")} icon="card" jp="「[介護福祉士|かいごふくしし]」は[登録者|とうろくしゃ]だけ" id={"nama ini hanya boleh dipakai\noleh orang yang terdaftar"} size={46} hl style={{ padding: "80px 28px 82px" }} />
        <Dim at={cue("denda")} icon="gavel" jp="[違反|いはん]：30[万円|まんえん][以下|いか]の[罰金|ばっきん]" id={"orang lain memakainya:\ndenda paling banyak 300 ribu yen"} size={44} style={{ padding: "80px 28px 82px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 5: five duties ----------
const Gimu: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="5つの[義務|ぎむ]" id="lima kewajiban" />
      <Col top={400} gap={14}>
        <Dim at={cue("Satu")} icon="people" jp="① [誠実義務|せいじつぎむ]" id={"bekerja dengan tulus,\ndemi martabat dan kemandirian beliau"} size={42} />
        <Dim at={cue("Dua")} icon="alert" jp="② [信用失墜行為|しんようしっついこうい]の[禁止|きんし]" id="jangan merusak nama baik profesi" size={42} />
        <Dim at={cue("Tiga")} icon="shield" jp="③ [秘密保持義務|ひみつほじぎむ]" id="menjaga rahasia, juga setelah berhenti" size={42} hl />
        <Dim at={cue("Empat")} icon="meeting" jp="④ [連携|れんけい]" id="bekerja sama dengan pihak lain" size={42} />
        <Dim at={cue("Lima")} icon="bulb" jp="⑤ [資質向上|ししつこうじょう]の[責務|せきむ]" id="terus meningkatkan kemampuan" size={42} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 6: what happens after a violation ----------
const SmallNote: React.FC<{ at: number; jp: string }> = ({ at, jp }) => {
  const o = useLit(at);
  return (
    <div style={{ fontSize: 30, fontWeight: 900, color: CLAY_MUTED, lineHeight: 1.6, paddingLeft: 24, marginTop: -6, ...op(o) }}>
      <Jp text={jp} kanaColor={CLAY_MUTED} />
    </div>
  );
};
const Sanksi: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[違反|いはん]したときのちがい" id="akibatnya berbeda" />
      <Col top={420} gap={22}>
        <Dim at={cue("Membocorkan")} icon="gavel" jp={"③ [秘密|ひみつ]を[漏|も]らす：\n1[年|ねん][以下|いか]の[拘禁刑|こうきんけい]／30[万円|まんえん][以下|いか]の[罰金|ばっきん]"} id={"membocorkan rahasia:\npenjara maksimal 1 tahun,\natau denda maksimal 300 ribu yen"} size={38} hl style={{ padding: "30px 26px 32px" }} />
        <SmallNote at={cue("Membocorkan")} jp="[旧|きゅう]：[懲役|ちょうえき]（dulu disebut begitu）" />
        <Dim at={cue("Merusak")} icon="alert" jp="② [信用失墜行為|しんようしっついこうい]" id={"merusak nama baik:\ntanpa hukuman penjara di undang-undang ini"} size={42} style={{ padding: "30px 26px 32px" }} />
        <Dim at={cue("pendaftarannya")} icon="card" jp="②・③：[登録|とうろく]の[取消|とりけ]しなど" id={"keduanya: pendaftaran bisa dicabut"} size={42} style={{ padding: "30px 26px 32px" }} />
      </Col>
    </AbsoluteFill>
  );
};

export const SPEC96: UnitSpec = {
  num: 96,
  part: 1,
  series: "[介護福祉士法|かいごふくししほう]",
  seriesId: "Undang-Undang Profesi Perawat Lansia",
  stars: 2,
  dir: "v96",
  musicSec: 200,
  look: "clay",
  terms: ["kaigo", "fukushishi", "meishou", "dokusen", "himitsu", "hoji", "Kouno-san"],
  spelling: [[/^dokuseng/, "dokusen"]],
  merge: [["tiga ratus ribu yen", "300 ribu yen"]],
  keep: ["kaigo fukushishi", "meishou dokusen", "himitsu hoji", "300 ribu yen", "Kouno-san"],
  cover: { jp: "[合格|ごうかく]しただけで\n「[介護福祉士|かいごふくしし]」と[名乗|なの]れる？", size: 64, id: "Sudah lulus, belum mendaftar:\nboleh memakai nama ini?", icons: ["question"] },
  hookCue: "Sudah",
  title: { cue: "Temanya", jp: "[介護福祉士|かいごふくしし]の[定義|ていぎ]と[義務|ぎむ]", id: "Definisi dan kewajiban", icons: ["doc"], size: 56, cardLead: 30 },
  scenes: [
    { id: "teigi", cue: "Pertama", spec: { kind: "custom", C: Teigi }, enter: "slide" },
    { id: "meishou", cue: "Kedua", spec: { kind: "custom", C: Meishou }, enter: "slide" },
    { id: "gimu", cue: "Ketiga", spec: { kind: "custom", C: Gimu }, enter: "slide" },
    { id: "sanksi", cue: "Jebakannya", spec: { kind: "custom", C: Sanksi }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Terdaftar", jp: "[登録|とうろく]してから[名乗|なの]る", id: "terdaftar dulu, baru memakai namanya", size: 48 },
      { cue: "Kewajibannya", jp: "[義務|ぎむ]は5つ", id: "lima kewajiban", size: 48 },
      { cue: "rahasia", jp: "[秘密|ひみつ]は[辞|や]めた[後|あと]も[守|まも]る", id: "rahasia dijaga, juga setelah berhenti", size: 46, lead: 30 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: KOUNO,
    who: "[河野|こうの]さん",
    lines: ["[河野|こうの]さんは[資格|しかく]がありませんが、", "[長|なが]く[介護|かいご]の[仕事|しごと]をしています。", "[名刺|めいし]には「[介護|かいご]スタッフ」とあります。"],
    ask: "この[法律|ほうりつ]に[違反|いはん]しますか。",
    idLines: ["[河野|こうの]さん tidak punya lisensi,", "tetapi sudah lama bekerja merawat lansia.", "Di kartu namanya tertulis 「[介護|かいご]スタッフ」.", "Apakah melanggar undang-undang ini?"],
    askCue: "Apakah",
    A: { jp: "[違反|いはん]しない。その[名前|なまえ]を[使|つか]っていない", id: "tidak,\nkarena tidak memakai nama itu", size: 34 },
    B: { jp: "[違反|いはん]する。[介護|かいご]の[仕事|しごと]は[資格|しかく]がある[人|ひと]だけ", id: "ya, karena pekerjaan perawatan\nhanya untuk pemegang lisensi", size: 34 },
    bEnd: ["B", "lisensi"],
    size: 34,
    answer: { letter: "A", why: "[名称独占|めいしょうどくせん]：[守|まも]るのは[名前|なまえ]", whyId: "Yang dibatasi namanya,\nbukan pekerjaannya" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video96 = withRtMin(makeUnitVideo(SPEC96));
export const calculateVideo96Metadata = makeMetadata(SPEC96);
