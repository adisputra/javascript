import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Card, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { useSpringAt } from "../components/materi/motion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { Cue, UnitProps, UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { Head, INK, O, TextPair, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { CLAY_MUTED, CLAY_SHADOW, SUNKEN, clayFill } from "../components/materi/look";
import { ClayAvatar, type ClayPersonProps } from "../components/materi/ClayPerson";
import { PCard } from "./v77";

// Video 82 · 社会保障③ · 財源と給付 (★★, kuis B, jawaban di layar). Unit 15 engine, look "clay", closing "site".
// One scene "dompet" (2b–5e): a clay wallet stays at the top the whole time; 財源 = arrow in (left), 給付 = arrow out
// (right); the side being discussed is orange, the other grey, a coin moves along the lit arrow. Below it thick clay bar
// charts (bar length = share, the biggest orange, the rest grey) with the data year (2026年度予算ベース・厚生労働省) small
// under every chart. Cards that come one after another are there dimmed from the start of their step (QA note v80).
// Quiz: 上田さん. Furigana ≥ 18 px (RT_MIN). No purple/pink. Content above y 1350.

const L = SAFE.left;
const W = SAFE_WIDTH;
const DIM = 0.32;
const GREY_BAR = "#B9ADA5";

const NENEK: ClayPersonProps = { role: "elder", sex: "f", hair: "bun", hairColor: "#D9D5D0", smile: 1, shirt: "#C7AE8A" };
/** quiz: 上田さん */
const UEDA: ClayPersonProps = { role: "staff", sex: "f", hair: "bob", hairColor: "#3A2A21", shirt: "#8FA9C0" };

// ---------- helpers ----------
const Fader: React.FC<{ from: number; to?: number; first?: boolean; children: React.ReactNode }> = ({ from, to, first, children }) => {
  const frame = useCurrentFrame();
  const fin = first ? 1 : interpolate(frame, [from - 4, from + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fout = to === undefined ? 1 : interpolate(frame, [to - 14, to - 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const o = Math.min(fin, fout);
  if (o <= 0) return null;
  return <AbsoluteFill style={o < 1 ? { opacity: o } : undefined}>{children}</AbsoluteFill>;
};
const SubHead: React.FC<{ jp: string; id: string; cue?: Cue; size?: number }> = ({ jp, id, cue, size = 68 }) => <Head head={{ jp, id, cue, size }} />;
/** dimmed from the start of its step, full at `at` */
const useLit = (at: number) => DIM + (1 - DIM) * useSpringAt(at - 4, 12);
const op = (o: number): React.CSSProperties => (o < 0.999 ? { opacity: o } : {});
const Dim: React.FC<{ at: number } & Omit<React.ComponentProps<typeof PCard>, "t">> = ({ at, style, ...p }) => {
  const o = useLit(at);
  return <PCard t={1} {...p} style={{ ...style, ...op(o) }} />;
};
const DETAIL = 598;
const Col: React.FC<{ top?: number; gap?: number; children: React.ReactNode }> = ({ top = DETAIL, gap = 14, children }) => (
  <div style={{ position: "absolute", top, left: L, width: W, display: "flex", flexDirection: "column", gap }}>{children}</div>
);
const DataNote: React.FC<{ extra?: string }> = ({ extra }) => (
  <div style={{ fontSize: 22, fontWeight: 800, color: CLAY_MUTED, lineHeight: 1.6, textAlign: "right" }}>
    {extra &&
      extra.split("\n").map((l) => (
        <div key={l} className="tight" style={{ fontSize: 26 }}>
          <Jp text={l} kanaColor={CLAY_MUTED} />
        </div>
      ))}
    <Jp text="2026[年度|ねんど][予算|よさん]ベース・[厚生労働省|こうせいろうどうしょう]" kanaColor={CLAY_MUTED} />
  </div>
);

// ---------- wallet with in / out arrows ----------
const WALLET_X = 540;
const ARROW_Y = 514;
const WalletArt: React.FC = () => (
  <svg width={200} height={150} viewBox="0 0 200 150" style={{ overflow: "visible" }}>
    <ellipse cx={100} cy={146} rx={86} ry={8} fill="rgba(120,80,50,0.18)" />
    <circle cx={64} cy={18} r={17} fill="#F2B544" />
    <circle cx={92} cy={12} r={17} fill="#F7C863" />
    <text x={92} y={18} fontSize={18} fontWeight={900} textAnchor="middle" fill="#9A5B12">¥</text>
    <rect x={10} y={24} width={180} height={118} rx={30} fill={O} />
    <rect x={20} y={30} width={160} height={18} rx={9} fill="rgba(255,236,210,0.45)" />
    <path d="M124 60 h66 v50 h-66 a25 25 0 0 1 0 -50 z" fill="#C2410C" />
    <circle cx={127} cy={85} r={10} fill="#FFF4E6" />
  </svg>
);
const Arrow: React.FC<{ x1: number; x2: number; on: boolean }> = ({ x1, x2, on }) => {
  const frame = useCurrentFrame();
  const len = x2 - x1;
  const fill = on ? O : GREY_BAR;
  const p = (frame % 40) / 40;
  return (
    <>
      <div style={{ position: "absolute", left: x1, top: ARROW_Y - 13, width: len - 30, height: 26, borderRadius: 13, background: on ? clayFill(O) : GREY_BAR, boxShadow: on ? CLAY_SHADOW : SUNKEN }} />
      <svg style={{ position: "absolute", left: x2 - 44, top: ARROW_Y - 30 }} width={48} height={60} viewBox="0 0 48 60">
        <path d="M6 6 L42 30 L6 54 Z" fill={fill} stroke={fill} strokeWidth={8} strokeLinejoin="round" />
      </svg>
      {on && (
        <div
          style={{
            position: "absolute",
            left: x1 + 6 + p * (len - 90),
            top: ARROW_Y - 18,
            width: 36,
            height: 36,
            borderRadius: 18,
            background: "#F7C863",
            boxShadow: "inset -3px -4px 6px rgba(150,90,20,0.35)",
            opacity: p < 0.15 ? p / 0.15 : p > 0.85 ? (1 - p) / 0.15 : 1,
          }}
        />
      )}
    </>
  );
};
const WalletBar: React.FC<{ inOn: boolean; outOn: boolean }> = ({ inOn, outOn }) => {
  const label = (on: boolean, jp: string, id: string, align: "left" | "right"): React.ReactNode => (
    <div style={{ textAlign: align, fontWeight: 900, color: on ? O : CLAY_MUTED }}>
      <div style={{ fontSize: 40, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        <Jp text={jp} kanaColor={on ? INK : CLAY_MUTED} />
      </div>
      <div style={{ fontSize: 26, lineHeight: 1.1, color: on ? INK : CLAY_MUTED }}>{id}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 580 }}>
      <div style={{ position: "absolute", left: L, width: 300, top: 374 }}>{label(inOn, "[入|はい]る＝[財源|ざいげん]", "uang masuk", "left")}</div>
      <div style={{ position: "absolute", left: L + W - 300, width: 300, top: 374 }}>{label(outOn, "[出|で]る＝[給付|きゅうふ]", "uang keluar", "right")}</div>
      <Arrow x1={L + 10} x2={WALLET_X - 96} on={inOn} />
      <div style={{ position: "absolute", left: WALLET_X - 100, top: 418 }}>
        <WalletArt />
      </div>
      <Arrow x1={WALLET_X + 104} x2={L + W - 10} on={outOn} />
    </div>
  );
};

// ---------- bar chart ----------
type BarRow = { rank: number; jp: string; id: string; pct: number; at: number; sub?: { jp: string; id: string; at: number } };
const Bar: React.FC<{ r: BarRow; max: number; big: boolean; seg?: { pct: number; on: number } }> = ({ r, max, big, seg }) => {
  const { od } = useTone();
  const o = useLit(r.at);
  const so = useLit(r.sub ? r.sub.at : 0);
  const frac = r.pct / max;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, ...op(o) }}>
      <div style={{ width: 262, flexShrink: 0 }}>
        <div style={{ fontSize: 36, fontWeight: 900, color: INK, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text={`${r.rank}[位|い] ${r.jp}`} kanaColor={INK} />
        </div>
        <div style={{ fontSize: 24, fontWeight: 900, color: od, lineHeight: 1.15 }}>{r.id}</div>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ position: "relative", height: 50, borderRadius: 25, boxShadow: SUNKEN }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${frac * 100}%`, borderRadius: 29, background: big ? clayFill(O) : clayFill(GREY_BAR), boxShadow: CLAY_SHADOW }} />
          {seg && seg.on > 0 && (
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(seg.pct / max) * 100}%`, borderRadius: 29, background: clayFill(O), boxShadow: CLAY_SHADOW, opacity: seg.on }} />
          )}
          {seg && seg.on > 0 && (
            <div style={{ position: "absolute", left: 4, top: 52, fontSize: 26, fontWeight: 900, color: "#C2410C", lineHeight: 1.5, whiteSpace: "nowrap", opacity: seg.on }}>
              <Jp text="↑[介護|かいご]" kanaColor={INK} />
            </div>
          )}
          <div style={{ position: "absolute", left: `calc(${frac * 100}% + 12px)`, top: -10, fontSize: 38, fontWeight: 900, color: big ? "#C2410C" : INK, whiteSpace: "nowrap", lineHeight: 1.5 }}>
            <Jp text={`[約|やく]${r.pct}%`} kanaColor={INK} />
          </div>
        </div>
        {r.sub && (
          <div style={{ fontSize: 26, fontWeight: 900, color: INK, lineHeight: 1.55, marginTop: 4, ...op(so) }}>
            <Jp text={r.sub.jp} kanaColor={INK} /> <span style={{ fontSize: 22, color: od }}>{r.sub.id}</span>
          </div>
        )}
      </div>
    </div>
  );
};
const Chart: React.FC<{ rows: BarRow[]; note?: string; seg?: { pct: number; on: number } }> = ({ rows, note, seg }) => {
  const max = Math.max(...rows.map((r) => r.pct)) / 0.66; // room for the % label
  return (
    <Card accent={O} style={{ padding: "8px 22px 18px 32px", display: "flex", flexDirection: "column", gap: 6 }}>
      {rows.map((r, i) => (
        <Bar key={i} r={r} max={max} big={i === 0} seg={i === rows.length - 1 ? seg : undefined} />
      ))}
      <DataNote extra={note} />
    </Card>
  );
};

// ---------- small chips ----------
const Chip: React.FC<{ at: number; icon: Icon15Kind; jp: string; id: string }> = ({ at, icon, jp, id }) => {
  const o = useLit(at);
  const { od } = useTone();
  return (
    <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, ...op(o) }}>
      <Icon15 kind={icon} size={44} />
      <div>
        <div style={{ fontSize: 28, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
          <Jp text={jp} kanaColor={INK} />
        </div>
        <div style={{ fontSize: 20, fontWeight: 900, color: od, lineHeight: 1.1, whiteSpace: "nowrap" }}>{id}</div>
      </div>
    </div>
  );
};
const PersonCard: React.FC<{ at: number; chips: number[]; all: number }> = ({ at, chips, all }) => {
  const o = useLit(at);
  const a = useLit(all);
  return (
    <Card accent={O} style={{ padding: "8px 18px 10px 26px", display: "flex", alignItems: "center", gap: 14 }}>
      <div style={op(o)}>
        <ClayAvatar size={84} person={NENEK} />
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
        <div style={op(a)}>
          <TextPair jp="[一人|ひとり]の[生活|せいかつ]に[三|みっ]つとも" id="ketiganya ada dalam hidup satu orang" size={32} idSize={22} />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Chip at={chips[0]} icon="coin" jp="[年金|ねんきん]" id="pensiun" />
          <Chip at={chips[1]} icon="medical" jp="[医療|いりょう]" id="berobat" />
          <Chip at={chips[2]} icon="heart" jp="[介護|かいご]" id="kaigo" />
        </div>
      </div>
    </Card>
  );
};
const Pair: React.FC<{ at: number; head: string; first: string; id: string }> = ({ at, head, first, id }) => {
  const o = useLit(at);
  const { od } = useTone();
  return (
    <Card accent={O} style={{ flex: 1, padding: "8px 14px 14px", textAlign: "center", ...op(o) }}>
      <div style={{ fontSize: 40, fontWeight: 900, color: O, lineHeight: 1.5 }}>
        <Jp text={head} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 40, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
        <Jp text={first} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 24, fontWeight: 900, color: od, lineHeight: 1.2 }}>{id}</div>
    </Card>
  );
};

const Big: React.FC<{ at: number; icon: Icon15Kind; head: string; eq: string; id: string }> = ({ at, icon, head, eq, id }) => {
  const o = useLit(at);
  const { od } = useTone();
  return (
    <Card accent={O} style={{ flex: 1, padding: "14px 14px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, textAlign: "center", ...op(o) }}>
      <Icon15 kind={icon} size={104} />
      <div style={{ fontSize: 64, fontWeight: 900, color: O, lineHeight: 1.45 }}>
        <Jp text={head} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 42, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
        <Jp text={eq} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 26, fontWeight: 900, color: od, lineHeight: 1.25, whiteSpace: "pre-line" }}>{id}</div>
    </Card>
  );
};

// ---------- the scene ----------
const Dompet: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const b = [cue(), cue("Mulai"), cue("Kaigo"), cue("Sekarang"), cue("Jebakannya")];
  const outOn = (frame >= cue("Kyuufu") - 4 && frame < b[3] - 4) || frame >= b[4] - 4;
  const inOn = (frame >= cue("Zaigen") - 4 && frame < b[1] - 4) || frame >= b[3] - 4;
  const kyuufu: BarRow[] = [
    { rank: 1, jp: "[年金|ねんきん]", id: "pensiun", pct: 44, at: cue("Terbesar") },
    { rank: 2, jp: "[医療|いりょう]", id: "layanan kesehatan", pct: 31, at: cue("Urutan") },
    { rank: 3, jp: "[福祉|ふくし]その[他|た]", id: "kesejahteraan dll.", pct: 25, at: cue(["kedua", "Urutan"]) },
  ];
  const segOn = interpolate(frame, [cue("Jawabannya") - 4, cue("Jawabannya") + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zaigen: BarRow[] = [
    {
      rank: 1,
      jp: "[保険料|ほけんりょう]",
      id: "iuran asuransi sosial",
      pct: 60,
      at: cue(["Sekarang", "Terbesar"]),
      sub: { jp: "[本人|ほんにん]＋[事業主|じぎょうぬし]", id: "peserta + pemberi kerja", at: cue(["Sekarang", "membayar"]) },
    },
    { rank: 2, jp: "[公費|こうひ]", id: "uang publik", pct: 40, at: cue("Berikutnya"), sub: { jp: "[国|くに]＋[地方|ちほう]", id: "negara + daerah, termasuk pajak", at: cue(["Berikutnya", "negara"]) } },
  ];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <WalletBar inOn={inOn} outOn={outOn} />

      {/* 2b: the wallet */}
      <Fader from={b[0]} to={b[1]} first>
        <SubHead jp="みんなの[財布|さいふ]" id="dompet besar milik bersama" />
        <Col>
          <Dim at={b[0]} icon="wallet" jp="[社会保障|しゃかいほしょう]のお[金|かね]＝[大|おお]きな[財布|さいふ]" id="uang jaminan sosial = satu dompet besar" size={38} />
          <div style={{ display: "flex", gap: 14 }}>
            <Big at={cue("Kyuufu")} icon="coin" head="[給付|きゅうふ]" eq="＝[出|で]るお[金|かね]" id={"uang yang keluar\nuntuk masyarakat"} />
            <Big at={cue("Zaigen")} icon="wallet" head="[財源|ざいげん]" eq="＝[入|はい]るお[金|かね]" id={"uang yang masuk\nuntuk mengisi dompet"} />
          </div>
        </Col>
      </Fader>

      {/* 3a–4b: 給付 */}
      <Fader from={b[1]} to={b[3]}>
        <SubHead jp="[給付|きゅうふ]：[何|なに]に[使|つか]う？" id="uang keluar: untuk apa?" cue="Mulai" size={62} />
        <Col>
          <Chart rows={kyuufu} seg={{ pct: 10, on: segOn }} />
        </Col>
        <Fader from={b[1]} to={b[2]} first>
          <Col top={1004}>
            <Dim at={b[1]} icon="coin" jp="[合計|ごうけい] [約|やく]144[兆円|ちょうえん]（1[年|ねん]）" id="total ±144 triliun yen setahun" size={40} hl />
          </Col>
        </Fader>
        <Fader from={b[2]}>
          <Col top={1004} gap={8}>
            <Dim at={cue("Jawabannya")} icon="question" jp="[介護|かいご]は「[福祉|ふくし]その[他|た]」の[中|なか]" id={"\u00b110% dari seluruh manfaat"} size={34} hl style={{ padding: "2px 24px 4px" }} />
            <PersonCard at={cue("Lihat")} chips={[cue(["Lihat", "pensiun"]), cue(["Lihat", "berobat"]), cue(["Lihat", "memakai"])]} all={cue("Ketiganya")} />
          </Col>
        </Fader>
      </Fader>

      {/* 5a–5c: 財源 */}
      <Fader from={b[3]} to={b[4]}>
        <SubHead jp="[財源|ざいげん]：どこから[入|はい]る？" id="uang masuk: dari mana?" cue="Sekarang" size={62} />
        <Col>
          <Chart rows={zaigen} note={"[積立金|つみたてきん]の[運用収入|うんようしゅうにゅう]など\nを[除|のぞ]く[割合|わりあい]"} />
          <Dim at={cue("Iuran")} icon="wallet" jp="[給料|きゅうりょう]から[引|ひ]かれる[保険料|ほけんりょう]もここ" id="iuran yang dipotong dari gajimu ada di sini" size={34} />
          <Dim at={cue("Artinya")} icon="people" jp="あなたも[高齢者|こうれいしゃ]を[支|ささ]えている" id="kamu pun ikut menopang para lansia" size={36} />
        </Col>
      </Fader>

      {/* 5d–5e: jebakan */}
      <Fader from={b[4]}>
        <SubHead jp="[出|で]る？[入|はい]る？" id="jangan tertukar" cue="Jebakannya" />
        <Col>
          <div style={{ display: "flex", gap: 14 }}>
            <Pair at={cue(["Jebakannya", "keluar"])} head="[出|で]る＝[給付|きゅうふ]" first="1[位|い] [年金|ねんきん]" id="uang keluar: pensiun" />
            <Pair at={cue(["Jebakannya", "masuk"])} head="[入|はい]る＝[財源|ざいげん]" first="1[位|い] [保険料|ほけんりょう]" id="uang masuk: iuran" />
          </div>
          <Dim at={cue("Bacalah")} icon="doc" jp="[問題文|もんだいぶん]をゆっくり[読|よ]む" id="baca soalnya pelan-pelan" size={40} />
          <Dim at={cue("Angkanya")} icon="calendar" jp={"[数字|すうじ]は[年度|ねんど]や[統計|とうけい]で[変|か]わる\n→ [順番|じゅんばん]を[覚|おぼ]える"} id="angka bisa berubah → ingat urutannya" size={36} hl />
        </Col>
      </Fader>
    </AbsoluteFill>
  );
};

export const SPEC82: UnitSpec = {
  num: 82,
  part: 3,
  series: "[社会保障|しゃかいほしょう]③",
  seriesId: "Jaminan Sosial",
  stars: 2,
  dir: "v82",
  musicSec: 200,
  look: "clay",
  terms: ["kyuufu", "zaigen", "nenkin", "iryou", "fukushi", "sono", "ta", "shakai", "hoken", "ryou", "kouhi", "kaigo", "Ueda-san"],
  spelling: [
    [/^zaigeng/, "zaigen"],
    [/^Zaigeng/, "Zaigen"],
    [/^nenking/, "nenkin"],
    [/^hokeng/, "hoken"],
  ],
  merge: [
    ["seratus empat puluh empat", "144"],
    ["dua ribu dua puluh enam", "2026"],
    ["empat puluh empat persen", "44%"],
    ["tiga puluh satu persen", "31%"],
    ["dua puluh lima persen", "25%"],
    ["sepuluh persen", "10%"],
    ["enam puluh persen", "60%"],
    ["empat puluh persen", "40%"],
  ],
  keep: ["144 triliun yen", "fukushi sono ta", "shakai hoken ryou", "uang keluar", "uang masuk", "uang publik", "pemberi kerja", "Ueda-san", "asuransi kaigo", "dompet besar"],
  cover: {
    jp: "1[年|ねん]で[約|やく]144[兆円|ちょうえん]。\n[何|なに]に[一番|いちばん][多|おお]く[使|つか]う？",
    id: "\u00b1144 triliun yen setahun.\nPaling banyak untuk apa?",
    icons: ["coin"],
    note: "2026[年度|ねんど][予算|よさん]ベース",
  },
  hookCue: "144",
  title: { cue: "Temanya", jp: "[社会保障|しゃかいほしょう]③ [財源|ざいげん]と[給付|きゅうふ]", id: "uang masuk dan uang keluar", icons: ["wallet"], size: 66, cardLead: 30 },
  scenes: [{ id: "dompet", cue: "Bayangkan", spec: { kind: "custom", C: Dompet }, enter: "slide" }],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Uang", jp: "[出|で]る：[年金|ねんきん]→[医療|いりょう]→[福祉|ふくし]その[他|た]", id: "pensiun → kesehatan → kesejahteraan dll.", size: 36 },
      { cue: "masuk", jp: "[入|はい]る：[社会保険料|しゃかいほけんりょう]→[公費|こうひ]", id: "iuran → uang publik", size: 38 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: UEDA,
    avatarBadge: "doc",
    who: "[上田|うえだ]さん",
    lines: ["[上田|うえだ]さんは、[給付|きゅうふ]のグラフを[三|みっ]つに[分|わ]けました。", "[訪問|ほうもん]して[入浴|にゅうよく]を[手伝|てつだ]うサービスの[費用|ひよう]は、", "[介護保険|かいごほけん]から[出|で]ます。"],
    ask: "このサービスは、どこに[入|い]れますか。",
    idLines: ["[上田|うえだ]さん membagi grafik uang keluar menjadi tiga.", "Bantuan mandi di rumah, dibayar asuransi kaigo,", "masuk bagian mana?"],
    askCue: "Masuk",
    A: { jp: "[医療|いりょう]。[体|からだ]の[健康|けんこう]を[守|まも]るから", id: "layanan kesehatan, karena menjaga kesehatan tubuh", size: 34 },
    B: { jp: "[福祉|ふくし]その[他|た]。[一番|いちばん][小|ちい]さい[部分|ぶぶん]", id: "kesejahteraan dan lainnya, bagian yang paling kecil", size: 34 },
    bEnd: ["B", "kecil"],
    size: 30,
    answer: { letter: "B", why: "[介護|かいご]は[福祉|ふくし]その[他|た]", whyId: "Kaigo tidak dihitung sebagai [医療|いりょう]" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

const Base = makeUnitVideo(SPEC82);
/** Furigana never smaller than 18 px (small labels, quiz options). */
const RT_MIN = [
  "@property --rb { syntax: '<length>'; inherits: true; initial-value: 0px; }",
  "ruby { --rb: 1em; }",
  "rt { font-size: max(calc(var(--rb) * 0.36), 18px) !important; letter-spacing: clamp(-4px, calc((var(--rb) - 50px) * 0.16), 1px) !important; }",
  ".tight rt { letter-spacing: -5px !important; }",
].join("\n");
export const Video82: React.FC<UnitProps> = (p) => (
  <>
    <style>{RT_MIN}</style>
    <Base {...p} />
  </>
);
export const calculateVideo82Metadata = makeMetadata(SPEC82);
