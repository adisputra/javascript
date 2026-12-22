import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 70 · 緊急時の対応① · 救急蘇生・AED (★★★, kuis B). Unit 15 engine (registered with Unit 14 videos).
// Pictograms only: stacked hands + arrows, numbers, metronome, AED box. No lying / injured person, no body drawing.
// Content scenes are true facts: numbered orange badges / icons, no ✓/✕. Subtitle: ei ii dii → AED,
// kyuukyuu soseii → kyuukyuu sosei, spoken numbers → digits, Aoki-sang → Aoki-san.

const L = SAFE.left;
const W = SAFE_WIDTH;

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

// ---------- pictograms ----------
/** Two stacked hands (flat) with a down/up arrow; `press` 0..1 moves the hands down. */
const Hands: React.FC<{ press: number; size?: number }> = ({ press, size = 220 }) => (
  <svg viewBox="0 0 220 220" width={size} height={size} style={{ overflow: "visible" }}>
    <g transform={`translate(0 ${press * 18})`}>
      <rect x={60} y={70} width={100} height={46} rx={22} fill="#F3C9A2" stroke={OD} strokeWidth={5} />
      <rect x={52} y={104} width={116} height={50} rx={24} fill="#F3C9A2" stroke={OD} strokeWidth={5} />
      <path d="M70 92 H150 M66 128 H156" stroke={OD} strokeWidth={4} strokeLinecap="round" opacity={0.5} />
    </g>
    <path d="M110 168 V206" stroke={O} strokeWidth={12} strokeLinecap="round" />
    <path d="M92 190 L110 210 L128 190" fill="none" stroke={O} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M190 120 V60" stroke={GREY} strokeWidth={8} strokeLinecap="round" />
    <path d="M178 74 L190 58 L202 74" fill="none" stroke={GREY} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Metronome pictogram, swinging at ~110 beats/min. */
const Metronome: React.FC<{ size?: number }> = ({ size = 170 }) => {
  const f = useCurrentFrame();
  const a = Math.sin((f / 30) * Math.PI * (110 / 60)) * 24;
  return (
    <svg viewBox="0 0 170 170" width={size} height={size}>
      <path d="M50 160 L72 20 H98 L120 160 Z" fill="#fff" stroke={OD} strokeWidth={7} strokeLinejoin="round" />
      <g transform={`rotate(${a} 85 140)`}>
        <path d="M85 140 V40" stroke={O} strokeWidth={8} strokeLinecap="round" />
        <rect x={74} y={70} width={22} height={16} rx={4} fill={O} />
      </g>
    </svg>
  );
};

/** AED box pictogram (orange case, heart + bolt). */
const AedBox: React.FC<{ size?: number }> = ({ size = 150 }) => (
  <svg viewBox="0 0 150 150" width={size} height={size}>
    <rect x={14} y={30} width={122} height={104} rx={18} fill={O} />
    <rect x={54} y={16} width={42} height={22} rx={8} fill="none" stroke={OD} strokeWidth={8} />
    <path d="M75 116 C40 92 34 72 46 60 C56 50 70 54 75 64 C80 54 94 50 104 60 C116 72 110 92 75 116 Z" fill="#fff" />
    <path d="M80 62 L66 86 H80 L72 106 L92 78 H78 Z" fill={OD} />
  </svg>
);

const BigNum: React.FC<{ t: number; num: string; unit: string; id: string }> = ({ t, num, unit, id }) => (
  <Card accent={O} style={{ ...rise(t, 0, 30), flex: 1, padding: "8px 12px 12px", textAlign: "center" }}>
    <div style={{ fontSize: 76, fontWeight: 900, color: O, lineHeight: 1.2, whiteSpace: "nowrap" }}>
      {num}
      <span style={{ fontSize: 40, color: INK, marginLeft: 6 }}>
        <Jp text={unit} kanaColor={INK} />
      </span>
    </div>
    <div style={{ fontSize: 28, fontWeight: 800, color: OD, lineHeight: 1.2 }}>{id}</div>
  </Card>
);

/** Down arrow that appears together with the card below it. */
const StepArrow: React.FC<{ at: number }> = ({ at }) => <Arrow t={useSpringAt(at - 4, 14)} />;

const Arrow: React.FC<{ t: number }> = ({ t }) => <div style={{ textAlign: "center", fontSize: 44, fontWeight: 900, color: OD, lineHeight: 0.8, ...popIn(t, 0.6) }}>↓</div>;

// ---------- scenes ----------
/** Scene 3: ① check response. */
const Response: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 4, 14);
  const b = useSpringAt(cue("tepuk") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[反応|はんのう]を[確認|かくにん]", id: "periksa respons" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", justifyContent: "center", ...popIn(a, 0.7) }}>
          <Icon15 kind="handSign" size={170} />
        </div>
        <PCard t={b} n={1} jp={"[肩|かた]を[軽|かる]くたたき、\n[大|おお]きな[声|こえ]で[呼|よ]びかける"} id="tepuk bahu pelan, panggil dengan suara jelas" size={46} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 4: ② call for help — 119 and AED, point at a person. */
const Help: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 4, 14);
  const b = useSpringAt(cue("Tunjuk") - 4, 14);
  const c = useSpringAt(cue(["Tunjuk", "lagi"]) - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[助|たす]けを[呼|よ]ぶ", id: "panggil bantuan" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 20 }}>
        <PCard t={a} n={2} icon="people" jp={"[人|ひと]を[指|さ]して[頼|たの]む"} id="tunjuk orangnya langsung" size={46} />
        <div style={{ display: "flex", gap: 18 }}>
          <Card accent={O} style={{ ...rise(b, 0, 30), flex: 1, padding: "10px 12px 14px", textAlign: "center" }}>
            <div style={{ fontSize: 80, fontWeight: 900, color: O, lineHeight: 1.3 }}>
              119<span style={{ fontSize: 44, color: INK }}><Jp text="[番|ばん]" kanaColor={INK} /></span>
            </div>
            <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.6 }}>
              <Jp text="[通報|つうほう]" kanaColor={INK} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: OD }}>menelepon 119</div>
          </Card>
          <Card accent={O} style={{ ...rise(c, 0, 30), flex: 1, padding: "10px 12px 14px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
            <AedBox size={120} />
            <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.6 }}>
              <Jp text="[AED|エーイーディー]を[持|も]ってくる" kanaColor={INK} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: OD }}>membawa AED</div>
          </Card>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 5: ③ check breathing (≤ 10 s). */
const Breath: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[呼吸|こきゅう]を[確認|かくにん]", id: "periksa napas" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 14 }}>
        <PCard t={a} n={3} icon="alert" jp="10[秒|びょう][以内|いない]で[確認|かくにん]" id="paling lama 10 detik" size={46} />
        <At at={cue("Tidak")} jp={"[普段|ふだん]どおりの[呼吸|こきゅう]がない\n→ [心停止|しんていし]とみなす"} id="tidak bernapas: anggap jantung berhenti" size={42} />
        <At at={cue("Napas")} jp={"[普段|ふだん]どおりでない[呼吸|こきゅう]は\n[正常|せいじょう]ではない"} id="napas tersengal / tidak biasa: bukan normal" size={42} />
        <At at={cue("Bila")} jp={"[迷|まよ]ったら[心停止|しんていし]とみなして\n[胸骨圧迫|きょうこつあっぱく]"} id="bila ragu: anggap henti jantung, mulai kompresi" size={42} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6a: ④ chest compression — hand position + depth. */
const Press: React.FC = () => {
  const cue = useCue();
  const f = useCurrentFrame();
  const h = useSpringAt(cue() + 2, 14);
  const a = useSpringAt(cue("Tumpuk") - 4, 14);
  const d = useSpringAt(cue("sedalam") - 4, 14);
  const press = (Math.sin((f / 30) * Math.PI * 2 * (110 / 60)) + 1) / 2;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[胸骨圧迫|きょうこつあっぱく]", id: "kompresi dada" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18, ...popIn(h, 0.7) }}>
          <NumBadge n={4} size={64} bg={O} />
          <Hands press={h > 0.9 ? press : 0} size={200} />
        </div>
        <PCard t={a} icon="heart" jp={"[胸|むね]の[真|ま]ん[中|なか]に[手|て]を[重|かさ]ね、\n[真上|まうえ]から[押|お]す"} id="tumpuk tangan di tengah dada, tekan lurus" size={42} />
        <div style={{ display: "flex", gap: 16 }}>
          <BigNum t={d} num="5" unit="cm" id="kedalaman sekitar 5 cm" />
          <BigNum t={useSpringAt(cue(["sedalam", "tidak"]) - 4, 14)} num="6" unit="cmまで" id="tidak lebih dari 6 cm" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6b: rate, recoil, short pauses; rescue breaths. */
const Rate: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("Biarkan") - 4, 14);
  const c = useSpringAt(cue("Bila") - 4, 14);
  const d = useSpringAt(cue(["Bila", "Bila"]) - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[速|はや]さと[人工呼吸|じんこうこきゅう]", id: "kecepatan & napas buatan" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, ...rise(a, 0, 30) }}>
          <Metronome size={150} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 76, fontWeight: 900, color: O, lineHeight: 1.2, whiteSpace: "nowrap" }}>
              100〜120
              <span style={{ fontSize: 40, color: INK }}>
                <Jp text="[回|かい]／[分|ふん]" kanaColor={INK} />
              </span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: OD }}>100–120 kali per menit</div>
          </div>
        </div>
        <PCard t={b} jp={"[胸|むね]を[完全|かんぜん]に[戻|もど]す・\n[中断|ちゅうだん]は[短|みじか]く"} id="dada kembali penuh, jeda sesingkat mungkin" size={42} />
        <PCard t={c} icon="heart" jp={"[人工呼吸|じんこうこきゅう]に[慣|な]れていれば\n30：2"} id="bila terlatih: 30 tekanan, 2 tiupan" size={42} />
        <PCard t={d} jp={"[慣|な]れていなければ\n[圧迫|あっぱく]のみ・[中断|ちゅうだん]しない"} id="bila tidak: kompresi saja tanpa henti" size={42} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 7a: ⑤ AED steps. */
const AedSteps: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const steps: { cue: string; jp: string; id: string }[] = [
    { cue: "nyalakan", jp: "[電源|でんげん]を[入|い]れる", id: "nyalakan" },
    { cue: "pasang", jp: "パッドを[貼|は]る", id: "pasang pad" },
    { cue: "ikuti", jp: "[音声|おんせい]の[指示|しじ]に[従|したが]う", id: "ikuti suara" },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[AED|エーイーディー]の[使|つか]い[方|かた]", id: "cara memakai AED" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18, ...popIn(a, 0.7) }}>
          <NumBadge n={5} size={64} bg={O} />
          <AedBox size={150} />
        </div>
        {steps.map((s, i) => (
          <React.Fragment key={s.cue}>
            {i > 0 && <StepArrow at={cue(s.cue)} />}
            <At at={cue(s.cue)} jp={s.jp} id={s.id} size={48} />
          </React.Fragment>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 7b: nobody touches during analysis / shock; resume compressions. */
const NoTouch: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[誰|だれ]も[触|さわ]らない", id: "jangan ada yang menyentuh" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 16 }}>
        <At at={cue()} icon="alert" jp={"[解析中|かいせきちゅう]は\n[誰|だれ]も[触|さわ]らない"} id="saat analisis: jangan menyentuh" size={46} />
        <At at={cue(["menyentuh", "Saat"])} icon="alert" jp={"ショックの[前|まえ]に\n[全員|ぜんいん]が[離|はな]れる"} id="sebelum kejut: semua menjauh, lalu tekan tombol" size={46} />
        <At at={cue("Setelah")} icon="heart" jp={"ショック[後|ご]はすぐ\n[胸骨圧迫|きょうこつあっぱく]を[再開|さいかい]"} id="setelah kejut: langsung lanjut kompresi" size={46} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 8a: ⑥ the care worker's role. */
const Role: React.FC = () => {
  const cue = useCue();
  const rows: { cue: string; icon: Icon15Kind; jp: string; id: string }[] = [
    { cue: "Jangan", icon: "heart", jp: "[慌|あわ]てない", id: "jangan panik" },
    { cue: "Panggil", icon: "people", jp: "[助|たす]けを[呼|よ]び、119[番|ばん]", id: "panggil bantuan, sebut 119" },
    { cue: "Mulai", icon: "alert", jp: "[待|ま]たずにすぐ[胸骨圧迫|きょうこつあっぱく]", id: "mulai kompresi tanpa menunda" },
    { cue: "Laporkan", icon: "clipboard", jp: "[見|み]たこと・したことを[報告|ほうこく]", id: "laporkan yang terlihat & dilakukan" },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[介護職|かいごしょく]の[役割|やくわり]", id: "peran petugas kaigo" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 24, ...popIn(useSpringAt(cue() + 2, 14), 0.7) }}>
          <NumBadge n={6} size={64} bg={O} />
          <Icon15 kind="people" size={110} />
          <Icon15 kind="medical" size={110} />
        </div>
        {rows.map((r) => (
          <At key={r.cue} at={cue(r.cue)} icon={r.icon} jp={r.jp} id={r.id} size={44} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 8b: a wish not to be resuscitated → facility rules + medical team. */
const Wish: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("ikuti") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[蘇生|そせい]しない[希望|きぼう]があれば", id: "bila ada permintaan tidak resusitasi", size: 70 }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 24 }}>
        <PCard t={a} icon="family" jp={"[本人|ほんにん]・[家族|かぞく]の\n[希望|きぼう]がある"} id="permintaan dari pengguna atau keluarga" size={46} />
        <Arrow t={b} />
        <PCard t={b} icon="medical" jp={"[施設|しせつ]の[決|き]まりと\n[医療|いりょう]チームの[指示|しじ]に[従|したが]う"} id="ikuti kebijakan fasilitas & arahan tim medis" size={46} hl />
      </div>
    </AbsoluteFill>
  );
};

export const SPEC70: UnitSpec = {
  num: 70,
  part: 1,
  series: "[緊急時|きんきゅうじ]の[対応|たいおう]①",
  seriesId: "Tindakan Darurat",
  stars: 3,
  dir: "v70",
  musicSec: 200,
  terms: ["AED", "kyuukyuu", "sosei", "kaigo", "Aoki-san"],
  spelling: [[/^soseii/, "sosei"]],
  merge: [
    ["ei ii dii", "AED"],
    ["seratus sembilan belas", "119"],
    ["seratus dua puluh", "120"],
    ["seratus", "100"],
    ["tiga puluh", "30"],
  ],
  keep: ["Aoki-san", "kyuukyuu sosei"],
  cover: {
    jp: "[呼|よ]びかけても\n[返事|へんじ]がない。\n[最初|さいしょ]にすることは？",
    id: "Dipanggil tidak menjawab. Apa yang dilakukan pertama?",
    icons: ["alert", "question"],
  },
  hookCue: "Aoki-san",
  title: { cue: "Topik", jp: "[救急蘇生|きゅうきゅうそせい]・[AED|エーイーディー]", id: "Resusitasi dan AED", icons: ["alert", "heart", "medical"], size: 64, beats: ["kyuukyuu"] },
  scenes: [
    { id: "response", cue: "Pertama", spec: { kind: "custom", C: Response } },
    { id: "help", cue: "Kedua", spec: { kind: "custom", C: Help }, enter: "slide" },
    { id: "breath", cue: "Ketiga", spec: { kind: "custom", C: Breath }, enter: "slide" },
    { id: "press", cue: "Keempat", spec: { kind: "custom", C: Press }, enter: "slide" },
    { id: "rate", cue: ["Keempat", "Kecepatan"], spec: { kind: "custom", C: Rate }, enter: "slide" },
    { id: "aedsteps", cue: "Kelima", spec: { kind: "custom", C: AedSteps }, enter: "slide" },
    { id: "notouch", cue: ["Kelima", "Saat"], spec: { kind: "custom", C: NoTouch }, enter: "slide" },
    { id: "role", cue: "Keenam", spec: { kind: "custom", C: Role }, enter: "slide" },
    { id: "wish", cue: ["Keenam", "Bila"], spec: { kind: "custom", C: Wish }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Periksa", jp: "[反応|はんのう]→[助|たす]け・119・[AED|エーイーディー]→[呼吸|こきゅう]", id: "respons, bantuan, napas", size: 40 },
      { cue: "Kompresi", jp: "[胸骨圧迫|きょうこつあっぱく]：[真|ま]ん[中|なか]・[約|やく]5cm・\n100〜120[回|かい]／[分|ふん]", id: "tengah dada, ±5 cm, 100–120 kali per menit", size: 40 },
      { cue: "AED", jp: "[AED|エーイーディー]：[貼|は]る・[音声|おんせい]・[触|さわ]らない", id: "pasang pad, ikuti suara, jangan menyentuh", size: 40 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[青木|あおき]さん",
    lines: [
      "[青木|あおき]さんは、[食堂|しょくどう]で[反応|はんのう]がなく、",
      "[普段|ふだん]どおりの[呼吸|こきゅう]もない[人|ひと]を[見|み]つけた。",
      "[職員|しょくいん]が[2人|ふたり][駆|か]けつけたが、",
      "[AED|エーイーディー]はまだ[手元|てもと]にない。",
    ],
    ask: "どうする？",
    idLines: ["[青木|あおき]さん menemukan orang di ruang makan yang tidak merespons dan tidak bernapas seperti biasa. Dua rekan sudah datang, tetapi AED belum ada.", "Apa yang dilakukan?"],
    askCue: "Apa",
    A: { jp: "[騒|さわ]がしいので[静|しず]かな[部屋|へや]へ[移|うつ]し、\n[看護師|かんごし]を[待|ま]ってから[胸|むね]を[押|お]す", id: "pindahkan ke ruang tenang, tunggu perawat, baru menekan dada", size: 38 },
    B: { jp: "[1人|ひとり]に119[番|ばん]、もう[1人|ひとり]に[AED|エーイーディー]を[頼|たの]み、\nその[場|ば]ですぐ[胸|むね]を[押|お]し[始|はじ]める", id: "minta 119 dan AED ke dua rekan, langsung menekan dada di tempat", size: 38 },
    bEnd: "tempat",
    size: 38,
  },
  ctaCue: "Simpan",
};

export const Video70 = makeUnitVideo(SPEC70);
export const calculateVideo70Metadata = makeMetadata(SPEC70);
