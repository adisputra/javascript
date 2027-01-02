import React from "react";
import { useLook } from "../components/materi/look";
import { BRAND } from "../theme";

// Flat, simple icons for Unit 15 (障害者総合支援法). Own drawings, orange palette only
// (orange / deep orange / ink / cream / grey). viewBox 0 0 100 100.
const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const INK = BRAND.ink;
const CR = "#FFE6D3";
const G = "#B9ADA5";
const W = "#FFFFFF";

export type Icon15Kind =
  | "body"
  | "bulb"
  | "lamp"
  | "heart"
  | "pill"
  | "box"
  | "doc"
  | "calendar"
  | "thought"
  | "house"
  | "house24"
  | "eyeWalk"
  | "alert"
  | "sun"
  | "moon"
  | "building"
  | "contractOk"
  | "contractNo"
  | "groupHome"
  | "briefcase"
  | "coin"
  | "wallet"
  | "wheelchair"
  | "medical"
  | "consult"
  | "scale"
  | "handSign"
  | "walkPair"
  | "center"
  | "japan"
  | "japanMix"
  | "cityHall"
  | "pref"
  | "shield"
  | "clipboard"
  | "computer"
  | "meeting"
  | "envelope"
  | "magnifier"
  | "gavel"
  | "card"
  | "family"
  | "child"
  | "adult"
  | "question"
  | "people"
  | "dignity"
  | "barrier"
  | "choose"
  | "plan"
  | "train"
  | "pen"
  | "check"
  | "refund"
  | "stairs"
  | "phone"
  | "eye"
  | "batteryLow"
  | "moodWave"
  | "glass"
  | "run"
  | "mouth"
  | "nose"
  | "neck"
  | "belly"
  | "bellyLow"
  | "recline"
  | "shirt"
  | "magnet"
  | "sit"
  | "lightbulb"
  | "swatch"
  | "thermo"
  | "drop"
  | "clock"
  | "window"
  | "aircon"
  | "slideDoor"
  | "walker"
  | "plate"
  | "flag"
  | "expert"
  | "wind"
  | "toothbrush"
  | "denture"
  | "spongeDrop"
  | "pair";

const Person: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = O }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-22} r={11} fill={c} />
    <path d="M-17 18 Q-17 -6 0 -6 Q17 -6 17 18 Z" fill={c} />
  </g>
);

const shapes: Record<Icon15Kind, React.ReactNode> = {
  body: (
    <g>
      <circle cx={50} cy={20} r={12} fill={O} />
      <rect x={36} y={35} width={28} height={34} rx={10} fill={O} />
      <rect x={22} y={38} width={10} height={30} rx={5} fill={OD} />
      <rect x={68} y={38} width={10} height={30} rx={5} fill={OD} />
      <rect x={38} y={66} width={10} height={28} rx={5} fill={OD} />
      <rect x={52} y={66} width={10} height={28} rx={5} fill={OD} />
    </g>
  ),
  bulb: (
    <g>
      <path d="M22 92 L22 70 Q8 58 12 40 Q18 14 46 12 Q72 12 78 38 L86 54 L78 56 L78 70 Q78 78 68 78 L58 78 L58 92 Z" fill={O} />
      <circle cx={48} cy={40} r={15} fill={W} />
      <path d="M42 54 L54 54 M43 59 L53 59" stroke={W} strokeWidth={4} strokeLinecap="round" />
      <path d="M48 20 L48 15 M30 28 L26 24 M66 28 L70 24" stroke={W} strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  lamp: (
    <g>
      <path d="M50 4 L50 24" stroke={OD} strokeWidth={5} strokeLinecap="round" />
      <path d="M22 52 Q24 26 50 24 Q76 26 78 52 Z" fill={O} />
      <circle cx={50} cy={58} r={11} fill="#FFD8BF" stroke={OD} strokeWidth={4} />
      <path d="M50 76 L50 92 M30 70 L19 82 M70 70 L81 82" stroke={O} strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  heart: <path d="M50 88 Q14 62 12 38 Q12 16 32 14 Q44 14 50 28 Q56 14 68 14 Q88 16 88 38 Q86 62 50 88 Z" fill={O} />,
  pill: (
    <g transform="rotate(-35 50 50)">
      <rect x={14} y={34} width={72} height={32} rx={16} fill={CR} stroke={OD} strokeWidth={5} />
      <path d="M50 34 L66 34 Q86 34 86 50 Q86 66 66 66 L50 66 Z" fill={O} />
    </g>
  ),
  box: (
    <g>
      <path d="M50 14 L86 30 L86 72 L50 88 L14 72 L14 30 Z" fill={O} />
      <path d="M14 30 L50 46 L86 30 M50 46 L50 88" stroke={W} strokeWidth={5} fill="none" strokeLinejoin="round" />
    </g>
  ),
  doc: (
    <g>
      <path d="M22 8 L62 8 L80 26 L80 92 L22 92 Z" fill={W} stroke={OD} strokeWidth={5} strokeLinejoin="round" />
      <path d="M62 8 L62 26 L80 26" fill={CR} stroke={OD} strokeWidth={5} strokeLinejoin="round" />
      <path d="M33 42 L69 42 M33 56 L69 56 M33 70 L56 70" stroke={O} strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  calendar: (
    <g>
      <rect x={12} y={18} width={76} height={72} rx={10} fill={W} stroke={OD} strokeWidth={5} />
      <rect x={12} y={18} width={76} height={20} rx={8} fill={O} />
      <path d="M30 10 L30 26 M70 10 L70 26" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={22 + c * 16} y={46 + r * 13} width={9} height={8} rx={2} fill={r === 1 && c === 2 ? O : CR} />))}
    </g>
  ),
  thought: (
    <g>
      <path d="M20 58 Q6 54 10 40 Q8 24 26 24 Q32 10 50 14 Q66 8 76 22 Q94 24 90 42 Q96 58 78 62 Q70 72 54 66 Q40 74 30 64 Q22 66 20 58 Z" fill={O} />
      <circle cx={22} cy={76} r={7} fill={O} />
      <circle cx={12} cy={90} r={4.5} fill={O} />
    </g>
  ),
  house: (
    <g>
      <path d="M50 12 L90 46 L80 46 L80 88 L20 88 L20 46 L10 46 Z" fill={O} strokeLinejoin="round" />
      <rect x={42} y={60} width={16} height={28} rx={3} fill={W} />
    </g>
  ),
  house24: (
    <g>
      <path d="M40 16 L72 44 L64 44 L64 84 L16 84 L16 44 L8 44 Z" fill={O} />
      <circle cx={70} cy={30} r={20} fill={W} stroke={OD} strokeWidth={5} />
      <text x={70} y={37} textAnchor="middle" fontSize={19} fontWeight={900} fill={OD} fontFamily="sans-serif">
        24
      </text>
      <path d="M58 70 L92 70 M82 60 L92 70 L82 80" stroke={OD} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  eyeWalk: (
    <g>
      <path d="M8 34 Q30 10 52 34 Q30 58 8 34 Z" fill={W} stroke={OD} strokeWidth={5} />
      <circle cx={30} cy={34} r={9} fill={O} />
      <path d="M10 14 L50 54" stroke={OD} strokeWidth={6} strokeLinecap="round" />
      <path d="M44 78 L88 78 M76 66 L88 78 L76 90" stroke={O} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M74 20 L60 72" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  alert: (
    <g>
      <path d="M50 8 L94 86 L6 86 Z" fill={O} strokeLinejoin="round" />
      <rect x={45} y={34} width={10} height={30} rx={5} fill={W} />
      <circle cx={50} cy={74} r={6} fill={W} />
    </g>
  ),
  sun: (
    <g>
      <circle cx={50} cy={50} r={20} fill={O} />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * Math.PI) / 4;
        return <line key={i} x1={50 + 29 * Math.cos(a)} y1={50 + 29 * Math.sin(a)} x2={50 + 42 * Math.cos(a)} y2={50 + 42 * Math.sin(a)} stroke={O} strokeWidth={7} strokeLinecap="round" />;
      })}
    </g>
  ),
  moon: (
    <g>
      <path d="M62 10 Q30 18 30 50 Q30 82 62 90 Q20 96 12 56 Q8 16 62 10 Z" fill={OD} />
      <circle cx={74} cy={28} r={4} fill={O} />
      <circle cx={84} cy={50} r={3} fill={O} />
    </g>
  ),
  building: (
    <g>
      <rect x={18} y={22} width={64} height={70} rx={4} fill={O} />
      <rect x={30} y={10} width={40} height={14} rx={3} fill={OD} />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={27 + c * 17} y={32 + r * 15} width={11} height={9} rx={2} fill={W} />))}
      <rect x={42} y={76} width={16} height={16} fill={W} />
    </g>
  ),
  contractOk: (
    <g>
      <path d="M18 8 L64 8 L80 24 L80 92 L18 92 Z" fill={W} stroke={OD} strokeWidth={5} strokeLinejoin="round" />
      <path d="M30 30 L68 30 M30 44 L68 44" stroke={G} strokeWidth={5} strokeLinecap="round" />
      <circle cx={66} cy={72} r={22} fill={O} />
      <path d="M55 72 L63 80 L78 63" stroke={W} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  contractNo: (
    <g>
      <path d="M18 8 L64 8 L80 24 L80 92 L18 92 Z" fill={W} stroke={G} strokeWidth={5} strokeLinejoin="round" />
      <path d="M30 30 L68 30 M30 44 L68 44 M30 58 L56 58" stroke={G} strokeWidth={5} strokeLinecap="round" />
      <path d="M12 88 L88 12" stroke={OD} strokeWidth={8} strokeLinecap="round" />
    </g>
  ),
  groupHome: (
    <g>
      <path d="M50 8 L94 44 L84 44 L84 92 L16 92 L16 44 L6 44 Z" fill={CR} stroke={O} strokeWidth={5} strokeLinejoin="round" />
      <Person x={32} y={76} s={0.62} />
      <Person x={50} y={72} s={0.7} c={OD} />
      <Person x={68} y={76} s={0.62} />
    </g>
  ),
  briefcase: (
    <g>
      <rect x={10} y={30} width={80} height={56} rx={8} fill={O} />
      <path d="M36 30 L36 20 Q36 14 42 14 L58 14 Q64 14 64 20 L64 30" stroke={OD} strokeWidth={6} fill="none" />
      <rect x={10} y={50} width={80} height={6} fill={OD} />
      <rect x={44} y={46} width={12} height={14} rx={2} fill={W} />
    </g>
  ),
  coin: (
    <g>
      <circle cx={50} cy={50} r={38} fill={O} />
      <circle cx={50} cy={50} r={29} fill="none" stroke="#FFC38F" strokeWidth={4} />
      <text x={50} y={64} textAnchor="middle" fontSize={40} fontWeight={900} fill={W} fontFamily='"Noto Sans JP", sans-serif'>
        ¥
      </text>
    </g>
  ),
  wallet: (
    <g>
      <rect x={8} y={24} width={84} height={62} rx={10} fill={O} />
      <path d="M14 24 L64 10 L72 24" fill={OD} />
      <rect x={58} y={44} width={34} height={22} rx={6} fill={OD} />
      <circle cx={70} cy={55} r={5} fill={W} />
    </g>
  ),
  wheelchair: (
    <g>
      <circle cx={42} cy={66} r={24} fill="none" stroke={O} strokeWidth={7} />
      <circle cx={42} cy={66} r={4} fill={O} />
      <circle cx={80} cy={86} r={6} fill={OD} />
      <path d="M26 20 L32 48 L66 48 L80 80" stroke={OD} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 20 L32 20" stroke={OD} strokeWidth={7} strokeLinecap="round" />
    </g>
  ),
  medical: (
    <g>
      <rect x={10} y={10} width={80} height={80} rx={18} fill={O} />
      <path d="M50 26 L50 74 M26 50 L74 50" stroke={W} strokeWidth={14} strokeLinecap="round" />
    </g>
  ),
  consult: (
    <g>
      <path d="M8 18 Q8 10 16 10 L58 10 Q66 10 66 18 L66 44 Q66 52 58 52 L30 52 L16 64 L18 52 L16 52 Q8 52 8 44 Z" fill={O} />
      <path d="M38 40 Q38 34 44 34 L86 34 Q92 34 92 40 L92 68 Q92 74 86 74 L82 74 L84 88 L68 74 L44 74 Q38 74 38 68 Z" fill={OD} />
      <circle cx={54} cy={54} r={4} fill={W} />
      <circle cx={65} cy={54} r={4} fill={W} />
      <circle cx={76} cy={54} r={4} fill={W} />
    </g>
  ),
  scale: (
    <g>
      <path d="M50 12 L50 86 M28 88 L72 88 M18 26 L82 26" stroke={OD} strokeWidth={6} strokeLinecap="round" />
      <path d="M18 26 L6 56 L30 56 Z M82 26 L70 56 L94 56 Z" fill={O} strokeLinejoin="round" />
      <circle cx={50} cy={12} r={6} fill={O} />
    </g>
  ),
  handSign: (
    <g>
      <path d="M30 92 L30 52 Q22 44 18 36 Q16 30 22 30 Q28 32 34 42 L34 14 Q34 8 40 8 Q46 8 46 14 L46 40 L46 10 Q46 4 52 4 Q58 4 58 10 L58 40 L58 14 Q58 8 64 8 Q70 8 70 14 L70 44 L70 26 Q70 20 76 20 Q82 20 82 26 L82 62 Q82 82 66 92 Z" fill={O} />
      <path d="M8 20 Q4 12 10 8 M92 50 Q98 56 94 64" stroke={OD} strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  ),
  walkPair: (
    <g>
      <Person x={34} y={58} s={1.05} />
      <Person x={68} y={60} s={1.0} c={OD} />
      <path d="M44 62 L58 62" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <path d="M14 92 L88 92" stroke={G} strokeWidth={5} strokeLinecap="round" strokeDasharray="8 8" />
    </g>
  ),
  center: (
    <g>
      <path d="M40 22 L74 50 L66 50 L66 90 L14 90 L14 50 L6 50 Z" fill={O} />
      <rect x={32} y={66} width={16} height={24} fill={W} />
      <path d="M58 10 Q58 4 64 4 L90 4 Q96 4 96 10 L96 26 Q96 32 90 32 L74 32 L66 40 L66 32 L64 32 Q58 32 58 26 Z" fill={OD} />
      <circle cx={70} cy={18} r={3} fill={W} />
      <circle cx={78} cy={18} r={3} fill={W} />
      <circle cx={86} cy={18} r={3} fill={W} />
    </g>
  ),
  japan: (
    <g fill={O}>
      <path d="M70 6 Q84 6 86 16 Q80 24 70 22 Q62 16 70 6 Z" />
      <path d="M66 28 Q74 30 72 42 Q66 56 56 64 Q44 74 30 76 Q22 74 26 68 Q40 62 50 52 Q60 40 66 28 Z" />
      <path d="M24 78 Q30 80 28 88 Q20 94 14 88 Q16 80 24 78 Z" />
      <path d="M36 80 Q42 80 42 86 Q38 90 32 88 Z" />
    </g>
  ),
  japanMix: (
    <g>
      <path d="M70 6 Q84 6 86 16 Q80 24 70 22 Q62 16 70 6 Z" fill={OD} />
      <path d="M66 28 Q74 30 72 42 Q68 48 62 52 L54 42 Q60 36 66 28 Z" fill={O} />
      <path d="M62 52 Q56 60 50 64 L42 56 Q48 50 54 42 Z" fill="#F4A261" />
      <path d="M50 64 Q40 72 30 76 Q22 74 26 68 Q34 64 42 56 Z" fill={OD} />
      <path d="M24 78 Q30 80 28 88 Q20 94 14 88 Q16 80 24 78 Z" fill={O} />
      <path d="M36 80 Q42 80 42 86 Q38 90 32 88 Z" fill="#F4A261" />
    </g>
  ),
  cityHall: (
    <g>
      <path d="M10 40 L50 16 L90 40 Z" fill={OD} strokeLinejoin="round" />
      <rect x={14} y={40} width={72} height={8} fill={O} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={20 + i * 18} y={50} width={8} height={30} fill={O} />
      ))}
      <rect x={10} y={80} width={80} height={10} rx={2} fill={OD} />
    </g>
  ),
  pref: (
    <g>
      <rect x={14} y={30} width={72} height={60} rx={4} fill={OD} />
      <rect x={36} y={8} width={28} height={24} rx={3} fill={O} />
      <path d="M50 8 L50 0" stroke={O} strokeWidth={0} />
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={22 + c * 15} y={40 + r * 14} width={9} height={8} rx={2} fill={W} />))}
      <rect x={42} y={78} width={16} height={12} fill={W} />
    </g>
  ),
  shield: (
    <g>
      <path d="M50 6 L86 20 L86 46 Q86 76 50 94 Q14 76 14 46 L14 20 Z" fill={O} />
      <path d="M32 50 L46 64 L70 38" stroke={W} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  clipboard: (
    <g>
      <rect x={16} y={12} width={68} height={82} rx={8} fill={W} stroke={OD} strokeWidth={5} />
      <rect x={34} y={6} width={32} height={14} rx={4} fill={O} />
      <path d="M28 36 L34 42 L42 32 M28 56 L34 62 L42 52 M28 76 L34 82 L42 72" stroke={O} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M50 38 L72 38 M50 58 L72 58 M50 78 L72 78" stroke={G} strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  computer: (
    <g>
      <rect x={10} y={12} width={80} height={56} rx={6} fill={OD} />
      <rect x={17} y={19} width={66} height={42} rx={3} fill={CR} />
      <path d="M26 52 L40 38 L52 46 L72 28" stroke={O} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M40 68 L36 86 L64 86 L60 68 Z" fill={O} />
    </g>
  ),
  meeting: (
    <g>
      <Person x={22} y={50} s={0.8} c={OD} />
      <Person x={50} y={42} s={0.8} />
      <Person x={78} y={50} s={0.8} c={OD} />
      <path d="M8 66 L92 66 L84 76 L16 76 Z" fill={O} />
      <path d="M24 76 L24 92 M76 76 L76 92" stroke={OD} strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  phone: (
    <g>
      <path d="M14 34 Q14 16 50 16 Q86 16 86 34 L86 40 Q86 46 78 46 L66 46 Q60 46 60 40 L60 32 Q50 28 40 32 L40 40 Q40 46 34 46 L22 46 Q14 46 14 40 Z" fill={OD} />
      <path d="M28 50 L72 50 Q82 50 84 60 L88 82 Q90 90 80 90 L20 90 Q10 90 12 82 L16 60 Q18 50 28 50 Z" fill={O} />
      <circle cx={50} cy={70} r={11} fill={W} />
    </g>
  ),
  envelope: (
    <g>
      <rect x={8} y={22} width={84} height={58} rx={8} fill={O} />
      <path d="M8 28 L50 58 L92 28" stroke={W} strokeWidth={6} fill="none" strokeLinejoin="round" />
    </g>
  ),
  magnifier: (
    <g>
      <circle cx={42} cy={42} r={26} fill={CR} stroke={O} strokeWidth={9} />
      <path d="M62 62 L88 88" stroke={OD} strokeWidth={13} strokeLinecap="round" />
    </g>
  ),
  gavel: (
    <g>
      <g transform="rotate(-40 50 40)">
        <rect x={24} y={22} width={52} height={24} rx={6} fill={O} />
        <rect x={46} y={46} width={8} height={40} rx={4} fill={OD} />
      </g>
      <rect x={10} y={80} width={50} height={12} rx={4} fill={OD} />
    </g>
  ),
  card: (
    <g>
      <rect x={6} y={20} width={88} height={60} rx={10} fill={O} />
      <circle cx={30} cy={46} r={11} fill={W} />
      <path d="M17 70 Q17 58 30 58 Q43 58 43 70 Z" fill={W} />
      <path d="M52 40 L84 40 M52 54 L84 54 M52 66 L72 66" stroke={W} strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  family: (
    <g>
      <Person x={28} y={62} s={1.0} c={OD} />
      <Person x={72} y={62} s={1.0} c={OD} />
      <Person x={50} y={74} s={0.7} />
    </g>
  ),
  child: (
    <g>
      <circle cx={50} cy={40} r={16} fill={O} />
      <path d="M26 92 Q26 60 50 60 Q74 60 74 92 Z" fill={O} />
      <path d="M38 22 Q50 8 62 22" stroke={OD} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  ),
  adult: (
    <g>
      <circle cx={50} cy={22} r={14} fill={OD} />
      <path d="M24 94 Q24 42 50 42 Q76 42 76 94 Z" fill={OD} />
    </g>
  ),
  question: (
    <g>
      <circle cx={50} cy={50} r={42} fill={O} />
      <text x={50} y={68} textAnchor="middle" fontSize={54} fontWeight={900} fill={W} fontFamily="sans-serif">
        ?
      </text>
    </g>
  ),
  people: (
    <g>
      <Person x={22} y={68} s={0.8} c={OD} />
      <Person x={50} y={64} s={0.95} />
      <Person x={78} y={68} s={0.8} c={OD} />
      <path d="M8 92 L92 92" stroke={G} strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  dignity: (
    <g>
      <Person x={50} y={70} s={1.2} />
      <path d="M50 4 L55 16 L68 16 L58 24 L62 36 L50 28 L38 36 L42 24 L32 16 L45 16 Z" fill={OD} />
    </g>
  ),
  barrier: (
    <g>
      <rect x={10} y={36} width={80} height={22} rx={4} fill={O} />
      <path d="M22 36 L34 58 M44 36 L56 58 M66 36 L78 58" stroke={W} strokeWidth={7} />
      <path d="M18 58 L18 92 M82 58 L82 92" stroke={OD} strokeWidth={7} strokeLinecap="round" />
    </g>
  ),
  choose: (
    <g>
      <path d="M50 92 L50 50 M50 50 L22 22 M50 50 L78 22" stroke={O} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 26 L20 12 L32 18 Z M88 26 L80 12 L68 18 Z" fill={OD} />
      <path d="M12 12 L30 12 L12 30 Z" fill={OD} />
      <path d="M88 12 L70 12 L88 30 Z" fill={OD} />
    </g>
  ),
  plan: (
    <g>
      <rect x={14} y={10} width={64} height={82} rx={6} fill={W} stroke={OD} strokeWidth={5} />
      <path d="M26 30 L64 30 M26 46 L64 46 M26 62 L50 62" stroke={O} strokeWidth={6} strokeLinecap="round" />
      <g transform="rotate(35 74 64)">
        <rect x={68} y={30} width={12} height={52} rx={3} fill={OD} />
        <path d="M68 82 L74 94 L80 82 Z" fill={INK} />
      </g>
    </g>
  ),
  train: (
    <g>
      <circle cx={50} cy={22} r={13} fill={O} />
      <path d="M30 54 L50 38 L70 54" stroke={O} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M50 38 L50 70 L34 92 M50 70 L66 92" stroke={O} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M72 30 L90 30 L90 48" stroke={OD} strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  ),
  pen: (
    <g transform="rotate(40 50 50)">
      <rect x={42} y={6} width={16} height={66} rx={4} fill={O} />
      <path d="M42 72 L50 92 L58 72 Z" fill={OD} />
    </g>
  ),
  check: (
    <g>
      <circle cx={50} cy={50} r={42} fill={O} />
      <path d="M30 52 L44 66 L72 36" stroke={W} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  refund: (
    <g>
      <circle cx={36} cy={56} r={24} fill={O} />
      <text x={36} y={67} textAnchor="middle" fontSize={28} fontWeight={900} fill={W} fontFamily='"Noto Sans JP", sans-serif'>
        ¥
      </text>
      <path d="M70 80 Q94 56 74 28 Q60 10 40 16" stroke={OD} strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M48 6 L36 16 L50 24" stroke={OD} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  eye: (
    <g>
      <path d="M6 50 Q50 8 94 50 Q50 92 6 50 Z" fill={W} stroke={OD} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={50} cy={50} r={19} fill={O} />
      <circle cx={50} cy={50} r={8} fill={INK} />
      <circle cx={56} cy={43} r={4} fill={W} />
    </g>
  ),
  batteryLow: (
    <g>
      <rect x={10} y={28} width={72} height={44} rx={10} fill={W} stroke={OD} strokeWidth={6} />
      <rect x={84} y={40} width={8} height={20} rx={3} fill={OD} />
      <rect x={18} y={36} width={16} height={28} rx={4} fill={O} />
    </g>
  ),
  moodWave: (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 50 L92 50" stroke={G} strokeWidth={4} strokeDasharray="6 6" />
      <path d="M8 50 Q22 8 36 50 Q50 92 64 50 Q78 8 92 50" stroke={O} strokeWidth={9} />
      <path d="M22 12 L22 4 M17 9 L22 4 L27 9" stroke={OD} strokeWidth={5} />
      <path d="M50 88 L50 96 M45 91 L50 96 L55 91" stroke={OD} strokeWidth={5} />
    </g>
  ),
  glass: (
    <g>
      <path d="M24 14 L76 14 L68 88 Q67 94 61 94 L39 94 Q33 94 32 88 Z" fill={W} stroke={OD} strokeWidth={6} strokeLinejoin="round" />
      <path d="M29 46 L71 46 L68 88 Q67 94 61 94 L39 94 Q33 94 32 88 Z" fill={O} opacity={0.75} />
    </g>
  ),
  run: (
    <g fill="none" stroke={O} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={60} cy={16} r={10} fill={O} stroke="none" />
      <path d="M56 30 L46 58" strokeWidth={12} />
      <path d="M52 38 L70 50 M52 38 L34 44" strokeWidth={8} />
      <path d="M46 58 L62 72 L58 92 M46 58 L34 78 L18 80" strokeWidth={9} />
      <path d="M8 36 L22 36 M4 50 L18 50 M10 64 L22 64" stroke={OD} strokeWidth={5} />
    </g>
  ),
  mouth: (
    <g>
      <path d="M12 46 Q50 24 88 46 Q50 86 12 46 Z" fill={W} stroke={OD} strokeWidth={6} strokeLinejoin="round" />
      <path d="M26 50 Q50 70 74 50 Q50 58 26 50 Z" fill={O} />
    </g>
  ),
  nose: (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M48 10 Q44 40 30 62 Q22 76 36 80 Q44 82 50 76 Q56 82 64 80 Q78 76 70 62 Q56 40 52 10" stroke={OD} strokeWidth={6} fill={W} />
      <ellipse cx={40} cy={72} rx={5} ry={4} fill={O} />
      <ellipse cx={60} cy={72} rx={5} ry={4} fill={O} />
    </g>
  ),
  neck: (
    <g>
      <circle cx={50} cy={24} r={18} fill={W} stroke={OD} strokeWidth={5} />
      <rect x={38} y={40} width={24} height={30} fill={W} stroke={OD} strokeWidth={5} />
      <path d="M14 94 Q16 70 38 68 L62 68 Q84 70 86 94" fill={W} stroke={OD} strokeWidth={5} />
      <circle cx={50} cy={58} r={6} fill={O} />
      <path d="M50 58 L84 46" stroke={O} strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  belly: (
    <g>
      <path d="M26 10 L74 10 Q86 50 74 92 L26 92 Q14 50 26 10 Z" fill={W} stroke={OD} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={50} cy={58} r={4} fill={OD} />
      <circle cx={64} cy={44} r={7} fill={O} />
      <path d="M64 44 L94 30" stroke={O} strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  bellyLow: (
    <g>
      <path d="M26 10 L74 10 Q86 50 74 92 L26 92 Q14 50 26 10 Z" fill={W} stroke={OD} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={50} cy={46} r={4} fill={OD} />
      <circle cx={60} cy={70} r={7} fill={O} />
      <path d="M60 70 L94 58" stroke={O} strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  shirt: (
    <g>
      {/* front-opening shirt with buttons */}
      <path d="M36 12 L18 20 L6 44 L20 52 L26 42 L26 90 L74 90 L74 42 L80 52 L94 44 L82 20 L64 12 Q50 22 36 12 Z" fill={O} stroke={OD} strokeWidth={5} strokeLinejoin="round" />
      <path d="M50 20 L50 90" stroke={W} strokeWidth={5} />
      <circle cx={57} cy={36} r={4} fill={W} />
      <circle cx={57} cy={54} r={4} fill={W} />
      <circle cx={57} cy={72} r={4} fill={W} />
    </g>
  ),
  magnet: (
    <g>
      {/* horseshoe magnet */}
      <path d="M22 16 L22 54 Q22 86 50 86 Q78 86 78 54 L78 16" fill="none" stroke={O} strokeWidth={18} />
      <path d="M13 14 L31 14 L31 30 L13 30 Z M69 14 L87 14 L87 30 L69 30 Z" fill={G} />
    </g>
  ),
  // ---- added for 104–107 ----
  wind: (
    <g fill="none" stroke={O} strokeLinecap="round">
      <path d="M10 34 L62 34 Q78 34 78 22 Q78 12 68 12 Q60 12 58 20" strokeWidth={8} />
      <path d="M10 54 L80 54 Q94 54 94 66 Q94 78 82 78 Q74 78 72 70" strokeWidth={8} />
      <path d="M18 74 L52 74" stroke={OD} strokeWidth={7} />
    </g>
  ),
  toothbrush: (
    <g>
      <path d="M16 88 L60 44" stroke={O} strokeWidth={13} strokeLinecap="round" />
      <g transform="rotate(-45 72 34)">
        <rect x={56} y={28} width={34} height={16} rx={6} fill={W} stroke={OD} strokeWidth={5} />
        <path d="M61 26 L61 14 M69 26 L69 14 M77 26 L77 14 M85 26 L85 14" stroke={OD} strokeWidth={5} strokeLinecap="round" />
      </g>
    </g>
  ),
  denture: (
    <g>
      <path d="M12 40 Q12 22 50 22 Q88 22 88 40 L88 52 Q88 60 80 60 L20 60 Q12 60 12 52 Z" fill={W} stroke={OD} strokeWidth={6} strokeLinejoin="round" />
      <path d="M31 24 L31 58 M50 22 L50 58 M69 24 L69 58" stroke={O} strokeWidth={5} />
      <path d="M12 70 L88 70" stroke={G} strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  spongeDrop: (
    <g>
      <rect x={44} y={40} width={8} height={54} rx={4} fill={OD} />
      <rect x={26} y={10} width={44} height={38} rx={14} fill={O} />
      <circle cx={38} cy={24} r={3.5} fill={W} />
      <circle cx={54} cy={30} r={3.5} fill={W} />
      <path d="M80 50 Q86 60 86 64 Q86 70 80 70 Q74 70 74 64 Q74 60 80 50 Z" fill={W} stroke={OD} strokeWidth={4} />
      <path d="M18 60 Q23 68 23 71 Q23 76 18 76 Q13 76 13 71 Q13 68 18 60 Z" fill={W} stroke={OD} strokeWidth={4} />
    </g>
  ),
  pair: (
    <g>
      <Person x={32} y={66} s={1.05} c={OD} />
      <Person x={68} y={66} s={1.05} />
      <path d="M8 92 L92 92" stroke={G} strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  lightbulb: (
    <g>
      <path d="M50 8 Q76 8 78 34 Q78 48 66 58 L64 70 L36 70 L34 58 Q22 48 22 34 Q24 8 50 8 Z" fill={O} />
      <path d="M40 30 Q42 20 52 18" stroke={W} strokeWidth={5} fill="none" strokeLinecap="round" />
      <rect x={36} y={74} width={28} height={8} rx={3} fill={G} />
      <rect x={39} y={84} width={22} height={8} rx={3} fill={G} />
    </g>
  ),
  swatch: (
    <g>
      <rect x={10} y={16} width={36} height={70} rx={8} fill="#EFE4D8" stroke={G} strokeWidth={4} />
      <rect x={52} y={16} width={38} height={70} rx={8} fill={O} />
      <path d="M58 30 L84 30" stroke={W} strokeWidth={5} strokeLinecap="round" />
      <path d="M44 51 L58 51" stroke={OD} strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  thermo: (
    <g>
      <rect x={40} y={6} width={20} height={64} rx={10} fill={W} stroke={OD} strokeWidth={5} />
      <circle cx={50} cy={78} r={15} fill={O} stroke={OD} strokeWidth={4} />
      <rect x={46} y={30} width={8} height={44} rx={4} fill={O} />
      <path d="M64 20 L72 20 M64 34 L72 34 M64 48 L72 48" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  drop: (
    <g>
      <path d="M50 8 Q30 38 24 54 Q18 76 36 88 Q50 96 64 88 Q82 76 76 54 Q70 38 50 8 Z" fill="#8FB3CF" stroke="#5F87A6" strokeWidth={4} strokeLinejoin="round" />
      <path d="M36 60 Q36 74 48 80" stroke={W} strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  ),
  clock: (
    <g>
      <circle cx={50} cy={52} r={40} fill={W} stroke={O} strokeWidth={8} />
      <path d="M50 52 L50 28 M50 52 L68 62" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <circle cx={50} cy={52} r={5} fill={OD} />
    </g>
  ),
  window: (
    <g>
      <rect x={14} y={14} width={72} height={72} rx={6} fill="#DCE8F0" stroke={INK} strokeWidth={6} />
      <path d="M50 14 L50 86 M14 50 L86 50" stroke={INK} strokeWidth={5} />
      <path d="M22 30 Q34 24 44 30 M56 66 Q68 60 78 66" stroke={O} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  ),
  aircon: (
    <g>
      <rect x={8} y={14} width={84} height={32} rx={10} fill={W} stroke={OD} strokeWidth={5} />
      <path d="M18 36 L82 36" stroke={G} strokeWidth={4} strokeLinecap="round" />
      <g stroke="#5F87A6" strokeWidth={5} strokeLinecap="round">
        <path d="M50 56 L50 92 M35 65 L65 83 M35 83 L65 65" />
      </g>
    </g>
  ),
  slideDoor: (
    <g>
      <rect x={10} y={12} width={80} height={80} rx={4} fill="#EFE4D8" stroke={INK} strokeWidth={5} />
      <rect x={18} y={18} width={40} height={68} rx={3} fill={O} />
      <rect x={48} y={46} width={5} height={14} rx={2} fill={W} />
      <path d="M64 52 L84 52 M76 44 L85 52 L76 60" stroke={OD} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  walker: (
    <g fill="none" stroke={O} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={52} cy={16} r={11} fill={O} stroke="none" />
      <path d="M50 32 L48 60" strokeWidth={13} />
      <path d="M49 38 L64 52 M49 38 L36 54" strokeWidth={8} />
      <path d="M48 60 L60 76 L62 92 M48 60 L40 78 L32 92" strokeWidth={9} />
      <path d="M14 94 L86 94" stroke={G} strokeWidth={4} strokeDasharray="8 8" />
    </g>
  ),
  plate: (
    <g>
      <ellipse cx={50} cy={64} rx={42} ry={22} fill={W} stroke={G} strokeWidth={4} />
      <ellipse cx={50} cy={62} rx={28} ry={13} fill="#F3E7DA" />
      <circle cx={40} cy={56} r={9} fill={O} />
      <path d="M52 58 Q60 48 68 56 Q62 64 52 58 Z" fill="#8DB36B" />
      <path d="M8 12 L8 34 M16 12 L16 34 M12 34 L12 46 M90 12 Q82 22 90 36 L90 46" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  ),
  flag: (
    <g>
      <Person x={36} y={62} s={1.05} />
      <path d="M60 92 L60 14" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <path d="M60 14 L90 24 L60 36 Z" fill={OD} />
      <path d="M48 52 L60 42" stroke={O} strokeWidth={7} strokeLinecap="round" />
    </g>
  ),
  expert: (
    <g>
      <Person x={40} y={62} s={1.1} />
      <circle cx={74} cy={30} r={18} fill={W} stroke={OD} strokeWidth={4} />
      <path d="M74 18 L77.5 26 L86 26.5 L79.5 32 L81.5 40 L74 35.5 L66.5 40 L68.5 32 L62 26.5 L70.5 26 Z" fill={O} />
    </g>
  ),
  sit: (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      {/* person sitting upright on a chair (side view) */}
      <path d="M26 24 L26 88 M26 60 L70 60 L70 88" stroke={OD} strokeWidth={6} />
      <circle cx={46} cy={16} r={10} fill={O} stroke="none" />
      <path d="M44 30 L44 56 L70 56 L72 86" stroke={O} strokeWidth={12} />
      <path d="M44 36 L60 46" stroke={O} strokeWidth={8} />
    </g>
  ),
  recline: (
    <g>
      {/* backrest raised, person leaning back with legs forward */}
      <path d="M14 86 L86 86" stroke={OD} strokeWidth={6} strokeLinecap="round" />
      <path d="M20 84 L34 40" stroke={OD} strokeWidth={6} strokeLinecap="round" />
      <circle cx={40} cy={26} r={11} fill={O} />
      <path d="M38 40 L50 66 L80 66" stroke={O} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M80 66 L84 82" stroke={O} strokeWidth={10} strokeLinecap="round" />
    </g>
  ),
  stairs: (
    <g>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={8 + i * 14} y={84 - (i + 1) * 12} width={14} height={(i + 1) * 12 + 4} fill={i === 5 ? OD : O} opacity={0.45 + i * 0.11} />
      ))}
    </g>
  ),
};

export const Icon15: React.FC<{ kind: Icon15Kind; size?: number; dim?: boolean; style?: React.CSSProperties; bare?: boolean }> = ({ kind, size = 100, dim, style, bare }) => {
  const clay = useLook() === "clay";
  if (clay) {
    // clay: small card icons sit bigger on a round clay base; big icons get a contact shadow. No filter, nothing drawn outside the box.
    const chip = !bare && size < 100;
    const S = chip ? Math.round(Math.min(110, Math.max(100, size * 1.3))) : size;
    const svg = (
      <svg width={chip ? S * 0.76 : size} height={chip ? S * 0.76 : size} viewBox="0 -2 100 104" style={{ flexShrink: 0, ...(chip ? {} : { opacity: dim ? 0.45 : 1, ...style }) }}>
        {!chip && <ellipse cx={50} cy={97} rx={34} ry={4} fill="rgba(120,80,50,0.22)" />}
        {shapes[kind]}
      </svg>
    );
    if (!chip) return svg;
    return (
      <div
        style={{
          width: S,
          height: S,
          borderRadius: S * 0.32,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: CHIP_BG,
          boxShadow: CHIP_SHADOW,
          opacity: dim ? 0.45 : 1,
          ...style,
        }}
      >
        {svg}
      </div>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible", flexShrink: 0, filter: dim ? "grayscale(1)" : undefined, opacity: dim ? 0.45 : 1, ...style }}>
      {shapes[kind]}
    </svg>
  );
};
const CHIP_BG = "radial-gradient(circle at 30% 24%, #FFFDF6 0%, #F7ECD6 55%, #E9D7BC 100%)";
const CHIP_SHADOW = "inset -4px -6px 10px rgba(120,80,50,0.16), inset 4px 5px 8px rgba(255,255,255,0.8), 6px 8px 16px rgba(120,80,50,0.28), -4px -4px 10px rgba(255,255,255,0.8)";
