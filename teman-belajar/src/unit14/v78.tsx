import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Card, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { useSpringAt } from "../components/materi/motion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitProps, UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15 } from "../unit15/Icons15";
import { Head, INK, O, TextPair, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, CLAY_SHADOW, RAISED, RAISED_SM, clayFill } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { StepFlow } from "../components/materi/StepPills";
import { At, Balloon, PCard, Pages, Stage, enter, still } from "./v77";

// Video 78 · 記録① · 記録の書き方 (★★★, kuis B, jawaban di layar). Unit 15 engine, look "clay", closing "site".
// One paper sheet (後藤さん's lunch record, own design, not a facility form) stays in the same place from scene 3b to 7
// (scenes change with a plain crossfade) and fills in step by step; in 7 it is re-ordered into S/O/A/P rows.
// SOAP bar (S・O・A・P pills) from 7a, active letter orange. Quiz: 遠藤さん (staff, own hair/colour), no fall drawn.
// Furigana ≥ 18 px (RT_MIN). No purple/pink. Content stays above the subtitle (y < 1350).

const L = SAFE.left;
const W = SAFE_WIDTH;

const GOTOU: ClayPersonProps = { role: "elder", sex: "f", hair: "bob", hairColor: "#D9D5D0", shirt: "#8DA2B8", pants: "#7E8C99" };
const S1: ClayPersonProps = { role: "staff", sex: "m", hair: "short", shirt: "#6F8FAF", pants: "#4A4E57" };
const S2: ClayPersonProps = { role: "staff", sex: "f", hair: "short", hairColor: "#6B4A33", shirt: "#93B5A0", pants: "#5B6470" };
const S3: ClayPersonProps = { role: "staff", sex: "m", hair: "side", hairColor: "#5A3D2B", shirt: "#E2CFAE", pants: "#6B5E57" };
/** quiz: 遠藤さん */
const ENDOU: ClayPersonProps = { role: "staff", sex: "m", hair: "side", hairColor: "#2E2622", shirt: "#4E5D78" };

// ---------- the record sheet ----------
const SHEET_TOP = 400;
const RED = "#D9480F"; // strike-through = "wrong" (red only for wrong)
type SheetState = {
  meta?: number;
  bad?: number;
  strike?: number;
  good?: number;
  quote?: number;
  temp?: number;
  /** SOAP layout: progress per row (S, O, A, P) */
  soap?: [number, number, number, number];
  /** highlighted SOAP rows */
  hl?: string;
};
const Row: React.FC<{ t: number; children: React.ReactNode; h?: number }> = ({ t, children, h = 60 }) => {
  if (t <= 0.001) return null;
  return (
    <div style={{ height: t > 0.995 ? undefined : h * t, overflow: t > 0.995 ? undefined : "hidden" }}>
      <div style={{ ...still({ opacity: Math.min(1, t * 1.6), translate: `${(1 - t) * 30}px 0px` }, t), minHeight: h, display: "flex", alignItems: "flex-end", paddingBottom: 4, boxSizing: "border-box" }}>{children}</div>
    </div>
  );
};
const txt: React.CSSProperties = { fontSize: 34, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" };
const Sign: React.FC = () => (
  <svg width={90} height={34} viewBox="0 0 90 34" style={{ marginLeft: 6, marginBottom: 6 }}>
    <path d="M4 26 Q14 4 22 22 Q28 34 36 14 Q42 2 48 22 Q54 30 64 16 Q72 8 86 20" fill="none" stroke="#5A4A42" strokeWidth={4} strokeLinecap="round" />
  </svg>
);
const Letter: React.FC<{ l: string; on: boolean }> = ({ l, on }) => (
  <div
    style={{
      width: 52,
      height: 52,
      borderRadius: 26,
      flexShrink: 0,
      marginRight: 16,
      marginBottom: 4,
      background: on ? clayFill(O) : CLAY_BG,
      boxShadow: on ? CLAY_SHADOW : RAISED_SM,
      color: on ? "#FFFFFF" : "#6B5E57",
      fontSize: 32,
      fontWeight: 900,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {l}
  </div>
);
const Sheet: React.FC<{ s: SheetState; top?: number }> = ({ s, top = SHEET_TOP }) => {
  const soap = s.soap;
  const row = (l: string, i: number, jp: string) =>
    soap && (
      <Row key={l} t={soap[i]} h={64}>
        <Letter l={l} on={!!s.hl?.includes(l)} />
        <div style={{ ...txt, background: s.hl?.includes(l) ? CLAY_EMPH : undefined, borderRadius: 14, padding: "0 8px" }}>
          <Jp text={jp} kanaColor={INK} />
        </div>
      </Row>
    );
  return (
    <div style={{ position: "absolute", top, left: L + 20, width: W - 40, fontFamily: FONT }}>
      <div
        style={{
          background: "#FFFDF8",
          backgroundImage: "repeating-linear-gradient(180deg, transparent 0px, transparent 63px, #EFE4D8 63px, #EFE4D8 66px)",
          backgroundPosition: "0 52px",
          borderRadius: 30,
          boxShadow: RAISED,
          border: "3px solid #E3D3C2",
          padding: "26px 30px 20px",
          position: "relative",
        }}
      >
        <div style={{ position: "absolute", top: -22, left: "50%", translate: "-50% 0", width: 150, height: 40, borderRadius: 14, background: clayFill("#7C828C"), boxShadow: CLAY_SHADOW }} />
        <div style={{ ...txt, fontSize: 38, color: INK, borderBottom: `4px solid ${O}`, paddingBottom: 2, marginBottom: 4 }}>
          <Jp text="[後藤|ごとう]さん　[昼食|ちゅうしょく]の[記録|きろく]" kanaColor={INK} />
        </div>
        <Row t={s.meta ?? 0}>
          <div style={{ ...txt, fontSize: 32, display: "flex", alignItems: "flex-end" }}>
            <span>12/24　12:30　</span>
            <Jp text="[記録者|きろくしゃ]：" kanaColor={INK} />
            <Sign />
          </div>
        </Row>
        {!soap && (
          <>
            <Row t={s.bad ?? 0}>
              <div style={{ ...txt, position: "relative", color: (s.strike ?? 0) > 0.5 ? "#8F847C" : INK }}>
                <Jp text="[少|すこ]し[食|た]べた" kanaColor={(s.strike ?? 0) > 0.5 ? "#8F847C" : INK} />
                {(s.strike ?? 0) > 0.01 && <div style={{ position: "absolute", left: -6, top: "62%", height: 6, width: `${(s.strike ?? 0) * 104}%`, background: RED, borderRadius: 3 }} />}
              </div>
            </Row>
            <Row t={s.good ?? 0}>
              <div style={txt}>
                <Jp text="12[時|じ]　ご[飯|はん]1/2、[汁物|しるもの][全部|ぜんぶ]" kanaColor={INK} />
              </div>
            </Row>
            <Row t={s.quote ?? 0}>
              <div style={txt}>
                <Jp text="「おなかの[調子|ちょうし]がよくない」" kanaColor={INK} />
              </div>
            </Row>
            <Row t={s.temp ?? 0}>
              <div style={txt}>
                <Jp text="[体温|たいおん]36.8℃" kanaColor={INK} />
              </div>
            </Row>
          </>
        )}
        {soap && (
          <>
            {row("S", 0, "「おなかの[調子|ちょうし]がよくない」")}
            {row("O", 1, "ご[飯|はん]1/2・36.8℃")}
            {row("A", 2, "おなかの[不調|ふちょう]が[食欲|しょくよく]に[影響|えいきょう]？")}
            {row("P", 3, "[看護師|かんごし]に[報告|ほうこく]・[夕食|ゆうしょく]も[観察|かんさつ]")}
          </>
        )}
      </div>
    </div>
  );
};

const Scene: React.FC<{ jp: string; id: string; size?: number; children: React.ReactNode }> = ({ jp, id, size, children }) => (
  <AbsoluteFill style={{ fontFamily: FONT }}>
    <Head head={{ jp, id, size }} />
    {children}
  </AbsoluteFill>
);
const CARDS_TOP = 880;
const Cards: React.FC<{ top?: number; children: React.ReactNode; gap?: number }> = ({ top = CARDS_TOP, children, gap = 18 }) => (
  <div style={{ position: "absolute", top, left: L, width: W, display: "flex", flexDirection: "column", gap }}>{children}</div>
);

/** small table with a meal tray (bottom at y 0) */
const Table: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={-120} y={-150} width={240} height={26} rx={12} fill="#D9AE7C" />
    <rect x={-100} y={-128} width={20} height={128} rx={8} fill="#C59A6A" />
    <rect x={80} y={-128} width={20} height={128} rx={8} fill="#C59A6A" />
    <rect x={-80} y={-166} width={160} height={18} rx={8} fill="#B9ADA5" />
    <path d="M-62 -168 Q-62 -196 -36 -196 Q-10 -196 -10 -168 Z" fill="#FFFFFF" />
    <path d="M10 -168 Q10 -192 36 -192 Q62 -192 62 -168 Z" fill="#E8590C" />
  </g>
);

// ---------- scenes ----------
/** 3a: purpose — one team, the same information. */
const Tujuan: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 4, 14);
  return (
    <Scene jp="[記録|きろく]の[目的|もくてき]" id="gunanya">
      <Cards top={430}>
        <PCard t={a} icon="people" jp="チームで[情報|じょうほう]を[共有|きょうゆう]する" id="satu tim, informasi yang sama" size={46} hl />
      </Cards>
      <div style={{ position: "absolute", top: 760, left: L, width: W, ...still({ opacity: Math.min(1, a * 1.6) }, a) }}>
        <Stage
          h={500}
          scale={1.1}
          figs={[
            { x: 130, p: { ...S1, facing: 1 } },
            { x: 438, p: { ...S2, facing: 1, hand: "clipboard" } },
            { x: 746, p: { ...S3, facing: -1 } },
          ]}
        />
      </div>
    </Scene>
  );
};

/** 3b: 後藤さん's lunch; the sheet appears. */
const Contoh: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 4, 14);
  return (
    <Scene jp="[後藤|ごとう]さんの[昼食|ちゅうしょく]の[記録|きろく]" id="catatan makan siang [後藤|ごとう]さん" size={66}>
      <div style={enter(a, 60)}>
        <Sheet s={{}} />
      </div>
      <div style={{ position: "absolute", top: 640, left: L, width: W }}>
        <Stage h={560} scale={1.2} figs={[{ x: 330, p: { ...GOTOU, facing: 1, pose: "sit", smile: 0.9 } }]} back={<Table x={600 / 1.2} />} />
      </div>
    </Scene>
  );
};

/** 4a–4c: ① write on the same day. */
const Step1: React.FC = () => {
  const cue = useCue();
  const meta = useSpringAt(cue("Cantumkan") - 4, 200, 12);
  return (
    <Scene jp="① その[日|ひ]のうちに[書|か]く" id="tulis di hari itu juga" size={72}>
      <Sheet s={{ meta }} />
      <Cards top={720}>
        <At at={cue() + 6} icon="calendar" jp="その[日|ひ]のうちに" id="selagi masih ingat dengan jelas" size={44} />
        <At at={cue("Cantumkan")} icon="clipboard" jp="[日付|ひづけ]・[時刻|じこく]・[記録者|きろくしゃ]の[名前|なまえ]" id="tanggal, jam, nama pencatat" size={40} hl />
        <At at={cue("Di")} icon="pen" jp="[紙|かみ]なら、ボールペンで" id="di kertas: pulpen, bukan pensil" size={44} />
      </Cards>
    </Scene>
  );
};

/** 5a–5c: ② write concretely. */
const Step2: React.FC = () => {
  const cue = useCue();
  const bad = useSpringAt(cue() + 4, 200, 12);
  const strike = useSpringAt(cue("Hindari") + 6, 200, 14);
  const good = useSpringAt(cue("Pukul") - 4, 200, 12);
  return (
    <Scene jp="② [具体的|ぐたいてき]に[書|か]く" id="tulis dengan konkret" size={72}>
      <Sheet s={{ meta: 1, bad, strike, good }} />
      <Cards top={810}>
        <At at={cue("Hindari")} icon="question" jp="△「[少|すこ]し」「[長|なが]い[時間|じかん]」" id={'hindari "sedikit", "lama"'} size={40} />
        <At at={cue("Pukul")} icon="clipboard" jp="12[時|じ]　ご[飯|はん]1/2、[汁物|しるもの][全部|ぜんぶ]" id="pukul 12: nasi setengah, sup habis semua" size={40} hl />
        <At at={cue("Singkatan")} icon="contractOk" jp="[略語|りゃくご]は、チームで[決|き]めたものだけ" id="singkatan: hanya yang sudah disepakati tim" size={38} />
      </Cards>
    </Scene>
  );
};

/** 6a–6c: ③ two kinds of information. */
const Step3: React.FC = () => {
  const cue = useCue();
  const quote = useSpringAt(cue("Gotou-san") - 4, 200, 12);
  const temp = useSpringAt(cue("suhu") - 4, 200, 12);
  const sub = useSpringAt(cue("Shukanteki") - 4, 14);
  const obj = useSpringAt(cue("Kyakkanteki") - 4, 14);
  const say = useSpringAt(cue("Gotou-san") - 4, 12);
  const frame = useCurrentFrame();
  const subOn = frame >= cue("Shukanteki") - 4 && frame < cue("Kyakkanteki") - 4;
  const objOn = frame >= cue("Kyakkanteki") - 4;
  const { od } = useTone();
  const col = (t: number, on: boolean, icon: "thought" | "magnifier", jp: string, id: string, l1: string, l1id: string, extra: React.ReactNode) => (
    <Card accent={on ? O : undefined} style={{ ...enter(t, 0), flex: 1, padding: "12px 16px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: t > 0.02 ? undefined : 0 }}>
      <Icon15 kind={icon} size={88} />
      <TextPair jp={jp} id={id} size={36} idSize={28} align="center" />
      <div style={{ background: CLAY_EMPH, borderRadius: 20, padding: "2px 10px 6px", textAlign: "center", alignSelf: "stretch" }}>
        <div style={{ fontSize: 30, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" }}>
          <Jp text={l1} kanaColor={INK} />
        </div>
        <div style={{ fontSize: 24, fontWeight: 900, color: od, lineHeight: 1.2 }}>{l1id}</div>
      </div>
      {extra}
    </Card>
  );
  return (
    <Scene jp="③ 2つの[情報|じょうほう]を[分|わ]ける" id="bedakan dua informasi" size={72}>
      <Sheet s={{ meta: 1, bad: 1, strike: 1, good: 1, quote, temp }} />
      <div style={{ position: "absolute", top: 860, left: L, width: W, display: "flex", gap: 20, alignItems: "stretch" }}>
        {col(
          sub,
          subOn,
          "thought",
          "[主観的情報|しゅかんてきじょうほう]",
          "subjektif",
          "[本人|ほんにん]の[訴|うった]え・[気持|きも]ち",
          "keluhan dan perasaan beliau",
          <div style={{ position: "relative", height: 140, alignSelf: "stretch" }}>
            <Stage w={W / 2 - 50} h={140} scale={0.42} ground={false} figs={[{ x: 70, p: { ...GOTOU, facing: 1, pose: "sit", smile: 0.3 } }]}>
              <Balloon t={say} x={120} y={-6} w={250} jp="「おなかの[調子|ちょうし]が\nよくない」" id={'"Perut saya tidak enak"'} size={26} />
            </Stage>
          </div>,
        )}
        {col(
          obj,
          objOn,
          "magnifier",
          "[客観的情報|きゃっかんてきじょうほう]",
          "objektif",
          "[見|み]たこと・[測|はか]ったこと",
          "yang dilihat dan diukur",
          <div style={{ ...txt, fontSize: 40, ...still({ opacity: Math.min(1, temp * 1.6) }, temp), opacity: temp > 0.02 ? undefined : 0, marginTop: 14, textAlign: "center" }}>
            <Jp text="[体温|たいおん]36.8℃" kanaColor={INK} />
            <div style={{ fontSize: 24, color: od, lineHeight: 1.1 }}>suhu 36,8℃</div>
          </div>,
        )}
      </div>
    </Scene>
  );
};

/** 7a–7g: SOAP. */
const LETTERS = ["S", "O", "A", "P"];
const Soap: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const a = useSpringAt(cue() - 4, 14);
  const enumAt = [cue(["huruf", "S"]), cue(["huruf", "O"]), cue(["huruf", "A"]), cue(["huruf", "P"])];
  const at = [cue(["huruf", "P", "S"]), cue(["huruf", "P", "S", "O"]), cue(["huruf", "P", "S", "O", "A"]), cue(["huruf", "P", "S", "O", "A", "P"])];
  const ter = cue("Yang");
  const min = cue("Beliau");
  const s0 = useSpringAt(at[0] - 4, 200, 12);
  const s1 = useSpringAt(at[1] - 4, 200, 12);
  const s2 = useSpringAt(at[2] - 4, 200, 12);
  const s3 = useSpringAt(at[3] - 4, 200, 12);
  let active = -1;
  enumAt.forEach((f, i) => {
    if (frame >= f - 3 && frame < at[0] - 4) active = i;
  });
  at.forEach((f, i) => {
    if (frame >= f - 4) active = i;
  });
  const inTer = frame >= ter - 4 && frame < min - 4;
  if (frame >= ter - 4) active = -1;
  const hl = inTer ? "OA" : active >= 0 ? LETTERS[active] : "";
  const k = [useSpringAt(at[0] - 2, 14), useSpringAt(at[1] - 2, 14), useSpringAt(at[2] - 2, 14), useSpringAt(at[3] - 2, 14)];
  const kt = useSpringAt(ter - 2, 14);
  const km = useSpringAt(min - 2, 14);
  const look = useSpringAt(cue(["Yang", "lihat"]) - 4, 14);
  const think = useSpringAt(cue("perkirakan") - 4, 14);
  const explain = (t: number, l: string, jp: string, id: string, icon: "thought" | "magnifier" | "bulb" | "plan") => (
    <PCard t={t} icon={icon} jp={`${l} ＝ ${jp}`} id={id} size={44} idSize={30} hl />
  );
  const chip = (t: number, jp: string, id: string) => (
    <div style={{ flex: 1, ...still({ opacity: Math.min(1, t * 1.6), scale: String(0.7 + 0.3 * t) }, t), opacity: t > 0.02 ? undefined : 0, background: CLAY_EMPH, boxShadow: RAISED_SM, borderRadius: 30, padding: "6px 10px 10px", textAlign: "center" }}>
      <TextPair jp={jp} id={id} size={44} idSize={28} align="center" />
    </div>
  );
  return (
    <Scene jp="SOAPで[整理|せいり]する" id="menyusun dengan SOAP" size={72}>
      <div style={{ position: "absolute", top: 380, left: 0, width: 1080 - 48, ...still({ opacity: Math.min(1, a * 1.6) }, a) }}>
        <StepFlow steps={LETTERS} active={inTer ? -1 : active} height={64} fontSize={38} />
      </div>
      <Sheet top={480} s={{ meta: 1, soap: [s0, s1, s2, s3], hl }} />
      <Pages
        top={1010}
        pages={[
          { at: 0, el: <div /> },
          { at: at[0], el: explain(k[0], "S", "[主観的情報|しゅかんてきじょうほう]", "ucapan beliau atau keluarga", "thought") },
          { at: at[1], el: explain(k[1], "O", "[客観的情報|きゃっかんてきじょうほう]", "fakta yang diamati", "magnifier") },
          { at: at[2], el: explain(k[2], "A", "[評価|ひょうか]・[判断|はんだん]", "penilaian petugas: perut memengaruhi nafsu makan?", "bulb") },
          { at: at[3], el: explain(k[3], "P", "[計画|けいかく]", "rencana berikutnya: lapor ke perawat, amati makan malam", "plan") },
          {
            at: ter,
            gap: 14,
            el: (
              <>
                <PCard t={kt} icon="question" jp="O と A を[間違|まちが]えやすい" id="O dan A sering tertukar" size={42} idSize={28} hl />
                <div style={{ display: "flex", gap: 18 }}>
                  {chip(look, "O：[見|み]た？", "dilihat?")}
                  {chip(think, "A：[考|かんが]えた？", "diperkirakan?")}
                </div>
              </>
            ),
          },
          { at: min, el: <PCard t={km} icon="dignity" jp={"[本人|ほんにん]が[記録|きろく]を[見|み]ることもある\n→ [敬意|けいい]をもって[書|か]く"} id="beliau bisa meminta melihatnya → tulis dengan hormat" size={40} idSize={28} hl /> },
        ]}
      />
    </Scene>
  );
};

export const SPEC78: UnitSpec = {
  num: 78,
  part: 1,
  series: "[記録|きろく]①",
  seriesId: "Catatan Kaigo",
  stars: 3,
  dir: "v78",
  musicSec: 200,
  look: "clay",
  terms: ["kiroku,", "kiroku", "Shukanteki", "jouhou", "Kyakkanteki", "Gotou-san", "Gotou-san.", "Endou-san"],
  spelling: [],
  merge: [["tiga puluh enam koma delapan", "36,8"]],
  keep: ["shukanteki jouhou", "kyakkanteki jouhou", "Gotou-san", "Endou-san", "36,8 derajat", "S, O, A, P.", "Teman Belajar"],
  cover: {
    jp: "「[少|すこ]し[食|た]べた」…\n[少|すこ]しって、どのくらい？",
    id: '"Makan sedikit".\nSedikit itu berapa?',
    icons: ["question"],
  },
  hookCue: "Catatanmu",
  title: { cue: "Temanya", jp: "[記録|きろく]の[書|か]き[方|かた]", id: "Cara menulis catatan", icons: ["pen"], size: 86, cardLead: 30 },
  scenes: [
    { id: "tujuan", cue: "Gunanya", spec: { kind: "custom", C: Tujuan } },
    { id: "contoh", cue: "Kita", spec: { kind: "custom", C: Contoh }, enter: "slide" },
    { id: "step1", cue: "Pertama", spec: { kind: "custom", C: Step1 }, enter: "fade" },
    { id: "step2", cue: "Kedua", spec: { kind: "custom", C: Step2 }, enter: "fade" },
    { id: "step3", cue: "Ketiga", spec: { kind: "custom", C: Step3 }, enter: "fade" },
    { id: "soap", cue: "Semua", spec: { kind: "custom", C: Soap }, enter: "fade" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Tulis", jp: "その[日|ひ]に・[具体的|ぐたいてき]に", id: "hari itu juga, konkret", size: 42 },
      { cue: "S", jp: "S → [言葉|ことば]", id: "ucapan", size: 42 },
      { cue: "O", jp: "O → [観察|かんさつ]した[事実|じじつ]", id: "fakta yang diamati", size: 42 },
      { cue: "A", jp: "A → [判断|はんだん]", id: "penilaian", size: 42 },
      { cue: "P", jp: "P → [計画|けいかく]", id: "rencana", size: 42 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: ENDOU,
    who: "[遠藤|えんどう]さん",
    lines: [
      "[午前|ごぜん]3[時|じ]、[遠藤|えんどう]さんが[部屋|へや]に[行|い]くと、",
      "[利用者|りようしゃ]さんがベッドの[横|よこ]の[床|ゆか]に",
      "[座|すわ]っていました。[無事|ぶじ]を[確|たし]かめ、",
      "[報告|ほうこく]もしました。",
    ],
    ask: "O には[何|なに]を[書|か]きますか。",
    idLines: ["Pukul 3 dini hari, beliau duduk di lantai di samping tempat tidur. Beliau sudah diperiksa dan sudah dilaporkan.", "Apa yang ditulis di O?"],
    askCue: "Apa",
    A: { jp: "トイレに[行|い]こうとしてベッドから[落|お]ち、\n[床|ゆか]に[座|すわ]っていた", id: "beliau jatuh dari tempat tidur\nsaat hendak ke toilet, lalu duduk di lantai", size: 31 },
    B: { jp: "ベッドの[横|よこ]の[床|ゆか]に[座|すわ]っていた。\n[左|ひだり]の[靴|くつ]だけはいていた", id: "beliau duduk di lantai di samping tempat tidur,\nhanya memakai sepatu kiri", size: 31 },
    bEnd: "kiri",
    pillDelay: 14,
    size: 31,
    answer: { letter: "B", why: "O は、[確|たし]かめた[事実|じじつ]", whyId: '"Jatuh" dan "ke toilet" baru dugaan' },
  },
  ctaCue: "Simpan",
  closing: "site",
};

const Base = makeUnitVideo(SPEC78);
/** Furigana never smaller than 18 px (small labels, quiz options). */
const RT_MIN = [
  "@property --rb { syntax: '<length>'; inherits: true; initial-value: 0px; }",
  "ruby { --rb: 1em; }",
  "rt { font-size: max(calc(var(--rb) * 0.36), 18px) !important; letter-spacing: clamp(-4px, calc((var(--rb) - 50px) * 0.16), 1px) !important; }",
].join("\n");
export const Video78: React.FC<UnitProps> = (p) => (
  <>
    <style>{RT_MIN}</style>
    <Base {...p} />
  </>
);
export const calculateVideo78Metadata = makeMetadata(SPEC78);
