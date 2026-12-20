import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 67 · 終末期の介護② · 死の受容の五段階 (★★★, kuis A). Unit 15 engine (registered with Unit 14 videos).
// End-of-life topic: calm, flat icons only (no sick/dying people), slow motion. Content scenes are true facts:
// numbered orange badges / icons, no ✓/✕. キューブラー・ロス only in katakana on screen; Latin name only in the
// subtitle (Kyubura Rosu → Kübler-Ross). hining → hinin (TTS patched "hinning"), Takagi-sang → Takagi-san.

const L = SAFE.left;
const W = SAFE_WIDTH;
const MUTED = "#6B6B6B";

/** Card: number badge / icon + JP + ID. */
const PCard: React.FC<{ t: number; n?: number; icon?: Icon15Kind; jp: string; id: string; size?: number; hl?: boolean }> = ({ t, n, icon, jp, id, size = 42, hl }) => (
  <Card accent={O} style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 18, padding: "8px 22px 10px", background: hl ? "#FFF0E6" : undefined }}>
    {n !== undefined && <NumBadge n={n} size={58} bg={n % 2 ? O : OD} />}
    {icon && <Icon15 kind={icon} size={76} />}
    <div style={{ flex: 1 }}>
      <TextPair jp={jp} id={id} size={size} idSize={28} />
    </div>
  </Card>
);

/** One spoken item: appears on its cue. */
const At: React.FC<{ at: number; n?: number; icon?: Icon15Kind; jp: string; id: string; size?: number; hl?: boolean }> = ({ at, ...p }) => {
  const t = useSpringAt(at - 4, 14);
  return <PCard t={t} {...p} />;
};

/** Small grey line (JP + ID). */
const Note: React.FC<{ t: number; jp: string; id: string; label?: string }> = ({ t, jp, id, label }) => (
  <div style={{ ...rise(t, 0, 24), display: "flex", flexDirection: "column", gap: 0, padding: "4px 8px" }}>
    <div style={{ fontSize: 38, fontWeight: 900, color: MUTED, lineHeight: 1.6 }}>
      {label && (
        <span style={{ border: `4px solid ${GREY}`, borderRadius: 999, padding: "2px 16px 0", marginRight: 14, fontSize: 34 }}>
          <Jp text={label} kanaColor={MUTED} />
        </span>
      )}
      <Jp text={jp} kanaColor={MUTED} />
    </div>
    <div style={{ fontSize: 28, fontWeight: 800, color: MUTED, lineHeight: 1.3 }}>{id}</div>
  </div>
);

// ---------- scenes ----------
/** Scene 3: ① the five stages. */
const Stages: React.FC = () => {
  const cue = useCue();
  const note = useSpringAt(cue("Ada") - 4, 14);
  const rows: { cue: string; icon: Icon15Kind; jp: string; id: string }[] = [
    { cue: "Satu", icon: "question", jp: "[否認|ひにん]　「まさか」", id: "penyangkalan" },
    { cue: "Dua", icon: "alert", jp: "[怒|いか]り　「なぜ[私|わたし]が」", id: "kemarahan" },
    { cue: "Tiga", icon: "scale", jp: "[取引|とりひき]　「〜すれば[良|よ]くなるかも」", id: "tawar-menawar" },
    { cue: "Empat", icon: "moon", jp: "[抑|よく]うつ　[気力|きりょく]が[落|お]ち、[黙|だま]りがち", id: "kesedihan yang dalam" },
    { cue: "Lima", icon: "sun", jp: "[受容|じゅよう]　[少|すこ]しずつ[受|う]け[入|い]れる", id: "penerimaan, perlahan" },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[死|し]の[受容|じゅよう]の[五段階|ごだんかい]", id: "lima tahap perasaan" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 10 }}>
        <Note t={note} jp="キューブラー・ロス（[精神科医|せいしんかい]）のモデル" id="model dari seorang psikiater" />
        {rows.map((r, i) => (
          <Row5 key={r.cue} at={cue(r.cue)} n={i + 1} icon={r.icon} jp={r.jp} id={r.id} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Row5: React.FC<{ at: number; n: number; icon: Icon15Kind; jp: string; id: string }> = ({ at, n, icon, jp, id }) => {
  const t = useSpringAt(at - 4, 14);
  return (
    <Card accent={O} style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 14, padding: "4px 18px 6px" }}>
      <NumBadge n={n} size={50} bg={n % 2 ? O : OD} />
      <Icon15 kind={icon} size={66} />
      <div style={{ flex: 1 }}>
        <TextPair jp={jp} id={id} size={40} idSize={28} />
      </div>
    </Card>
  );
};

/** Scene 4: ② only a guide — the order differs; going back or skipping happens. */
const Order: React.FC = () => {
  const cue = useCue();
  const f = useCurrentFrame();
  const a = useSpringAt(cue() + 6, 14);
  const back = cue("kembali");
  const skip = cue("melewatkan");
  const note = useSpringAt(back - 4, 14);
  const pb = interpolate(f, [back - 4, back + 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ps = interpolate(f, [skip - 4, skip + 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const xs = [78, 258, 438, 618, 798];
  const len = 600;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[順番|じゅんばん]は[人|ひと]それぞれ", id: "urutannya berbeda tiap orang" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <PCard t={a} n={2} icon="heart" jp={"あくまで[目安|めやす]。\n[順番|じゅんばん]や[進|すす]み[方|かた]は[人|ひと]それぞれ"} id="hanya gambaran; urutan berbeda tiap orang" size={42} hl />
        <svg viewBox="0 0 876 300" width={876} height={300} style={{ overflow: "visible", ...popIn(a, 0.9) }}>
          <path d="M78 150 H798" stroke={GREY} strokeWidth={8} strokeDasharray="6 14" strokeLinecap="round" />
          {xs.map((x, i) => (
            <g key={x}>
              <circle cx={x} cy={150} r={46} fill={i % 2 ? OD : O} />
              <text x={x} y={166} textAnchor="middle" fontSize={46} fontWeight={900} fill="#fff" fontFamily={FONT}>
                {i + 1}
              </text>
            </g>
          ))}
          {/* back: 4 → 2 (above) */}
          <path d="M618 96 Q438 -10 268 92" fill="none" stroke={OD} strokeWidth={10} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - pb)} />
          {pb > 0.95 && <path d="M250 70 L266 98 L296 86" fill="none" stroke={OD} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
          {/* skip: 2 → 4 (below) */}
          <path d="M258 204 Q438 310 608 208" fill="none" stroke={O} strokeWidth={10} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - ps)} />
          {ps > 0.95 && <path d="M580 214 L610 206 L606 236" fill="none" stroke={O} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
        <Note t={note} jp={"[前|まえ]の[段階|だんかい]に[戻|もど]ることも、\n[飛|と]ばすこともある"} id="bisa kembali ke tahap sebelumnya, atau dilewati" />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 5: ③ the care worker's attitude. */
const Attitude: React.FC = () => {
  const cue = useCue();
  const team = useSpringAt(cue("tim") - 4, 14);
  const rows: { cue: string; icon: Icon15Kind; jp: string; id: string }[] = [
    { cue: "Terima", icon: "heart", jp: "[気持|きも]ちをそのまま[受|う]け[止|と]める・\n[否定|ひてい]や[評価|ひょうか]をしない", id: "terima apa adanya, tanpa menyangkal" },
    { cue: "Dengarkan", icon: "thought", jp: "[静|しず]かに[耳|みみ]を[傾|かたむ]ける", id: "dengarkan dengan tenang" },
    { cue: "Jangan", icon: "dignity", jp: "[無理|むり]に[励|はげ]まさない", id: "jangan memaksa menyemangati" },
    { cue: "Dan", icon: "clipboard", jp: "[気|き]づいた[言葉|ことば]や[様子|ようす]を\nチームに[報告|ほうこく]", id: "laporkan kata & keadaannya ke tim" },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[介護職|かいごしょく]の[姿勢|しせい]", id: "sikap petugas" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 12 }}>
        {rows.map((r, i) => (
          <At key={r.cue} at={cue(r.cue)} n={i === 0 ? 3 : undefined} icon={r.icon} jp={r.jp} id={r.id} size={40} />
        ))}
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18, ...popIn(team, 0.7) }}>
          <Icon15 kind="people" size={110} />
          <span style={{ fontSize: 30, fontWeight: 900, color: INK }}>semua pendamping memahami</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SPEC67: UnitSpec = {
  num: 67,
  part: 2,
  series: "[終末期|しゅうまつき]の[介護|かいご]②",
  seriesId: "Perawatan Akhir Hayat",
  stars: 3,
  dir: "v67",
  musicSec: 200,
  terms: ["hinin", "ikari", "torihiki", "yokuutsu", "juyou", "Kübler-Ross", "Takagi-san"],
  spelling: [
    [/^hining/, "hinin"],
    [/^hinning/, "hinin"],
  ],
  merge: [["kyubura rosu", "Kübler-Ross"]],
  keep: ["Takagi-san", "Kübler-Ross"],
  cover: {
    jp: "「もう[長|なが]くない」と\n[知|し]った[人|ひと]。その[気持|きも]ちに、\nどう[向|む]き[合|あ]う？",
    id: "Orang yang tahu waktunya tidak lama lagi. Bagaimana menyikapi perasaannya?",
    icons: ["thought", "question"],
    size: 60,
  },
  hookCue: "Seseorang",
  title: { cue: "Ini", jp: "[死|し]の[受容|じゅよう]の[五段階|ごだんかい]", id: "Lima Tahap Perasaan", icons: ["thought", "heart", "sun"], size: 66, beats: ["lima"] },
  scenes: [
    { id: "stages", cue: "Pertama", spec: { kind: "custom", C: Stages } },
    { id: "order", cue: "Kedua", spec: { kind: "custom", C: Order }, enter: "slide" },
    { id: "attitude", cue: "Ketiga", spec: { kind: "custom", C: Attitude }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Lima", jp: "[否認|ひにん]→[怒|いか]り→[取引|とりひき]→\n[抑|よく]うつ→[受容|じゅよう]", id: "lima tahap perasaan", size: 40 },
      { cue: "Urutannya", jp: "[順番|じゅんばん]は[人|ひと]それぞれ", id: "urutannya berbeda tiap orang", size: 40 },
      { cue: "Petugas", jp: "[受|う]け[止|と]める・[聞|き]く・\n[無理|むり]に[励|はげ]まさない・チームに[報告|ほうこく]", id: "menerima, mendengar, lalu melapor", size: 40 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[高木|たかぎ]さん",
    lines: ["[昨日|きのう]は[落|お]ち[着|つ]いていた[利用者|りようしゃ]が、", "[今日|きょう]は「なぜ[私|わたし]が」と[怒|おこ]った"],
    ask: "[高木|たかぎ]さんはどうする？",
    idLines: ["Kemarin pengguna terlihat tenang. Hari ini ia marah dan berkata, \"Kenapa harus saya?\"", "Apa yang dilakukan [高木|たかぎ]さん?"],
    askCue: "Apa",
    A: { jp: "[今日|きょう]の[気持|きも]ちを[受|う]け[止|と]め、\n[様子|ようす]の[変化|へんか]をチームに[伝|つた]える", id: "menerima perasaannya hari ini, lalu menceritakan perubahannya kepada tim", size: 38 },
    B: { jp: "[昨日|きのう]は[落|お]ち[着|つ]いていたと[伝|つた]え、\n[昨日|きのう]のように[過|す]ごすよう[促|うなが]す", id: "mengingatkan bahwa kemarin ia tenang, dan memintanya bersikap seperti kemarin", size: 38 },
    bEnd: ["seperti", "kemarin"],
    size: 40,
  },
  ctaCue: "Simpan",
};

export const Video67 = makeUnitVideo(SPEC67);
export const calculateVideo67Metadata = makeMetadata(SPEC67);
