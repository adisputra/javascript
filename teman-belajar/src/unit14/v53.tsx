import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import { Icon15 } from "../unit15/Icons15";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Box, CREAM, GREY, Head, INK, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 53 · 障害者福祉③ · 障害者虐待防止法 (★★★, kuis A). Unit 14, Unit 15 engine.
// Neutral icons only (no hitting, injury, rope or crying faces). No red/green in this video.
// Small labels with furigana use fontSize ≥ 38; Indonesian text ≥ 28 (QA 51/52).

const L = SAFE.left;
const W = SAFE_WIDTH;
const DIM = "#8A7D74";

/** Small "not allowed" mark in deep orange (no red: the script needs no danger colour). */
const NoMark: React.FC<{ size?: number; color?: string }> = ({ size = 80, color = OD }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={{ flexShrink: 0 }}>
    <circle cx={50} cy={50} r={38} fill="#FFFFFF" stroke={color} strokeWidth={11} />
    <path d="M24 76 L76 24" stroke={color} strokeWidth={11} strokeLinecap="round" />
  </svg>
);
/** Speech balloon with a zigzag (harsh words), neutral. */
const Balloon: React.FC<{ size?: number; color?: string }> = ({ size = 80, color = O }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={{ flexShrink: 0 }}>
    <path d="M14 20 H86 Q92 20 92 26 V62 Q92 68 86 68 H44 L26 86 L30 68 H14 Q8 68 8 62 V26 Q8 20 14 20 Z" fill="#FFFFFF" stroke={color} strokeWidth={7} strokeLinejoin="round" />
    <path d="M24 46 L36 34 L48 50 L60 34 L72 50 L80 40" stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
/** Empty plate (neglect), neutral. */
const Plate: React.FC<{ size?: number; color?: string }> = ({ size = 80, color = O }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={{ flexShrink: 0 }}>
    <ellipse cx={50} cy={58} rx={42} ry={20} fill="#FFFFFF" stroke={color} strokeWidth={7} />
    <ellipse cx={50} cy={55} rx={24} ry={9} fill="none" stroke={color} strokeWidth={5} opacity={0.6} />
    <path d="M16 18 V36 M24 18 V36 M20 36 V46" stroke={color} strokeWidth={5} strokeLinecap="round" />
    <path d="M82 18 Q90 28 82 38 V46" stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" />
  </svg>
);
/** Neutral standing figure (no face). */
const Figure: React.FC<{ size?: number; color?: string }> = ({ size = 100, color = O }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={{ flexShrink: 0 }}>
    <circle cx={50} cy={28} r={16} fill={color} />
    <path d="M22 94 Q22 52 50 50 Q78 52 78 94 Z" fill={color} />
  </svg>
);

const DownArrow: React.FC<{ t: number; h?: number }> = ({ t, h = 90 }) => (
  <svg width={90} height={h} style={{ opacity: t, alignSelf: "center", flexShrink: 0 }}>
    <path d={`M45 6 V${h - 22} M18 ${h - 44} L45 ${h - 8} L72 ${h - 44}`} stroke={OD} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Scene 3: 差別解消法＝差別 / 虐待防止法＝虐待. */
const Bridge: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 4, 14);
  const b = useSpringAt(cue("undang-undang") - 4, 14);
  const card = (t: number, icon: React.ReactNode, jp: string, id: string, hl: boolean) => (
    <Card accent={hl ? OD : undefined} style={{ ...rise(t, 0, 60), display: "flex", alignItems: "center", gap: 24, padding: "18px 28px 22px", background: hl ? "#FFF0E6" : undefined }}>
      {icon}
      <TextPair jp={jp} id={id} size={52} idSize={34} />
    </Card>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 300, left: L, width: W, display: "flex", flexDirection: "column", alignItems: "stretch", gap: 36 }}>
        {card(a, <Icon15 kind="scale" size={120} />, "[差別解消法|さべつかいしょうほう]＝[差別|さべつ]", "UU sebelumnya: soal diskriminasi", false)}
        {card(b, <Icon15 kind="shield" size={120} />, "[虐待防止法|ぎゃくたいぼうしほう]＝[虐待|ぎゃくたい]", "UU ini: soal kekerasan", true)}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 4: timeline 2011年 成立 → 2012年10月 施行. */
const Timeline: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const p1 = useSpringAt(cue() - 2, 14);
  const p2 = useSpringAt(cue("berlaku") - 4, 14);
  const line = interpolate(frame, [cue() - 6, cue("berlaku")], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const x = L + 70;
  const ys = [470, 800];
  const pts: { t: number; year: string; jp: string; id: string; hl?: boolean }[] = [
    { t: p1, year: "2011[年|ねん]", jp: "[成立|せいりつ]", id: "disahkan" },
    { t: p2, year: "2012[年|ねん]10[月|がつ]", jp: "[施行|しこう]", id: "mulai berlaku", hl: true },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "いつできた？", id: "kapan dibuat?" }} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <rect x={x - 7} y={ys[0] + 40} width={14} height={(ys[1] - ys[0]) * line} rx={7} fill={GREY} />
      </svg>
      {pts.map((p, i) => (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: x - 34, top: ys[i] + 6, width: 68, height: 68, borderRadius: 34, background: p.hl ? OD : O, border: "8px solid #FFFFFF", boxSizing: "border-box", ...popIn(p.t, 0.4) }} />
          <div style={{ position: "absolute", left: x + 70, top: ys[i] - 26, width: W - 140, ...rise(p.t, 40, 0) }}>
            <div style={{ display: "inline-block", background: p.hl ? "#FFF0E6" : "transparent", border: p.hl ? `6px solid ${OD}` : "6px solid transparent", borderRadius: 24, padding: "2px 22px 8px" }}>
              <div style={{ fontSize: 66, fontWeight: 900, color: p.hl ? OD : O, lineHeight: 1.5, whiteSpace: "nowrap" }}>
                <Jp text={p.year} kanaColor={INK} />
              </div>
              <div style={{ fontSize: 56, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
                <Jp text={p.jp} kanaColor={INK} /> <span style={{ fontSize: 38, color: OD }}>{p.id}</span>
              </div>
            </div>
          </div>
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

/** Scene 5: three actors; each card lights up with the narration. */
const Actors: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const at = [cue("Yougosha"), cue("Shougaisha"), cue("Shiyousha")];
  const ts = [useSpringAt(at[0] - 4, 14), useSpringAt(at[1] - 4, 14), useSpringAt(at[2] - 4, 14)];
  const cur = frame >= at[2] - 4 ? 2 : frame >= at[1] - 4 ? 1 : frame >= at[0] - 4 ? 0 : -1;
  const rows: { icon: React.ReactNode; jp: string; id: string; size: number }[] = [
    { icon: <Icon15 kind="house" size={110} />, jp: "[養護者|ようごしゃ]", id: "keluarga / orang serumah yang merawat", size: 54 },
    { icon: <Icon15 kind="building" size={110} />, jp: "[障害者福祉施設|しょうがいしゃふくししせつ]\n[従事者等|じゅうじしゃとう]", id: "pekerja fasilitas & layanan disabilitas", size: 46 },
    { icon: <Icon15 kind="briefcase" size={110} />, jp: "[使用者|しようしゃ]", id: "pemberi kerja (termasuk atasan)", size: 54 },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "3つの[主体|しゅたい]", id: "tiga pelaku" }} />
      <div style={{ position: "absolute", top: 420, left: L, width: W, display: "flex", flexDirection: "column", gap: 20 }}>
        {rows.map((r, i) => {
          const on = cur === i;
          return (
            <Card key={i} accent={on ? O : undefined} style={{ ...rise(ts[i], 0, 60), display: "flex", alignItems: "center", gap: 18, padding: "12px 24px 14px", background: on ? "#FFF0E6" : undefined, scale: String(on ? 1.02 : 1) }}>
              <NumBadge n={i + 1} size={64} bg={i % 2 === 0 ? O : OD} />
              {r.icon}
              <TextPair jp={r.jp} id={r.id} size={r.size} idSize={30} />
            </Card>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const TYPES: { cue: string; icon: (c: string) => React.ReactNode; jp: string; id: string }[] = [
  { cue: "Shintaiteki", icon: (c) => <Figure size={80} color={c} />, jp: "[身体的虐待|しんたいてきぎゃくたい]", id: "fisik" },
  { cue: "Seiteki", icon: (c) => <NoMark size={80} color={c} />, jp: "[性的虐待|せいてきぎゃくたい]", id: "seksual" },
  { cue: "Shinriteki", icon: (c) => <Balloon size={80} color={c} />, jp: "[心理的虐待|しんりてきぎゃくたい]", id: "psikologis" },
  { cue: "Houki", icon: (c) => <Plate size={80} color={c} />, jp: "[放棄|ほうき]・[放置|ほうち]", id: "menelantarkan" },
  { cue: "keizaiteki", icon: () => <Icon15 kind="wallet" size={80} />, jp: "[経済的虐待|けいざいてきぎゃくたい]", id: "ekonomi" },
];
/** Wide static heading for scenes 6–7 (same position as Head, no entry animation in 7). */
const TypesHeadStatic: React.FC = () => (
  <Box top={196}>
    <div style={{ fontSize: 84, fontWeight: 900, color: O, lineHeight: 1.42, whiteSpace: "nowrap" }}>
      <Jp text="5つの[種類|しゅるい]" kanaColor={INK} />
    </div>
    <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.2, marginTop: -2 }}>lima jenis</div>
  </Box>
);

/** Scene 6: five types; at 経済的 the other four dim and the 経済的 card grows (deep orange). */
const Types: React.FC = () => {
  const cue = useCue();
  const ts = TYPES.map((x) => useSpringAt(cue(x.cue) - 4, 14)); // eslint-disable-line react-hooks/rules-of-hooks
  const note = useSpringAt(cue("mengikat") - 4, 14);
  const focus = useSpringAt(cue("keizaiteki") + 2, 200, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "5つの[種類|しゅるい]", id: "lima jenis" }} />
      <div style={{ position: "absolute", top: 412, left: L, width: W, display: "flex", flexDirection: "column", gap: 12 }}>
        {TYPES.map((x, i) => {
          const eco = i === 4;
          const dim = eco ? 0 : focus;
          const col = dim > 0.5 ? DIM : i % 2 === 0 ? O : OD;
          return (
            <React.Fragment key={i}>
              <Card
                accent={eco && focus > 0.5 ? OD : undefined}
                style={{
                  ...rise(ts[i], 0, 60),
                  ...(dim > 0 ? { opacity: Math.min(1, ts[i] * 1.6) * (1 - 0.55 * dim) } : {}),
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  padding: "6px 26px 8px",
                  background: eco ? `rgba(255,240,230,${focus})` : undefined,
                  scale: String(eco ? 1 + 0.05 * focus : 1),
                  transformOrigin: "center",
                }}
              >
                {x.icon(col)}
                <div style={{ fontSize: 50, fontWeight: 900, color: eco && focus > 0.5 ? OD : INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
                  <Jp text={x.jp} kanaColor={INK} />
                </div>
                <div style={{ marginLeft: "auto", fontSize: 34, fontWeight: 900, color: dim > 0.5 ? DIM : OD, marginTop: 20 }}>{x.id}</div>
              </Card>
              {i === 0 && (
                <div style={{ ...rise(note, 20), ...(focus > 0 ? { opacity: Math.min(1, note * 1.6) * (1 - 0.55 * focus) } : {}), marginTop: -4, marginLeft: 24, display: "flex", alignItems: "baseline", gap: 14, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 38, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
                    <Jp text="※[正当|せいとう]な[理由|りゆう]のない[身体拘束|しんたいこうそく]も" kanaColor={INK} />
                  </span>
                  <span style={{ fontSize: 28, fontWeight: 900, color: focus > 0.5 ? DIM : OD }}>termasuk mengikat tanpa alasan sah</span>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 7: 経済的虐待 examples (same heading, plain fade). */
const Keizai: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("menahan") - 4, 14);
  const ex = (t: number, icon: React.ReactNode, jp: string, id: string) => (
    <Card accent={O} style={{ ...rise(t, 0, 60), display: "flex", alignItems: "center", gap: 22, padding: "12px 26px 16px" }}>
      {icon}
      <TextPair jp={jp} id={id} size={46} idSize={32} />
    </Card>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <TypesHeadStatic />
      <div style={{ position: "absolute", top: 420, left: L, width: W, display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 26, background: OD, borderRadius: 40, padding: "16px 30px 22px" }}>
          <div style={{ background: "#FFFFFF", borderRadius: 30, padding: 10, display: "flex" }}>
            <Icon15 kind="wallet" size={120} />
          </div>
          <div>
            <div style={{ fontSize: 76, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.55, whiteSpace: "nowrap" }}>
              <Jp text="[経済的虐待|けいざいてきぎゃくたい]" kanaColor="#FFFFFF" />
            </div>
            <div style={{ fontSize: 40, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.2 }}>ekonomi</div>
          </div>
        </div>
        {ex(a, <Icon15 kind="coin" size={96} />, "[本人|ほんにん]の[同意|どうい]なく\nお[金|かね]を[使|つか]う", "memakai uang tanpa izin")}
        {ex(b, <Icon15 kind="wallet" size={96} />, "[必要|ひつよう]なお[金|かね]を\n[渡|わた]さない", "menahan uang yang diperlukan")}
      </div>
    </AbsoluteFill>
  );
};

/** Scene 8: duty to report — finder → すぐ → 市町村; even on suspicion; reporter protected. */
const Report: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const arr = useSpringAt(cue("tsuuhou") - 4, 14);
  const c = useSpringAt(cue("shichouson") - 4, 14);
  const d = useSpringAt(cue("Belum") - 4, 14);
  const e = useSpringAt(cue("Pelapor") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[通報義務|つうほうぎむ]", id: "kewajiban melapor" }} />
      <div style={{ position: "absolute", top: 410, left: L, width: W, display: "flex", flexDirection: "column", gap: 4 }}>
        <Card style={{ ...rise(a, 0, 60), display: "flex", alignItems: "center", gap: 18, padding: "10px 22px 14px" }}>
          <Figure size={96} />
          <TextPair jp={"[虐待|ぎゃくたい]を[受|う]けたと[思|おも]われる\n[障害者|しょうがいしゃ]を[発見|はっけん]"} id="menemukan penyandang disabilitas yang diduga mengalami kekerasan" size={40} idSize={28} />
        </Card>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
          <DownArrow t={arr} h={92} />
          <div style={{ ...popIn(arr, 0.6), background: O, color: "#FFFFFF", borderRadius: 18, padding: "0 20px 6px", fontSize: 44, fontWeight: 900, lineHeight: 1.6 }}>
            すぐ<Jp text="[通報|つうほう]" kanaColor="#FFFFFF" /> <span style={{ fontSize: 30 }}>segera lapor</span>
          </div>
        </div>
        <Card accent={O} style={{ ...rise(c, 0, 60), display: "flex", alignItems: "center", justifyContent: "center", gap: 22, padding: "8px 22px 12px", background: "#FFF0E6" }}>
          <Icon15 kind="cityHall" size={104} />
          <div style={{ fontSize: 62, fontWeight: 900, color: OD, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[市町村|しちょうそん]へ" kanaColor={INK} />
          </div>
        </Card>
        <div style={{ ...popIn(d, 0.6), alignSelf: "center", marginTop: 22, background: CREAM, border: `6px solid ${OD}`, borderRadius: 24, padding: "0 26px 8px", display: "flex", alignItems: "baseline", gap: 14 }}>
          <span style={{ fontSize: 46, fontWeight: 900, color: OD, lineHeight: 1.6, whiteSpace: "nowrap" }}>
            <Jp text="[疑|うたが]いの[段階|だんかい]でも" kanaColor={INK} />
          </span>
          <span style={{ fontSize: 30, fontWeight: 900, color: INK }}>belum pasti pun, lapor</span>
        </div>
        <div style={{ ...rise(e, 20), alignSelf: "center", marginTop: 18, display: "flex", alignItems: "center", gap: 14 }}>
          <Icon15 kind="shield" size={70} />
          <span style={{ fontSize: 36, fontWeight: 900, color: INK }}>pelapor dilindungi hukum</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 9: 使用者による虐待 → 市町村 または 都道府県. */
const Branch: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const a = useSpringAt(cue() - 2, 14);
  const l = useSpringAt(cue() + 10, 14);
  const r = useSpringAt(cue("todoufuken") - 6, 14);
  const lineL = interpolate(frame, [cue() + 4, cue() + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lineR = interpolate(frame, [cue("todoufuken") - 10, cue("todoufuken") + 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cx = W / 2;
  const box = (t: number, icon: React.ReactNode, jp: string, hl: boolean) => (
    <Card accent={hl ? OD : O} style={{ ...popIn(t, 0.6), width: (W - 40) / 2, boxSizing: "border-box", padding: "12px 10px 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, background: hl ? "#FFF0E6" : undefined }}>
      {icon}
      <div style={{ fontSize: 58, fontWeight: 900, color: hl ? OD : INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
    </Card>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Head head={{ jp: "[使用者|しようしゃ]による[虐待|ぎゃくたい]", id: "pelakunya pemberi kerja" }} />
      <div style={{ position: "absolute", top: 420, left: L, width: W, display: "flex", justifyContent: "center" }}>
        <Card accent={O} style={{ ...popIn(a, 0.6), display: "flex", alignItems: "center", gap: 20, padding: "10px 34px 14px" }}>
          <Icon15 kind="briefcase" size={100} />
          <TextPair jp="[使用者|しようしゃ]" id="pemberi kerja" size={56} idSize={32} />
        </Card>
      </div>
      <svg style={{ position: "absolute", left: L, top: 600 }} width={W} height={150}>
        <path d={`M${cx} 0 V40 H${W / 4} V${40 + 100 * lineL}`} stroke={O} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={lineL > 0 ? 1 : 0} />
        <path d={`M${cx} 40 H${cx + (W / 4) * lineR} ${lineR >= 1 ? `V140` : ""}`} stroke={OD} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={lineR > 0 ? 1 : 0} />
      </svg>
      <div style={{ position: "absolute", top: 760, left: L, width: W, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        {box(l, <Icon15 kind="cityHall" size={110} />, "[市町村|しちょうそん]", false)}
        {box(r, <Icon15 kind="pref" size={110} />, "[都道府県|とどうふけん]", true)}
      </div>
      <div style={{ position: "absolute", top: 1040, left: L, width: W, textAlign: "center", ...rise(r, 30) }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: OD, lineHeight: 1.4 }}>または</div>
        <div style={{ fontSize: 36, fontWeight: 900, color: INK }}>boleh juga ke prefektur</div>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 10: 市町村障害者虐待防止センター = 通報の窓口. */
const Center: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue() + 2, 14);
  const c = useSpringAt(cue("gyakutai") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 260, left: L, width: W, display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
        <div style={{ ...popIn(b, 0.7), background: OD, borderRadius: 26, padding: "10px 34px 16px", textAlign: "center", border: "8px solid #FFFFFF", boxShadow: "0 12px 30px rgba(120,60,20,0.18)" }}>
          <div style={{ fontSize: 60, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.6, whiteSpace: "nowrap" }}>
            <Jp text={"[市町村|しちょうそん][障害者虐待防止|しょうがいしゃぎゃくたいぼうし]\nセンター"} kanaColor="#FFFFFF" />
          </div>
        </div>
        <svg width={300} height={40} style={{ opacity: b }}>
          <rect x={60} y={0} width={16} height={40} fill={GREY} />
          <rect x={224} y={0} width={16} height={40} fill={GREY} />
        </svg>
        <div style={{ ...rise(a, 40) }}>
          <Icon15 kind="cityHall" size={300} />
        </div>
        <div style={{ ...rise(c, 30), marginTop: 26, display: "flex", alignItems: "center", gap: 18, background: CREAM, borderRadius: 26, border: `6px solid ${O}`, padding: "2px 30px 10px" }}>
          <Icon15 kind="envelope" size={84} />
          <TextPair jp="[通報|つうほう]の[窓口|まどぐち]" id="tempat menerima laporan" size={56} idSize={32} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SPEC53: UnitSpec = {
  num: 53,
  part: 3,
  series: "[障害者福祉|しょうがいしゃふくし]③",
  seriesId: "Kesejahteraan Penyandang Disabilitas",
  stars: 3,
  dir: "v53",
  musicSec: 200,
  terms: [
    "shougaisha fukushi",
    "shougaisha gyakutai boushihou",
    "sabetsu kaishouhou",
    "Yougosha",
    "Shougaisha fukushi shisetsu juujishatou",
    "Shiyousha",
    "Shintaiteki gyakutai",
    "Seiteki",
    "Shinriteki",
    "Houki houchi",
    "keizaiteki gyakutai",
    "tsuuhou",
    "shichouson shougaisha gyakutai boushi sentaa",
    "shichouson",
    "todoufuken",
    "Nakamura-san",
  ],
  spelling: [
    [/^boushi-hou/, "boushihou"],
    [/^kaishou-hou/, "kaishouhou"],
    [/^juujisha-tou/, "juujishatou"],
    [/^Shing-tai-teki/, "Shintaiteki"],
    [/^Shing-ri-teki/, "Shinriteki"],
    [/^keizai-teki/, "keizaiteki"],
    [/^shichousong/, "shichouson"],
    [/^todoufukeng/, "todoufuken"],
    [/^seng-taa/, "sentaa"],
  ],
  merge: [
    ["dua ribu sebelas", "2011"],
    ["dua ribu dua belas", "2012"],
  ],
  keep: [
    "shougaisha fukushi",
    "shougaisha gyakutai boushihou",
    "sabetsu kaishouhou",
    "Shougaisha fukushi shisetsu juujishatou",
    "Shintaiteki gyakutai",
    "Houki houchi",
    "keizaiteki gyakutai",
    "shichouson shougaisha gyakutai boushi sentaa",
    "tahun 2011",
    "Oktober 2012",
  ],
  cover: {
    jp: "[虐待|ぎゃくたい]は5[種類|しゅるい]。\n1つはお[金|かね]のこと",
    id: "Kekerasan ada 5 jenis. Salah satunya soal uang.",
    icons: ["shield", "wallet"],
  },
  hookCue: "Kekerasan",
  title: { cue: "Ini", jp: "[障害者虐待防止法|しょうがいしゃぎゃくたいぼうしほう]", id: "UU Pencegahan Kekerasan terhadap Penyandang Disabilitas", icons: ["shield", "doc", "people"], size: 72, beats: ["boushihou"] },
  scenes: [
    { id: "bridge", cue: "Kalau", spec: { kind: "custom", C: Bridge } },
    { id: "timeline", cue: "Disahkan", spec: { kind: "custom", C: Timeline }, enter: "slide" },
    { id: "actors", cue: "Pelakunya", spec: { kind: "custom", C: Actors } },
    { id: "types", cue: "Lima", spec: { kind: "custom", C: Types } },
    { id: "keizai", cue: "memakai", spec: { kind: "custom", C: Keizai }, enter: "fade" },
    { id: "report", cue: "Siapa", spec: { kind: "custom", C: Report } },
    { id: "branch", cue: "Bila", spec: { kind: "custom", C: Branch } },
    { id: "center", cue: "Laporan", spec: { kind: "custom", C: Center } },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Tiga", jp: "3つの[主体|しゅたい]・5つの[種類|しゅるい]\n（[経済的虐待|けいざいてきぎゃくたい]も）", id: "3 pelaku · 5 jenis, termasuk ekonomi", size: 42 },
      { cue: "Dugaan", jp: "[疑|うたが]いでも→すぐ[市町村|しちょうそん]へ[通報|つうほう]", id: "dugaan pun, segera lapor", size: 42 },
      { cue: "Shiyousha", jp: "[使用者|しようしゃ]→[都道府県|とどうふけん]も[可|か]", id: "pemberi kerja: boleh juga ke prefektur", size: 46 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[中村|なかむら]さん",
    lines: ["[中村|なかむら]さん（[訪問|ほうもん]ヘルパー）", "[家族|かぞく]が[本人|ほんにん]の[年金|ねんきん]を[同意|どうい]なく", "[管理|かんり]し、[毎日|まいにち]の[生活費|せいかつひ]も[渡|わた]さない"],
    ask: "けがはない。どうする？",
    idLines: ["[中村|なかむら]さん, helper kunjungan rumah: keluarga menahan pensiun orangnya tanpa izin; uang harian pun tidak diberikan.", "Tidak ada luka. Apa yang tepat?"],
    askCue: "Apa",
    A: { jp: "[市町村|しちょうそん]に[今|いま]すぐ[通報|つうほう]", id: "lapor ke [市町村|しちょうそん] sekarang", size: 46 },
    B: { jp: "まず[家族|かぞく]と[話|はな]し[合|あ]う。\nけががあったら[通報|つうほう]", id: "bicarakan dulu dengan keluarga; lapor kalau nanti ada luka", size: 40 },
    bEnd: "luka",
    size: 40,
  },
  ctaCue: "Simpan",
};

export const Video53 = makeUnitVideo(SPEC53);
export const calculateVideo53Metadata = makeMetadata(SPEC53);
