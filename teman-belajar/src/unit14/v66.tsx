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

// Video 66 · 終末期の介護① · ACP (★★★, kuis B). Unit 15 engine (registered with Unit 14 videos).
// End-of-life topic: calm, flat icons only (no sick/dying people), slow motion. Content scenes are true facts:
// numbered orange badges / icons, no ✓/✕. Narration says "A C P" (p1) / "Ei-si-pi" (p2): subtitle "ACP";
// jinsee → jinsei, Fujita-sang → Fujita-san.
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
/** Scene 3: ① what ACP is — the person, family and care team talk ahead and share. */
const What: React.FC = () => {
  const cue = useCue();
  const def = useSpringAt(cue("adalah") - 4, 14);
  const who: { cue: string; icon: Icon15Kind; jp: string; id: string }[] = [
    { cue: "pengguna", icon: "thought", jp: "[本人|ほんにん]", id: "pengguna" },
    { cue: "keluarga", icon: "family", jp: "[家族|かぞく]", id: "keluarga" },
    { cue: "tim", icon: "medical", jp: "[医療|いりょう]・ケア\nのチーム", id: "tim medis & perawatan" },
  ];
  const share = useSpringAt(cue("membagikannya") - 4, 14);
  const nick = useSpringAt(cue("Jepang") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[ACP|エーシーピー]とは", id: "apa itu ACP" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 18 }}>
        <PCard t={def} n={1} jp={"[本人|ほんにん]が[望|のぞ]む[医療|いりょう]やケアを\n[前|まえ]もって[話|はな]し[合|あ]い、[共有|きょうゆう]する"} id="membicarakan lebih dulu perawatan yang diinginkan, lalu membagikannya" size={42} hl />
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          {who.map((w) => (
            <Who key={w.cue} at={cue(w.cue)} icon={w.icon} jp={w.jp} id={w.id} />
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, ...popIn(share, 0.7) }}>
          <Icon15 kind="meeting" size={96} />
          <div style={{ fontSize: 40, fontWeight: 900, color: OD, lineHeight: 1.6 }}>
            <Jp text="[話|はな]し[合|あ]って[共有|きょうゆう]" kanaColor={INK} />
            <div style={{ fontSize: 28, color: INK, lineHeight: 1 }}>berbincang & berbagi</div>
          </div>
        </div>
        <Note t={nick} label="[愛称|あいしょう]" jp="「[人生会議|じんせいかいぎ]」" id="julukan: rapat kehidupan" />
      </div>
    </AbsoluteFill>
  );
};
const Who: React.FC<{ at: number; icon: Icon15Kind; jp: string; id: string }> = ({ at, icon, jp, id }) => {
  const t = useSpringAt(at - 4, 14);
  return (
    <Card accent={O} style={{ ...rise(t, 0, 30), flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "10px 8px 12px", textAlign: "center" }}>
      <Icon15 kind={icon} size={88} />
      <div style={{ fontSize: 38, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "pre-line" }}>
        {jp.split("\n").map((l) => (
          <div key={l}>
            <Jp text={l} kanaColor={INK} />
          </div>
        ))}
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, color: OD, lineHeight: 1.2 }}>{id}</div>
    </Card>
  );
};

/** Scene 4: ② feelings change → talk again and again. */
const Again: React.FC = () => {
  const cue = useCue();
  const f = useCurrentFrame();
  const a = useSpringAt(cue("pendapat") - 4, 14);
  const b = useSpringAt(cue("Dibicarakan") - 4, 14);
  const spin = ((f - cue()) * 0.6) % 360;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[何度|なんど]でも[話|はな]し[合|あ]う", id: "dibicarakan berulang kali" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 24, alignItems: "stretch" }}>
        <PCard t={a} n={2} icon="thought" jp="[考|かんが]えは[変|か]わることがある" id="pendapat seseorang bisa berubah" size={44} />
        <div style={{ display: "flex", justifyContent: "center", ...popIn(Math.max(a, b), 0.7) }}>
          <svg viewBox="0 0 200 200" width={200} height={200}>
            <g transform={`rotate(${spin} 100 100)`}>
              <path d="M100 30 A70 70 0 1 1 34 76" fill="none" stroke={O} strokeWidth={16} strokeLinecap="round" />
              <path d="M14 70 L36 96 L58 66 Z" fill={O} stroke={O} strokeWidth={6} strokeLinejoin="round" />
            </g>
          </svg>
        </div>
        <PCard t={b} icon="meeting" jp="[何度|なんど]でも[話|はな]し[合|あ]う" id="dibicarakan berulang kali, bukan sekali" size={44} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 5: ③ what the care worker does. */
const Role: React.FC = () => {
  const cue = useCue();
  const rows: { cue: string | string[]; n: number; icon: Icon15Kind; jp: string; id: string }[] = [
    { cue: "mendengarkan", n: 1, icon: "thought", jp: "[本人|ほんにん]の[思|おも]いを\n[最後|さいご]まで[聞|き]く", id: "dengarkan perasaan pengguna sampai selesai" },
    { cue: ["selesai", "Petugas"], n: 2, icon: "dignity", jp: "[自分|じぶん]の[価値観|かちかん]で[決|き]めない", id: "tidak memutuskan dengan nilai diri sendiri" },
    { cue: "Dan", n: 3, icon: "clipboard", jp: "[聞|き]いたことをチームに\n[報告|ほうこく]・[共有|きょうゆう]", id: "laporkan dan bagikan ke tim" },
  ];
  const team = useSpringAt(cue("tim") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[介護職|かいごしょく]にできること", id: "yang bisa dilakukan petugas" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 16 }}>
        {rows.map((r) => (
          <At key={r.n} at={cue(r.cue)} n={r.n} icon={r.icon} jp={r.jp} id={r.id} size={42} />
        ))}
        <div style={{ display: "flex", justifyContent: "center", ...popIn(team, 0.7) }}>
          <Icon15 kind="people" size={120} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6: supporting the decision — three steps. */
const Decide: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const note = useSpringAt(cue("Pengguna") - 4, 14);
  const steps: { cue: string; n: number; jp: string; id: string }[] = [
    { cue: "Satu", n: 1, jp: "[選択肢|せんたくし]を[示|しめ]す", id: "tunjukkan pilihan-pilihannya" },
    { cue: "Dua", n: 2, jp: "[良|よ]い[点|てん]・[悪|わる]い[点|てん]を[説明|せつめい]する", id: "jelaskan sisi baik & buruk" },
    { cue: "Tiga", n: 3, jp: "[本人|ほんにん]が[選|えら]んで[決|き]める", id: "pengguna sendiri yang memilih" },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[意思決定|いしけってい]の[支援|しえん]", id: "mendukung pengambilan keputusan" }} />
      <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "center", ...popIn(a, 0.7) }}>
          <Icon15 kind="choose" size={110} />
        </div>
        {steps.map((s, i) => (
          <React.Fragment key={s.n}>
            {i > 0 && <div style={{ textAlign: "center", fontSize: 40, fontWeight: 900, color: OD, lineHeight: 0.8 }}>↓</div>}
            <At at={cue(s.cue)} n={s.n} jp={s.jp} id={s.id} size={42} hl={s.n === 3} />
          </React.Fragment>
        ))}
        <Note t={note} jp={"[医療|いりょう]の[判断|はんだん]は[本人|ほんにん]・[家族|かぞく]・\n[医療職|いりょうしょく]の[話|はな]し[合|あ]いで"} id="keputusan medis: dibahas dengan keluarga & tim medis" />
      </div>
    </AbsoluteFill>
  );
};

export const SPEC66: UnitSpec = {
  num: 66,
  part: 1,
  series: "[終末期|しゅうまつき]の[介護|かいご]①",
  seriesId: "Perawatan Akhir Hayat",
  stars: 3,
  dir: "v66",
  musicSec: 200,
  terms: ["ACP", "jinsei", "kaigi", "Fujita-san", "Advance", "Care", "Planning"],
  spelling: [
    [/^Ei-si-pi/, "ACP"],
    [/^ei-si-pi/, "ACP"],
    [/^jinsee/, "jinsei"],
  ],
  merge: [["a c p", "ACP"]],
  keep: ["Fujita-san", "jinsei kaigi", "Advance Care Planning"],
  cover: {
    jp: "[最期|さいご]まで、\nどう[過|す]ごしたいか。\n[誰|だれ]が[決|き]める？",
    id: "Bagaimana ingin menjalani hari-hari ke depan. Siapa yang memutuskan?",
    icons: ["thought", "question"],
  },
  hookCue: "Bagaimana",
  title: { cue: "Ini", jp: "[ACP|エーシーピー]／\nアドバンス・ケア・プランニング", id: "Rencana Perawatan Bersama Pengguna", icons: ["thought", "meeting", "plan"], size: 54, beats: ["Advance"] },
  scenes: [
    { id: "what", cue: "Pertama", spec: { kind: "custom", C: What } },
    { id: "again", cue: "Kedua", spec: { kind: "custom", C: Again }, enter: "slide" },
    { id: "role", cue: "Ketiga", spec: { kind: "custom", C: Role }, enter: "slide" },
    { id: "decide", cue: "Cara", spec: { kind: "custom", C: Decide }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "ACP", jp: "[ACP|エーシーピー]＝[望|のぞ]む[医療|いりょう]・ケアを\n[前|まえ]もって[話|はな]し[合|あ]い[共有|きょうゆう]", id: "dibicarakan dulu, lalu dibagikan", size: 40 },
      { cue: "Pendapat", jp: "[考|かんが]えは[変|か]わるので[何度|なんど]でも", id: "pendapat berubah: dibicarakan berulang kali", size: 40 },
      { cue: "Petugas", jp: "[介護職|かいごしょく]は[聞|き]く・[自分|じぶん]で[決|き]めない・\nチームに[報告|ほうこく]", id: "mendengar, tidak memutuskan, melapor", size: 40 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[藤田|ふじた]さん",
    lines: ["[利用者|りようしゃ]が[藤田|ふじた]さんに、これからの", "[医療|いりょう]やケアについての[希望|きぼう]を[話|はな]した"],
    ask: "[藤田|ふじた]さんはどうする？",
    idLines: ["Pengguna menceritakan kepada [藤田|ふじた]さん harapannya tentang pengobatan dan perawatan ke depan.", "Apa yang dilakukan [藤田|ふじた]さん?"],
    askCue: "Apa",
    A: { jp: "「[必|かなら]ず[叶|かな]えます」と[約束|やくそく]し、\nチームには[伝|つた]えずに[秘密|ひみつ]にする", id: "berjanji \"pasti saya wujudkan\", lalu merahasiakannya dari tim", size: 38 },
    B: { jp: "[最後|さいご]までじっくり[聞|き]き、\nその[内容|ないよう]をチームに[報告|ほうこく]する", id: "mendengarkan sampai selesai, lalu melaporkan isinya kepada tim", size: 38 },
    bEnd: "tim",
    size: 40,
  },
  ctaCue: "Simpan",
};

export const Video66 = makeUnitVideo(SPEC66);
export const calculateVideo66Metadata = makeMetadata(SPEC66);
