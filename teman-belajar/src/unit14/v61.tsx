import React from "react";
import { AbsoluteFill } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { CREAM, GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 61 · 排泄の介護② · おむつ・ポータブルトイレ (★★★, kuis A). Unit 15 engine (registered with Unit 14 videos).
// Flat one-colour object icons only (orange / grey): no bodies, no people, no blue (water = grey / light orange).
// No ✓/✕ marks in this video. Skin redness = deep orange. No 右/左 on screen outside the quiz options
// (scenes 5–6 and the recap only say 健側), so the quiz is not answered on screen.
// Furigana labels ≥ 38, Indonesian ≥ 28, content ends ≥ 40 px above the subtitle box.

const L = SAFE.left;
const W = SAFE_WIDTH;
const LIGHT = "#F6B48A";
const SKIN = "#EFD3B8";

// ---------- flat icons (viewBox 120×120) ----------
type IcoKind =
  | "toilet"
  | "portable"
  | "urinal"
  | "bedpan"
  | "diaper"
  | "moon"
  | "bedTop"
  | "curtain"
  | "towel"
  | "spray"
  | "showerBottle"
  | "thermo"
  | "shield"
  | "skin"
  | "stable"
  | "heartCrack"
  | "arrowDown";
const S = { stroke: OD, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const shapes: Record<IcoKind, React.ReactNode> = {
  toilet: (
    <>
      <rect x={66} y={10} width={38} height={52} rx={8} fill={O} {...S} />
      <path d="M14 58 H100 Q98 84 70 90 L74 110 H36 L40 90 Q16 84 14 58 Z" fill="#fff" {...S} />
      <rect x={10} y={50} width={92} height={12} rx={6} fill={O} {...S} />
    </>
  ),
  portable: (
    <>
      <rect x={70} y={14} width={14} height={60} rx={5} fill={O} {...S} />
      <rect x={16} y={56} width={76} height={26} rx={8} fill={O} {...S} />
      <path d="M20 50 Q54 36 88 50" fill="none" {...S} />
      <rect x={22} y={82} width={10} height={28} rx={4} fill={OD} />
      <rect x={76} y={82} width={10} height={28} rx={4} fill={OD} />
      <rect x={34} y={84} width={40} height={18} rx={6} fill="#fff" {...S} />
    </>
  ),
  urinal: (
    <>
      <path d="M22 44 Q22 30 40 30 H78 Q98 30 98 52 V92 Q98 108 80 108 H40 Q22 108 22 92 Z" fill="#fff" {...S} />
      <path d="M22 50 L6 30" stroke={OD} strokeWidth={14} strokeLinecap="round" />
      <path d="M78 30 Q100 12 108 30" fill="none" {...S} />
      <rect x={32} y={70} width={56} height={30} rx={8} fill={LIGHT} />
    </>
  ),
  bedpan: (
    <>
      <path d="M10 64 Q10 46 34 46 H98 Q112 46 112 64 V74 Q112 92 92 92 H30 Q10 92 10 74 Z" fill="#fff" {...S} />
      <ellipse cx={66} cy={66} rx={30} ry={12} fill={O} />
      <path d="M10 70 H0" stroke={OD} strokeWidth={10} strokeLinecap="round" />
    </>
  ),
  diaper: (
    <>
      <path d="M12 24 H108 V48 Q84 54 80 74 V98 H40 V74 Q36 54 12 48 Z" fill="#fff" {...S} />
      <rect x={6} y={24} width={20} height={16} rx={4} fill={O} />
      <rect x={94} y={24} width={20} height={16} rx={4} fill={O} />
      <path d="M46 40 H74" stroke={LIGHT} strokeWidth={8} strokeLinecap="round" />
    </>
  ),
  moon: (
    <>
      <path d="M72 10 A48 48 0 1 0 110 74 A38 38 0 1 1 72 10 Z" fill={O} {...S} />
      <circle cx={30} cy={26} r={4} fill={OD} />
      <circle cx={20} cy={46} r={3} fill={OD} />
    </>
  ),
  bedTop: (
    <>
      <rect x={14} y={4} width={92} height={112} rx={10} fill="#fff" {...S} />
      <rect x={28} y={12} width={64} height={22} rx={10} fill={LIGHT} stroke={OD} strokeWidth={4} />
      <rect x={18} y={44} width={84} height={68} rx={6} fill={O} opacity={0.85} />
    </>
  ),
  curtain: (
    <>
      <path d="M8 14 H112" stroke={OD} strokeWidth={8} strokeLinecap="round" />
      <path d="M16 18 Q24 60 16 108 H58 Q50 60 58 18 Z" fill={O} {...S} />
      <path d="M62 18 Q70 60 62 108 H104 Q96 60 104 18 Z" fill={O} {...S} />
    </>
  ),
  towel: (
    <>
      <rect x={12} y={40} width={96} height={56} rx={12} fill="#fff" {...S} />
      <path d="M12 58 H108 M12 78 H108" stroke={O} strokeWidth={8} />
      <path d="M30 40 Q60 22 90 40" fill="none" {...S} />
    </>
  ),
  spray: (
    <>
      <rect x={36} y={46} width={44} height={66} rx={10} fill={O} {...S} />
      <path d="M44 46 V30 H72 V46" fill="#fff" {...S} />
      <path d="M72 34 H92 L88 42 H72" fill="#fff" {...S} />
      <path d="M102 26 L110 20 M104 38 L114 38 M102 50 L110 56" stroke={GREY} strokeWidth={5} strokeLinecap="round" />
      <path d="M18 70 l4 -10 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 Z" fill={OD} />
    </>
  ),
  showerBottle: (
    <>
      <rect x={30} y={42} width={52} height={70} rx={12} fill="#fff" {...S} />
      <path d="M44 42 V28 H68 V42" fill={O} {...S} />
      <path d="M56 28 Q60 12 84 10" fill="none" stroke={OD} strokeWidth={7} strokeLinecap="round" />
      <path d="M92 14 l4 10 M100 8 l8 6 M98 22 l10 4" stroke={GREY} strokeWidth={5} strokeLinecap="round" />
      <rect x={36} y={70} width={40} height={36} rx={8} fill={LIGHT} />
    </>
  ),
  thermo: (
    <>
      <rect x={48} y={8} width={24} height={78} rx={12} fill="#fff" {...S} />
      <circle cx={60} cy={94} r={18} fill={O} {...S} />
      <rect x={55} y={40} width={10} height={50} rx={5} fill={O} />
      <path d="M76 26 H90 M76 42 H86 M76 58 H90" stroke={OD} strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  shield: (
    <>
      <path d="M60 8 L104 24 V58 Q104 94 60 112 Q16 94 16 58 V24 Z" fill={O} {...S} />
      <path d="M60 36 V82 M37 59 H83" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
    </>
  ),
  skin: (
    <>
      <rect x={6} y={20} width={78} height={78} rx={14} fill={SKIN} stroke={GREY} strokeWidth={5} />
      <ellipse cx={40} cy={58} rx={18} ry={13} fill={OD} opacity={0.8} />
      <circle cx={80} cy={70} r={24} fill="#fff" fillOpacity={0.35} stroke={INK} strokeWidth={7} />
      <path d="M97 87 L114 106" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    </>
  ),
  stable: (
    <>
      <rect x={70} y={10} width={14} height={58} rx={5} fill={O} {...S} />
      <rect x={16} y={50} width={76} height={26} rx={8} fill={O} {...S} />
      <rect x={20} y={76} width={12} height={28} rx={4} fill={OD} />
      <rect x={76} y={76} width={12} height={28} rx={4} fill={OD} />
      <path d="M6 108 H114" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
      <path d="M14 104 L26 112 M82 104 L94 112" stroke={OD} strokeWidth={6} strokeLinecap="round" />
    </>
  ),
  heartCrack: (
    <>
      <path d="M60 104 C20 76 6 56 10 36 C14 14 44 8 60 30 C76 8 106 14 110 36 C114 56 100 76 60 104 Z" fill={O} {...S} />
      <path d="M60 30 L52 52 L66 62 L56 84" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  arrowDown: (
    <>
      <path d="M60 14 V96 M30 70 L60 100 L90 70" fill="none" stroke={OD} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
};
const Ico: React.FC<{ k: IcoKind; size?: number; style?: React.CSSProperties }> = ({ k, size = 110, style }) => (
  <svg viewBox="0 0 120 120" width={size} height={size} style={{ flexShrink: 0, overflow: "visible", ...style }}>
    {shapes[k]}
  </svg>
);

/** Card: icon(s) + JP/ID text. */
const ItemCard: React.FC<{ t: number; icons: IcoKind[]; jp: string; id: string; size?: number; idSize?: number; hl?: boolean; iconSize?: number }> = ({
  t,
  icons,
  jp,
  id,
  size = 44,
  idSize = 30,
  hl,
  iconSize = 112,
}) => (
  <Card accent={O} style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 20, padding: "10px 24px 12px", background: hl ? "#FFF0E6" : undefined }}>
    <div style={{ display: "flex", gap: 6 }}>
      {icons.map((k) => (
        <Ico key={k} k={k} size={iconSize} />
      ))}
    </div>
    <div style={{ flex: 1 }}>
      <TextPair jp={jp} id={id} size={size} idSize={idSize} />
    </div>
  </Card>
);

/** Static heading (same place and size as Head) for follow-on scenes with the same title: no re-animation. */
const StaticHead: React.FC<{ jp: string; id: string }> = ({ jp, id }) => (
  <div style={{ position: "absolute", top: 196, left: L, width: W, textAlign: "center", fontFamily: FONT }}>
    <div style={{ fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
      <Jp text={jp} kanaColor={INK} />
    </div>
    <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.2, marginTop: -2 }}>{id}</div>
  </div>
);

/** Scene 3: order of tools (toilet → portable → 尿器・便器 → おむつ). */
const Order: React.FC = () => {
  const cue = useCue();
  const ts = [useSpringAt(cue("Pertama") - 4, 14), useSpringAt(cue("Kedua") - 4, 14), useSpringAt(cue("Ketiga") - 4, 14), useSpringAt(cue("Terakhir") - 4, 14)];
  const rows: { icons: IcoKind[]; jp: string; sub?: string; id: string; last?: boolean }[] = [
    { icons: ["toilet"], jp: "トイレ", id: "toilet" },
    { icons: ["portable"], jp: "ポータブルトイレ", sub: "（トイレまで[歩|ある]くのが[難|むずか]しい）", id: "toilet portabel: sulit berjalan ke toilet" },
    { icons: ["urinal", "bedpan"], jp: "[尿器|にょうき]・[便器|べんき]", sub: "（[座|すわ]るのが[難|むずか]しい）", id: "di tempat tidur: sulit duduk" },
    { icons: ["diaper"], jp: "おむつ", id: "popok: paling akhir", last: true },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[用具|ようぐ]を[選|えら]ぶ[順番|じゅんばん]", id: "urutan memilih alat" }} />
      <div style={{ position: "absolute", top: 430, left: L, width: W, display: "flex", flexDirection: "column", gap: 14 }}>
        {rows.map((r, i) => (
          <Card key={i} accent={O} style={{ ...rise(ts[i], 0, 40), display: "flex", alignItems: "center", gap: 16, padding: "8px 22px 10px", background: r.last ? "#FFF0E6" : undefined }}>
            <NumBadge n={i + 1} size={58} bg={i % 2 ? OD : O} />
            <div style={{ display: "flex", gap: 4, width: 196, justifyContent: "center" }}>
              {r.icons.map((k) => (
                <Ico key={k} k={k} size={r.icons.length > 1 ? 92 : 104} />
              ))}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 46, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
                  <Jp text={r.jp} kanaColor={INK} />
                </span>
                {r.last && (
                  <span style={{ background: OD, color: "#fff", borderRadius: 999, padding: "0 16px 4px", fontSize: 38, fontWeight: 900, lineHeight: 1.55, whiteSpace: "nowrap" }}>
                    <Jp text="[最後|さいご]" kanaColor="#fff" />
                  </span>
                )}
              </div>
              {r.sub && (
                <div style={{ fontSize: 38, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap", marginLeft: -14 }}>
                  <Jp text={r.sub} kanaColor={INK} />
                </div>
              )}
              <div style={{ fontSize: 28, fontWeight: 900, color: OD, lineHeight: 1.2 }}>{r.id}</div>
            </div>
          </Card>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 4: hook answer — おむつは最後. */
const Answer: React.FC = () => {
  const cue = useCue();
  const ans = useSpringAt(cue() - 2, 14);
  const a = useSpringAt(cue("melukai") - 4, 14);
  const b = useSpringAt(cue("kemampuan") - 4, 14);
  const c = useSpringAt(cue("Jadi") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 196, left: L, width: W, display: "flex", justifyContent: "center", ...popIn(ans, 0.8) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: O, borderRadius: 30, padding: "6px 30px 12px" }}>
          <div style={{ background: "#fff", borderRadius: 999, width: 100, height: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Ico k="diaper" size={78} />
          </div>
          <span style={{ fontSize: 64, fontWeight: 900, color: "#fff", lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[答|こた]え：おむつは[最後|さいご]" kanaColor="#fff" />
          </span>
        </div>
      </div>
      <div style={{ position: "absolute", top: 196 + 150, left: L, width: W, textAlign: "center", fontSize: 32, fontWeight: 900, color: OD, ...rise(ans, 10) }}>
        popok adalah pilihan terakhir
      </div>
      <div style={{ position: "absolute", top: 450, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <ItemCard t={a} icons={["heartCrack"]} jp="[尊厳|そんげん]が[傷|きず]つく" id="harga diri terluka" size={48} />
        <ItemCard t={b} icons={["arrowDown"]} jp={"[自分|じぶん]で[排泄|はいせつ]する\n[力|ちから]が[落|お]ちる"} id="kemampuan buang air sendiri menurun" size={46} />
        <ItemCard
          t={c}
          icons={["toilet"]}
          jp={"[尿意|にょうい]・[便意|べんい]がある →\nトイレ・ポータブルトイレ"}
          id="masih ingin buang air → utamakan toilet"
          size={42}
          hl
        />
      </div>
    </AbsoluteFill>
  );
};

/** Bed seen from above (head at top), portable toilet on the viewer's LEFT = user's right side (健側 for 左片麻痺); label 健側 only (no side named). */
const BedPortable: React.FC<{ t: number; tag: number }> = ({ t, tag }) => (
  <div style={{ position: "relative", width: 560, height: 300, ...popIn(t, 0.8) }}>
    <svg viewBox="0 0 560 300" width={560} height={300} style={{ overflow: "visible" }}>
      <rect x={300} y={10} width={240} height={280} rx={18} fill="#fff" stroke={OD} strokeWidth={6} />
      <rect x={340} y={26} width={160} height={52} rx={22} fill={LIGHT} stroke={OD} strokeWidth={5} />
      <rect x={312} y={96} width={216} height={180} rx={12} fill={O} opacity={0.85} />
      <path d="M312 130 H528" stroke={CREAM} strokeWidth={6} />
    </svg>
    <div style={{ position: "absolute", left: 40, top: 70 }}>
      <Ico k="portable" size={150} />
    </div>
    <div style={{ position: "absolute", left: 10, top: 214, ...popIn(tag, 0.6) }}>
      <span style={{ background: OD, color: "#fff", borderRadius: 999, padding: "16px 22px 8px", fontSize: 44, fontWeight: 900, lineHeight: 1.7, display: "inline-block", whiteSpace: "nowrap" }}>
        <Jp text="[健側|けんそく]" kanaColor="#fff" />
      </span>
    </div>
  </div>
);

/** Scene 5: ポータブルトイレ — night, near the bed, 健側. */
const Portable1: React.FC = () => {
  const cue = useCue();
  const fig = useSpringAt(cue() + 2, 14);
  const a = useSpringAt(cue("malam") - 4, 14);
  const b = useSpringAt(cue("Letakkan") - 4, 14);
  const tag = useSpringAt(cue("sehat") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "ポータブルトイレ", id: "toilet portabel" }} />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", justifyContent: "center" }}>
        <BedPortable t={fig} tag={tag} />
      </div>
      <div style={{ position: "absolute", top: 790, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <ItemCard t={a} icons={["moon"]} jp="[夜間|やかん]にも[便利|べんり]" id="berguna juga malam hari" size={48} iconSize={96} />
        <ItemCard t={b} icons={["bedTop"]} jp={"ベッドの[近|ちか]く・\n[健側|けんそく]に[置|お]く"} id="dekat tempat tidur, di sisi yang sehat" size={46} iconSize={96} hl />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6: stable, privacy, clean up right away (same heading, static). */
const Portable2: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("Tutup") - 4, 14);
  const c = useSpringAt(cue("Setelah") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <StaticHead jp="ポータブルトイレ" id="toilet portabel" />
      <div style={{ position: "absolute", top: 450, left: L, width: W, display: "flex", flexDirection: "column", gap: 24 }}>
        <ItemCard t={a} icons={["stable"]} jp={"[安定|あんてい]したものを\n[使|つか]う"} id="stabil, tidak bergeser atau terguling" size={46} />
        <ItemCard t={b} icons={["curtain", "towel"]} jp={"カーテンを[閉|し]める・\n[膝|ひざ]にタオル"} id="tutup tirai, handuk di pangkuan" size={44} iconSize={96} />
        <ItemCard t={c} icons={["spray"]} jp={"[使|つか]ったら\nすぐ[片付|かたづ]ける"} id="segera dibersihkan setelah dipakai" size={46} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 7: おむつ — change right away; wash with water at body temperature. */
const Diaper1: React.FC = () => {
  const cue = useCue();
  const fig = useSpringAt(cue() + 2, 14);
  const a = useSpringAt(cue("ganti") - 4, 14);
  const b = useSpringAt(cue("Bersihkan") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "おむつ", id: "popok" }} />
      <div style={{ position: "absolute", top: 430, left: L, width: W, display: "flex", justifyContent: "center", ...popIn(fig, 0.7) }}>
        <Ico k="diaper" size={200} />
      </div>
      <div style={{ position: "absolute", top: 680, left: L, width: W, display: "flex", flexDirection: "column", gap: 24 }}>
        <ItemCard t={a} icons={["diaper"]} jp={"[濡|ぬ]れたら・[汚|よご]れたら\nすぐ[交換|こうかん]"} id="basah atau kotor → segera ganti" size={46} iconSize={100} />
        <ItemCard
          t={b}
          icons={["showerBottle", "thermo"]}
          jp={"[陰部|いんぶ]を[洗|あら]う：お[湯|ゆ]は\n[体温|たいおん]と[同|おな]じくらい"}
          id={"bersihkan area kemaluan,\nair hangat ± suhu tubuh"}
          size={42}
          iconSize={92}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Scene 8: front to back (abstract arrow, no body), infection prevention, check skin redness. */
const Diaper2: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const arrow = useSpringAt(cue("saluran") - 4, 18);
  const b = useSpringAt(cue("mencegah") - 4, 14);
  const c = useSpringAt(cue("Lalu") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <StaticHead jp="おむつ" id="popok" />
      <div style={{ position: "absolute", top: 440, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <Card accent={O} style={{ ...rise(a, 0, 40), padding: "10px 24px 16px", background: "#FFF0E6" }}>
          <TextPair jp="[女性|じょせい]は[前|まえ]から[後|うし]ろへ" id="perempuan: dari depan ke belakang" size={50} idSize={30} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginTop: 8 }}>
            <span style={{ fontSize: 42, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
              <Jp text="[尿道|にょうどう]" kanaColor={INK} />
            </span>
            <svg viewBox="0 0 300 40" width={300} height={40}>
              <path d={`M10 20 H${10 + 270 * arrow}`} stroke={OD} strokeWidth={10} strokeLinecap="round" />
              {arrow > 0.9 && <path d="M262 6 L286 20 L262 34" fill="none" stroke={OD} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
            </svg>
            <span style={{ fontSize: 42, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
              <Jp text="[肛門|こうもん]" kanaColor={INK} />
            </span>
          </div>
        </Card>
        <ItemCard t={b} icons={["shield"]} jp="[感染予防|かんせんよぼう]" id="mencegah infeksi" size={52} iconSize={100} />
        <ItemCard t={c} icons={["skin"]} jp="[皮膚|ひふ]の[赤|あか]みを[確認|かくにん]" id="cek kemerahan kulit" size={46} iconSize={110} />
      </div>
    </AbsoluteFill>
  );
};

export const SPEC61: UnitSpec = {
  num: 61,
  part: 2,
  series: "[排泄|はいせつ]の[介護|かいご]②",
  seriesId: "Perawatan Buang Air",
  stars: 3,
  dir: "v61",
  musicSec: 200,
  terms: [
    "haisetsu no kaigo",
    "omutsu",
    "Omutsu",
    "pootaburu toire",
    "Pootaburu toire",
    "toire",
    "nyouki",
    "benki",
    "nyoui",
    "kensoku",
    "inbu",
    "hidari katamahi",
    "Matsumoto-san",
  ],
  spelling: [
    [/^beng-ki/, "benki"],
    [/^keng-soku/, "kensoku"],
    [/^ing-bu/, "inbu"],
  ],
  keep: ["haisetsu no kaigo", "pootaburu toire", "Pootaburu toire", "hidari katamahi"],
  cover: {
    jp: "[尿意|にょうい]があるのに、\nすぐおむつ？",
    id: "Masih terasa ingin buang air, tapi langsung dipakaikan popok. Tepatkah?",
    icons: ["thought", "question"],
  },
  hookCue: "Pengguna",
  title: { cue: "Ini", jp: "おむつ・ポータブルトイレ", id: "Popok & Toilet Portabel", icons: ["portable", "toilet"], size: 62, beats: ["omutsu"] },
  scenes: [
    { id: "order", cue: "Pilih", spec: { kind: "custom", C: Order } },
    { id: "answer", cue: "Kenapa", spec: { kind: "custom", C: Answer }, enter: "slide" },
    { id: "portable1", cue: "Pootaburu", spec: { kind: "custom", C: Portable1 }, enter: "slide" },
    { id: "portable2", cue: "Pilih", spec: { kind: "custom", C: Portable2 }, enter: "fade" },
    { id: "diaper1", cue: "Bila", spec: { kind: "custom", C: Diaper1 }, enter: "slide" },
    { id: "diaper2", cue: "Pada", spec: { kind: "custom", C: Diaper2 }, enter: "fade" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Utamakan", jp: "トイレが[先|さき]、おむつは[最後|さいご]", id: "utamakan toilet, popok paling akhir", size: 42 },
      {
        cue: "Pootaburu",
        jp: "ポータブルトイレ：ベッドの[近|ちか]く・\n[健側|けんそく]・[安定|あんてい]・プライバシー・すぐ[片付|かたづ]ける",
        id: "toilet portabel: dekat tempat tidur, sisi sehat,\nstabil, privasi, segera dibersihkan",
        size: 38,
      },
      { cue: ["Pootaburu", "Omutsu"], jp: "おむつ：すぐ[交換|こうかん]・[前|まえ]から[後|うし]ろへ・\n[皮膚|ひふ]の[赤|あか]み", id: "popok: segera ganti, depan ke belakang,\ncek kemerahan kulit", size: 40 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[松本|まつもと]さん",
    lines: ["[松本|まつもと]さん", "ポータブルトイレを[準備中|じゅんびちゅう]。", "[利用者|りようしゃ]は[左片麻痺|ひだりかたまひ]。"],
    ask: "どこに[置|お]く？",
    idLines: ["Toilet portabel disiapkan untuk pengguna yang lumpuh sisi kiri.", "Di mana sebaiknya diletakkan?"],
    askCue: "Di",
    A: { jp: "[利用者|りようしゃ]の[右側|みぎがわ]", id: "di sisi kanan pengguna", size: 48 },
    B: { jp: "[利用者|りようしゃ]の[左側|ひだりがわ]\n（[麻痺|まひ]のある[側|がわ]の[近|ちか]く）", id: "di sisi kiri pengguna, dekat sisi yang lumpuh", size: 42 },
    bEnd: "lumpuh",
    size: 42,
  },
  ctaCue: "Simpan",
};

export const Video61 = makeUnitVideo(SPEC61);
export const calculateVideo61Metadata = makeMetadata(SPEC61);
