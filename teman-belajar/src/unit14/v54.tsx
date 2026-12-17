import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { Card, Mark, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import { Icon15 } from "../unit15/Icons15";
import type { UnitSpec } from "../unit15/engine";
import { T_FRAMES, makeMetadata } from "../unit15/engine";
import { CREAM, GREY, INK, O, OD, TextPair, makeUnitVideo, useCue, useCueSec } from "../unit15/Unit15";

// Video 54 · 障害者福祉④ · 障害者手帳の種類 (★★★, kuis B). Unit 14, Unit 15 engine.
// Three generic books (no real design), told apart by number + label, all brand orange.
// Red only for the ✕ marks, grey until fully visible (red faded through opacity turns pink).
// Small labels with furigana ≥ 38; Indonesian ≥ 28; focus scale ≤ 1.03 (QA 51–53).

const L = SAFE.left;
const W = SAFE_WIDTH;
const DIM = "#8A7D74";

const Cross: React.FC<{ red: boolean; size?: number }> = ({ red, size = 56 }) =>
  red ? (
    <Mark ok={false} size={size} />
  ) : (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ flexShrink: 0 }}>
      <circle cx={50} cy={50} r={46} fill={DIM} />
      <path d="M33 33 L67 67 M67 33 L33 67" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
    </svg>
  );

/** Generic closed book with a number on the cover. */
const Book: React.FC<{ n?: number; size?: number; color?: string }> = ({ n, size = 120, color = O }) => (
  <svg viewBox="0 0 100 120" width={size} height={size * 1.2} style={{ flexShrink: 0 }}>
    <rect x={14} y={8} width={76} height={104} rx={8} fill={color} />
    <rect x={14} y={8} width={14} height={104} rx={4} fill={OD} />
    {n !== undefined && (
      <>
        <rect x={36} y={22} width={44} height={44} rx={22} fill="#FFFFFF" />
        <text x={58} y={56} textAnchor="middle" fontSize={34} fontWeight={900} fill={color === O ? OD : INK} fontFamily="sans-serif">
          {n}
        </text>
      </>
    )}
    <rect x={38} y={80} width={40} height={6} rx={3} fill="#FFFFFF" opacity={0.7} />
    <rect x={38} y={92} width={28} height={6} rx={3} fill="#FFFFFF" opacity={0.7} />
  </svg>
);

/** Simple puzzle piece (発達障害), neutral and different from the 精神 book. */
const Puzzle: React.FC<{ size?: number }> = ({ size = 90 }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={{ flexShrink: 0 }}>
    <path
      d="M18 30 H40 Q36 14 50 14 Q64 14 60 30 H82 V52 Q96 48 96 62 Q96 76 82 72 V90 H18 V70 Q32 74 32 60 Q32 46 18 50 Z"
      fill={O}
      stroke={OD}
      strokeWidth={5}
      strokeLinejoin="round"
    />
  </svg>
);

const BOOKS = [
  { jp: "[身体|しんたい]", id: "fisik" },
  { jp: "[療育|りょういく]", id: "intelektual" },
  { jp: "[精神|せいしん]", id: "mental" },
];

/** Top row: the three books; the active one is slightly larger, the others dimmed (orange only, no red). */
const BookRow: React.FC<{ active: number; enter: boolean }> = ({ active, enter }) => {
  const cue = useCue();
  const ts = [useSpringAt(cue() - 4, 14), useSpringAt(cue() + 2, 14), useSpringAt(cue() + 8, 14)];
  return (
    <div style={{ position: "absolute", top: 196, left: L, width: W, display: "flex", justifyContent: "space-between" }}>
      {BOOKS.map((b, i) => {
        const on = i === active;
        const t = enter ? ts[i] : 1;
        return (
          <div
            key={i}
            style={{
              width: (W - 40) / 3,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              ...popIn(t, 0.6),
              opacity: Math.min(1, t * 2) * (on ? 1 : 0.38),
              scale: String((on ? 1.03 : 1) * (0.6 + 0.4 * t)),
              background: on ? "#FFF0E6" : undefined,
              border: on ? `5px solid ${O}` : "5px solid transparent",
              borderRadius: 30,
              padding: "8px 0 6px",
              boxSizing: "border-box",
            }}
          >
            <Book n={i + 1} size={100} />
            <div style={{ fontSize: 44, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
              <Jp text={b.jp} kanaColor={INK} />
            </div>
            <div style={{ fontSize: 30, fontWeight: 900, color: OD, lineHeight: 1.1 }}>{b.id}</div>
          </div>
        );
      })}
    </div>
  );
};

const ROW_LABELS = [
  { jp: "[根拠|こんきょ]", id: "dasar" },
  { jp: "[等級|とうきゅう]", id: "tingkat" },
  { jp: "[更新|こうしん]", id: "pembaruan" },
];
/** Three fixed rows under the books; content fades in when the narration gets there. */
const Rows: React.FC<{ cells: { t: number; node: React.ReactNode }[] }> = ({ cells }) => (
  <div style={{ position: "absolute", top: 530, left: L, width: W }}>
    <Card style={{ padding: 0, overflow: "hidden" }}>
      {ROW_LABELS.map((r, i) => (
        <div key={i} style={{ display: "flex", alignItems: "stretch", borderBottom: i < 2 ? "4px solid #F3DFD0" : "none", minHeight: 118 }}>
          <div style={{ width: 190, flexShrink: 0, background: CREAM, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontSize: 42, fontWeight: 900, color: OD, lineHeight: 1.5 }}>
              <Jp text={r.jp} kanaColor={INK} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 900, color: INK, lineHeight: 1 }}>{r.id}</div>
          </div>
          <div style={{ flex: 1, display: "flex", alignItems: "center", padding: "2px 22px", ...rise(cells[i].t, 0, 30) }}>{cells[i].node}</div>
        </div>
      ))}
    </Card>
  </div>
);
const Cell: React.FC<{ jp: string; id?: string; size?: number; color?: string; idSize?: number }> = ({ jp, id, size = 44, color = INK, idSize = 30 }) => (
  <div>
    <div style={{ fontSize: size, fontWeight: 900, color, lineHeight: 1.55, whiteSpace: "nowrap" }}>
      <Jp text={jp} kanaColor={INK} />
    </div>
    {id && <div style={{ fontSize: idSize, fontWeight: 900, color: OD, lineHeight: 1.15, whiteSpace: "nowrap" }}>{id}</div>}
  </div>
);

/** Scene 3: 法律 → 手帳. */
const Bridge: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 4, 14);
  const b = useSpringAt(cue("sekarang") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 330, left: L, width: W, display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
        <Card style={{ ...popIn(a, 0.6), display: "flex", flexDirection: "column", alignItems: "center", padding: "20px 34px 24px" }}>
          <Icon15 kind="gavel" size={150} />
          <TextPair jp="[法律|ほうりつ]" id="undang-undang" size={60} idSize={32} align="center" />
        </Card>
        <svg width={110} height={80} style={{ opacity: b }}>
          <path d="M8 40 H86 M60 14 L94 40 L60 66" stroke={OD} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Card accent={O} style={{ ...popIn(b, 0.6), display: "flex", flexDirection: "column", alignItems: "center", padding: "20px 34px 24px", background: "#FFF0E6" }}>
          <Book size={124} />
          <TextPair jp="[手帳|てちょう]" id="bukunya" size={60} idSize={32} align="center" />
        </Card>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 4–5: ① 身体障害者手帳. */
const Book1: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const name = useSpringAt(cue() + 6, 14);
  const r1 = useSpringAt(cue("Dasarnya") - 4, 14);
  const r2 = useSpringAt(cue("Tingkatnya") - 4, 14);
  const seven = useSpringAt(cue("Ada") - 4, 14);
  const r3 = useSpringAt(cue("Pada") - 4, 14);
  const live = frame < cue("Kedua") - T_FRAMES - 1;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <BookRow active={0} enter />
      <div style={{ position: "absolute", top: 462, left: L, width: W, textAlign: "center", ...popIn(name, 0.7) }}>
        <span style={{ fontSize: 44, fontWeight: 900, color: O, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text="①[身体障害者手帳|しんたいしょうがいしゃてちょう]" kanaColor={INK} />
        </span>
      </div>
      <Rows
        cells={[
          { t: r1, node: <Cell jp="[身体障害者福祉法|しんたいしょうがいしゃふくしほう]" size={42} /> },
          { t: r2, node: <Cell jp="1〜6[級|きゅう]" size={56} color={OD} /> },
          { t: r3, node: <Cell jp="[原則|げんそく]なし" id="pada prinsipnya tidak diperbarui" /> },
        ]}
      />
      <div style={{ position: "absolute", top: 1000, left: L, width: W, display: "flex", justifyContent: "center", ...rise(seven, 30) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, background: "#FFFFFF", border: `5px solid ${GREY}`, borderRadius: 28, padding: "6px 28px 12px" }}>
          <span style={{ fontSize: 46, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="7[級|きゅう]だけ → [手帳|てちょう]" kanaColor={INK} />
          </span>
          <Cross red={live && seven >= 0.63} size={60} />
          <span style={{ fontSize: 30, fontWeight: 900, color: OD, maxWidth: 230, lineHeight: 1.15 }}>tingkat 7 saja: tidak dapat buku</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 6–7: ② 療育手帳 — 法律✕ → 国の通知 (hook answer); rules differ by area. */
const Book2: React.FC = () => {
  const cue = useCue();
  const cueSec = useCueSec();
  const frame = useCurrentFrame();
  const name = useSpringAt(cue() - 4, 14);
  const law = useSpringAt(cue("dasarnya") - 4, 14);
  const no = useSpringAt(cue("bukan") - 2, 14);
  const ntc = useSpringAt(cue("tsuuchi") - 4, 14);
  const area = useSpringAt(cue("Jadi") - 4, 14);
  const nm = useSpringAt(cue("Namanya") - 4, 14);
  const lv = useSpringAt(cue("Dasarnya") - 4, 14);
  const fine = useSpringAt(cue("tapi", cueSec("Dasarnya")) - 4, 14);
  const live = frame < cue("Ketiga") - T_FRAMES - 1;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <BookRow active={1} enter={false} />
      <div style={{ position: "absolute", top: 462, left: L, width: W, textAlign: "center", opacity: Math.min(1, 0.5 + name) }}>
        <span style={{ fontSize: 44, fontWeight: 900, color: O, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text="②[療育手帳|りょういくてちょう]" kanaColor={INK} />
        </span>
      </div>
      <Rows
        cells={[
          {
            t: law,
            node: (
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, opacity: ntc > 0.5 ? 0.55 : 1 }}>
                  <span style={{ fontSize: 42, fontWeight: 900, color: INK, lineHeight: 1.55, textDecoration: no > 0.6 ? `line-through ${DIM}` : undefined }}>
                    <Jp text="[法律|ほうりつ]" kanaColor={INK} />
                  </span>
                  {no > 0.05 && <Cross red={live && no >= 0.63 && ntc <= 0.5} size={50} />}
                </div>
                <span style={{ fontSize: 40, fontWeight: 900, color: OD, opacity: ntc }}>→</span>
                <div style={{ ...popIn(ntc, 0.6), display: "flex", alignItems: "center", gap: 8, background: O, borderRadius: 20, padding: "0 16px 6px" }}>
                  <Icon15 kind="envelope" size={50} style={{ background: "#FFFFFF", borderRadius: 10 }} />
                  <span style={{ fontSize: 42, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.55, whiteSpace: "nowrap" }}>
                    <Jp text="[国|くに]の[通知|つうち]" kanaColor="#FFFFFF" />
                  </span>
                </div>
              </div>
            ),
          },
          {
            t: lv,
            node: (
              <div>
                <Cell jp="A＝[重度|じゅうど]・B＝それ[以外|いがい]" id="A berat · B lainnya" size={42} />
                <div style={{ ...rise(fine, 10), fontSize: 28, fontWeight: 900, color: INK, lineHeight: 1.2 }}>ada daerah yang lebih rinci</div>
              </div>
            ),
          },
          { t: law, node: <Cell jp="[再判定|さいはんてい]あり（[地域|ちいき]ごと）" id="ada pemeriksaan ulang, jadwal tiap daerah" size={42} idSize={28} /> },
        ]}
      />
      <div style={{ position: "absolute", top: 965, left: L, width: W, display: "flex", flexDirection: "column", gap: 12 }}>
        <Card accent={O} style={{ ...rise(ntc, 0, 40), padding: "4px 20px 8px", textAlign: "center", fontSize: 28, fontWeight: 900, color: OD, whiteSpace: "nowrap" }}>
          bukan undang-undang, tapi surat pedoman kementerian
        </Card>
        <Card style={{ ...rise(area, 0, 40), display: "flex", alignItems: "center", gap: 18, padding: "6px 24px 10px" }}>
          <Icon15 kind="pref" size={76} />
          <TextPair jp="[都道府県|とどうふけん]・[政令市|せいれいし]ごとにルール" id="aturan tiap daerah" size={38} idSize={28} />
        </Card>
        <Card style={{ ...rise(nm, 0, 40), display: "flex", alignItems: "center", gap: 18, padding: "6px 24px 10px" }}>
          <Icon15 kind="card" size={76} />
          <TextPair jp="[名前|なまえ]もちがう（[例|れい]：「[愛|あい]の[手帳|てちょう]」）" id="nama bisa beda, mis. di Tokyo" size={38} idSize={28} />
        </Card>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 8–9: ③ 精神障害者保健福祉手帳. */
const Book3: React.FC = () => {
  const cue = useCue();
  const name = useSpringAt(cue() - 4, 14);
  const r1 = useSpringAt(cue("Dasarnya") - 4, 14);
  const r2 = useSpringAt(cue("Tingkatnya") - 4, 14);
  const dev = useSpringAt(cue("Gangguan") - 4, 14);
  const r3 = useSpringAt(cue("Masa") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <BookRow active={2} enter={false} />
      <div style={{ position: "absolute", top: 462, left: L, width: W, textAlign: "center", opacity: Math.min(1, 0.5 + name) }}>
        <span style={{ fontSize: 42, fontWeight: 900, color: O, lineHeight: 1.5, whiteSpace: "nowrap" }}>
          <Jp text="③[精神障害者保健福祉手帳|せいしんしょうがいしゃほけんふくしてちょう]" kanaColor={INK} />
        </span>
      </div>
      <Rows
        cells={[
          { t: r1, node: <Cell jp="[精神保健福祉法|せいしんほけんふくしほう]" size={42} /> },
          { t: r2, node: <Cell jp="1〜3[級|きゅう]" size={56} color={OD} /> },
          {
            t: r3,
            node: (
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Icon15 kind="calendar" size={70} />
                <Cell jp="[有効期限|ゆうこうきげん]2[年|ねん]→2[年|ねん]ごとに[更新|こうしん]" id="berlaku 2 tahun, diperbarui tiap 2 tahun" size={38} />
              </div>
            ),
          },
        ]}
      />
      <div style={{ position: "absolute", top: 1000, left: L, width: W, display: "flex", justifyContent: "center", ...rise(dev, 30) }}>
        <Card accent={O} style={{ display: "flex", alignItems: "center", gap: 20, padding: "6px 30px 12px", background: "#FFF0E6" }}>
          <Puzzle size={86} />
          <TextPair jp="[発達障害|はったつしょうがい]も[対象|たいしょう]" id="gangguan perkembangan juga termasuk" size={48} idSize={30} />
        </Card>
      </div>
    </AbsoluteFill>
  );
};

/** Scene 10: 申請は市町村の窓口へ. */
const Apply: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() - 2, 14);
  const b = useSpringAt(cue("madoguchi") - 4, 14);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 260, left: L, width: W, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 30, ...popIn(a, 0.6) }}>
          <Book n={1} size={90} />
          <Book n={2} size={90} />
          <Book n={3} size={90} />
          <svg width={100} height={80}>
            <path d="M8 40 H86 M60 14 L94 40 L60 66" stroke={OD} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <Icon15 kind="cityHall" size={180} />
        </div>
        <Card accent={O} style={{ ...rise(b, 0, 50), padding: "14px 34px 20px", textAlign: "center", background: "#FFF0E6" }}>
          <div style={{ fontSize: 60, fontWeight: 900, color: INK, lineHeight: 1.55, whiteSpace: "nowrap" }}>
            <Jp text="[申請|しんせい]は[市町村|しちょうそん]の[窓口|まどぐち]へ" kanaColor={INK} />
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: OD, lineHeight: 1.25, whiteSpace: "nowrap" }}>lewat loket pemda (kota/desa) tempat tinggal</div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

export const SPEC54: UnitSpec = {
  num: 54,
  part: 4,
  series: "[障害者福祉|しょうがいしゃふくし]④",
  seriesId: "Kesejahteraan Penyandang Disabilitas",
  stars: 3,
  dir: "v54",
  musicSec: 200,
  terms: [
    "shougaisha fukushi",
    "shougaisha techou",
    "shintai shougaisha techou",
    "Shintai shougaisha techou",
    "shintai shougaisha fukushihou",
    "ryouiku techou",
    "Ryouiku techou",
    "tsuuchi",
    "todoufuken",
    "ai no techou",
    "seishin shougaisha hoken fukushi techou",
    "Seishin shougaisha hoken fukushi techou",
    "seishin hoken fukushihou",
    "Seishin",
    "hattatsu shougai",
    "koushin",
    "madoguchi",
    "shichouson",
    "Takahashi-san",
  ],
  spelling: [
    [/^([Ss])hing-tai/, "$1hintai"],
    [/^fukushi-hou/, "fukushihou"],
    [/^([Ss])eishing/, "$1eishin"],
    [/^koushing/, "koushin"],
    [/^todoufukeng/, "todoufuken"],
    [/^shichousong/, "shichouson"],
  ],
  merge: [["dua puluh lima", "25"]],
  keep: [
    "shougaisha fukushi",
    "shougaisha techou",
    "shintai shougaisha techou",
    "Shintai shougaisha techou",
    "shintai shougaisha fukushihou",
    "ryouiku techou",
    "Ryouiku techou",
    "ai no techou",
    "seishin hoken fukushihou",
    "hattatsu shougai",
    "25 tahun",
  ],
  cover: {
    jp: "[障害者手帳|しょうがいしゃてちょう]は3[種類|しゅるい]。\n[法律|ほうりつ]に[基|もと]づかないのは\nどれ？",
    id: "Ada 3 jenis buku disabilitas. Mana yang tidak berdasar undang-undang?",
    icons: ["gavel", "question"],
  },
  hookCue: "Di",
  title: { cue: "Ini", jp: "[障害者手帳|しょうがいしゃてちょう]の[種類|しゅるい]", id: "Jenis Buku Disabilitas", icons: ["doc", "card", "question"], size: 76, beats: ["techou"] },
  scenes: [
    { id: "bridge", cue: "Setelah", spec: { kind: "custom", C: Bridge } },
    { id: "book1", cue: "Pertama", spec: { kind: "custom", C: Book1 }, enter: "slide" },
    { id: "book2", cue: "Kedua", spec: { kind: "custom", C: Book2 }, enter: "fade" },
    { id: "book3", cue: "Ketiga", spec: { kind: "custom", C: Book3 }, enter: "fade" },
    { id: "apply", cue: "Pengajuannya", spec: { kind: "custom", C: Apply }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Shintai", jp: "[身体|しんたい]：1〜6[級|きゅう]", id: "fisik: tingkat 1–6", size: 46 },
      { cue: "Ryouiku", jp: "[療育|りょういく]：[根拠|こんきょ]は[通知|つうち]（[法律|ほうりつ]ではない）", id: "intelektual: dasarnya surat pedoman, bukan UU", size: 40 },
      { cue: "Seishin", jp: "[精神|せいしん]：1〜3[級|きゅう]・2[年|ねん]で[更新|こうしん]", id: "mental: tingkat 1–3, diperbarui tiap 2 tahun", size: 44 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[高橋|たかはし]さん",
    lines: ["[高橋|たかはし]さん（25[歳|さい]）", "[発達障害|はったつしょうがい]と[診断|しんだん]された。", "[知的障害|ちてきしょうがい]はない。"],
    ask: "[申請|しんせい]できる[手帳|てちょう]は？",
    idLines: ["[高橋|たかはし]さん, 25 tahun, didiagnosis gangguan perkembangan. Kecerdasannya normal.", "Buku disabilitas mana yang bisa ia ajukan?"],
    askCue: "Buku",
    A: { jp: "[療育手帳|りょういくてちょう]", size: 52 },
    B: { jp: "[精神障害者保健福祉手帳|せいしんしょうがいしゃほけんふくしてちょう]", size: 46 },
    bEnd: "techou",
    size: 44,
  },
  ctaCue: "Simpan",
};

export const Video54 = makeUnitVideo(SPEC54);
export const calculateVideo54Metadata = makeMetadata(SPEC54);
