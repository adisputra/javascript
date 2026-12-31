import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Jp } from "../components/Furigana";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { INK, O, makeUnitVideo, useCue, useTone } from "../unit15/Unit15";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { CLAY_BG, CLAY_EMPH, CLAY_MUTED, RAISED_SM } from "../components/materi/look";
import { ClayAvatar, type ClayPersonProps } from "../components/materi/ClayPerson";
import { Col, Dim, L, SubHead, W, op, useLit, withRtMin } from "./kit";

// Video 97 · 国際生活機能分類 · ICF (★★, kuis B, jawaban di layar). DRAFT (cues from the script; check against
// vo.json). One chart from "Kita" to "Ingat": all chart cards dimmed from the start, lit when named; the example
// panel under the chart follows the narration. 藤原さん is the only person (white hair).

const FUJIWARA: ClayPersonProps = { role: "elder", sex: "m", hair: "side", hairColor: "#E4E0DA", shirt: "#C7B8A4", smile: 0.3 };

const useLatest = (cues: number[]) => {
  const frame = useCurrentFrame();
  let k = -1;
  cues.forEach((c, i) => {
    if (frame >= c - 4) k = i;
  });
  return k;
};

// ---------- scene 2b: ICIDH → ICF ----------
const Rekishi: React.FC = () => {
  const cue = useCue();
  const { od } = useTone();
  const tag = useLit(cue("2001"));
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="ICIDH → ICF" id="cara melihat yang berubah" />
      <Col top={410} gap={26}>
        <Dim at={cue()} icon="alert" jp="ICIDH：マイナス[面|めん]" id="dulu: terutama kekurangannya" size={48} style={{ padding: "44px 28px 46px" }} />
        <Dim at={cue("2001")} icon="bulb" jp="ICF：プラス[面|めん]も" id="sekarang: kemampuannya juga dilihat" size={48} hl style={{ padding: "44px 28px 46px" }} />
        <div style={{ textAlign: "center", fontSize: 44, fontWeight: 900, color: od, lineHeight: 1.6, ...op(tag) }}>
          <Jp text="2001[年|ねん]・WHO" kanaColor={od} />
        </div>
        <Dim at={cue("Kita")} icon="adult" jp="[例|れい]：[藤原|ふじわら]さん" id="satu contoh untuk seluruh video" size={50} style={{ padding: "54px 28px 56px" }} />
      </Col>
    </AbsoluteFill>
  );
};

// ---------- scenes 3–6: the ICF chart ----------
const Box: React.FC<{ at: number; on: boolean; icon: Icon15Kind; jp: string; id: string; left: number; top: number; width: number; height: number; size?: number }> = ({ at, on, icon, jp, id, left, top, width, height, size = 36 }) => {
  const { od } = useTone();
  const o = useLit(at);
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        borderRadius: 36,
        background: on ? CLAY_EMPH : CLAY_BG,
        boxShadow: RAISED_SM,
        outline: on ? `6px solid ${O}` : "none",
        outlineOffset: -6,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        gap: 2,
        ...op(o),
      }}
    >
      <div style={{ fontSize: size, fontWeight: 900, color: on ? O : INK, lineHeight: 1.5, whiteSpace: "pre-line" }}>
        <Jp text={jp} kanaColor={INK} />
      </div>
      <div style={{ fontSize: 25, fontWeight: 900, color: od, lineHeight: 1.15, paddingBottom: 10, whiteSpace: "pre-line" }}>{id}</div>
    </div>
  );
};

const ROW1 = 412;
const ROW2 = 592;
const ROW2_H = 240;
const BUS = ROW2 + ROW2_H + 40;
const ROW3 = BUS + 40;
const ROW3_H = 150;
const PANEL = ROW3 + ROW3_H + 30;
const PANEL_H = 236;
const CW = 236;
const GAP = (W - CW * 3) / 2;

type Ex = { icon: Icon15Kind; jp: string; id: string };

const Bagan: React.FC = () => {
  const cue = useCue();
  const { od } = useTone();
  const c = {
    shin: cue("Pertama"),
    katsu: cue("Kedua"),
    sanka: cue("Ketiga"),
    link: cue("Ketiganya"),
    env: cue("Kankyou"),
    envEx: cue(["Kankyou", "Contohnya"]),
    pers: cue("Kojin"),
    trap: cue("Jebakannya"),
    jadi: cue(["Jebakannya", "Jadi"]),
  };
  const stages: [number, Ex][] = [
    [cue(), { icon: "body", jp: "[脳卒中|のうそっちゅう]のあと", id: "pernah terkena stroke" }],
    [c.shin, { icon: "body", jp: "[左手|ひだりて]が[動|うご]きにくい・[記憶|きおく]は[良|よ]い", id: "tangan kiri lemah, ingatan baik" }],
    [c.katsu, { icon: "handSign", jp: "[片手|かたて]で[野菜|やさい]を[切|き]る", id: "memotong sayur dengan satu tangan" }],
    [c.sanka, { icon: "people", jp: "[料理|りょうり]クラブで[教|おし]える", id: "mengajar di klub memasak" }],
    [c.link, { icon: "bulb", jp: "3つは[影響|えいきょう]し[合|あ]う", id: "ketiganya saling memengaruhi" }],
    [c.env, { icon: "house", jp: "[物|もの]・[建物|たてもの]・[人|ひと]・[態度|たいど]・[制度|せいど]", id: "benda, bangunan, orang, sikap, aturan" }],
    [c.envEx, { icon: "house", jp: "[片手用|かたてよう]まな[板|いた]・[娘|むすめ]", id: "talenan satu tangan, anak perempuannya" }],
    [c.pers, { icon: "adult", jp: "78[歳|さい]・[元料理人|もとりょうりにん]・[話|はな]し[好|ず]き", id: "78 tahun, mantan koki, suka mengobrol" }],
    [c.trap, { icon: "family", jp: "[家族|かぞく]＝[環境因子|かんきょういんし]", id: "keluarga: faktor lingkungan,\nbukan faktor pribadi" }],
    [c.jadi, { icon: "house", jp: "[環境|かんきょう]を[変|か]えることも", id: "kadang yang diubah lingkungannya,\nbukan tubuhnya" }],
  ];
  const k = useLatest(stages.map((s) => s[0]));
  const ex = stages[Math.max(0, k)][1];
  const exAt = stages[Math.max(0, k)][0];
  const exIn = useLit(exAt);
  const focus = k <= 0 ? "health" : k === 1 ? "shin" : k === 2 ? "katsu" : k === 3 ? "sanka" : k === 4 ? "link" : k <= 6 || k >= 8 ? "env" : "pers";
  const linkOn = focus === "link";
  const mid = ROW2 + ROW2_H / 2;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SubHead jp="[藤原|ふじわら]さんで[見|み]る" id="melihat kehidupan [藤原|ふじわら]さん" />
      {/* connectors */}
      <svg width={1080} height={1100} style={{ position: "absolute", left: 0, top: 0 }}>
        {/* health condition <-> functions, functions <-> factors: two-way arrows */}
        <g stroke={CLAY_MUTED} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.6}>
          <path d={`M540 ${ROW1 + 112 + 10} L540 ${ROW2 - 10}`} />
          <path d={`M528 ${ROW1 + 112 + 22} L540 ${ROW1 + 112 + 10} L552 ${ROW1 + 112 + 22} M528 ${ROW2 - 22} L540 ${ROW2 - 10} L552 ${ROW2 - 22}`} />
          <path d={`M540 ${ROW2 + ROW2_H + 10} L540 ${BUS}`} />
          <path d={`M528 ${ROW2 + ROW2_H + 22} L540 ${ROW2 + ROW2_H + 10} L552 ${ROW2 + ROW2_H + 22}`} />
          <path d={`M${L + 140} ${BUS} L${L + W - 140} ${BUS}`} />
          {[L + 140, L + W - 140].map((x) => (
            <path key={x} d={`M${x} ${BUS} L${x} ${ROW3 - 10} M${x - 12} ${ROW3 - 22} L${x} ${ROW3 - 10} L${x + 12} ${ROW3 - 22}`} />
          ))}
        </g>
        {[0, 1].map((i) => {
          const x1 = L + CW * (i + 1) + GAP * i + 10;
          const x2 = x1 + GAP - 20;
          return (
            <g key={i} stroke={linkOn ? O : CLAY_MUTED} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={linkOn ? 1 : 0.5}>
              <path d={`M${x1} ${mid} L${x2} ${mid}`} />
              <path d={`M${x1 + 16} ${mid - 16} L${x1} ${mid} L${x1 + 16} ${mid + 16}`} />
              <path d={`M${x2 - 16} ${mid - 16} L${x2} ${mid} L${x2 - 16} ${mid + 16}`} />
            </g>
          );
        })}
      </svg>
      {/* row 1: health condition */}
      <div style={{ position: "absolute", left: L + 168, top: ROW1, width: W - 336, height: 112, borderRadius: 54, background: focus === "health" ? CLAY_EMPH : CLAY_BG, boxShadow: RAISED_SM, outline: focus === "health" ? `6px solid ${O}` : "none", outlineOffset: -6, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontSize: 32, fontWeight: 900, color: INK, lineHeight: 1.45 }}>
          <Jp text="[健康状態|けんこうじょうたい]：[脳卒中|のうそっちゅう]" kanaColor={INK} />
        </div>
        <div style={{ fontSize: 24, fontWeight: 900, color: od, lineHeight: 1.1, paddingBottom: 12 }}>kondisi kesehatan: stroke</div>
      </div>
      {/* row 2: three functions */}
      <Box at={c.shin} on={focus === "shin" || linkOn} icon="body" jp={"[心身機能|しんしんきのう]\n[身体構造|しんたいこうぞう]"} id={"fungsi dan\nsusunan tubuh"} left={L} top={ROW2} width={CW} height={ROW2_H} size={34} />
      <Box at={c.katsu} on={focus === "katsu" || linkOn} icon="handSign" jp="[活動|かつどう]" id={"kegiatan\nsehari-hari"} left={L + CW + GAP} top={ROW2} width={CW} height={ROW2_H} size={40} />
      <Box at={c.sanka} on={focus === "sanka" || linkOn} icon="people" jp="[参加|さんか]" id={"peran dan\nketerlibatan"} left={L + (CW + GAP) * 2} top={ROW2} width={CW} height={ROW2_H} size={40} />
      {/* row 3: two factors */}
      <Box at={c.env} on={focus === "env"} icon="house" jp="[環境因子|かんきょういんし]" id="faktor lingkungan" left={L} top={ROW3} width={(W - 40) / 2} height={ROW3_H} size={38} />
      <Box at={c.pers} on={focus === "pers"} icon="adult" jp="[個人因子|こじんいんし]" id="faktor pribadi" left={L + (W + 40) / 2} top={ROW3} width={(W - 40) / 2} height={ROW3_H} size={38} />
      {/* example panel */}
      <div style={{ position: "absolute", left: L, top: PANEL, width: W, height: PANEL_H, borderRadius: 40, background: CLAY_EMPH, boxShadow: RAISED_SM, outline: k === 8 ? `6px solid ${O}` : "none", outlineOffset: -6, display: "flex", alignItems: "center", gap: 22, padding: "0 28px", boxSizing: "border-box" }}>
        {k === 8 ? (
          <div style={{ width: 136, height: 136, borderRadius: 68, background: CLAY_BG, boxShadow: RAISED_SM, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Icon15 kind="family" size={96} bare />
          </div>
        ) : (
          <ClayAvatar person={FUJIWARA} size={136} />
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 4, opacity: 0.35 + 0.65 * ((exIn - 0.32) / 0.68) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {k === 8 ? (
              <div style={{ fontSize: 30, fontWeight: 900, color: "#FFFFFF", background: O, borderRadius: 22, padding: "0 18px 4px", lineHeight: 1.6 }}>
                <Jp text="[注意|ちゅうい]" kanaColor="#FFFFFF" />
              </div>
            ) : (
              <div style={{ fontSize: 28, fontWeight: 900, color: od, lineHeight: 1.6 }}>
                <Jp text={k <= 0 ? "[藤原|ふじわら]さん" : k === 4 || k === 9 ? "ポイント" : k === 5 ? "[種類|しゅるい]" : "[例|れい]"} kanaColor={od} />
              </div>
            )}
            {k === 5 && <div style={{ fontSize: 26, fontWeight: 900, color: od }}>jenisnya</div>}
          </div>
          <div style={{ fontSize: 38, fontWeight: 900, color: INK, lineHeight: 1.5 }}>
            <Jp text={ex.jp} kanaColor={INK} />
          </div>
          <div style={{ fontSize: 27, fontWeight: 900, color: od, lineHeight: 1.2, paddingBottom: 6, whiteSpace: "pre-line" }}>{ex.id}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SPEC97: UnitSpec = {
  num: 97,
  part: 1,
  series: "ICF",
  seriesId: "Melihat Kehidupan Secara Utuh",
  stars: 2,
  dir: "v97",
  musicSec: 200,
  look: "clay",
  terms: ["ICF", "WHO", "shinshin", "kinou", "shintai", "kouzou", "katsudou", "sanka", "kankyou", "inshi", "kojin", "Fujiwara-san"],
  spelling: [
    [/^shinshing/, "shinshin"],
    [/^kojing/, "kojin"],
    [/^Kojing/, "Kojin"],
  ],
  merge: [
    ["ai shii efu", "ICF"],
    ["we ha o", "WHO"],
    ["dua ribu satu", "2001"],
    ["tujuh puluh delapan tahun", "78 tahun"],
  ],
  keep: ["shinshin kinou", "shintai kouzou", "kankyou inshi", "Kankyou inshi", "kojin inshi", "Kojin inshi", "78 tahun", "Fujiwara-san"],
  cover: { jp: "「[左手|ひだりて]が[動|うご]きにくい[人|ひと]」\n…それだけ？", size: 64, id: "“Orang yang tangan kirinya lemah.”\nHanya itu?", icons: ["question"] },
  hookCue: "pernah",
  title: { cue: "Temanya", jp: "ICF [国際生活機能分類|こくさいせいかつきのうぶんるい]", id: "Melihat kehidupan secara utuh", icons: ["bulb"], size: 52, cardLead: 30 },
  scenes: [
    { id: "rekishi", cue: "Dulu", spec: { kind: "custom", C: Rekishi }, enter: "slide" },
    { id: "bagan", cue: ["Kita", "Kehidupan"], spec: { kind: "custom", C: Bagan }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    numbersFirst: true,
    rows: [
      { cue: "Tubuh", jp: "[心身機能|しんしんきのう]・[活動|かつどう]・[参加|さんか]", id: "tubuh, kegiatan, partisipasi", size: 44 },
      { cue: ["Tubuh", "Di"], jp: "[環境因子|かんきょういんし]：[自分|じぶん]の[外|そと]", id: "di luar diri: lingkungan", size: 46 },
      { cue: "Ciri", jp: "[個人因子|こじんいんし]：その[人|ひと]らしさ", id: "ciri dirinya: pribadi", size: 46, lead: 20 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    person: FUJIWARA,
    who: "[藤原|ふじわら]さん",
    lines: ["[藤原|ふじわら]さんはクラブへ[行|い]くのが[大変|たいへん]でした。", "[今|いま]は[市|し]の[無料|むりょう]バスで、また[通|かよ]っています。"],
    ask: "この[無料|むりょう]バスはどれですか。",
    idLines: ["Dulu [藤原|ふじわら]さん sulit pergi ke klub.", "Sekarang ada bus gratis dari kota,", "dan beliau bisa datang lagi.", "Bus gratis itu termasuk apa?"],
    askCue: "Bus",
    A: { jp: "[参加|さんか]。また[通|かよ]えるようになったから", id: "partisipasi,\nkarena beliau datang lagi", size: 34 },
    B: { jp: "[環境因子|かんきょういんし]。[市|し]が[用意|ようい]したものだから", id: "faktor lingkungan,\nkarena disediakan kota", size: 34 },
    bEnd: ["B", "kota"],
    size: 34,
    answer: { letter: "B", why: "バス＝[環境因子|かんきょういんし]／[通|かよ]う＝[参加|さんか]", whyId: "Bus: lingkungan.\nDatang ke klub: partisipasi" },
  },
  ctaCue: "Simpan",
  closing: "site",
};

export const Video97 = withRtMin(makeUnitVideo(SPEC97));
export const calculateVideo97Metadata = makeMetadata(SPEC97);
