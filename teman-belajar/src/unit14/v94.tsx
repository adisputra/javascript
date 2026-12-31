import React from "react";
import { AbsoluteFill } from "remotion";
import { useSpringAt } from "../components/materi/motion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, CLAY_MUTED, RAISED_SM } from "../components/materi/look";
import { Icon15 } from "../unit15/Icons15";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { Col, Dim, Fader, L, SubHead, W, op, withRtMin } from "./kit";

// Video 94 · 喀痰吸引② 喀痰吸引の手順 (★★, kuis A, jawaban di layar). For exam study, not a practice guide:
// a small 学習用 line stays on screen in the content scenes. Main visual: a three-stage bar 前 → 中 → 後.
// Scene "hidung": a plain clay tube with two arrows, in (grey, plain) and out (orange, turning). No faces in pain, no sputum.

const ISHIDA: ClayPersonProps = { role: "elder", sex: "m", hair: "side", hairColor: "#CFC9C2", shirt: "#B9C4CC", smile: 0 };

/** small exam-study note (kept from scene 3 to the end of the content) */
export const StudyNote: React.FC = () => {
  const { od } = useTone();
  return (
    <div style={{ position: "absolute", left: L, top: 1290, width: W, textAlign: "center", fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.6, opacity: 0.9 }}>
      <Jp text="[学習用|がくしゅうよう]：untuk belajar ujian, bukan panduan praktik" kanaColor={od} />
    </div>
  );
};

/** 前 → 中 → 後 */
const STAGE_TOP = 372;
const Stages: React.FC<{ on: 0 | 1 | 2 }> = ({ on }) => {
  const { od } = useTone();
  const items = [
    { jp: "[準備|じゅんび]", id: "persiapan" },
    { jp: "[吸引|きゅういん]", id: "menyedot" },
    { jp: "[後片|あとかた]づけ", id: "sesudahnya" },
  ];
  return (
    <div style={{ position: "absolute", left: 60, top: STAGE_TOP, width: 900, height: 128, display: "flex", alignItems: "center", gap: 0 }}>
      {items.map((it, i) => (
        <React.Fragment key={i}>
          {i > 0 && <div style={{ width: 36, height: 8, borderRadius: 4, background: i <= on ? O : CLAY_MUTED }} />}
          <div
            style={{
              flex: 1,
              height: 124,
              borderRadius: 54,
              background: i === on ? CLAY_EMPH : CLAY_BG,
              boxShadow: RAISED_SM,
              outline: i === on ? `6px solid ${O}` : "none",
              outlineOffset: -6,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              paddingBottom: 10,
              boxSizing: "border-box",
              ...op(i === on ? 1 : 0.55),
            }}
          >
            <div style={{ fontSize: 34, fontWeight: 900, color: i === on ? O : INK, lineHeight: 1.36 }}>
              <Jp text={`${"①②③"[i]} ${it.jp}`} kanaColor={INK} />
            </div>
            <div style={{ fontSize: 25, fontWeight: 900, color: od, lineHeight: 1.1, paddingBottom: 12 }}>{it.id}</div>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
};
const CARDS = STAGE_TOP + 128 + 30;

/** tube with an "in" arrow (grey, plain) and an "out" arrow (orange, turning) */
const Tube: React.FC<{ inOn: number; outOn: number }> = ({ inOn, outOn }) => {
  const { od } = useTone();
  const w = W;
  const h = 165;
  return (
    <div style={{ position: "absolute", left: L, top: CARDS, width: w, height: h, borderRadius: 32, background: CLAY_BG, boxShadow: RAISED_SM }}>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <rect x={90} y={74} width={w - 236} height={20} rx={10} fill="#F4EFE6" stroke="#BFB2A5" strokeWidth={4} />
        {/* in: grey, plain arrow to the right */}
        <g opacity={0.25 + 0.75 * inOn} stroke={CLAY_MUTED} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={`M340 40 L600 40`} />
          <path d="M578 22 L600 40 L578 58" />
        </g>
        {/* out: orange arrow to the left with a turning loop */}
        <g opacity={0.25 + 0.75 * outOn} stroke={O} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={`M${w - 300} 128 L${w / 2 - 20} 128 Q${w / 2 - 70} 128 ${w / 2 - 70} 110 Q${w / 2 - 70} 94 ${w / 2 - 88} 98 Q${w / 2 - 104} 104 ${w / 2 - 94} 128 L${w / 2 - 180} 128`} />
          <path d={`M${w / 2 - 158} 110 L${w / 2 - 180} 128 L${w / 2 - 158} 146`} />
        </g>
      </svg>
      {/* the nose at the far end of the tube */}
      <Icon15 kind="nose" size={56} style={{ position: "absolute", left: w - 136, top: 56 }} />
      <div style={{ position: "absolute", left: 30, top: 6, fontSize: 30, fontWeight: 900, color: INK, opacity: 0.3 + 0.7 * inOn }}>
        <Jp text="[入|い]れる：[吸|す]わない" kanaColor={INK} />
      </div>
      <div style={{ position: "absolute", left: 30, top: 92, fontSize: 30, fontWeight: 900, color: od, opacity: 0.3 + 0.7 * outOn }}>
        <Jp text="[抜|ぬ]く：[吸|す]う" kanaColor={od} />
      </div>
    </div>
  );
};

// ---------- scene 3: who may do it ----------
const Syarat: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[実施|じっし]できる[人|ひと]" id="siapa yang boleh melakukannya" />
      <Col top={420} gap={24}>
        <Dim at={cue("selesai")} icon="shield" jp="[研修|けんしゅう]を[修了|しゅうりょう]した[人|ひと]だけ" id="hanya petugas yang sudah selesai pelatihan" size={46} style={{ padding: "50px 28px 52px" }} />
        <Dim at={cue("instruksi")} icon="doc" jp="[医師|いし]の[指示|しじ]・[看護師|かんごし]と[連携|れんけい]" id="instruksi dokter, kerja sama dengan perawat" size={44} style={{ padding: "50px 28px 52px" }} />
        <Dim at={cue("Video")} icon="clipboard" jp="[学習用|がくしゅうよう]" id={"video ini untuk belajar ujian,\nbukan panduan praktik"} size={50} hl style={{ padding: "50px 28px 52px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scene 4: preparation ----------
const Junbi: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Atur"), cue("Dahak")];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="① [準備|じゅんび]" id="persiapan" />
      <Stages on={0} />
      <Fader from={b[0]} to={b[1]} first>
        <Col top={CARDS + 20} gap={24}>
          <Dim at={cue("Cuci")} icon="clipboard" jp="[手洗|てあら]い・[指示|しじ]の[確認|かくにん]" id={"cuci tangan, baca instruksi,\ntanyakan kondisi beliau"} size={46} style={{ padding: "54px 28px 56px" }} />
          <Dim at={cue("Jelaskan")} icon="consult" jp="[説明|せつめい]と[同意|どうい]" id="jelaskan, lalu minta persetujuan" size={48} hl style={{ padding: "54px 28px 56px" }} />
        </Col>
      </Fader>
      <Fader from={b[1]} to={b[2]}>
        <Col top={CARDS + 20} gap={24}>
          <Dim at={b[1]} icon="body" jp="[姿勢|しせい]を[整|ととの]える" id="atur posisi beliau" size={48} style={{ padding: "54px 28px 56px" }} />
          <Dim at={cue("Lihat")} icon="magnifier" jp="[出血|しゅっけつ]・[腫|は]れ・[傷|きず]がないか[観察|かんさつ]" id={"lihat bagian dalam mulut atau hidung:\nada luka, darah, atau bengkak?"} size={42} hl style={{ padding: "54px 28px 56px" }} />
        </Col>
      </Fader>
      <Fader from={b[2]}>
        <Col top={CARDS + 20} gap={18}>
          <Dim at={b[2]} icon="alert" jp="[必要|ひつよう]なときだけ" id={"hanya bila perlu,\nkarena membuat beliau tidak nyaman"} size={46} />
          <Dim at={cue("Siapkan")} icon="shield" jp="[清潔|せいけつ]に[扱|あつか]う" id={"alat bersih, ujung selang\njangan menyentuh benda lain"} size={46} />
          <Dim at={cue("Tekanan")} icon="clipboard" jp="[吸引圧|きゅういんあつ]・[時間|じかん]は[指示|しじ]どおり" id={"tekanan dan lamanya\nsesuai instruksi"} size={44} hl />
        </Col>
      </Fader>
      <StudyNote />
    </AbsoluteFill>
  );
};

// ---------- scene 5: suction ----------
const Sedot: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue(["mual", "Di"])];
  const inOn = useSpringAt(cue("tanpa") - 4, 12);
  const outOn = useSpringAt(cue("tarik") - 4, 12);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="② [吸引|きゅういん]" id="menyedot" />
      <Stages on={1} />
      <Fader from={b[0]} to={b[1]} first>
        <Col top={CARDS + 20} gap={20}>
          <Dim at={cue("Beri")} icon="consult" jp="「[吸引|きゅういん]しますね」" id="beri tahu dulu" size={48} style={{ padding: "30px 28px 32px" }} />
          <Dim at={cue("pipi")} icon="mouth" jp="[口|くち]：ほおの[内側|うちがわ]・[舌|した]の[上下|うえした]" id={"di mulut: bagian dalam pipi,\natas dan bawah lidah"} size={44} hl style={{ padding: "30px 28px 32px" }} />
          <Dim at={cue("Jangan")} icon="alert" jp="[奥|おく]まで[入|い]れない" id={"jangan terlalu dalam,\nbeliau bisa mual"} size={46} style={{ padding: "30px 28px 32px" }} />
        </Col>
      </Fader>
      <Fader from={b[1]}>
        <Tube inOn={inOn} outOn={outOn} />
        <Col top={CARDS + 165 + 14} gap={8}>
          <Dim at={cue("sebelum")} icon="nose" jp="[鼻|はな]：[咽頭|いんとう]の[手前|てまえ]まで" id={"masukkan tanpa menyedot,\nhanya sampai sebelum tenggorokan"} size={44} style={{ padding: "16px 28px 18px" }} />
          <Dim at={cue("tarik")} icon="medical" jp="[回|まわ]しながらゆっくり[引|ひ]き[抜|ぬ]いて[吸|す]う" id={"tarik pelan sambil diputar,\ndan sambil menyedot, sesingkat mungkin"} size={38} hl style={{ padding: "16px 28px 18px" }} />
          <Dim at={cue("darah")} icon="phone" jp="[出血|しゅっけつ]→[中止|ちゅうし]して[連絡|れんらく]" id="ada darah: hentikan, hubungi perawat" size={42} style={{ padding: "16px 28px 18px" }} />
        </Col>
      </Fader>
      <StudyNote />
    </AbsoluteFill>
  );
};

// ---------- scene 6: afterwards ----------
const Sesudah: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="③ [後片|あとかた]づけ" id="sesudahnya" />
      <Stages on={2} />
      <Col top={CARDS - 14} gap={10}>
        <Dim at={cue("Lap")} icon="box" jp="[外側|そとがわ]をふく→[内側|うちがわ]を[水|みず]で[洗|あら]い[流|なが]す" id={"lap bagian luar selang,\nlalu bilas bagian dalam dengan air"} size={38} hl />
        <Dim at={cue("Perhatikan")} icon="eye" jp="[顔色|かおいろ]・[呼吸|こきゅう]" id="perhatikan wajah dan napas beliau" size={46} />
        <Dim at={cue("jumlah")} icon="magnifier" jp="[痰|たん]の[量|りょう]・[色|いろ]・[粘|ねば]り" id="jumlah, warna, kekentalan dahak" size={46} />
        <Dim at={cue("catat")} icon="pen" jp="[記録|きろく]する" id="lalu catat" size={46} />
      </Col>
      <StudyNote />
    </AbsoluteFill>
  );
};

export const SPEC94: UnitSpec = {
  num: 94,
  part: 2,
  series: "[喀痰吸引|かくたんきゅういん]②",
  seriesId: "Menyedot Dahak 2",
  stars: 2,
  dir: "v94",
  musicSec: 200,
  look: "clay",
  terms: ["kakutan", "kyuuin", "no", "tejun", "Ishida-san"],
  spelling: [
    [/^kakutang/, "kakutan"],
    [/^kyuuing/, "kyuuin"],
    [/^tejung/, "tejun"],
  ],
  merge: [],
  keep: ["kakutan kyuuin no tejun", "Ishida-san", "saya sedot dahaknya, ya"],
  cover: { jp: "[鼻|はな]に[入|い]れるとき、\n[吸|す]いながら？[吸|す]わないで？", size: 66, id: "Selang masuk ke hidung:\nsambil menyedot atau tidak?", icons: ["question"] },
  hookCue: "Saat",
  title: { cue: "Temanya", jp: "[喀痰吸引|かくたんきゅういん]の[手順|てじゅん]", id: "Langkah menyedot dahak", icons: ["medical"], size: 70, cardLead: 30 },
  scenes: [
    { id: "syarat", cue: "Ini", spec: { kind: "custom", C: Syarat }, enter: "slide" },
    { id: "junbi", cue: "Pertama", spec: { kind: "custom", C: Junbi }, enter: "slide" },
    { id: "sedot", cue: "Kedua", spec: { kind: "custom", C: Sedot }, enter: "slide" },
    { id: "sesudah", cue: "Ketiga", spec: { kind: "custom", C: Sesudah }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Masuk", jp: "[入|い]れる：[吸|す]わない", id: "masuk, tidak menyedot", size: 48 },
      { cue: "Ditarik", jp: "[引|ひ]き[抜|ぬ]く：[吸|す]う", id: "ditarik, menyedot", size: 48 },
      { cue: "Lap", jp: "[外側|そとがわ]→[内側|うちがわ]", id: "lap bagian luar, bilas bagian dalam", size: 48, lead: 20 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: ISHIDA,
    who: "[石田|いしだ]さん",
    lines: ["[石田|いしだ]さんは[口|くち]の[吸引|きゅういん]が[終|お]わりました。", "「まだ[痰|たん]がある」と[言|い]いますが、", "[顔色|かおいろ]が[悪|わる]く、[呼吸|こきゅう]が[速|はや]いです。"],
    ask: "どうしますか。",
    idLines: ["Dahak [石田|いしだ]さん baru disedot dari mulut.", "Beliau berkata, “Masih ada dahak.”", "Tetapi wajahnya pucat dan napasnya cepat.", "Apa yang dilakukan petugas?"],
    askCue: "Apa",
    A: { jp: "もう[吸引|きゅういん]しないで、すぐ[看護師|かんごし]に[知|し]らせる", id: "tidak menyedot lagi,\ndan segera memberi tahu perawat", size: 34 },
    B: { jp: "[本人|ほんにん]の[希望|きぼう]なので、すぐもう[一度|いちど][吸引|きゅういん]する", id: "langsung menyedot lagi,\nkarena beliau yang meminta", size: 34 },
    bEnd: ["B", "meminta"],
    size: 34,
    answer: { letter: "A", why: "[顔色|かおいろ]と[呼吸|こきゅう]の[異常|いじょう]→[報告|ほうこく]", whyId: "Wajah pucat, napas cepat:\njangan lanjut, laporkan" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video94 = withRtMin(makeUnitVideo(SPEC94));
export const calculateVideo94Metadata = makeMetadata(SPEC94);
