import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_EMPH, RAISED_SM } from "../components/materi/look";
import type { ClayPersonProps } from "../components/materi/ClayPerson";
import { Jp } from "../components/Furigana";
import { BIG, Col, DARK, Dim, Fader, L, Lbl, SubHead, Tag, W, op, useLit, withRtMin } from "./kit";
import { PCard } from "./v77";

// Video 89 · 運動器疾患 (★★, kuis B, jawaban di layar). DRAFT: cues follow the script; check them against vo.json.
// Commons images were not reachable (429), so all anatomy is self-drawn clay in natural colours (bone ivory,
// cartilage blue-grey, skin), highlights and arrows orange:
//  3a/3b spongy bone cross-sections (normal: dense network, small marrow spaces / osteoporosis: thin network, large spaces)
//  3c lumbar spine side view, front to the right; one vertebral body collapses into a wedge at the front (圧迫骨折)
//  4a/4b both hands from the back; 4b lights the wrist, knuckle (MCP) and middle finger joints (PIP) on both sides
//  5    knee from the front: normal cartilage vs thin, uneven cartilage with a narrow gap and small bone spurs
// No graph/image touches the heading: every visual starts at y ≥ 380.

const BONE = "#EFE3CC";
const BONE_LINE = "#C9B696";
const MARROW = "#B39377";
const CART = "#D5E1E6";
const SKIN = "#EBCDB0";
const SKIN_LINE = "#CFA987";

/** quiz: 内田さん */
const UCHIDA: ClayPersonProps = { role: "elder", sex: "f", hair: "bun", hairColor: "#D9D5D0", shirt: "#B8C4CF", smile: 0.4 };

// ---------- custom icons (bed / bent back / knee) on a card ----------
type IconX = "bed" | "bent" | "knee";
const IconSvg: React.FC<{ kind: IconX }> = ({ kind }) => (
  <svg width={79} height={79} viewBox="0 0 100 100">
    {kind === "bed" && (
      <g>
        <rect x={14} y={40} width={8} height={40} rx={4} fill={DARK} />
        <rect x={18} y={60} width={70} height={10} rx={5} fill={O} />
        <rect x={82} y={56} width={8} height={24} rx={4} fill={DARK} />
        <circle cx={34} cy={50} r={9} fill={O} />
        <rect x={44} y={46} width={38} height={14} rx={7} fill={O} />
      </g>
    )}
    {kind === "bent" && (
      <g fill="none" stroke={O} strokeLinecap="round" strokeLinejoin="round">
        <circle cx={62} cy={26} r={9} fill={O} stroke="none" />
        <path d="M58 38 Q40 42 38 62" strokeWidth={12} />
        <path d="M38 62 L32 86 M38 62 L50 86" strokeWidth={9} />
        <path d="M54 44 L66 60" strokeWidth={8} />
        <path d="M70 58 L74 88" strokeWidth={5} stroke={DARK} />
      </g>
    )}
    {kind === "knee" && (
      <g>
        <path d="M40 10 L60 10 L62 38 Q76 42 74 52 L26 52 Q24 42 38 38 Z" fill={BONE} stroke={DARK} strokeWidth={4} />
        <rect x={26} y={52} width={48} height={5} rx={2} fill={CART} stroke={DARK} strokeWidth={2} />
        <path d="M26 62 L74 62 L70 72 Q60 76 58 84 L58 92 L42 92 L42 84 Q40 76 30 72 Z" fill={BONE} stroke={DARK} strokeWidth={4} />
        <rect x={26} y={57} width={48} height={5} rx={2} fill={CART} stroke={DARK} strokeWidth={2} />
      </g>
    )}
  </svg>
);
const CHIP_BG = "radial-gradient(circle at 30% 24%, #FFFDF6 0%, #F7ECD6 55%, #E9D7BC 100%)";
const CHIP_SHADOW = "inset -4px -6px 10px rgba(120,80,50,0.16), inset 4px 5px 8px rgba(255,255,255,0.8), 6px 8px 16px rgba(120,80,50,0.28), -4px -4px 10px rgba(255,255,255,0.8)";
const IDim: React.FC<{ at: number; icon: IconX } & Omit<React.ComponentProps<typeof Dim>, "icon" | "at">> = ({ at, icon, style, ...p }) => {
  const o = useLit(at);
  return (
    <div style={{ position: "relative", ...op(o) }}>
      <PCard t={1} idSize={30} {...p} style={{ padding: "22px 28px 24px 150px", ...style }} />
      <div style={{ position: "absolute", left: 28, top: "50%", marginTop: -52, width: 104, height: 104, borderRadius: 33, display: "flex", alignItems: "center", justifyContent: "center", background: CHIP_BG, boxShadow: CHIP_SHADOW }}>
        <IconSvg kind={icon} />
      </div>
    </div>
  );
};

// ---------- 3a/3b spongy bone ----------
const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
/** spongy bone as a honeycomb: marrow cells (hexagons) between bone walls. `d` = cell spacing, `wall` = wall
 * thickness, `cortex` = outer layer; `broken` = share of walls that are missing (osteoporosis). */
const Spongy: React.FC<{ cx: number; cy: number; r: number; d: number; wall: number; cortex: number; broken: number; seed: number }> = ({ cx, cy, r, d, wall, cortex, broken, seed }) => {
  const inner = r - cortex;
  const hexR = (d - wall) / Math.sqrt(3);
  const cells: [number, number][] = [];
  const rows = Math.ceil((2 * r) / (d * 0.866)) + 2;
  for (let j = -rows; j <= rows; j++) {
    for (let i = -rows; i <= rows; i++) {
      const x = cx + i * d + (Math.abs(j) % 2) * (d / 2);
      const y = cy + j * d * 0.866;
      if (Math.hypot(x - cx, y - cy) < inner + hexR) cells.push([x, y]);
    }
  }
  const hex = (x: number, y: number) =>
    Array.from({ length: 6 }, (_, k) => {
      const a = (Math.PI / 3) * k + Math.PI / 6;
      return `${(x + hexR * Math.cos(a)).toFixed(1)},${(y + hexR * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
  const gaps: [number, number, number, number][] = [];
  if (broken > 0) {
    cells.forEach(([x, y], n) => {
      cells.forEach(([x2, y2], m) => {
        if (m > n && Math.abs(Math.hypot(x2 - x, y2 - y) - d) < 1 && rnd(seed + n * 31 + m) < broken) gaps.push([x, y, x2, y2]);
      });
    });
  }
  const id = `sp${seed}`;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <circle cx={cx} cy={cy} r={inner} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={BONE} stroke={BONE_LINE} strokeWidth={5} />
      <g clipPath={`url(#${id})`}>
        {cells.map(([x, y], k) => (
          <polygon key={k} points={hex(x, y)} fill={MARROW} />
        ))}
        {gaps.map(([x, y, x2, y2], k) => {
          const mx = (x + x2) / 2;
          const my = (y + y2) / 2;
          const ux = (x2 - x) / d;
          const uy = (y2 - y) / d;
          return <line key={k} x1={mx - ux * d * 0.3} y1={my - uy * d * 0.3} x2={mx + ux * d * 0.3} y2={my + uy * d * 0.3} stroke={MARROW} strokeWidth={hexR * 0.9} />;
        })}
      </g>
      <circle cx={cx} cy={cy} r={inner} fill="none" stroke={BONE_LINE} strokeWidth={2} opacity={0.7} />
    </g>
  );
};
const BoneCompare: React.FC<{ hl: number }> = ({ hl }) => {
  const { od } = useTone();
  const cy = 518;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 780 }}>
      <svg width={1080} height={780} style={{ position: "absolute", left: 0, top: 0 }}>
        <Spongy cx={300} cy={cy} r={122} d={26} wall={9} cortex={20} broken={0} seed={3} />
        <Spongy cx={760} cy={cy} r={122} d={46} wall={5} cortex={8} broken={0.22} seed={41} />
        <circle cx={760} cy={cy} r={134} fill="none" stroke={O} strokeWidth={9} opacity={hl} />
      </svg>
      {[
        { x: 300, jp: "[正常|せいじょう]", id: "normal", c: INK },
        { x: 760, jp: "[骨粗鬆症|こつそしょうしょう]", id: "keropos", c: O },
      ].map((l) => (
        <div key={l.x} style={{ position: "absolute", left: l.x, top: cy + 140, transform: "translateX(-50%)", display: "flex", alignItems: "baseline", gap: 12, whiteSpace: "nowrap" }}>
          <span style={{ fontSize: 34, fontWeight: 900, color: l.c, lineHeight: 1.55 }}>
            <Jp text={l.jp} kanaColor={l.c} />
          </span>
          <span style={{ fontSize: 26, fontWeight: 900, color: od }}>{l.id}</span>
        </div>
      ))}
    </div>
  );
};

// ---------- 3c spine, side view (front = right) ----------
const Spine: React.FC<{ on: number }> = ({ on }) => {
  const x0 = 470;
  const bw = 150;
  const bh = 56;
  const disc = 14;
  const top = 400;
  const y = (i: number) => top + i * (bh + disc);
  const BROKEN = 2;
  const tilt = (Math.atan2(26 * on, bw) * 180) / Math.PI;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 780 }}>
      <svg width={1080} height={780} style={{ position: "absolute", left: 0, top: 0 }}>
        {Array.from({ length: 5 }, (_, i) => (
          <g key={i} transform={i < BROKEN ? `rotate(${tilt} ${x0} ${y(BROKEN)})` : undefined}>
            {/* spinous process (back = left) */}
            <path d={`M${x0 + 4} ${y(i) + 14} L${x0 - 70} ${y(i) + 22} Q${x0 - 104} ${y(i) + 30} ${x0 - 96} ${y(i) + 52} L${x0 - 60} ${y(i) + 54} L${x0 + 4} ${y(i) + 44} Z`} fill={BONE} stroke={BONE_LINE} strokeWidth={4} />
            {i < 4 && <rect x={x0 + 6} y={y(i) + bh} width={bw - 12} height={disc} rx={7} fill={CART} stroke="#AFC0C7" strokeWidth={3} />}
            {i === BROKEN ? (
              <path
                d={`M${x0} ${y(i)} L${x0 + bw} ${y(i) + 26 * on} L${x0 + bw} ${y(i) + bh} L${x0} ${y(i) + bh} Z`}
                fill={BONE}
                stroke={on > 0.5 ? O : BONE_LINE}
                strokeWidth={on > 0.5 ? 7 : 4}
                strokeLinejoin="round"
              />
            ) : (
              <rect x={x0} y={y(i)} width={bw} height={bh} rx={14} fill={BONE} stroke={BONE_LINE} strokeWidth={4} />
            )}
          </g>
        ))}
        {/* pressure arrow */}
        <g opacity={on} stroke={DARK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={`M${x0 + bw + 80} ${y(BROKEN) - 70} L${x0 + bw + 30} ${y(BROKEN) + 14}`} />
          <path d={`M${x0 + bw + 26} ${y(BROKEN) - 22} L${x0 + bw + 28} ${y(BROKEN) + 18} L${x0 + bw + 64} ${y(BROKEN) + 2}`} />
        </g>
      </svg>
      <Tag jp="[圧迫骨折|あっぱくこっせつ]" style={{ left: x0 + bw + 60, top: y(BROKEN) - 140, opacity: on }} size={36} />
      {[
        { x: x0 - 250, jp: "[背中側|せなかがわ]", id: "punggung" },
        { x: x0 + bw + 50, jp: "お[腹側|なかがわ]", id: "perut" },
      ].map((l) => (
        <div key={l.x} style={{ position: "absolute", left: l.x, top: 600, width: 140, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <span style={{ fontSize: 28, fontWeight: 900, color: INK, lineHeight: 1.55 }}>
            <Jp text={l.jp} kanaColor={INK} />
          </span>
          <span style={{ fontSize: 25, fontWeight: 900, color: DARK }}>{l.id}</span>
        </div>
      ))}
    </div>
  );
};

// ---------- scene 1: osteoporosis ----------
const Kotsu: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Bahayanya"), cue("Bila"), cue("Tandanya")];
  const hl = useSpringAt(cue("rapuh") - 6, 12);
  const broken = useSpringAt(cue("Namanya") - 10, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[2]} first>
        <BoneCompare hl={hl} />
      </Fader>

      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[骨粗鬆症|こつそしょうしょう]" id="tulang menjadi rapuh" />
        <Col top={790} gap={16}>
          <Dim at={cue("rapuh")} icon="body" jp="[骨|ほね]がもろくなる" id="massa tulang berkurang, tulang rapuh" size={46} hl />
          <Dim at={cue("menopause")} icon="body" jp="[女性|じょせい]ホルモンの[低下|ていか]" id="perempuan setelah menopause" size={46} />
          <IDim at={cue("Terlalu")} icon="bed" jp="[長|なが]く[寝|ね]たまま" id="terlalu lama berbaring" size={46} />
        </Col>
      </Fader>

      <Fader from={b[1]} to={b[2]}>
        <SubHead jp="[自覚症状|じかくしょうじょう]が[少|すく]ない" id="sering tidak ada gejala" cue="Bahayanya" size={60} />
        <Col top={790} gap={20}>
          <Dim at={b[1]} icon="alert" jp="[痛|いた]みがないことも" id="ada yang tidak merasa sakit" size={48} hl style={BIG} />
          <Dim at={cue(["Bahayanya", "Banyak"])} icon="alert" jp="[骨折|こっせつ]して[気|き]づく" id="baru tahu setelah tulangnya patah" size={48} style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[2]} to={b[3]}>
        <SubHead jp="[脊椎圧迫骨折|せきついあっぱくこっせつ]" id="tulang belakang remuk karena tekanan" cue="Bila" size={58} />
        <Spine on={broken} />
        <Col top={790} gap={20}>
          <Dim at={cue("Namanya")} icon="alert" jp="[背骨|せぼね]がつぶれる" id="tulang belakang remuk karena beban" size={48} hl style={BIG} />
          <Dim at={cue("Jatuh")} icon="alert" jp="[尻|しり]もちでも[起|お]こる" id="jatuh terduduk pelan pun bisa" size={48} style={BIG} />
        </Col>
      </Fader>

      <Fader from={b[3]}>
        <SubHead jp="こんな[変化|へんか]に[気|き]づいたら" id="tanda yang perlu diperhatikan" cue="Tandanya" size={58} />
        <Col top={400} gap={16}>
          <IDim at={cue("punggung")} icon="bent" jp="[背中|せなか]が[丸|まる]くなる" id="punggung membungkuk" size={46} />
          <Dim at={cue("tinggi")} icon="body" jp="[身長|しんちょう]が[縮|ちぢ]む" id="tinggi badan berkurang" size={46} />
          <Dim at={cue("sakit")} icon="alert" jp="[腰|こし]の[痛|いた]み" id={"sakit pinggang,\nada juga yang tidak merasa sakit"} size={46} />
          <Dim at={cue("laporkan")} icon="shield" jp="[看護師|かんごし]に[報告|ほうこく]・[床|ゆか]を[片付|かたづ]ける" id={"laporkan ke perawat,\nrapikan lantai supaya tidak jatuh"} size={40} hl />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- 4a/4b hands ----------
const Hand: React.FC<{ cx: number; mirror?: boolean; glow: number }> = ({ cx, mirror, glow }) => {
  const palmTop = 540;
  const fingers = [
    { dx: -66, h: 118 },
    { dx: -22, h: 142 },
    { dx: 22, h: 134 },
    { dx: 64, h: 104 },
  ];
  const joints: [number, number][] = [];
  fingers.forEach((f) => {
    joints.push([f.dx, palmTop + 6]); // MCP
    joints.push([f.dx, palmTop - f.h * 0.5]); // PIP
  });
  joints.push([0, palmTop + 200]); // wrist
  return (
    <g transform={`translate(${cx} 0) scale(${mirror ? -1 : 1} 1)`}>
      {/* thumb */}
      <path d={`M-92 ${palmTop + 120} Q-150 ${palmTop + 70} -150 ${palmTop + 20} Q-148 ${palmTop - 8} -124 ${palmTop - 2} Q-108 ${palmTop + 36} -80 ${palmTop + 60} Z`} fill={SKIN} stroke={SKIN_LINE} strokeWidth={4} />
      {fingers.map((f, i) => (
        <rect key={i} x={f.dx - 19} y={palmTop - f.h} width={38} height={f.h + 30} rx={19} fill={SKIN} stroke={SKIN_LINE} strokeWidth={4} />
      ))}
      <rect x={-96} y={palmTop - 4} width={192} height={180} rx={50} fill={SKIN} stroke={SKIN_LINE} strokeWidth={4} />
      <rect x={-64} y={palmTop + 160} width={128} height={90} rx={30} fill={SKIN} stroke={SKIN_LINE} strokeWidth={4} />
      <rect x={-60} y={palmTop + 150} width={120} height={30} fill={SKIN} />
      {joints.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === joints.length - 1 ? 30 : 17} fill={O} opacity={0.75 * glow} />
      ))}
    </g>
  );
};
const Hands: React.FC<{ glow: number }> = ({ glow }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 860 }}>
    <svg width={1080} height={860} style={{ position: "absolute", left: 0, top: 0 }}>
      <Hand cx={330} glow={glow} mirror />
      <Hand cx={750} glow={glow} />
    </svg>
    <Lbl jp="[左手|ひだりて]" style={{ left: 330, top: 800, transform: "translateX(-50%)", opacity: glow }} size={28} />
    <Lbl jp="[右手|みぎて]" style={{ left: 750, top: 800, transform: "translateX(-50%)", opacity: glow }} size={28} />
  </div>
);

// ---------- scene 2: rheumatoid arthritis ----------
const Rema: React.FC = () => {
  const cue = useCue();
  const b = [cue(), cue("Ciri"), cue("Cara")];
  const glow = useSpringAt(cue("Biasanya") - 6, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[2]} first>
        <Hands glow={glow} />
      </Fader>

      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[関節|かんせつ]リウマチ" id="rematik (artritis reumatoid)" />
        <Col top={890} gap={18}>
          <Dim at={cue("Kekebalan")} icon="shield" jp="[免疫|めんえき]の[異常|いじょう]" id={"kekebalan tubuh menyerang sendi,\nsendi meradang"} size={46} hl />
        </Col>
      </Fader>

      <Fader from={b[1]} to={b[2]}>
        <SubHead jp="[朝|あさ]のこわばり" id="kaku di pagi hari" cue="Ciri" />
        <Col top={890} gap={16}>
          <Dim at={cue("kaku")} icon="sun" jp="[朝|あさ]、[手|て]がこわばる" id="kaku di pagi hari" size={44} />
          <Dim at={cue("Biasanya")} icon="handSign" jp="[左右|さゆう]の[同|おな]じ[関節|かんせつ]" id="jari dan pergelangan, kanan dan kiri" size={44} hl />
        </Col>
      </Fader>

      <Fader from={b[2]}>
        <SubHead jp="[介助|かいじょ]のポイント" id="cara membantu" cue="Cara" />
        <Col top={400} gap={20}>
          <Dim at={cue("jangan")} icon="sun" jp="[朝|あさ]は[急|いそ]がせない" id="pagi hari jangan diburu-buru" size={50} style={BIG} />
          <Dim at={cue("Kurangi")} icon="handSign" jp="[小|ちい]さい[関節|かんせつ]の[負担|ふたん]を[減|へ]らす" id="kurangi beban pada sendi kecil" size={44} hl style={BIG} />
          <Dim at={cue("alat")} icon="shield" jp="[自助具|じじょぐ]を[使|つか]う" id="pakai alat bantu" size={50} style={BIG} />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

// ---------- 5 knee, front view ----------
const Knee: React.FC<{ cx: number; worn: boolean }> = ({ cx, worn }) => {
  const cy = 560; // condyle centre line
  const r = 52;
  const cart = worn ? 5 : 16;
  const gap = worn ? 4 : 14;
  const T = cy + r + cart + gap + cart; // tibia bone top
  const id = `fc${cx}`;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={cx - 102} y={cy} width={204} height={200} />
        </clipPath>
      </defs>
      {/* femur */}
      <path d={`M${cx - 44} 380 L${cx + 44} 380 L${cx + 50} ${cy - 50} Q${cx + 104} ${cy - 30} ${cx + 102} ${cy} L${cx - 102} ${cy} Q${cx - 104} ${cy - 30} ${cx - 50} ${cy - 50} Z`} fill={BONE} stroke={BONE_LINE} strokeWidth={4} />
      <g clipPath={`url(#${id})`}>
        <circle cx={cx - 50} cy={cy} r={r + cart} fill={CART} stroke="#AFC0C7" strokeWidth={3} />
        <circle cx={cx + 50} cy={cy} r={r + cart} fill={CART} stroke="#AFC0C7" strokeWidth={3} />
        <circle cx={cx - 50} cy={cy} r={r} fill={BONE} />
        <circle cx={cx + 50} cy={cy} r={r} fill={BONE} />
      </g>
      <rect x={cx - 96} y={cy - 4} width={192} height={10} fill={BONE} />
      {/* tibia */}
      <rect x={cx - 102} y={T - cart} width={204} height={cart} rx={worn ? 2 : 6} fill={CART} stroke="#AFC0C7" strokeWidth={3} />
      <path d={`M${cx - 112} ${T} L${cx + 112} ${T} L${cx + 104} ${T + 50} Q${cx + 60} ${T + 70} ${cx + 44} ${T + 90} L${cx + 40} 790 L${cx - 40} 790 L${cx - 44} ${T + 90} Q${cx - 60} ${T + 70} ${cx - 104} ${T + 50} Z`} fill={BONE} stroke={BONE_LINE} strokeWidth={4} />
      {worn && <rect x={cx - 150} y={cy - 20} width={300} height={T - cy + 70} rx={40} fill="none" stroke={O} strokeWidth={6} strokeDasharray="18 12" />}
    </g>
  );
};
const Knees: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 860 }}>
    <svg width={1080} height={860} style={{ position: "absolute", left: 0, top: 0 }}>
      <Knee cx={300} worn={false} />
      <Knee cx={770} worn />
    </svg>
    <Lbl jp="[正常|せいじょう]" style={{ left: 300, top: 796, transform: "translateX(-50%)" }} size={30} />
    <Lbl jp="[軟骨|なんこつ]がすり[減|へ]る" style={{ left: 770, top: 796, transform: "translateX(-50%)" }} size={30} color={O} />
  </div>
);

// ---------- 6 compare table ----------
const Compare: React.FC<{ at: number }> = ({ at }) => {
  const { od } = useTone();
  const o = useSpringAt(at - 4, 12);
  const cell = (jp: string, sub: string, id: string) => (
    <div style={{ flex: 1, minWidth: 0, borderRadius: 32, background: CLAY_EMPH, boxShadow: RAISED_SM, padding: "50px 22px 54px", minHeight: 620, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26, textAlign: "center" }}>
      <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.55 }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ width: "80%", height: 4, borderRadius: 2, background: O, opacity: 0.6 }} />
      <div style={{ fontSize: 80, fontWeight: 900, color: O, lineHeight: 1.55 }}>
        <Jp text={sub} kanaColor={O} />
      </div>
      <div style={{ fontSize: 36, fontWeight: 900, color: od, lineHeight: 1.2 }}>{id}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: L, top: 420, width: W, display: "flex", gap: 22, ...op(0.32 + 0.68 * o) }}>
      {cell("[関節|かんせつ]リウマチ", "[炎症|えんしょう]", "karena radang")}
      {cell("[変形性膝関節症|へんけいせいひざかんせつしょう]", "すり[減|へ]り", "karena aus")}
    </div>
  );
};

// ---------- scene 3: knee osteoarthritis ----------
const Hiza: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const b = [cue(), cue("Bedakan")];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="[変形性膝関節症|へんけいせいひざかんせつしょう]" id="tulang rawan lutut menipis" size={56} />
        <Knees />
        <Col top={880} gap={16}>
          <IDim at={cue("Tulang")} icon="knee" jp="[軟骨|なんこつ]がすり[減|へ]る" id="tulang rawan lutut menipis" size={44} />
          <IDim at={cue("Lutut")} icon="knee" jp="[動|うご]き[始|はじ]めに[痛|いた]い" id="sakit saat mulai bergerak" size={44} hl />
        </Col>
      </Fader>

      <Fader from={b[1]}>
        <SubHead jp="2つの[違|ちが]い" id="bedakan keduanya" cue="Bedakan" />
        {frame >= b[1] - 14 && <Compare at={b[1]} />}
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC89: UnitSpec = {
  num: 89,
  part: 1,
  series: "[運動器疾患|うんどうきしっかん]",
  seriesId: "Tulang dan Sendi",
  stars: 2,
  dir: "v89",
  musicSec: 200,
  look: "clay",
  terms: ["undouki", "shikkan", "Kotsusoshoushou", "sekitsui", "appaku", "kossetsu", "kansetsu", "riumachi", "asa", "kowabari", "henkeisei", "hiza", "kansetsushou", "Uchida-san"],
  spelling: [
    [/^shikkang/, "shikkan"],
    [/^kangsetsu/, "kansetsu"],
    [/^hengkeisei/, "henkeisei"],
  ],
  merge: [["kansetsu shou", "kansetsushou"]],
  keep: ["undouki shikkan", "sekitsui appaku kossetsu", "kansetsu riumachi", "asa no kowabari", "henkeisei hiza kansetsushou", "artritis reumatoid", "Uchida-san", "lengan bawah", "tulang rawan"],
  cover: { jp: "[背|せ]が[縮|ちぢ]んだ？", id: "Tinggi badan berkurang?\nMungkin ada tulang yang patah", icons: ["question"] },
  hookCue: "Tinggi",
  title: { cue: "Temanya", jp: "[運動器疾患|うんどうきしっかん]", id: "penyakit tulang\ndan sendi", icons: ["body"], size: 76, cardLead: 30 },
  scenes: [
    { id: "kotsu", cue: "Kotsusoshoushou", spec: { kind: "custom", C: Kotsu }, enter: "slide" },
    { id: "rema", cue: "Berikutnya", spec: { kind: "custom", C: Rema }, enter: "slide" },
    { id: "hiza", cue: "Satu", spec: { kind: "custom", C: Hiza }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Osteoporosis", jp: "[骨粗鬆症|こつそしょうしょう]：もろい[骨|ほね]", id: "tulang rapuh", size: 44 },
      { cue: "Rematik", jp: "リウマチ：[朝|あさ]のこわばり、[左右|さゆう]", id: "kaku di pagi hari, kanan dan kiri", size: 42 },
      { cue: "Lutut", jp: "[変形性膝関節症|へんけいせいひざかんせつしょう]：[動|うご]き[始|はじ]めの[痛|いた]み", id: "sakit saat mulai bergerak", size: 34 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: UCHIDA,
    avatarBadge: "handSign",
    who: "[内田|うちだ]さん",
    lines: ["[内田|うちだ]さんは[関節|かんせつ]リウマチがあり、", "[手首|てくび]と[指|ゆび]が[痛|いた]みますが、", "ひじは[痛|いた]みません。", "ひじ[掛|か]けのあるいすから[立|た]ちます。"],
    ask: "どの[方法|ほうほう]が[良|よ]いですか。",
    idLines: ["[内田|うちだ]さん punya rematik.", "Pergelangan dan jarinya sakit, sikunya tidak.", "Beliau mau berdiri dari kursi bersandaran tangan.", "Cara mana yang lebih baik?"],
    askCue: "Mana",
    A: { jp: "[手|て]のひらで[強|つよ]く[押|お]す", id: "menekan kuat dengan telapak tangan,\nsupaya lebih bertenaga", size: 38 },
    B: { jp: "[前腕|ぜんわん][全体|ぜんたい]で[支|ささ]える", id: "bertumpu dengan seluruh lengan bawah,\nsupaya bebannya terbagi", size: 38 },
    bEnd: ["B", "terbagi"],
    size: 34,
    answer: { letter: "B", why: "[手首|てくび]と[指|ゆび]の[負担|ふたん]を[減|へ]らす", whyId: "Lengan bawah menopang,\npergelangan dan jari terlindungi" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video89 = withRtMin(makeUnitVideo(SPEC89));
export const calculateVideo89Metadata = makeMetadata(SPEC89);
