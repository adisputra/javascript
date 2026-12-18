import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { BRAND, FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { T_FRAMES, makeMetadata } from "../unit15/engine";
import { GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 59 · 入浴・清潔保持の介護③ · 特殊浴槽・機械浴 (★★★, kuis A). Unit 15 engine (registered with Unit 14 videos).
// Generic one-colour equipment icons (orange / grey), chair and stretcher shown empty; no people, no bodies.
// Green ✓ only on correct rules (scenes 6, 8, 9, 10); red ✕ only on the wrong action 離れる (scene 9).
// Both grey until fully in, grey again before the scene leaves. Warnings = deep-orange ⚠. Quiz: no ✓/✕, no numbers.
// Furigana labels ≥ 38, Indonesian ≥ 28, content ends ≥ 40 px above the subtitle box.

const L = SAFE.left;
const W = SAFE_WIDTH;
const LIGHT = "#F6B48A";
const MARK_GREY = "#8A7D74";
const S = { stroke: OD, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

type IcoKind = "tub" | "chairTub" | "stretcher" | "belt" | "rail" | "clipboard" | "gear" | "hand" | "screen" | "towel" | "curtain" | "steps" | "warn" | "machine" | "team" | "pinch";
const TUB = (
  <>
    <path d="M8 60 H112 V72 Q112 100 82 100 H38 Q8 100 8 72 Z" fill={O} {...S} />
    <path d="M18 60 Q30 52 42 60 T66 60 T90 60 T106 60" fill="none" stroke={LIGHT} strokeWidth={5} strokeLinecap="round" />
    <path d="M22 100 L16 112 M98 100 L104 112" stroke={OD} strokeWidth={7} strokeLinecap="round" />
  </>
);
const shapes: Record<IcoKind, React.ReactNode> = {
  tub: TUB,
  chairTub: (
    <>
      {TUB}
      <path d="M44 6 V44 H80" fill="none" stroke={OD} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={40} y={40} width={46} height={10} rx={4} fill="#fff" stroke={OD} strokeWidth={5} />
      <path d="M100 8 V40 M90 30 L100 42 L110 30" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  stretcher: (
    <>
      <rect x={6} y={52} width={108} height={18} rx={6} fill="#fff" {...S} />
      <path d="M10 52 V36 M110 52 V36 M10 36 H40 M80 36 H110" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" />
      <path d="M24 70 V96 M96 70 V96" stroke={OD} strokeWidth={6} strokeLinecap="round" />
      <circle cx={24} cy={102} r={8} fill={O} />
      <circle cx={96} cy={102} r={8} fill={O} />
    </>
  ),
  belt: (
    <>
      <path d="M4 50 H116 V70 H4 Z" fill={O} {...S} />
      <rect x={42} y={38} width={36} height={44} rx={6} fill="#fff" {...S} />
      <path d="M60 46 V74" stroke={OD} strokeWidth={6} strokeLinecap="round" />
    </>
  ),
  rail: (
    <>
      <path d="M8 34 H112 M8 34 V96 M112 34 V96 M36 34 V96 M60 34 V96 M84 34 V96" fill="none" stroke={OD} strokeWidth={8} strokeLinecap="round" />
      <path d="M4 96 H116" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
    </>
  ),
  clipboard: (
    <>
      <rect x={20} y={16} width={80} height={98} rx={10} fill="#fff" {...S} />
      <rect x={42} y={8} width={36} height={18} rx={5} fill={O} />
      <path d="M34 50 l6 6 l10 -12 M58 52 H88 M34 76 l6 6 l10 -12 M58 78 H88" fill="none" stroke={OD} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  gear: (
    <>
      <path
        d="M52 8 H68 L70 22 L82 27 L93 18 L104 29 L95 40 L100 52 L114 54 V70 L100 72 L95 84 L104 95 L93 106 L82 97 L70 102 L68 116 H52 L50 102 L38 97 L27 106 L16 95 L25 84 L20 72 L6 70 V54 L20 52 L25 40 L16 29 L27 18 L38 27 L50 22 Z"
        fill={O}
        {...S}
      />
      <circle cx={60} cy={62} r={16} fill="#fff" stroke={OD} strokeWidth={5} />
    </>
  ),
  hand: (
    <>
      <path d="M30 108 V58 Q30 50 37 50 Q44 50 44 58 V30 Q44 22 51 22 Q58 22 58 30 V24 Q58 16 65 16 Q72 16 72 24 V30 Q72 24 79 24 Q86 24 86 32 V74 Q86 100 64 108 Z" fill={O} {...S} />
      <path d="M100 52 q6 10 0 14 q-6 -4 0 -14 Z M108 74 q6 10 0 14 q-6 -4 0 -14 Z" fill={LIGHT} stroke={O} strokeWidth={3} />
    </>
  ),
  screen: (
    <>
      <rect x={10} y={20} width={100} height={70} rx={10} fill="#fff" {...S} />
      <rect x={22} y={32} width={76} height={46} rx={6} fill={LIGHT} />
      <path d="M40 104 H80 M60 90 V104" stroke={OD} strokeWidth={6} strokeLinecap="round" />
      <path d="M36 46 H56 M36 58 H66 M74 44 a6 6 0 1 0 0.1 0" fill="none" stroke={OD} strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  towel: (
    <>
      <rect x={12} y={40} width={96} height={56} rx={12} fill="#fff" {...S} />
      <path d="M12 58 H108 M12 78 H108" stroke={O} strokeWidth={8} />
      <path d="M30 40 Q60 22 90 40" fill="none" {...S} />
    </>
  ),
  curtain: (
    <>
      <path d="M8 14 H112" stroke={OD} strokeWidth={8} strokeLinecap="round" />
      <path d="M16 18 Q24 60 16 108 H58 Q50 60 58 18 Z" fill={O} {...S} />
      <path d="M62 18 Q70 60 62 108 H104 Q96 60 104 18 Z" fill={O} {...S} />
    </>
  ),
  steps: (
    <>
      <ellipse cx={30} cy={84} rx={11} ry={18} fill={GREY} transform="rotate(70 30 84)" />
      <ellipse cx={56} cy={62} rx={11} ry={18} fill={GREY} transform="rotate(70 56 62)" />
      <ellipse cx={82} cy={84} rx={11} ry={18} fill={GREY} transform="rotate(70 82 84)" />
      <path d="M70 28 H112 M98 16 L112 28 L98 40" fill="none" stroke={GREY} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  warn: (
    <>
      <path d="M60 10 L112 104 H8 Z" fill={OD} stroke={OD} strokeWidth={8} strokeLinejoin="round" />
      <path d="M60 42 V72" stroke="#fff" strokeWidth={11} strokeLinecap="round" />
      <circle cx={60} cy={88} r={6.5} fill="#fff" />
    </>
  ),
  machine: (
    <>
      <rect x={8} y={44} width={104} height={56} rx={12} fill={O} {...S} />
      <rect x={20} y={14} width={40} height={30} rx={6} fill="#fff" {...S} />
      <path d="M70 60 Q80 52 90 60 T104 60" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      <circle cx={30} cy={74} r={7} fill="#fff" />
    </>
  ),
  team: (
    <>
      <circle cx={34} cy={40} r={14} fill={O} />
      <circle cx={86} cy={40} r={14} fill={O} />
      <circle cx={60} cy={30} r={15} fill={OD} />
      <path d="M12 96 Q12 62 34 62 Q56 62 56 96 Z M64 96 Q64 62 86 62 Q108 62 108 96 Z" fill={O} />
      <path d="M36 100 Q36 52 60 52 Q84 52 84 100 Z" fill={OD} />
    </>
  ),
  pinch: (
    <>
      <path d="M8 40 H112 M8 84 H112" stroke={OD} strokeWidth={10} strokeLinecap="round" />
      <path d="M60 20 V36 M48 28 L60 38 L72 28 M60 104 V88 M48 96 L60 86 L72 96" fill="none" stroke={OD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={36} y={52} width={48} height={20} rx={10} fill={LIGHT} stroke={O} strokeWidth={4} />
    </>
  ),
};
const Ico: React.FC<{ k: IcoKind; size?: number; style?: React.CSSProperties }> = ({ k, size = 110, style }) => (
  <svg viewBox="0 0 120 120" width={size} height={size} style={{ flexShrink: 0, overflow: "visible", ...style }}>
    {shapes[k]}
  </svg>
);

/** ✓ / ✕ — grey until `on`, then green / red. */
const Mark: React.FC<{ ok: boolean; on: boolean; size?: number }> = ({ ok, on, size = 72 }) => {
  const c = on ? (ok ? BRAND.green : BRAND.red) : MARK_GREY;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ flexShrink: 0 }}>
      <circle cx={50} cy={50} r={46} fill={c} />
      {ok ? (
        <path d="M28 52 L44 68 L73 34" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M33 33 L67 67 M67 33 L33 67" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
      )}
    </svg>
  );
};
const useLive = (nextCue: string) => {
  const cue = useCue();
  const f = useCurrentFrame();
  return f < cue(nextCue) - T_FRAMES - 1;
};

const ItemCard: React.FC<{ t: number; icons?: React.ReactNode; jp: string; id: string; size?: number; idSize?: number; hl?: boolean; right?: React.ReactNode }> = ({
  t,
  icons,
  jp,
  id,
  size = 44,
  idSize = 30,
  hl,
  right,
}) => (
  <Card accent={O} style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 20, padding: "10px 24px 12px", background: hl ? "#FFF0E6" : undefined }}>
    {icons && <div style={{ display: "flex", gap: 6, alignItems: "center" }}>{icons}</div>}
    <div style={{ flex: 1 }}>
      <TextPair jp={jp} id={id} size={size} idSize={idSize} />
    </div>
    {right}
  </Card>
);

/** Safety heading: 安全 + number badge. */
const SafeHead: React.FC<{ n: number; jp: string; id: string }> = ({ n, jp, id }) => {
  const cue = useCue();
  const t = useSpringAt(cue() - 6, 12);
  return (
    <div style={{ position: "absolute", top: 196, left: L, width: W, textAlign: "center", fontFamily: FONT, ...rise(Math.max(0.3, t), 24) }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 18 }}>
        <span style={{ background: OD, color: "#fff", borderRadius: 999, padding: "14px 24px 8px", fontSize: 44, fontWeight: 900, lineHeight: 1.6, whiteSpace: "nowrap", marginBottom: 14 }}>
          <Jp text="[安全|あんぜん]" kanaColor="#fff" />
        </span>
        <NumBadge n={n} size={80} bg={O} />
        <span style={{ fontSize: 72, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
          <Jp text={jp} kanaColor={INK} />
        </span>
      </div>
      <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.2, marginTop: -2 }}>{id}</div>
    </div>
  );
};

// ---------- scenes ----------
/** Scene 3: 一般浴 vs 特殊浴槽. */
const Intro: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("Bila") - 4, 14);
  const c = useSpringAt(cue("mesin") - 6, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[入浴|にゅうよく]の[方法|ほうほう]", id: "cara mandi" }} />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", flexDirection: "column", gap: 20 }}>
        <ItemCard t={a} icons={<Ico k="tub" size={120} />} jp="[一般浴|いっぱんよく]" id="mandi di bak biasa" size={56} />
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 14, ...rise(b, 0, 20) }}>
          <svg viewBox="0 0 40 50" width={40} height={50}>
            <path d="M20 4 V40 M6 28 L20 44 L34 28" fill="none" stroke={OD} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={{ fontSize: 42, fontWeight: 900, color: INK, lineHeight: 1.6, whiteSpace: "nowrap" }}>
            <Jp text="[難|むずか]しいとき" kanaColor={INK} />
          </span>
          <span style={{ fontSize: 30, fontWeight: 900, color: OD }}>bila sulit</span>
        </div>
        <ItemCard
          t={b}
          icons={
            <>
              <Ico k="machine" size={110} />
            </>
          }
          jp={"[特殊浴槽|とくしゅよくそう]＝\n[機械浴|きかいよく]"}
          id={"bak khusus = mandi dengan mesin"}
          size={54}
          hl={c > 0.5}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Scenes 4–5: two types (chair / stretcher), lit in turn. */
const Types: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue("Pertama") - 4, 14);
  const a2 = useSpringAt(cue("untuk") - 4, 14);
  const b = useSpringAt(cue("Kedua") - 4, 14);
  const b2 = useSpringAt(cue("Kedua") + 128, 14);
  const f = useCurrentFrame();
  const litB = f >= cue("Kedua") - 4;
  const card = (t: number, sub: number, lit: boolean, n: number, icon: IcoKind, jp: string, id: string, who: string, whoId: string, how: string, howId: string) => (
    <Card accent={lit ? O : undefined} style={{ ...rise(t, 0, 40), padding: "10px 24px 14px", background: lit ? "#FFF0E6" : undefined }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <NumBadge n={n} size={64} bg={n % 2 ? O : OD} />
        <Ico k={icon} size={116} />
        <TextPair jp={jp} id={id} size={48} idSize={30} />
      </div>
      <div style={{ ...rise(sub, 0, 20), marginTop: 6 }}>
        <TextPair jp={who} id={whoId} size={40} idSize={28} />
        <div style={{ height: 6 }} />
        <TextPair jp={how} id={howId} size={40} idSize={28} />
      </div>
    </Card>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[特殊浴槽|とくしゅよくそう]の[種類|しゅるい]", id: "dua jenis" }} />
      <div style={{ position: "absolute", top: 420, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        {card(
          a,
          a2,
          !litB,
          1,
          "chairTub",
          "[座位式|ざいしき]・チェアー[浴|よく]",
          "mandi duduk (kursi)",
          "[座|すわ]れるが、[浴槽|よくそう]をまたぐのが[難|むずか]しい[人|ひと]",
          "bisa duduk, tapi sulit masuk bak biasa",
          "[専用|せんよう]のいすに[座|すわ]って[入|はい]る",
          "mandi sambil duduk di kursi khusus",
        )}
        {card(
          b,
          b2,
          litB,
          2,
          "stretcher",
          "[臥位式|がいしき]・ストレッチャー[浴|よく]",
          "mandi berbaring (tandu)",
          "[座|すわ]るのが[難|むずか]しい[人|ひと]",
          "sulit duduk",
          "[寝|ね]たまま[入|はい]る",
          "mandi sambil berbaring di tandu khusus",
        )}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6: machine is not always better. */
const Choose: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("pertimbangkan") - 4, 14);
  const c = useSpringAt(cue("Pilihannya") - 4, 14);
  const live = useLive("Sekarang");
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "まず[一般浴|いっぱんよく]を[考|かんが]える", id: "pertimbangkan bak biasa dulu", size: 72 }} />
      <div style={{ position: "absolute", top: 430, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <ItemCard t={a} icons={<Ico k="machine" size={100} />} jp={"[機械|きかい]がいつも[良|よ]い\nわけではない"} id="mesin tidak selalu lebih baik" size={46} />
        <ItemCard
          t={b}
          icons={<Ico k="tub" size={100} />}
          jp={"できる[力|ちから]を[活|い]かす →\nまず[一般浴|いっぱんよく]"}
          id="pakai kemampuan: bak biasa dulu"
          size={46}
          hl
          right={
            <div style={popIn(b, 0.5)}>
              <Mark ok on={b >= 0.5 && live} />
            </div>
          }
        />
        <ItemCard t={c} icons={<Ico k="team" size={100} />} jp={"[心身|しんしん]の[状態|じょうたい]に[合|あ]わせて、\nチームで[決|き]める"} id="sesuai kondisi, diputuskan bersama tim" size={42} />
      </div>
    </AbsoluteFill>
  );
};

/** Check row with a drawn checkbox (orange tick, not a ✓ mark). */
const CheckRow: React.FC<{ t: number; jp: string; id: string; icon: IcoKind }> = ({ t, jp, id, icon }) => (
  <div style={{ ...rise(Math.max(0.25, t), 0, 0), display: "flex", alignItems: "center", gap: 20, background: "#fff", border: `5px solid ${t > 0.5 ? O : "#F3DFD0"}`, borderRadius: 26, padding: "8px 22px 10px" }}>
    <svg viewBox="0 0 60 60" width={64} height={64} style={{ flexShrink: 0 }}>
      <rect x={4} y={4} width={52} height={52} rx={10} fill="#fff" stroke={OD} strokeWidth={5} />
      {t > 0.3 && <path d="M14 30 L26 42 L48 16" fill="none" stroke={O} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
    <Ico k={icon} size={90} />
    <div style={{ flex: 1 }}>
      <TextPair jp={jp} id={id} size={46} idSize={28} />
    </div>
  </div>
);

/** Scene 7: safety ① check before use. */
const Check: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue("cek") - 4, 14);
  const r = [useSpringAt(cue("lancar") - 6, 12), useSpringAt(cue("Sabuk") - 4, 12), useSpringAt(cue("pagarnya") - 2, 12)];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SafeHead n={1} jp="[使用前|しようまえ]に[点検|てんけん]" id="cek alat sebelum dipakai" />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", flexDirection: "column", gap: 18, ...rise(a, 0, 30) }}>
        <div style={{ display: "flex", justifyContent: "center", gap: 30 }}>
          <Ico k="clipboard" size={130} />
          <Ico k="gear" size={120} />
        </div>
        <CheckRow t={r[0]} icon="chairTub" jp="[上下|じょうげ]の[動|うご]き" id="naik-turun lancar" />
        <CheckRow t={r[1]} icon="belt" jp="ベルト" id="sabuk berfungsi" />
        <CheckRow t={r[2]} icon="rail" jp="[柵|さく]" id="pagar berfungsi" />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 8: safety ② belt & rail; stretcher is narrow; pinching. */
const Belt: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("Tandu") - 4, 14);
  const c = useSpringAt(cue("Awas") - 4, 14);
  const live = useLive("Ketiga");
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SafeHead n={2} jp="ベルト・[柵|さく]" id="sabuk & pagar pengaman" />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <ItemCard
          t={a}
          icons={
            <>
              <Ico k="belt" size={90} />
              <Ico k="rail" size={90} />
            </>
          }
          jp="ベルト・[柵|さく]をかける"
          id="pasang sabuk & pagar"
          size={48}
          hl
          right={
            <div style={popIn(a, 0.5)}>
              <Mark ok on={a >= 0.5 && live} />
            </div>
          }
        />
        <ItemCard
          t={b}
          icons={
            <>
              <Ico k="warn" size={76} />
              <Ico k="stretcher" size={100} />
            </>
          }
          jp={"ストレッチャーは[幅|はば]が[狭|せま]い\n→ [転落|てんらく][注意|ちゅうい]"}
          id="tandu sempit, mudah jatuh"
          size={42}
        />
        <ItemCard
          t={c}
          icons={
            <>
              <Ico k="warn" size={76} />
              <Ico k="pinch" size={100} />
            </>
          }
          jp="[手足|てあし]の[挟|はさ]み[込|こ]み"
          id="awas tangan & kaki terjepit"
          size={46}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 9: safety ③ never leave (hook answer). */
const Stay: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const x = useSpringAt(cue("sebentar") - 4, 14);
  const ans = useSpringAt(cue("Ini") - 4, 12);
  const c = useSpringAt(cue("Siapkan") - 4, 14);
  const live = useLive("Keempat");
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SafeHead n={3} jp="そばを[離|はな]れない" id="jangan ditinggal" />
      <div style={{ position: "absolute", top: 430, left: L, width: W, display: "flex", flexDirection: "column", gap: 20 }}>
        <ItemCard
          t={a}
          jp={"[少|すこ]しの[間|あいだ]でも、\nそばを[離|はな]れない"}
          id="jangan ditinggal, walau sebentar"
          size={50}
          hl
          right={
            <div style={popIn(a, 0.5)}>
              <Mark ok on={a >= 0.5 && live} />
            </div>
          }
        />
        <div style={{ ...rise(x, 0, 30), display: "flex", alignItems: "center", justifyContent: "center", gap: 24, background: "#fff", border: "5px solid #F3DFD0", borderRadius: 30, padding: "8px 24px" }}>
          <Ico k="steps" size={110} />
          <div>
            <div style={{ fontSize: 50, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
              <Jp text="[離|はな]れる" kanaColor={INK} />
            </div>
            <div style={{ fontSize: 30, fontWeight: 900, color: OD, lineHeight: 1.1 }}>meninggalkan</div>
          </div>
          <div style={popIn(x, 0.5)}>
            <Mark ok={false} on={x >= 0.5 && live} size={84} />
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "center", ...popIn(ans, 0.6) }}>
          <span style={{ background: O, color: "#fff", borderRadius: 999, padding: "14px 34px 10px", fontSize: 44, fontWeight: 900, lineHeight: 1.6, whiteSpace: "nowrap" }}>
            <Jp text="[冒頭|ぼうとう]の[答|こた]え：[離|はな]れない" kanaColor="#fff" />
          </span>
        </div>
        <ItemCard t={c} icons={<Ico k="towel" size={100} />} jp="タオルは[先|さき]に[準備|じゅんび]" id="siapkan handuk sebelum mulai" size={48} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 10: safety ④ water temperature. */
const Temp: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("lalu") - 4, 14);
  const live = useLive("Terakhir");
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SafeHead n={4} jp="[湯|ゆ]の[温度|おんど]" id="suhu air" />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", flexDirection: "column", gap: 26 }}>
        <ItemCard
          t={a}
          icons={<Ico k="hand" size={120} />}
          jp={"[介護職|かいごしょく]の[手|て]で\n[確認|かくにん]"}
          id="cek dengan tangan petugas"
          size={50}
          hl
          right={
            <div style={popIn(a, 0.5)}>
              <Mark ok on={a >= 0.5 && live} />
            </div>
          }
        />
        <ItemCard t={b} icons={<Ico k="hand" size={120} />} jp={"[利用者|りようしゃ]にも\n[確認|かくにん]"} id="lalu tanyakan ke pengguna" size={50} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 11: privacy. */
const Privacy: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("Tutupi") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "プライバシー", id: "privasi" }} />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", justifyContent: "center", gap: 40, ...popIn(a, 0.8) }}>
        <Ico k="towel" size={190} />
        <Ico k="curtain" size={190} />
      </div>
      <div style={{ position: "absolute", top: 700, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <ItemCard t={b} jp="タオルで[体|からだ]を[覆|おお]う" id="tutupi tubuh dengan handuk" size={50} hl />
        <ItemCard t={b} jp="[羞恥心|しゅうちしん]に[配慮|はいりょ]" id="jaga rasa malu pengguna" size={50} />
      </div>
    </AbsoluteFill>
  );
};

export const SPEC59: UnitSpec = {
  num: 59,
  part: 3,
  series: "[入浴|にゅうよく]・[清潔保持|せいけつほじ]の[介護|かいご]③",
  seriesId: "Mandi & Kebersihan",
  stars: 3,
  dir: "v59",
  musicSec: 200,
  terms: [
    "nyuuyoku",
    "seiketsu hoji no kaigo",
    "ippan'yoku",
    "tokushu yokusou",
    "kikaiyoku",
    "zaishiki",
    "gaishiki",
    "cheaayoku",
    "sutorecchaayoku",
    "tenken",
    "Yoshida-san",
  ],
  spelling: [
    [/^seeketsu/, "seiketsu"],
    [/^ippang-yoku/, "ippan'yoku"],
    [/^kikai-yoku/, "kikaiyoku"],
    [/^za-i-shiki/, "zaishiki"],
    [/^ga-i-shiki/, "gaishiki"],
    [/^cheaa-yoku/, "cheaayoku"],
    [/^sutorecchaa-yoku/, "sutorecchaayoku"],
    [/^teng-keng/, "tenken"],
  ],
  keep: ["seiketsu hoji no kaigo", "tokushu yokusou"],
  cover: {
    jp: "[機械浴|きかいよく]、ベルトをしたら\n[離|はな]れてもいい？",
    id: "Mandi mesin: sabuk sudah terpasang, boleh ditinggal sebentar?",
    icons: ["question", "alert"],
  },
  hookCue: "Mandi",
  title: { cue: ["handuk", "Ini"], jp: "[特殊浴槽|とくしゅよくそう]・[機械浴|きかいよく]", id: "Bak Khusus & Mandi Mesin", icons: ["shield", "choose", "check"], size: 66, beats: ["tiga"] },
  scenes: [
    { id: "intro", cue: "Mandi", spec: { kind: "custom", C: Intro } },
    { id: "types", cue: "Ada", spec: { kind: "custom", C: Types }, enter: "slide" },
    { id: "choose", cue: "Tapi", spec: { kind: "custom", C: Choose }, enter: "slide" },
    { id: "check", cue: "Sekarang", spec: { kind: "custom", C: Check }, enter: "slide" },
    { id: "belt", cue: "Kedua", spec: { kind: "custom", C: Belt }, enter: "slide" },
    { id: "stay", cue: "Ketiga", spec: { kind: "custom", C: Stay }, enter: "slide" },
    { id: "temp", cue: "Keempat", spec: { kind: "custom", C: Temp }, enter: "slide" },
    { id: "privacy", cue: "Terakhir", spec: { kind: "custom", C: Privacy }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Masih", jp: "できる[力|ちから]があれば、まず[一般浴|いっぱんよく]", id: "masih mampu: bak biasa dulu", size: 40 },
      { cue: "Bisa", jp: "[座|すわ]れる：チェアー[浴|よく]", id: "bisa duduk: mandi kursi", size: 40 },
      { cue: "Sulit", jp: "[座|すわ]るのが[難|むずか]しい：ストレッチャー[浴|よく]", id: "sulit duduk: mandi tandu", size: 40 },
      {
        cue: "Cek",
        jp: "[点検|てんけん]・ベルトと[柵|さく]・[離|はな]れない・\n[湯温|ゆおん][確認|かくにん]・プライバシー",
        id: "cek alat, sabuk & pagar, jangan ditinggal,\ncek suhu, privasi",
        size: 40,
      },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[吉田|よしだ]さん",
    lines: ["[吉田|よしだ]さん：チェアー[浴|よく]の[準備中|じゅんびちゅう]", "[画面|がめん]の[湯温|ゆおん]はいつもと[同|おな]じ", "「すぐにお[湯|ゆ]をかけよう」"],
    ask: "どうする？",
    idLines: ["[吉田|よしだ]さん menyiapkan mandi kursi.", "Angka suhu di layar mesin normal, jadi ia mau langsung menyiram.", "Apa yang tepat?"],
    askCue: "Apa",
    A: { jp: "[先|さき]に[湯|ゆ]を[触|さわ]って[確|たし]かめ、\n[利用者|りようしゃ]にも[聞|き]く", id: "sentuh air dulu, lalu tanyakan ke pengguna", size: 42 },
    B: { jp: "[画面|がめん]の[数字|すうじ]が[正|ただ]しいので、\nすぐかける", id: "langsung siram, angka di layar sudah pas", size: 42 },
    bEnd: "pas",
    size: 40,
  },
  ctaCue: "Simpan",
};

export const Video59 = makeUnitVideo(SPEC59);
export const calculateVideo59Metadata = makeMetadata(SPEC59);
