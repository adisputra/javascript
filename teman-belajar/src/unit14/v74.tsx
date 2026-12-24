import React from "react";
import { AbsoluteFill } from "remotion";
import { Card, NumBadge, SAFE, SAFE_WIDTH } from "../components/materi/ui";
import { OrganImg, OrganLabel } from "../components/materi/OrganImg";
import { popIn, rise, useSpringAt } from "../components/materi/motion";
import { FONT } from "../theme";
import type { UnitSpec } from "../unit15/engine";
import { makeMetadata } from "../unit15/engine";
import { Icon15, type Icon15Kind } from "../unit15/Icons15";
import { Head, O, OD, TextPair, makeUnitVideo, useCue } from "../unit15/Unit15";

// Video 74 · 加齢による変化① · 感覚・運動の変化 (★★★, kuis B). Unit 15 engine (registered with Unit 14 videos).
// Organ images in natural colours (Servier Medical Art, CC BY-SA 3.0; credit on the closing card): eye.png (with the
// lens highlight overlay for 白内障), ear.png, skin.png. Everything else = flat icons. Elderly people are not drawn
// bent or weak (icons only). No red in this video. Quiz: no ✓/✕, no highlight.
// Subtitle: Nishimura-sang → Nishimura-san (automatic).

const L = SAFE.left;
const W = SAFE_WIDTH;

/** Card: number badge / icon + JP + ID. */
const PCard: React.FC<{ t: number; n?: number; icon?: Icon15Kind; jp: string; id: string; size?: number; hl?: boolean }> = ({ t, n, icon, jp, id, size = 42, hl }) => (
  <Card accent={O} style={{ ...rise(t, 0, 40), display: "flex", alignItems: "center", gap: 18, padding: "8px 22px 10px", background: hl ? "#FFF0E6" : undefined }}>
    {n !== undefined && <NumBadge n={n} size={58} bg={n % 2 ? O : OD} />}
    {icon && <Icon15 kind={icon} size={76} />}
    <div style={{ flex: 1 }}>
      <TextPair jp={jp} id={id} size={size} idSize={28} />
    </div>
  </Card>
);

/** One spoken item: appears on its cue. */
const At: React.FC<{ at: number; n?: number; icon?: Icon15Kind; jp: string; id: string; size?: number; hl?: boolean }> = ({ at, ...p }) => {
  const t = useSpringAt(at - 4, 14);
  return <PCard t={t} {...p} />;
};

const Scene: React.FC<{ jp: string; id: string; gap?: number; children: React.ReactNode }> = ({ jp, id, gap = 16, children }) => (
  <AbsoluteFill style={{ fontFamily: FONT }}>
    <Head head={{ jp, id }} />
    <div style={{ position: "absolute", top: 404, left: L, width: W, display: "flex", flexDirection: "column", gap }}>{children}</div>
  </AbsoluteFill>
);

// ---------- scenes ----------
/** Organ picture centred in the content column (natural colours). */
const Organ: React.FC<{ t: number; children: React.ReactNode; h: number }> = ({ t, children, h }) => (
  <div style={{ display: "flex", justifyContent: "center", height: h, ...popIn(t, 0.9) }}>{children}</div>
);

/** Scene 3: individual differences. */
const Kojin: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[個人差|こじんさ]が[大|おお]きい" id="perbedaan antar orang besar" gap={22}>
      <div style={{ display: "flex", justifyContent: "center", ...popIn(a, 0.7) }}>
        <Icon15 kind="people" size={190} />
      </div>
      <PCard t={a} icon="people" jp="[変化|へんか]は[人|ひと]によって[違|ちが]う" id="perubahannya berbeda pada setiap orang" size={46} />
      <At at={cue("kenali")} icon="magnifier" jp={"[年齢|ねんれい]だけで[決|き]めつけない"} id="kenali orangnya, jangan menebak dari umur saja" size={44} hl />
    </Scene>
  );
};

/** Scene 4a/4b: ① vision — presbyopia. */
const Eye1: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="① [視覚|しかく]" id="penglihatan" gap={22}>
      <Organ t={a} h={410}>
        <OrganImg name="eye" width={500}>{() => null}</OrganImg>
      </Organ>
      <At at={cue("tulisan")} icon="doc" jp={"[老視|ろうし]＝[近|ちか]くが[見|み]えにくい\n→ [大|おお]きい[文字|もじ]で"} id="sulit melihat dekat → tawarkan huruf besar" size={44} hl />
    </Scene>
  );
};

/** Scene 4c: dark adaptation. */
const Dark: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="[暗順応|あんじゅんのう]" id="mata menyesuaikan diri dengan gelap" gap={22}>
      <div style={{ display: "flex", justifyContent: "center", ...popIn(a, 0.7) }}>
        <Icon15 kind="moon" size={170} />
      </div>
      <PCard t={a} icon="moon" jp="[暗順応|あんじゅんのう]が[遅|おそ]くなる" id="mata lebih lambat terbiasa dengan gelap" size={46} />
      <At at={cue("dulu")} icon="lamp" jp={"[先|さき]に[照明|しょうめい]をつける・\n[急|いそ]がせない"} id="nyalakan lampu dulu, jangan terburu-buru" size={46} hl />
    </Scene>
  );
};

/** Scene 4d: cataract — lens highlighted (not recoloured), other parts dimmed by the overlay. */
const Cataract: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const b = useSpringAt(cue("lensa") - 4, 14);
  const c = useSpringAt(cue("silau") - 4, 14);
  return (
    <Scene jp="[白内障|はくないしょう]" id="lensa mata keruh" gap={22}>
      <Organ t={a} h={410}>
        <OrganImg name="eye" width={500} hl={{ lens: b }}>
          {(p) => <OrganLabel jp="[水晶体|すいしょうたい]" at={p(200, 350)} to={p(92, 235)} on={b > 0.5} show={b} size={34} />}
        </OrganImg>
      </Organ>
      <PCard t={b} jp="[水晶体|すいしょうたい]がにごる" id="lensa mata keruh" size={46} />
      <PCard t={c} icon="sun" jp="[光|ひかり]がまぶしく[感|かん]じる" id="cahaya bisa terasa silau" size={46} hl />
    </Scene>
  );
};

/** Scene 5: ② hearing. */
const Ear: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const b = useSpringAt(cue("Nada") - 4, 14);
  return (
    <Scene jp="② [聴覚|ちょうかく]" id="pendengaran" gap={22}>
      <Organ t={a} h={360}>
        <OrganImg name="ear" width={525} crop={[0, 140, 1256, 860]}>{() => null}</OrganImg>
      </Organ>
      <PCard t={b} jp={"[高|たか]い[音|おと]が[聞|き]こえにくい"} id="nada tinggi sulit didengar" size={46} />
      <At at={cue("Bicaralah")} icon="consult" jp={"[正面|しょうめん]から・[低|ひく]めの[声|こえ]で・\nはっきり・ゆっくり"} id="dari depan, suara agak rendah, jelas, perlahan" size={44} hl />
    </Scene>
  );
};

/** Scene 6: ③ skin sense & thirst (continues into Bagian 2: drink regularly). */
const Skin: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  const b = useSpringAt(cue("Panas") - 4, 14);
  return (
    <Scene jp="③ [皮膚感覚|ひふかんかく]・[口渇感|こうかつかん]" id="rasa di kulit & rasa haus" gap={12}>
      <Organ t={a} h={150}>
        <OrganImg name="skin" width={154}>{() => null}</OrganImg>
      </Organ>
      <PCard t={b} icon="question" jp={"[熱|あつ]さ・[冷|つめ]たさ・のどの[渇|かわ]きを\n[感|かん]じにくい"} id="panas, dingin, dan haus kurang terasa" size={42} />
      <At at={cue("cek")} icon="magnifier" jp={"[使|つか]う[前|まえ]に[自分|じぶん]の[手|て]で\n[湯温|ゆおん]を[確|たし]かめる"} id="cek suhu air dengan tangan sendiri sebelum dipakai" size={42} hl />
      <At at={cue("Tawarkan")} icon="calendar" jp="こまめに[水分|すいぶん]をすすめる" id="tawarkan minum secara berkala" size={42} hl />
      <Note at={cue("Tawarkan")} />
    </Scene>
  );
};

/** Small note under the drink card (fluid restriction; not spoken). */
const Note: React.FC<{ at: number }> = ({ at }) => {
  const t = useSpringAt(at + 10, 14);
  return (
    <div style={{ ...rise(t, 0, 20), textAlign: "center", marginTop: -4 }}>
      <TextPair jp={"[水分制限|すいぶんせいげん]がある[人|ひと]は\n[医療職|いりょうしょく]の[指示|しじ]に[従|したが]う"} id="bila minum dibatasi, ikuti petunjuk tenaga medis" size={38} idSize={26} align="center" />
    </div>
  );
};
/** Scene 7a–7c: ④ movement. */
const Move: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="④ [運動機能|うんどうきのう]" id="gerak tubuh" gap={22}>
      <div style={{ display: "flex", justifyContent: "center", ...popIn(a, 0.7) }}>
        <Icon15 kind="body" size={170} />
      </div>
      <At at={cue("Massa")} icon="body" jp={"[筋肉量|きんにくりょう]が[減|へ]る\n（[特|とく]に[下肢|かし]）"} id="massa otot berkurang, terutama kaki" size={46} />
      <At at={cue("Keseimbangan")} icon="scale" jp="バランス[能力|のうりょく]が[低下|ていか]する" id="keseimbangan menurun" size={46} hl />
    </Scene>
  );
};

/** Scene 7d–7f: sarcopenia, falls. */
const Fall: React.FC = () => {
  const cue = useCue();
  const a = useSpringAt(cue() + 2, 14);
  return (
    <Scene jp="サルコペニア" id="sarkopenia" gap={20}>
      <PCard t={a} icon="body" jp={"[筋肉量|きんにくりょう]が[減|へ]り、\n[筋力|きんりょく]や[体|からだ]の[動|うご]きも[低下|ていか]"} id="otot berkurang, tenaga atau gerak ikut menurun" size={44} />
      <At at={cue("Tersandung")} icon="barrier" jp="つまずき → [転倒|てんとう]" id="tersandung → jatuh" size={48} />
      <At at={cue("Rapikan")} icon="walkPair" jp={"[通路|つうろ]を[片|かた]づける・\n[本人|ほんにん]のペースで"} id="rapikan jalan, ikuti langkah beliau" size={46} hl />
    </Scene>
  );
};

export const SPEC74: UnitSpec = {
  num: 74,
  part: 1,
  series: "[加齢|かれい]による[変化|へんか]①",
  seriesId: "Perubahan karena Usia",
  stars: 3,
  dir: "v74",
  musicSec: 200,
  terms: ["karei", "ni", "yoru", "shintai", "kinou", "no", "henka", "Roushi", "roushi", "Anjunnou", "anjunnou", "hakunaishou", "sarukopenia", "tentou", "Nishimura-san"],
  spelling: [],
  keep: ["Nishimura-san", "karei ni yoru", "shintai kinou", "no henka,", "Teman Belajar"],
  cover: {
    jp: "お[湯|ゆ]が[熱|あつ]すぎるのに、\n[気|き]づきにくい。\nなぜ？",
    id: "Airnya terlalu panas, tetapi sulit disadari. Kenapa?",
    icons: ["question"],
  },
  hookCue: "Airnya",
  title: { cue: "karei", jp: "[加齢|かれい]による[身体機能|しんたいきのう]の[変化|へんか]①\n[感覚|かんかく]・[運動|うんどう]", id: "Perubahan Tubuh karena Usia: Indra & Gerak", icons: ["people", "body"], size: 52, beats: ["karei"] },
  scenes: [
    { id: "kojin", cue: "berbeda", spec: { kind: "custom", C: Kojin } },
    { id: "eye1", cue: "Pertama", spec: { kind: "custom", C: Eye1 }, enter: "slide" },
    { id: "dark", cue: "Anjunnou", spec: { kind: "custom", C: Dark }, enter: "slide" },
    { id: "cataract", cue: "hakunaishou", spec: { kind: "custom", C: Cataract }, enter: "slide" },
    { id: "ear", cue: "Kedua", spec: { kind: "custom", C: Ear }, enter: "slide" },
    { id: "skin", cue: "Ketiga", spec: { kind: "custom", C: Skin }, enter: "slide" },
    { id: "move", cue: "Keempat", spec: { kind: "custom", C: Move }, enter: "slide" },
    { id: "fall", cue: "Bila", spec: { kind: "custom", C: Fall }, enter: "slide" },
  ],
  recap: {
    cue: "Ingat",
    rows: [
      { cue: "Roushi", jp: "[老視|ろうし]→[近|ちか]くが[見|み]えにくい", id: "sulit melihat dekat", size: 40 },
      { cue: "Telinga", jp: "[聴覚|ちょうかく]→[高|たか]い[音|おと]が[聞|き]こえにくい", id: "sulit mendengar nada tinggi", size: 40 },
      { cue: "Kulit", jp: "[皮膚|ひふ]→[熱|あつ]さ・[冷|つめ]たさを[感|かん]じにくい", id: "kurang peka panas & dingin", size: 38 },
      { cue: "Kaki", jp: "[下肢|かし]→[筋肉量|きんにくりょう]が[減|へ]る", id: "otot kaki berkurang", size: 40 },
    ],
  },
  quiz: {
    cue: "Sekarang",
    avatar: "adult",
    who: "[西村|にしむら]さん",
    lines: [
      "[夜|よる]、[西村|にしむら]さんは[入居者|にゅうきょしゃ]さんと",
      "トイレへ[行|い]きます。",
      "[部屋|へや]は[明|あか]るく、[廊下|ろうか]は[暗|くら]いです。",
      "[急|いそ]いでいません。",
    ],
    ask: "どうしますか？",
    idLines: ["Malam hari, kamar terang dan lorong gelap. Penghuni tidak terburu-buru.", "Apa yang dilakukan [西村|にしむら]さん?"],
    askCue: "Apa",
    A: { jp: "ほかの[人|ひと]を[起|お]こさないよう[廊下|ろうか]は\n[暗|くら]いままにし、すぐに[手|て]を[引|ひ]いて[歩|ある]く", id: "lorong tetap gelap agar yang lain tidak terbangun, langsung menggandeng beliau", size: 34 },
    B: { jp: "[廊下|ろうか]の[電気|でんき]をつけ、\n[目|め]が[慣|な]れてから[一緒|いっしょ]に[歩|ある]く", id: "menyalakan lampu lorong, berjalan setelah mata beliau terbiasa", size: 36 },
    bEnd: "terbiasa",
    pillDelay: 15,
    size: 38,
  },
  ctaCue: "Simpan",
  closing: "site",
  credit: "Ilustrasi organ: Servier Medical Art, CC BY-SA 3.0",
};

export const Video74 = makeUnitVideo(SPEC74);
export const calculateVideo74Metadata = makeMetadata(SPEC74);
