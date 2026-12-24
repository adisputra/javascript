import { Composition, Still } from "remotion";
import "./theme";
import { Klip1, KLIP1_DURATION, FPS } from "./Klip1";
import { Video32 } from "./video32/Video32";
import { VIDEO32_DURATION, FPS as VIDEO32_FPS } from "./video32/script";
import { Video33 } from "./video33/Video33";
import { FPS as VIDEO33_FPS, calculateVideo33Metadata } from "./video33/timeline";
import { Video34 } from "./video34/Video34";
import { FPS as VIDEO34_FPS, calculateVideo34Metadata } from "./video34/timeline";
import { Video35 } from "./video35/Video35";
import { FPS as VIDEO35_FPS, calculateVideo35Metadata } from "./video35/timeline";
import { Video36 } from "./video36/Video36";
import { FPS as VIDEO36_FPS, calculateVideo36Metadata } from "./video36/timeline";
import { Video37 } from "./video37/Video37";
import { FPS as VIDEO37_FPS, calculateVideo37Metadata } from "./video37/timeline";
import { Video38 } from "./video38/Video38";
import { FPS as VIDEO38_FPS, calculateVideo38Metadata } from "./video38/timeline";
import { Video39 } from "./video39/Video39";
import { FPS as VIDEO39_FPS, calculateVideo39Metadata } from "./video39/timeline";
import { Video40 } from "./video40/Video40";
import { FPS as VIDEO40_FPS, calculateVideo40Metadata } from "./video40/timeline";
import { Video41 } from "./video41/Video41";
import { FPS as VIDEO41_FPS, calculateVideo41Metadata } from "./video41/timeline";
import { Video42 } from "./video42/Video42";
import { FPS as VIDEO42_FPS, calculateVideo42Metadata } from "./video42/timeline";
import { Video43 } from "./video43/Video43";
import { FPS as VIDEO43_FPS, calculateVideo43Metadata } from "./video43/timeline";
import { Video44 } from "./video44/Video44";
import { FPS as VIDEO44_FPS, calculateVideo44Metadata } from "./video44/timeline";
import { Video45 } from "./video45/Video45";
import { UNIT15 } from "./unit15";
import { UNIT14 } from "./unit14";
import { PENUTUP_SEC, PenutupSitus, PilPilihAB } from "./penutup/Penutup";
import { FPS as UNIT15_FPS } from "./unit15/engine";
import { FPS as VIDEO45_FPS, calculateVideo45Metadata } from "./video45/timeline";
import { Hari02 } from "./hari02/Hari02";
import { FPS as HARI02_FPS, calculateHari02Metadata } from "./hari02/timeline";
import { Hari03 } from "./hari03/Hari03";
import { FPS as HARI03_FPS, calculateHari03Metadata } from "./hari03/timeline";
import { Hari04 } from "./hari04/Hari04";
import { FPS as HARI04_FPS, calculateHari04Metadata } from "./hari04/timeline";
import { Hari05 } from "./hari05/Hari05";
import { FPS as HARI05_FPS, calculateHari05Metadata } from "./hari05/timeline";
import { Hari06 } from "./hari06/Hari06";
import { FPS as HARI06_FPS, calculateHari06Metadata } from "./hari06/timeline";
import { Hari07 } from "./hari07/Hari07";
import { FPS as HARI07_FPS, calculateHari07Metadata } from "./hari07/timeline";
import { Hari08 } from "./hari08/Hari08";
import { FPS as HARI08_FPS, calculateHari08Metadata } from "./hari08/timeline";
import { Hari31 } from "./hari31/Hari31";
import { FPS as HARI31_FPS, calculateHari31Metadata } from "./hari31/timeline";
import { Hari32 } from "./hari32/Hari32";
import { FPS as HARI32_FPS, calculateHari32Metadata } from "./hari32/timeline";
import { Sampul } from "./sampul/Sampul";
import { Dok01Sample } from "./dokumenter01/Dok01Sample";
import { FPS as DOK01_FPS, calculateDok01Metadata } from "./dokumenter01/timeline";
import { Dok01Full } from "./dokumenter01/Dok01Full";
import { FPS as DOK01_FULL_FPS, calculateDok01FullMetadata } from "./dokumenter01/timelineFull";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Klip1-Goen"
      component={Klip1}
      durationInFrames={KLIP1_DURATION}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Video32-EnjoKankei"
      component={Video32}
      durationInFrames={VIDEO32_DURATION}
      fps={VIDEO32_FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Video33-HiyariHatto"
      component={Video33}
      // Real duration comes from public/v33/vo.json (see calculateVideo33Metadata).
      durationInFrames={VIDEO33_FPS * 120}
      fps={VIDEO33_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [] }}
      calculateMetadata={calculateVideo33Metadata}
    />
    <Composition
      id="Video34-StressCoping"
      component={Video34}
      // Real duration comes from public/v34/vo.json (see calculateVideo34Metadata).
      durationInFrames={VIDEO34_FPS * 150}
      fps={VIDEO34_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [] }}
      calculateMetadata={calculateVideo34Metadata}
    />
    <Composition
      id="Video35-SaigaiTaisaku"
      component={Video35}
      // Real duration comes from public/v35/vo.json (see calculateVideo35Metadata).
      durationInFrames={VIDEO35_FPS * 140}
      fps={VIDEO35_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [] }}
      calculateMetadata={calculateVideo35Metadata}
    />
    <Composition
      id="Video36-ShitsumonKeichou"
      component={Video36}
      // Real duration comes from public/v36/vo.json (see calculateVideo36Metadata).
      durationInFrames={VIDEO36_FPS * 160}
      fps={VIDEO36_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [] }}
      calculateMetadata={calculateVideo36Metadata}
    />
    <Composition
      id="Video37-JohariAssertive"
      component={Video37}
      // Real duration comes from public/v37/vo.json (see calculateVideo37Metadata).
      durationInFrames={VIDEO37_FPS * 150}
      fps={VIDEO37_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [] }}
      calculateMetadata={calculateVideo37Metadata}
    />
    <Composition
      id="Video38-HoneKinniku"
      component={Video38}
      // Real duration comes from public/v38/vo.json (see calculateVideo38Metadata).
      durationInFrames={VIDEO38_FPS * 165}
      fps={VIDEO38_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [] }}
      calculateMetadata={calculateVideo38Metadata}
    />
    <Composition
      id="Video39-KansetsuUgoki"
      component={Video39}
      // Real duration comes from public/v39/vo.json (see calculateVideo39Metadata).
      durationInFrames={VIDEO39_FPS * 157}
      fps={VIDEO39_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [] }}
      calculateMetadata={calculateVideo39Metadata}
    />
    <Composition
      id="Video40-ShinzouJunkan"
      component={Video40}
      // Real duration comes from public/v40/vo.json (see calculateVideo40Metadata).
      durationInFrames={VIDEO40_FPS * 154}
      fps={VIDEO40_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [] }}
      calculateMetadata={calculateVideo40Metadata}
    />
    <Composition
      id="Video41-Kokyuuki"
      component={Video41}
      // Real duration comes from public/v41/vo.json (see calculateVideo41Metadata).
      durationInFrames={VIDEO41_FPS * 162}
      fps={VIDEO41_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [] }}
      calculateMetadata={calculateVideo41Metadata}
    />
    <Composition
      id="Video42-ShoukaKyuushuu"
      component={Video42}
      // Real duration comes from public/v42/vo.json (see calculateVideo42Metadata).
      durationInFrames={VIDEO42_FPS * 161}
      fps={VIDEO42_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [] }}
      calculateMetadata={calculateVideo42Metadata}
    />
    <Composition
      id="Video43-JinzouHaisetsu"
      component={Video43}
      // Real duration comes from public/v43/vo.json (see calculateVideo43Metadata).
      durationInFrames={VIDEO43_FPS * 143}
      fps={VIDEO43_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [] }}
      calculateMetadata={calculateVideo43Metadata}
    />
    <Composition
      id="Video44-NouShinkei"
      component={Video44}
      // Real duration comes from public/v44/vo.json (see calculateVideo44Metadata).
      durationInFrames={VIDEO44_FPS * 159}
      fps={VIDEO44_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [] }}
      calculateMetadata={calculateVideo44Metadata}
    />
    <Composition
      id="Video45-KankakukiHifu"
      component={Video45}
      // Real duration comes from public/v45/vo.json (see calculateVideo45Metadata).
      durationInFrames={VIDEO45_FPS * 157}
      fps={VIDEO45_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [] }}
      calculateMetadata={calculateVideo45Metadata}
    />
    {[...UNIT15, ...UNIT14].map((u) => (
      <Composition
        key={u.id}
        id={u.id}
        component={u.component}
        // Real duration comes from public/vNN/vo.json (see unit15/engine.ts makeMetadata).
        durationInFrames={UNIT15_FPS * 160}
        fps={UNIT15_FPS}
        width={1080}
        height={1920}
        defaultProps={{ captions: [], pages: [] }}
        calculateMetadata={u.calculateMetadata}
      />
    ))}
    <Composition
      id="Hari02-IzinMasukKamar"
      component={Hari02}
      // Real duration comes from public/h02/vo.json (see calculateHari02Metadata).
      durationInFrames={HARI02_FPS * 105}
      fps={HARI02_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [], marks: { knock: 0, count: 0 } }}
      calculateMetadata={calculateHari02Metadata}
    />
    <Composition
      id="Hari03-TehAtauAir"
      component={Hari03}
      // Real duration comes from public/h03/vo.json (see calculateHari03Metadata).
      durationInFrames={HARI03_FPS * 115}
      fps={HARI03_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [], marks: { wait: 0, count: 0 } }}
      calculateMetadata={calculateHari03Metadata}
    />
    <Composition
      id="Hari04-KondisiPagi"
      component={Hari04}
      // Real duration comes from public/h04/vo.json (see calculateHari04Metadata).
      durationInFrames={HARI04_FPS * 115}
      fps={HARI04_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [], marks: { wait: 0, wait2: 0, count: 0 } }}
      calculateMetadata={calculateHari04Metadata}
    />
    <Composition
      id="Hari05-AjakKeToilet"
      component={Hari05}
      // Real duration comes from public/h05/vo.json (see calculateHari05Metadata).
      durationInFrames={HARI05_FPS * 115}
      fps={HARI05_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [], marks: { wait: 0, wait2: 0, count: 0 } }}
      calculateMetadata={calculateHari05Metadata}
    />
    <Composition
      id="Hari06-KeluargaDatang"
      component={Hari06}
      // Real duration comes from public/h06/vo.json (see calculateHari06Metadata).
      durationInFrames={HARI06_FPS * 116}
      fps={HARI06_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [], marks: { wait: 0, count: 0 } }}
      calculateMetadata={calculateHari06Metadata}
    />
    <Composition
      id="Hari07-TawarkanBantuanMakan"
      component={Hari07}
      // Real duration comes from public/h07/vo.json (see calculateHari07Metadata).
      durationInFrames={HARI07_FPS * 137}
      fps={HARI07_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [], marks: { wait: 0, count: 0 } }}
      calculateMetadata={calculateHari07Metadata}
    />
    <Composition
      id="Hari08-AjakMandi"
      component={Hari08}
      // Real duration comes from public/h08/vo.json (see calculateHari08Metadata).
      durationInFrames={HARI08_FPS * 118}
      fps={HARI08_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [], marks: { wait: 0, count: 0 } }}
      calculateMetadata={calculateHari08Metadata}
    />
    <Composition
      id="Hari31-MintaTunggu"
      component={Hari31}
      // Real duration comes from public/h31/vo.json (see calculateHari31Metadata).
      durationInFrames={HARI31_FPS * 118}
      fps={HARI31_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [], marks: { wait: 0, nod: 0, count: 0 } }}
      calculateMetadata={calculateHari31Metadata}
    />
    <Composition
      id="Hari32-TanyaUlang"
      component={Hari32}
      // Real duration comes from public/h32/vo.json (see calculateHari32Metadata).
      durationInFrames={HARI32_FPS * 118}
      fps={HARI32_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [], marks: { count: 0 } }}
      calculateMetadata={calculateHari32Metadata}
    />
    <Composition
      id="Dok01-Sample"
      component={Dok01Sample}
      // Real duration comes from public/dok01/vo.json (see calculateDok01Metadata).
      durationInFrames={DOK01_FPS * 33}
      fps={DOK01_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [] }}
      calculateMetadata={calculateDok01Metadata}
    />
    <Composition
      id="Dok01-Full"
      component={Dok01Full}
      // Real duration comes from public/dok01/vo_full.json (see calculateDok01FullMetadata).
      durationInFrames={DOK01_FULL_FPS * 205}
      fps={DOK01_FULL_FPS}
      width={1080}
      height={1920}
      defaultProps={{ captions: [], pages: [] }}
      calculateMetadata={calculateDok01FullMetadata}
    />
    {/* Closing card without CTA (logo + site), for re-closing videos rendered outside this repo */}
    <Composition id="Penutup-Situs" component={PenutupSitus} durationInFrames={Math.round(PENUTUP_SEC * 30)} fps={30} width={1080} height={1920} defaultProps={{ bg: "#FFF7EF" }} />
    <Still id="Pil-PilihAB" component={PilPilihAB} width={1080} height={1920} defaultProps={{ x: 160, y: 1470, w: 760, h: 120, bg: "#FEC225", ink: "#16151A" }} />
    {/* TikTok cover for VideoKit videos 15–32: --props='{"no":16}' */}
    <Still id="Sampul" component={Sampul} width={1080} height={1920} defaultProps={{ no: 15 }} />
  </>
);
