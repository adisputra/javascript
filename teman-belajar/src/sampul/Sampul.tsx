import React, { useEffect, useState } from "react";
import { AbsoluteFill, Img, continueRender, delayRender, staticFile } from "remotion";
import { BRAND, FONT } from "../theme";
import { Jp, jpPlain } from "../components/Furigana";
import { StarPill } from "../components/materi/Header";
import { MateriBg, Tag } from "../components/materi/ui";
import { CIRCLED, SAMPUL, sampulFor } from "./data";

// TikTok cover (Still, 1080×1920) for videos 15–32. Same look as the frame-0 covers of
// video 33–38. The TikTok profile grid crops 9:16 to about 3:4 (top and bottom cut) and
// shows the view count at the bottom, so number + title sit in the middle band
// (y ≈ 380–1450) and nothing important goes below y = 1570 or within 120 px of the right edge.

export type SampulProps = { no: number };

const O = BRAND.orange;
const OD = BRAND.orangeDeep;
const LEFT = 72;
const WIDTH = 1080 - LEFT - 120; // 888

// Load exactly the glyphs of every cover (Noto Sans JP is split by unicode range).
const SAMPUL_TEXT =
  SAMPUL.map((s) => [s.series, s.title, s.sub ?? "", s.id, CIRCLED[s.part], `#${s.no} Bagian ${s.part}`].map(jpPlain).join("")).join("") + "★";

const useSampulFonts = () => {
  const [handle] = useState(() => delayRender("Loading cover glyphs"));
  useEffect(() => {
    Promise.all(["700", "900"].map((w) => document.fonts.load(`${w} 64px "Noto Sans JP"`, SAMPUL_TEXT)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle))
      .catch((err) => {
        console.error(err);
        continueRender(handle);
      });
  }, [handle]);
};

export const Sampul: React.FC<SampulProps> = ({ no }) => {
  useSampulFonts();
  const d = sampulFor(no);
  const label = `${d.series}${CIRCLED[d.part]}`;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <MateriBg />

      {/* Series label (top, as in the video header) */}
      <div style={{ position: "absolute", top: 60, left: LEFT, display: "flex", alignItems: "center", gap: 18 }}>
        <div
          style={{
            background: "#FFFFFF",
            border: `5px solid ${O}`,
            borderRadius: 999,
            padding: "6px 30px 10px",
            fontSize: 50,
            fontWeight: 900,
            color: BRAND.ink,
            lineHeight: 1.2,
            whiteSpace: "nowrap",
            boxShadow: "0 6px 0 rgba(232,89,12,0.18)",
          }}
        >
          <Jp text={label} kanaColor={O} />
        </div>
        {d.stars > 0 && <StarPill stars={d.stars} size={48} />}
      </div>

      {/* Middle band: number + title + Indonesian line */}
      <div
        style={{
          position: "absolute",
          top: 380,
          height: 1070,
          left: LEFT,
          width: WIDTH,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: 44,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
          <Tag bg={O} size={104} style={{ boxShadow: "0 8px 0 rgba(194,65,12,0.25)" }}>
            #{d.no}
          </Tag>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 14 }}>
            <Tag bg={BRAND.ink} size={52}>
              Bagian {d.part}
            </Tag>
            {d.stars > 0 && <StarPill stars={d.stars} size={50} />}
          </div>
        </div>

        <div
          style={{
            fontSize: d.size,
            fontWeight: 900,
            color: O,
            lineHeight: 1.38,
            whiteSpace: "nowrap",
            letterSpacing: "-0.01em",
            textShadow: "0 6px 0 rgba(194,65,12,0.12)",
          }}
        >
          <Jp text={d.title} kanaColor={BRAND.ink} />
        </div>

        {d.sub && (
          <div style={{ fontSize: 76, fontWeight: 900, color: OD, lineHeight: 1.45, whiteSpace: "nowrap", marginTop: -20 }}>
            <Jp text={d.sub} kanaColor={BRAND.ink} />
          </div>
        )}

        <div
          style={{
            background: "#FFFFFF",
            border: `6px solid ${O}`,
            borderRadius: 36,
            padding: "14px 40px 20px",
            fontSize: 60,
            fontWeight: 900,
            color: BRAND.ink,
            lineHeight: 1.22,
            maxWidth: WIDTH,
            textWrap: "balance",
            boxShadow: "0 10px 0 rgba(120,60,20,0.08)",
          }}
        >
          {d.id}
        </div>
      </div>

      {/* Logo TB (above the TikTok UI zone, bottom 350 px stays empty) */}
      <div style={{ position: "absolute", top: 1474, left: LEFT, width: WIDTH, display: "flex", justifyContent: "center" }}>
        <Img src={staticFile("TB_logo_horizontal.png")} style={{ width: 360 }} />
      </div>
    </AbsoluteFill>
  );
};
