import React from "react";
import { AbsoluteFill } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 69 · 終末期の介護④ · グリーフケア (★★★, kuis A). Unit 15 engine (registered with Unit 14 videos).
// Grief topic: calm, flat icons only (no sick/dying people), slow motion. Content scenes are true facts:
// numbered orange badges / icons, no ✓/✕ (the "do not say" lines are plain grey quotes). Scene 5 split 5a / 5b.
// Subtitle: guriifu kea → grief care, guriifu → grief, Sakamoto-sang → Sakamoto-san.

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

// ---------- scenes ----------
/** Scene 3: ① what grief is. */
const What: React.FC = () => {
  const cue = useCue();
  const def = useSpringAt(cue("Grief") - 4, 14);
  const kinds = useSpringAt(cue("Bentuknya") - 4, 14);
  const note = useSpringAt(cue("Setiap") - 4, 14);
  const feel: { cue: string; jp: string; id: string }[] = [
    { cue: "sedih", jp: "[悲|かな]しみ", id: "sedih" },
    { cue: "marah", jp: "[怒|いか]り", id: "marah" },
    { cue: "bersalah", jp: "[罪悪感|ざいあくかん]", id: "rasa bersalah" },
    { cue: "kosong", jp: "[無感覚|むかんかく]", id: "rasa kosong" },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "グリーフとは", id: "apa itu grief (duka)" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 18 }}>
        <PCard t={def} n={1} icon="thought" jp={"[大切|たいせつ]な[人|ひと]を[亡|な]くしたときの\n[自然|しぜん]な[心|こころ]の[反応|はんのう]"} id="reaksi alami setelah kehilangan" size={42} hl />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, ...popIn(kinds, 0.9) }}>
          {feel.map((x) => (
            <Chip key={x.cue} at={cue(x.cue)} jp={x.jp} id={x.id} />
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, ...rise(note, 0, 20) }}>
          <Icon15 kind="family" size={90} />
          <div style={{ fontSize: 40, fontWeight: 900, color: OD, lineHeight: 1.6 }}>
            <Jp text="[人|ひと]それぞれ・どれも[自然|しぜん]" kanaColor={INK} />
            <div style={{ fontSize: 28, color: INK, lineHeight: 1.1 }}>berbeda tiap orang, semuanya wajar</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
const Chip: React.FC<{ at: number; jp: string; id: string }> = ({ at, jp, id }) => {
  const t = useSpringAt(at - 4, 14);
  return (
    <Card accent={O} style={{ ...rise(t, 0, 24), padding: "6px 18px 10px", textAlign: "center" }}>
      <div style={{ fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.6 }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, color: OD, lineHeight: 1.1 }}>{id}</div>
    </Card>
  );
};

/** Scene 4: ② care workers grieve too. */
const Staff: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 6, 14);
  const b = useSpringAt(cue("Petugas") - 4, 14);
  const c = useSpringAt(cue("Itu") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[介護職|かいごしょく]も[悲|かな]しむ", id: "petugas juga berduka" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", justifyContent: "center", gap: 70 }}>
          <div style={popIn(a, 0.6)}>
            <Icon15 kind="family" size={140} />
          </div>
          <div style={popIn(b, 0.6)}>
            <Icon15 kind="people" size={140} />
          </div>
        </div>
        <PCard t={b} n={2} icon="thought" jp={"[家族|かぞく]だけでなく、\n[介護職|かいごしょく]も[悲|かな]しみを[感|かん]じる"} id="petugas juga bisa merasa sedih" size={44} hl />
        <PCard t={c} icon="heart" jp="[自然|しぜん]な[気持|きも]ち・[弱|よわ]さではない" id="perasaan wajar, bukan kelemahan" size={44} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 5a: ③ how to be with the family — listen, short condolence. */
const Listen: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[家族|かぞく]への[寄|よ]り[添|そ]い", id: "mendampingi keluarga" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 20 }}>
        <At at={cue("Dengarkan")} n={3} icon="meeting" jp={"[評価|ひょうか]せず、\n[最後|さいご]まで[聞|き]く"} id="dengarkan sampai selesai, tanpa menghakimi" size={48} />
        <At at={cue("Sampaikan")} icon="dignity" jp={"[短|みじか]く[心|こころ]のこもった\nお[悔|く]やみ"} id="belasungkawa singkat dan tulus" size={48} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 5b: words that close the feelings; self-blame. */
const Words: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue(["Jangan", "Jangan"]) - 4, 14);
  const c = useSpringAt(cue("Kalimat") - 4, 14);
  const d = useSpringAt(cue("Bila") - 4, 14);
  const quote = (t: number, jp: string, id: string) => (
    <div style={{ ...rise(t, 0, 24), background: "#F3EEEA", border: `4px dashed ${GREY}`, borderRadius: 24, padding: "6px 22px 10px" }}>
      <div style={{ fontSize: 46, fontWeight: 900, color: INK, lineHeight: 1.6 }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 30, fontWeight: 800, color: MUTED, lineHeight: 1.1 }}>{id}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[言|い]わないほうがいい[言葉|ことば]", id: "kata yang sebaiknya tidak diucapkan" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ flex: 1 }}>{quote(a, "「[悲|かな]しまないで」", "\"jangan sedih\"")}</div>
          <div style={{ flex: 1 }}>{quote(b, "「[運命|うんめい]だった」", "\"sudah takdir\"")}</div>
        </div>
        <div style={{ ...rise(c, 0, 20), fontSize: 32, fontWeight: 900, color: INK, textAlign: "center" }}>bisa menutup perasaan mereka</div>
        <At at={cue("Bila")} icon="thought" jp={"[自分|じぶん]を[責|せ]める[家族|かぞく]には、\nすぐ[反論|はんろん]・[説明|せつめい]しない"} id="biarkan keluarga bercerita dulu" size={42} hl={d > 0.5} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6: ④ give time. */
const Time: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[時間|じかん]をあげる", id: "beri waktu" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", justifyContent: "center", ...popIn(a, 0.7) }}>
          <Icon15 kind="calendar" size={130} />
        </div>
        <At at={cue("Duka")} n={4} icon="thought" jp={"[悲|かな]しみは[人|ひと]それぞれ・\n[時間|じかん]がかかる"} id="duka berbeda tiap orang, butuh waktu" size={44} />
        <At at={cue("Jangan")} icon="dignity" jp="「[早|はや]く[忘|わす]れて」と[言|い]わない" id="jangan menyuruh cepat melupakan" size={42} />
        <At at={cue("Cukup")} icon="meeting" jp="そばにいて、[話|はな]したいときに[聞|き]く" id="cukup hadir, dengarkan bila mereka ingin" size={40} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 7: ⑤ self-care for staff. */
const SelfCare: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[職員|しょくいん][自身|じしん]のケア", id: "jaga dirimu sendiri" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 16 }}>
        <At at={cue("Beristirahatlah")} n={5} icon="moon" jp="しっかり[休|やす]む" id="beristirahat dengan cukup" size={46} />
        <At at={cue("Ceritakan")} icon="people" jp={"[気持|きも]ちを[話|はな]し、\nチームで[共有|きょうゆう]する"} id="ceritakan ke rekan / atasan, bagikan dalam tim" size={44} />
        <At at={cue("Jangan")} icon="heart" jp="[一人|ひとり]で[抱|かか]えない" id="jangan dipendam sendirian" size={46} hl />
        <At at={cue("Bila")} icon="clipboard" jp="つらさが[続|つづ]くときは[相談|そうだん]" id="perasaan berat lama: bicarakan untuk dukungan" size={42} />
      </div>
    </AbsoluteFill>
  );
};

export const SPEC69: UnitSpec = {
  num: 69,
  part: 4,
  series: "[終末期|しゅうまつき]の[介護|かいご]④",
  seriesId: "Perawatan Akhir Hayat",
  stars: 3,
  dir: "v69",
  musicSec: 200,
  terms: ["grief", "Grief", "care", "Sakamoto-san"],
  spelling: [
    [/^guriifu/, "grief"],
    [/^Guriifu/, "Grief"],
  ],
  merge: [["grief kea", "grief care"]],
  keep: ["Sakamoto-san", "grief care"],
  cover: {
    jp: "[大切|たいせつ]な[人|ひと]を[亡|な]くした\n[家族|かぞく]に、[何|なに]ができる？",
    id: "Apa yang bisa dilakukan untuk keluarga yang kehilangan orang tersayang?",
    icons: ["family", "question"],
    size: 64,
  },
  hookCue: "Seseorang",
  title: { cue: "Ini", jp: "グリーフケア", id: "Mendampingi yang Berduka", icons: ["family", "meeting", "heart"], size: 72, beats: ["mendampingi"] },
  scenes: [
    { id: "what", cue: "Pertama", spec: { kind: "custom", C: What } },
    { id: "staff", cue: "Kedua", spec: { kind: "custom", C: Staff }, enter: "slide" },
    { id: "listen", cue: "Ketiga", spec: { kind: "custom", C: Listen }, enter: "slide" },
    { id: "words", cue: ["Ketiga", "Jangan"], spec: { kind: "custom", C: Words }, enter: "slide" },
    { id: "time", cue: "Keempat", spec: { kind: "custom", C: Time }, enter: "slide" },
    { id: "selfcare", cue: "Kelima", spec: { kind: "custom", C: SelfCare }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Grief", jp: "グリーフ＝[自然|しぜん]な[反応|はんのう]\n[介護職|かいごしょく]も[感|かん]じる", id: "reaksi alami; petugas pun bisa mengalaminya", size: 40 },
      { cue: "Dengarkan", jp: "[聞|き]く・[励|はげ]ましの[言葉|ことば]で[閉|と]じない・\n[時間|じかん]をあげる", id: "dengarkan, jangan tutup, beri waktu", size: 40 },
      { cue: "Petugas", jp: "[職員|しょくいん]も[休|やす]み、チームで[共有|きょうゆう]", id: "petugas beristirahat dan berbagi dalam tim", size: 40 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[坂本|さかもと]さん",
    lines: ["[家族|かぞく]が「もっと[早|はや]く[病院|びょういん]に", "[連|つ]れて[行|い]っていれば…」と", "[涙|なみだ]を[流|なが]した"],
    ask: "[坂本|さかもと]さんはどうする？",
    idLines: ["Keluarga menangis dan berkata, \"Seandainya saya membawanya ke rumah sakit lebih awal…\"", "Apa yang dilakukan [坂本|さかもと]さん?"],
    askCue: "Apa",
    A: { jp: "[反論|はんろん]も[評価|ひょうか]もせず、\n[話|はなし]が[終|お]わるまで[静|しず]かに[聞|き]く", id: "tanpa membantah atau menilai, mendengarkan sampai selesai", size: 38 },
    B: { jp: "すぐに「あなたのせいではありません、\n[運命|うんめい]でした」と[説明|せつめい]する", id: "segera menjelaskan \"itu bukan salah Anda, sudah takdir\"", size: 38 },
    bEnd: "takdir",
    size: 40,
  },
  ctaCue: "Simpan",
};

export const Video69 = makeUnitVideo(SPEC69);
export const calculateVideo69Metadata = makeMetadata(SPEC69);
