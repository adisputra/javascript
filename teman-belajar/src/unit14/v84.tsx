import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Card, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { useSpringAt } from "../components/materi/motion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { Cue, UnitProps, UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { Head, INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_BG, CLAY_EMPH, CLAY_MUTED, CLAY_SHADOW, RAISED_SM, clayFill } from "../components/materi/look";
import { ClayAvatar, type ClayPersonProps } from "../components/materi/ClayPerson";
import { PCard } from "./v77";

// Video 84 · こころの発達① · エリクソンの発達段階 (★★, kuis B, jawaban di layar). Unit 15 engine, look "clay", closing "site".
// DRAF (25–26 Des): vo.json belum ada (p1 belum direkam), jadi belum didaftarkan di index.ts; cue = kata narasi naskah.
// One scene "tangga": a clay staircase with eight steps stays at the top the whole time. 太田さん stands on the step being
// discussed and gets older; steps 5, 7, 8 (★) are orange and taller, the others grey. No ages on the stairs.
// Below it the step's cards; cards that come one after another are there dimmed from the start of their step.
// Lessons 80–83: dimmed cards from the start, big cards (≤ ±200 px empty), quiz text ≥ 34 px, small notes with bottom
// padding, no single word alone on a line. Furigana ≥ 18 px (RT_MIN). No purple/pink. Content above y 1350.

const L = SAFE.left;
const W = SAFE_WIDTH;
const DIM = 0.32;

/** quiz: 柴田さん (58, about to retire) */
const SHIBATA: ClayPersonProps = { role: "staff", sex: "m", hair: "side", hairColor: "#8A8580", glasses: true, shirt: "#7C9A6E" };
/** 太田さん at each step (1–8): child → adult → elder */
const OOTA = (step: number): ClayPersonProps =>
  step >= 8
    ? { role: "elder", sex: "f", hair: "bun", hairColor: "#D9D5D0", smile: 1, shirt: "#C7AE8A" }
    : step === 7
      ? { role: "staff", sex: "f", hair: "bun", hairColor: "#6E5A4E", shirt: "#C9B48F" }
      : step >= 5
        ? { role: "staff", sex: "f", hair: "bob", hairColor: step === 6 ? "#4A372C" : "#3A2A21", shirt: "#E2CFAE" }
        : step === 1
          ? { role: "staff", sex: "f", hair: "short", hairColor: "#7A5A44", shirt: "#F7E3A1", smile: 1 }
          : step === 2
            ? { role: "staff", sex: "f", hair: "short", hairColor: "#3A2A21", shirt: "#F2C14E", smile: 1 }
            : step === 3
              ? { role: "staff", sex: "f", hair: "bob", hairColor: "#3A2A21", shirt: "#F2C14E", smile: 1 }
              : { role: "staff", sex: "f", hair: "side", hairColor: "#3A2A21", shirt: "#9DB4C8", smile: 1 };
/** avatar size per step: baby small → school child → adult */
const OOTA_SIZE = [0, 56, 66, 76, 84, 90, 92, 92, 92];

// ---------- helpers ----------
const Fader: React.FC<{ from: number; to?: number; first?: boolean; children: React.ReactNode }> = ({ from, to, first, children }) => {
  const frame = useCurrentFrame();
  const fin = first ? 1 : interpolate(frame, [from - 4, from + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fout = to === undefined ? 1 : interpolate(frame, [to - 14, to - 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const o = Math.min(fin, fout);
  if (o <= 0) return null;
  return <AbsoluteFill style={o < 1 ? { opacity: o } : undefined}>{children}</AbsoluteFill>;
};
const SubHead: React.FC<{ jp: string; id: string; cue?: Cue; size?: number }> = ({ jp, id, cue, size = 66 }) => <Head head={{ jp, id, cue, size }} />;
const useLit = (at: number) => DIM + (1 - DIM) * useSpringAt(at - 4, 12);
const op = (o: number): React.CSSProperties => (o < 0.999 ? { opacity: o } : {});
/** large card, dimmed from the start of its step, full at `at` */
const Dim: React.FC<{ at: number } & Omit<React.ComponentProps<typeof PCard>, "t">> = ({ at, style, ...p }) => {
  const o = useLit(at);
  return <PCard t={1} idSize={30} {...p} style={{ padding: "18px 28px 20px", ...style, ...op(o) }} />;
};
const DETAIL = 720;
const Col: React.FC<{ top?: number; gap?: number; children: React.ReactNode }> = ({ top = DETAIL, gap = 18, children }) => (
  <div style={{ position: "absolute", top, left: L, width: W, display: "flex", flexDirection: "column", gap }}>{children}</div>
);

// ---------- staircase ----------
const STAR = [5, 7, 8];
const STEP_W = W / 8;
const STAIR_BASE = 690; // y of the floor line
const stepH = (i: number) => 46 + i * 30 + (STAR.includes(i) ? 22 : 0); // i = 1..8
const Stairs: React.FC<{ active: number }> = ({ active }) => {
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 720 }}>
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
        const star = STAR.includes(i);
        const on = i === active;
        const h = stepH(i);
        const x = L + (i - 1) * STEP_W;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + 3,
              top: STAIR_BASE - h,
              width: STEP_W - 6,
              height: h,
              borderRadius: "18px 18px 8px 8px",
              background: star ? clayFill(on ? O : "#F08A4B") : on ? clayFill("#9C928B") : CLAY_BG,
              boxShadow: star || on ? CLAY_SHADOW : RAISED_SM,
              display: "flex",
              justifyContent: "center",
              paddingTop: 6,
              fontSize: 32,
              fontWeight: 900,
              color: star || on ? "#FFFFFF" : CLAY_MUTED,
            }}
          >
            {star ? <span style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1 }}><span>{i}</span><span style={{ fontSize: 24 }}>★</span></span> : i}
          </div>
        );
      })}
      {active >= 1 && (
        <div style={{ position: "absolute", left: L + (active - 1) * STEP_W + STEP_W / 2 - OOTA_SIZE[active] / 2, top: STAIR_BASE - stepH(active) - OOTA_SIZE[active] - 4 }}>
          <ClayAvatar size={OOTA_SIZE[active]} person={OOTA(active)} />
        </div>
      )}
    </div>
  );
};

// ---------- stage row: period → task ----------
const Stage: React.FC<{ at: number; n: number; period: string; pid: string; task: string; tid: string; big?: boolean; hl?: boolean }> = ({ at, n, period, pid, task, tid, big, hl }) => {
  const o = useLit(at);
  const { od } = useTone();
  const s = big ? 1.25 : 1;
  return (
    <Card accent={O} style={{ display: "flex", alignItems: "center", gap: 14, padding: big ? "22px 24px 24px" : "12px 22px 14px", ...(hl ? { background: CLAY_EMPH } : {}), ...op(o) }}>
      <div style={{ width: 44 * s, height: 44 * s, borderRadius: 22 * s, background: STAR.includes(n) ? clayFill(O) : clayFill("#9C928B"), color: "#FFFFFF", fontSize: 26 * s, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {STAR.includes(n) ? <span style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 0.9 }}><span>{n}</span><span style={{ fontSize: 15 * s }}>★</span></span> : n}
      </div>
      <div style={{ width: big ? 300 : 300, flexShrink: 0 }}>
        <div style={{ fontSize: 34 * s, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text={period} kanaColor={INK} />
        </div>
        <div style={{ fontSize: big ? 30 : 28, fontWeight: 900, color: od, lineHeight: 1.15 }}>{pid}</div>
      </div>
      <div style={{ fontSize: 40 * s, fontWeight: 900, color: O }}>→</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 36 * s, fontWeight: 900, color: O, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text={task} kanaColor={INK} />
        </div>
        <div style={{ fontSize: big ? 30 : 28, fontWeight: 900, color: od, lineHeight: 1.15, whiteSpace: "pre-line" }}>{tid}</div>
      </div>
    </Card>
  );
};
const Equal: React.FC<{ at: number; name: string; jp: string; id: string; icon: Icon15Kind }> = ({ at, name, jp, id, icon }) => {
  const o = useLit(at);
  const { od } = useTone();
  return (
    <Card accent={O} style={{ flex: 1, padding: "34px 14px 40px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center", ...op(o) }}>
      <Icon15 kind={icon} size={130} />
      <div style={{ fontSize: 58, fontWeight: 900, color: O, lineHeight: 1.3 }}>{name}</div>
      <div style={{ fontSize: 46, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "pre-line" }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 30, fontWeight: 900, color: od, lineHeight: 1.25, whiteSpace: "pre-line" }}>{id}</div>
    </Card>
  );
};

// ---------- the scene ----------
const Tangga: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const b = [cue(), cue("Waktu"), cue("Lalu"), cue("Saat"), cue("Berikutnya"), cue("Terakhir"), cue("Jangan")];
  const kids = [cue("Waktu"), cue(["Waktu", "Masa"]), cue("Menjelang"), cue(["Menjelang", "Masa"])];
  let active = 0;
  kids.forEach((f, i) => {
    if (frame >= f - 4) active = i + 1;
  });
  [b[2], b[3], b[4], b[5]].forEach((f, i) => {
    if (frame >= f - 4) active = i + 5;
  });
  if (frame >= b[6] - 4) active = 0;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Stairs active={active} />

      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="8つの[段階|だんかい]" id="delapan tahap kehidupan" />
        <Col>
          <Dim at={cue("Setiap")} icon="heart" jp="[段階|だんかい]ごとにこころの[課題|かだい]" id="setiap tahap punya tugas bagi hati" size={52} style={{ padding: "30px 28px 32px" }} />
          <Dim at={cue("Kita")} icon="stairs" jp="[太田|おおた]さんの[人生|じんせい]" id="kita ikuti perjalanan hidup beliau" size={56} hl style={{ padding: "30px 28px 32px" }} />
        </Col>
      </Fader>

      <Fader from={b[1]} to={b[2]}>
        <SubHead jp="[子|こ]どもの[時期|じき]" id="masa kanak-kanak" cue="Waktu" />
        <Col gap={16}>
          <Stage at={kids[0]} n={1} period="[乳児期|にゅうじき]" pid="bayi" task="[信頼感|しんらいかん]" tid="rasa percaya" />
          <Stage at={kids[1]} n={2} period="[幼児前期|ようじぜんき]" pid="balita" task="[自律感|じりつかん]（[自律性|じりつせい]）" tid="kendali diri" />
          <Stage at={kids[2]} n={3} period="[幼児後期|ようじこうき]" pid="prasekolah" task="[積極性|せっきょくせい]（[自発性|じはつせい]）" tid="inisiatif" />
          <Stage at={kids[3]} n={4} period="[児童期|じどうき]（[学童期|がくどうき]）" pid="usia sekolah dasar" task="[勤勉性|きんべんせい]" tid="ketekunan" />
        </Col>
      </Fader>

      <Fader from={b[2]} to={b[3]}>
        <SubHead jp="★ [青年期|せいねんき]" id="masa remaja" cue="Lalu" />
        <Col>
          <Dim at={cue("Mau")} icon="thought" jp={"「[何|なに]になりたい？」\n「[何|なに]が[大切|たいせつ]？」"} id="mau jadi apa? apa yang penting bagi saya?" size={44} />
          <Stage at={cue("Inilah")} n={5} period="[青年期|せいねんき]" pid="remaja" task="[同一性|どういつせい]" tid="jati diri" big hl />
          <Dim at={cue("Kalau")} icon="question" jp="[見|み]つからないと[迷|まよ]う" id="kalau belum ditemukan, hati bisa bingung" size={44} />
        </Col>
      </Fader>

      <Fader from={b[3]} to={b[4]}>
        <SubHead jp="[成人前期|せいじんぜんき]" id="dewasa muda" cue="Saat" />
        <Col gap={30}>
          <Dim at={cue("menjalin")} icon="people" jp="[人|ひと]と[深|ふか]くつながる" id={"menjalin hubungan dekat\ndengan orang lain"} size={58} style={{ padding: "44px 28px 46px" }} />
          <Stage at={cue(["Saat", "Itu"])} n={6} period="[成人前期|せいじんぜんき]" pid="dewasa muda" task="[親密性|しんみつせい]" tid="kedekatan" big hl />
        </Col>
      </Fader>

      <Fader from={b[4]} to={b[5]}>
        <SubHead jp="★ [成人期|せいじんき]" id="usia dewasa" cue="Berikutnya" />
        <Col>
          <Dim at={cue("membesarkan")} icon="family" jp="[子育|こそだ]て" id="membesarkan anak" size={48} />
          <Stage at={cue(["Berikutnya", "Inilah"])} n={7} period="[成人期|せいじんき]" pid="dewasa" task="[生殖性|せいしょくせい]" tid={"peduli pada\ngenerasi berikutnya"} big hl />
          <Dim at={cue("Jebakannya")} icon="bulb" jp="「[子|こ]どもを[産|う]む」だけではない" id="bukan hanya soal punya anak" size={44} />
        </Col>
      </Fader>

      <Fader from={b[5]} to={b[6]}>
        <SubHead jp="★ [老年期|ろうねんき]" id="masa lansia" cue="Terakhir" />
        <Col>
          <Dim at={cue("mengenang")} icon="thought" jp="[人生|じんせい]をふり[返|かえ]る" id="berhasil, gagal, ada juga yang disesali" size={46} />
          <Dim at={cue("Semuanya")} icon="dignity" jp="「これが[私|わたし]の[人生|じんせい]」" id="semuanya diterima sebagai hidupnya sendiri" size={46} />
          <Stage at={cue(["Terakhir", "Inilah"])} n={8} period="[老年期|ろうねんき]" pid="lansia" task="[統合性|とうごうせい]" tid="keutuhan" big hl />
        </Col>
      </Fader>

      <Fader from={b[6]}>
        <SubHead jp="[間違|まちが]えないで" id="jangan tertukar" cue="Jangan" />
        <Col>
          <div style={{ display: "flex", gap: 16 }}>
            <Equal at={cue("Teorinya")} icon="child" name="ピアジェ" jp={"[子|こ]どもの\n[考|かんが]える[力|ちから]"} id="cara berpikir anak" />
            <Equal at={b[6]} icon="stairs" name="エリクソン" jp={"[一生|いっしょう]の\nこころ"} id="hati sepanjang hidup" />
          </div>
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC84: UnitSpec = {
  num: 84,
  part: 1,
  series: "こころの[発達|はったつ]①",
  seriesId: "Perkembangan Hati",
  stars: 2,
  dir: "v84",
  musicSec: 200,
  look: "clay",
  terms: ["Erikson", "Piaget", "hattatsu", "dankai", "shinraikan", "jiritsukan", "sekkyokusei", "kinbensei", "seinenki", "douitsusei", "shinmitsusei", "seijinki", "seishokusei", "rounenki", "tougousei", "Oota-san", "Shibata-san"],
  spelling: [
    [/^Erikuson/, "Erikson"],
    [/^Piaje/, "Piaget"],
    [/^shinraikang/, "shinraikan"],
    [/^jiritsukang/, "jiritsukan"],
    [/^kimbensei/, "kinbensei"],
    [/^seinengki/, "seinenki"],
    [/^shimmitsusei/, "shinmitsusei"],
    [/^seijingki/, "seijinki"],
    [/^rounengki/, "rounenki"],
  ],
  merge: [["lima puluh delapan", "58"]],
  keep: ["hattatsu dankai", "Oota-san", "Shibata-san", "delapan tahap", "generasi berikutnya", "punya anak", "karyawan baru"],
  cover: {
    jp: "「[私|わたし]は[誰|だれ]？」",
    id: "Saya ini siapa?\nPertanyaan hidup\nberubah menurut usia",
    icons: ["question"],
  },
  hookCue: "Saat",
  title: { cue: "Temanya", jp: "エリクソンの8[段階|だんかい]", id: "delapan tahap\nperkembangan hati", icons: ["stairs"], size: 76, cardLead: 30 },
  scenes: [{ id: "tangga", cue: "Menurut", spec: { kind: "custom", C: Tangga }, enter: "slide" }],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Remaja", jp: "[青年期|せいねんき] → [同一性|どういつせい]", id: "jati diri", size: 46 },
      { cue: "Dewasa", jp: "[成人期|せいじんき] → [生殖性|せいしょくせい]", id: "generasi berikutnya", size: 46 },
      { cue: "Lansia", jp: "[老年期|ろうねんき] → [統合性|とうごうせい]", id: "keutuhan", size: 46 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: SHIBATA,
    who: "[柴田|しばた]さん",
    lines: ["[柴田|しばた]さんは58[歳|さい]で、[子|こ]どもはいません。", "もうすぐ[退職|たいしょく]です。[新人|しんじん]に", "[自分|じぶん]の[技術|ぎじゅつ]を[熱心|ねっしん]に[教|おし]えています。"],
    ask: "どの[課題|かだい]に[当|あ]たりますか。",
    idLines: ["[柴田|しばた]さん 58 tahun, tidak punya anak,", "dan sebentar lagi pensiun. Beliau bersemangat", "mengajarkan keahliannya kepada karyawan baru.", "Tugas yang mana?"],
    askCue: "Tugas",
    A: { jp: "[統合性|とうごうせい]。もうすぐ[仕事|しごと]が[終|お]わるから", id: "karena masa kerjanya\nhampir selesai", size: 34 },
    B: { jp: "[生殖性|せいしょくせい]。[子|こ]どもがいなくても[当|あ]てはまる", id: "tetap cocok walaupun\ntidak punya anak", size: 34 },
    bEnd: ["B", "anak"],
    size: 34,
    answer: { letter: "B", why: "[次|つぎ]の[世代|せだい]を[育|そだ]てる＝[生殖性|せいしょくせい]", whyId: "Membimbing generasi berikutnya,\nbukan hanya anak sendiri" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

const Base = makeUnitVideo(SPEC84);
/** Furigana never smaller than 18 px (small labels, quiz options); `.tight` packs long readings over small kanji. */
const RT_MIN = [
  "@property --rb { syntax: '<length>'; inherits: true; initial-value: 0px; }",
  "ruby { --rb: 1em; }",
  "rt { font-size: max(calc(var(--rb) * 0.36), 18px) !important; letter-spacing: clamp(-4px, calc((var(--rb) - 50px) * 0.16), 1px) !important; }",
  ".tight rt { letter-spacing: -5px !important; }",
].join("\n");
export const Video84: React.FC<UnitProps> = (p) => (
  <>
    <style>{RT_MIN}</style>
    <Base {...p} />
  </>
);
export const calculateVideo84Metadata = makeMetadata(SPEC84);
