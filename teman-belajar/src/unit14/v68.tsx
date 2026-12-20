import React from "react";
import { AbsoluteFill } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { GREY, Head, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 68 · 終末期の介護③ · 臨終期の変化 (★★★, kuis B). Unit 15 engine (registered with Unit 14 videos).
// End-of-life topic: calm, flat icons only (no sick/dying people), slow motion. Content scenes are true facts:
// numbered orange badges / icons, no ✓/✕. Subtitle: Maeda-sang → Maeda-san (TTS patched "Ma-eda-sang").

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
/** Scene 3: ① common changes. */
const Changes: React.FC = () => {
  const cue = useCue();
  const note = useSpringAt(cue("Tetapi") - 4, 14);
  const rows: { cue: string; icon: Icon15Kind; jp: string; id: string }[] = [
    { cue: "Makan", icon: "heart", jp: "[食|た]べる・[飲|の]む[量|りょう]が[減|へ]る", id: "makan & minum berkurang" },
    { cue: "Waktu", icon: "moon", jp: "[眠|ねむ]る[時間|じかん]が[長|なが]くなる", id: "waktu tidur lebih panjang" },
    { cue: "Cara", icon: "body", jp: "[呼吸|こきゅう]が[変|か]わる", id: "cara bernapas berubah" },
    { cue: "Tangan", icon: "alert", jp: "[手足|てあし]が[冷|つめ]たくなる", id: "tangan & kaki terasa dingin" },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "よくある[変化|へんか]", id: "perubahan yang umum" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 14 }}>
        {rows.map((r, i) => (
          <At key={r.cue} at={cue(r.cue)} n={i === 0 ? 1 : undefined} icon={r.icon} jp={r.jp} id={r.id} size={44} />
        ))}
        <Note t={note} jp="[人|ひと]によって[違|ちが]う" id="berbeda pada tiap orang" />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 4: ② the care worker's attitude. */
const Attitude: React.FC = () => {
  const cue = useCue();
  const rows: { cue: string | string[]; icon: Icon15Kind; jp: string; id: string }[] = [
    { cue: "Tetap", icon: "dignity", jp: "[人間|にんげん]としての[尊厳|そんげん]を[守|まも]る", id: "tetap hormati martabatnya" },
    { cue: "Rawat", icon: "heart", jp: "[口|くち]の[中|なか]・[清潔|せいけつ]・\n[楽|らく]な[姿勢|しせい]を[整|ととの]える", id: "rawat mulut, kebersihan, posisi nyaman" },
    { cue: ["Rawat", "Tetap"], icon: "thought", jp: "[声|こえ]をかけ[続|つづ]ける", id: "tetap ajak bicara dengan lembut" },
    { cue: "Jangan", icon: "dignity", jp: "[無理|むり]に[食|た]べさせない", id: "jangan memaksa makan" },
    { cue: "Dan", icon: "alert", jp: "あわてない", id: "jangan panik" },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[介護職|かいごしょく]の[関|かか]わり", id: "sikap petugas" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 10 }}>
        {rows.map((r, i) => (
          <Row5 key={i} at={cue(r.cue)} n={i + 1} icon={r.icon} jp={r.jp} id={r.id} />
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

/** Scene 5: ③ do not judge alone → report at once. */
const Report: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 6, 14);
  const b = useSpringAt(cue("Perubahan") - 4, 14);
  const icons: Icon15Kind[] = ["clipboard", "medical", "people"];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "すぐ[報告|ほうこく]", id: "segera laporkan" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 24 }}>
        <PCard t={a} n={3} icon="thought" jp="[自分|じぶん]で[判断|はんだん]しない" id="petugas tidak menilai sendiri" size={46} />
        <div style={{ textAlign: "center", fontSize: 60, fontWeight: 900, color: OD, lineHeight: 0.8, ...popIn(b, 0.6) }}>↓</div>
        <PCard t={b} jp={"すぐ[看護師|かんごし]・チームに\n[報告|ほうこく]する"} id="perubahan sekecil apa pun: segera lapor ke perawat / tim" size={46} hl />
        <div style={{ display: "flex", justifyContent: "center", gap: 60 }}>
          {icons.map((k, i) => (
            <div key={k} style={popIn(Math.max(0, Math.min(1, b * 1.6 - i * 0.3)), 0.6)}>
              <Icon15 kind={k} size={120} />
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6: ④ support the family. */
const Family: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[家族|かぞく]を[支|ささ]える", id: "dukung keluarga" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ display: "flex", justifyContent: "center", ...popIn(a, 0.7) }}>
          <Icon15 kind="family" size={150} />
        </div>
        <At at={cue("Dengarkan")} n={4} icon="thought" jp="[気持|きも]ちを[聞|き]く" id="dengarkan perasaan mereka dengan tenang" size={46} />
        <At at={cue("Pertanyaan")} icon="medical" jp={"[医療|いりょう]の[説明|せつめい]は\n[看護師|かんごし]・[医師|いし]へ"} id="pertanyaan medis: serahkan ke perawat / dokter" size={46} />
      </div>
    </AbsoluteFill>
  );
};

export const SPEC68: UnitSpec = {
  num: 68,
  part: 3,
  series: "[終末期|しゅうまつき]の[介護|かいご]③",
  seriesId: "Perawatan Akhir Hayat",
  stars: 3,
  dir: "v68",
  musicSec: 200,
  terms: ["Maeda-san"],
  spelling: [],
  keep: ["Maeda-san"],
  cover: {
    jp: "[最期|さいご]が[近|ちか]づくと、\n[体|からだ]はどう[変|か]わる？\n[介護職|かいごしょく]は[何|なに]をする？",
    id: "Saat akhir hayat mendekat, tubuh berubah bagaimana? Apa yang dilakukan petugas?",
    icons: ["body", "question"],
  },
  hookCue: "Ketika",
  title: { cue: "Ini", jp: "[臨終期|りんじゅうき]の[変化|へんか]", id: "Perubahan di Akhir Hayat", icons: ["body", "dignity", "family"], size: 70, beats: ["perubahan"] },
  scenes: [
    { id: "changes", cue: "Pertama", spec: { kind: "custom", C: Changes } },
    { id: "attitude", cue: "Kedua", spec: { kind: "custom", C: Attitude }, enter: "slide" },
    { id: "report", cue: "Ketiga", spec: { kind: "custom", C: Report }, enter: "slide" },
    { id: "family", cue: "Keempat", spec: { kind: "custom", C: Family }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Makan", jp: "[食|た]べる・[飲|の]む[量|りょう]の[減少|げんしょう]・[眠|ねむ]りが[長|なが]い・\n[呼吸|こきゅう]の[変化|へんか]・[手足|てあし]の[冷|ひ]え", id: "perubahan yang umum", size: 38 },
      { cue: "Hormati", jp: "[尊厳|そんげん]・[口|くち]のケア・[清潔|せいけつ]・[姿勢|しせい]・[声|こえ]かけ", id: "martabat, kebersihan, posisi, ajak bicara", size: 38 },
      { cue: "Jangan", jp: "あわてない・[自分|じぶん]で[判断|はんだん]しない・\n[無理|むり]に[食|た]べさせない・すぐ[報告|ほうこく]", id: "jangan panik, jangan menilai sendiri, lapor", size: 38 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[前田|まえだ]さん",
    lines: ["[前田|まえだ]さんは、いつもよく", "[食|た]べる[利用者|りようしゃ]が、[今日|きょう]は", "ほとんど[食|た]べないことに[気|き]づいた"],
    ask: "[前田|まえだ]さんはどうする？",
    idLines: ["[前田|まえだ]さん melihat pengguna yang biasanya makan banyak, hari ini hampir tidak makan.", "Apa yang dilakukan [前田|まえだ]さん?"],
    askCue: "Apa",
    A: { jp: "[元気|げんき]が[戻|もど]るように、\n[説得|せっとく]して[全部|ぜんぶ][食|た]べさせる", id: "membujuk pengguna menghabiskan semua makanan supaya tenaganya pulih", size: 38 },
    B: { jp: "[様子|ようす]を[記録|きろく]し、\nすぐ[看護師|かんごし]に[報告|ほうこく]する", id: "mencatat keadaan pengguna, lalu segera melapor ke perawat", size: 38 },
    bEnd: "perawat",
    size: 40,
  },
  ctaCue: "Simpan",
};

export const Video68 = makeUnitVideo(SPEC68);
export const calculateVideo68Metadata = makeMetadata(SPEC68);
