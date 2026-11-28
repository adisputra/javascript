import React from "react";
import { AbsoluteFill } from "remotion";
import { BRAND, FONT } from "../theme";
import { usePop } from "./Scene";

// Closing card. PLACEHOLDER logo (white circle "TB") — swap for the real TB logo file when available.
export const LogoCard: React.FC = () => {
  const pop = usePop(0);
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(150deg, ${BRAND.orange}, ${BRAND.orangeDeep})`,
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
      }}
    >
      <div style={{ ...pop, display: "flex", flexDirection: "column", alignItems: "center", gap: 40, marginTop: -160 }}>
        <div
          style={{
            width: 300,
            height: 300,
            borderRadius: 150,
            background: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 140,
            fontWeight: 900,
            color: BRAND.orange,
            letterSpacing: "-0.04em",
            boxShadow: "0 16px 40px rgba(0,0,0,0.18)",
          }}
        >
          TB
        </div>
        <div style={{ fontSize: 96, fontWeight: 900, color: "#FFFFFF" }}>Teman Belajar</div>
      </div>
    </AbsoluteFill>
  );
};
