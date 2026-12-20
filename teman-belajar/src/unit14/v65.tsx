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

// Video 65 · 睡眠の介護② · 不眠と睡眠の効果／介護のポイント (★★★, kuis A). Unit 15 engine (registered with Unit 14 videos).
// Flat icons only. All content scenes are true facts: numbered orange badges / icons, no ✓/✕.
// The 室内環境 example (明るすぎない・うるさくない) is a small grey "contoh umum" line, not exam text.
// Narration avoids the word 睡眠 (read "swi-" by the TTS); subtitles: fuming → fumin, Ishii-sang → Ishii-san.
// Furigana labels ≥ 38, Indonesian ≥ 28, content ends ≥ 40 px above the subtitle box.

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
/** Scene 3: ① effects of good sleep. */
const Effects: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const rest = useSpringAt(cue("Tidur") - 4, 14);
  const rows: { cue: string; icon: Icon15Kind; jp: string; id: string }[] = [
    { cue: "Satu", icon: "bulb", jp: "[記憶|きおく]の[定着|ていちゃく]", id: "ingatan jadi menetap" },
    { cue: "Dua", icon: "body", jp: "[脳|のう]やからだの[疲|つか]れをとる", id: "lelah otak dan tubuh hilang" },
    { cue: "Tiga", icon: "shield", jp: "[免疫力|めんえきりょく]の[向上|こうじょう]", id: "daya tahan tubuh meningkat" },
    { cue: "Empat", icon: "heart", jp: "ストレスの[緩和|かんわ]", id: "stres mereda" },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[質|しつ]のよい[睡眠|すいみん]の[効果|こうか]", id: "manfaat tidur berkualitas" }} />
      <div style={{ position: "absolute", top: 400, left: L, width: W, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, ...popIn(a, 0.8) }}>
          <NumBadge n={1} size={58} bg={O} />
          <div style={{ flex: 1, ...rise(rest, 0, 20) }}>
            <TextPair jp="[睡眠|すいみん]は[脳|のう]を[定期的|ていきてき]に[休|やす]ませる" id="tidur membuat otak beristirahat secara berkala" size={38} idSize={28} />
          </div>
        </div>
        {rows.map((r) => (
          <At key={r.cue} at={cue(r.cue)} icon={r.icon} jp={r.jp} id={r.id} size={44} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 4: ② 不眠 — definition, examples, cause, symptoms. */
const Fumin: React.FC = () => {
  const cue = useCue();
  const def = useSpringAt(cue("Fumin") - 4, 14);
  const ex: { cue: string; jp: string; id: string }[] = [
    { cue: "Misalnya", jp: "[眠|ねむ]った[気|き]がしない", id: "merasa belum tidur" },
    { cue: "sulit", jp: "[寝|ね]つきが[悪|わる]い", id: "sulit mulai tidur" },
    { cue: "terbangun", jp: "[途中|とちゅう]で[目|め]が[覚|さ]める", id: "terbangun di tengah malam" },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[不眠|ふみん]", id: "sulit tidur" }} />
      <div style={{ position: "absolute", top: 408, left: L, width: W, display: "flex", flexDirection: "column", gap: 14 }}>
        <PCard t={def} n={2} jp={"[不眠|ふみん]＝[睡眠|すいみん]が\n[十分|じゅうぶん]でない[状態|じょうたい]"} id="sulit tidur = tidur tidak cukup" size={44} hl />
        <div style={{ display: "flex", flexDirection: "column", gap: 2, paddingLeft: 24 }}>
          {ex.map((e) => (
            <ExRow key={e.cue} at={cue(e.cue)} jp={e.jp} id={e.id} />
          ))}
        </div>
        <At at={cue("Penyebabnya")} icon="thought" jp={"[原因|げんいん]：[日中|にっちゅう]の[生活習慣|せいかつしゅうかん]・\nこころの[動|うご]き"} id="penyebab: kebiasaan siang hari, keadaan perasaan" size={40} />
        <At at={cue("Gejalanya")} icon="alert" jp={"[症状|しょうじょう]：イライラ[感|かん]・\n[疲労感|ひろうかん]・[倦怠感|けんたいかん]"} id="gejala: mudah kesal, lelah, lesu" size={40} />
      </div>
    </AbsoluteFill>
  );
};
const ExRow: React.FC<{ at: number; jp: string; id: string }> = ({ at, jp, id }) => {
  const t = useSpringAt(at - 4, 14);
  return (
    <div style={{ ...rise(t, 0, 24), display: "flex", alignItems: "baseline", gap: 16 }}>
      <span style={{ width: 16, height: 16, borderRadius: 8, background: OD, display: "inline-block", flexShrink: 0, translate: "0 -6px" }} />
      <span style={{ fontSize: 38, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={INK} />
      </span>
      <span style={{ fontSize: 28, fontWeight: 800, color: INK }}>{id}</span>
    </div>
  );
};

/** Scene 5: ③ the two focus points of the care worker. */
const Care: React.FC = () => {
  const cue = useCue();
  const two = useSpringAt(cue("Fokusnya") - 4, 14);
  const room = cue(["ritme", "atur"]);
  const note = useSpringAt(room + 20, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[介護職|かいごしょく]にできること", id: "yang bisa dilakukan petugas" }} />
      <div style={{ position: "absolute", top: 400, left: L, width: W, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, ...popIn(two, 0.8) }}>
          <NumBadge n={3} size={58} bg={O} />
          <div style={{ fontSize: 30, fontWeight: 900, color: INK }}>dua hal utama</div>
        </div>
        <At at={cue("ritme")} icon="calendar" jp={"[利用者|りようしゃ]の[生活|せいかつ]の\nリズムを[整|ととの]える"} id="atur ritme hidup pengguna" size={46} />
        <At at={room} icon="house" jp="[室内環境|しつないかんきょう]を[整|ととの]える" id="atur suasana kamar" size={46} />
        <Note t={note} label="[例|れい]" jp="[明|あか]るすぎない・うるさくない" id="contoh umum: tidak terlalu terang, tidak berisik" />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6: the other points (covered in video 64) + medical staff. */
const More: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const prev = useSpringAt(cue("sudah") - 4, 14);
  const icons: Icon15Kind[] = ["sun", "walkPair", "moon"];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[介護|かいご]のポイント", id: "poin perawatan lainnya" }} />
      <div style={{ position: "absolute", top: 400, left: L, width: W, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", justifyContent: "center", gap: 60 }}>
          {icons.map((k, i) => (
            <div key={k} style={popIn(Math.max(0, Math.min(1, a * 1.6 - i * 0.3)), 0.6)}>
              <Icon15 kind={k} size={130} />
            </div>
          ))}
        </div>
        <PCard t={a} jp={"[日光|にっこう]・[適度|てきど]な[運動|うんどう]・\n[長|なが]い[昼寝|ひるね]をしない"} id="sinar matahari, gerak cukup, tidak tidur siang lama" size={42} />
        <div style={{ ...rise(prev, 0, 20), textAlign: "center" }}>
          <span style={{ border: `4px solid ${GREY}`, borderRadius: 999, padding: "6px 22px", fontSize: 30, fontWeight: 900, color: MUTED }}>sudah dibahas di video sebelumnya</span>
        </div>
        <At at={cue("Kalau")} icon="medical" jp={"[生活|せいかつ]に[支障|ししょう]があれば\n[医療職|いりょうしょく]と[連携|れんけい]"} id="hidup terganggu: kerja sama tenaga medis" size={44} hl />
      </div>
    </AbsoluteFill>
  );
};

export const SPEC65: UnitSpec = {
  num: 65,
  part: 2,
  series: "[睡眠|すいみん]の[介護|かいご]②",
  seriesId: "Perawatan Tidur",
  stars: 3,
  dir: "v65",
  musicSec: 200,
  terms: ["fumin", "Fumin", "Ishii-san"],
  spelling: [
    [/^fuming/, "fumin"],
    [/^Fuming/, "Fumin"],
  ],
  keep: ["Ishii-san"],
  cover: {
    jp: "[睡眠|すいみん]は\n[眠気|ねむけ]をとるだけ？",
    id: "Tidur hanya untuk menghilangkan kantuk?",
    icons: ["moon", "question"],
  },
  hookCue: "Tidur",
  title: { cue: "Ini", jp: "[不眠|ふみん]と[睡眠|すいみん]の[効果|こうか]／\n[介護|かいご]のポイント", id: "Manfaat Tidur & Sulit Tidur", icons: ["moon", "heart", "medical"], size: 60, beats: ["manfaat"] },
  scenes: [
    { id: "effects", cue: "Pertama", spec: { kind: "custom", C: Effects } },
    { id: "fumin", cue: "Kedua", spec: { kind: "custom", C: Fumin }, enter: "slide" },
    { id: "care", cue: "Ketiga", spec: { kind: "custom", C: Care }, enter: "slide" },
    { id: "more", cue: "Cahaya", spec: { kind: "custom", C: More }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Tidur", jp: "[睡眠|すいみん]の[効果|こうか]：[記憶|きおく]・[疲|つか]れをとる・\n[免疫力|めんえきりょく]・ストレス[緩和|かんわ]", id: "ingatan, lelah hilang, daya tahan, stres reda", size: 38 },
      { cue: "Fumin", jp: "[不眠|ふみん]＝[睡眠|すいみん]が[十分|じゅうぶん]でない[状態|じょうたい]", id: "sulit tidur = tidur tidak cukup", size: 38 },
      { cue: "Penyebabnya", jp: "[原因|げんいん]：[日中|にっちゅう]の[生活習慣|せいかつしゅうかん]・こころの[動|うご]き", id: "penyebab: kebiasaan siang hari, perasaan", size: 38 },
      { cue: "Gejalanya", jp: "[症状|しょうじょう]：イライラ・[疲労感|ひろうかん]・[倦怠感|けんたいかん]", id: "gejala: mudah kesal, lelah, lesu", size: 38 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[石井|いしい]さん",
    lines: ["[石井|いしい]さんは、[最近|さいきん]イライラして", "[元気|げんき]がなく、よく[眠|ねむ]れていない", "[様子|ようす]の[利用者|りようしゃ]を[担当|たんとう]している"],
    ask: "どうする？",
    idLines: ["[石井|いしい]さん merawat pengguna yang belakangan mudah kesal, lesu, dan tampak kurang tidur.", "Apa yang dilakukan?"],
    askCue: "Mana",
    A: { jp: "[日中|にっちゅう]の[過|す]ごし[方|かた]と[部屋|へや]の[環境|かんきょう]を[確|たし]かめ、\n[生活|せいかつ]に[支障|ししょう]があれば[医療職|いりょうしょく]と[連携|れんけい]する", id: "periksa siang hari & kamar pengguna; bila hidup terganggu, kerja sama tenaga medis", size: 38 },
    B: { jp: "[早|はや]く[眠|ねむ]れるように、[自分|じぶん]が[持|も]っている\n[睡眠薬|すいみんやく]を[利用者|りようしゃ]に[渡|わた]す", id: "memberi obat tidur milik sendiri supaya pengguna cepat tidur", size: 38 },
    bEnd: "cepat",
    size: 40,
  },
  ctaCue: "Simpan",
};

export const Video65 = makeUnitVideo(SPEC65);
export const calculateVideo65Metadata = makeMetadata(SPEC65);
