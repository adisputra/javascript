import React from "react";
import { Img, random, staticFile } from "remotion";
import { KOLASE, tornId } from "./KolaseDefs";
import { Dots } from "./Paper";

// Photo cut-out for the kolase style: a (licensed) photo with jagged torn edges on a torn
// cream backing + shadow, toned to sit in the paper world (warm, a bit desaturated, light
// halftone). No background removal — the whole rectangle is the cut-out.

/** Jagged polygon (px) around a w×h box, for CSS clip-path. Deterministic per seed. */
export const tornPolygon = (
  w: number,
  h: number,
  seed: number,
  amp = 7,
  step = 16,
) => {
  const pts: string[] = [];
  const j = (i: number) => random(`tp-${seed}-${i}`) * amp;
  let k = 0;
  for (let x = 0; x < w; x += step) pts.push(`${x}px ${j(k++)}px`);
  for (let y = 0; y < h; y += step) pts.push(`${w - j(k++)}px ${y}px`);
  for (let x = w; x > 0; x -= step) pts.push(`${x}px ${h - j(k++)}px`);
  for (let y = h; y > 0; y -= step) pts.push(`${j(k++)}px ${y}px`);
  return `polygon(${pts.join(",")})`;
};

export type PhotoCrop = { x: number; y: number; w: number; h: number };

export const PhotoCutout: React.FC<{
  src: string; // path inside public/
  srcWidth: number;
  srcHeight: number;
  width: number;
  height: number;
  crop?: PhotoCrop; // part of the source to show (source px); default = centre cover
  seed?: number;
  tone?: boolean;
  border?: number; // cream backing visible around the photo
}> = ({
  src,
  srcWidth,
  srcHeight,
  width,
  height,
  crop,
  seed = 1,
  tone = true,
  border = 12,
}) => {
  const c =
    crop ??
    (() => {
      const s = Math.max(width / srcWidth, height / srcHeight);
      const w = width / s;
      const h = height / s;
      return { x: (srcWidth - w) / 2, y: (srcHeight - h) / 2, w, h };
    })();
  const scale = width / c.w;
  return (
    <div style={{ position: "relative", width, height }}>
      <div
        style={{
          position: "absolute",
          inset: -border,
          background: KOLASE.fiber,
          filter: `url(#${tornId(seed, true)}) drop-shadow(5px 10px 8px rgba(43,29,22,0.34))`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          clipPath: tornPolygon(width, height, seed),
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            position: "absolute",
            left: -c.x * scale,
            top: -c.y * scale,
            width: srcWidth * scale,
            height: srcHeight * scale,
            filter: tone
              ? "sepia(0.28) saturate(0.78) contrast(1.06) brightness(1.03)"
              : undefined,
          }}
        />
        {tone && (
          <>
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "rgba(120,80,40,0.07)" /* warm sepia wash */,
                mixBlendMode: "multiply",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                mixBlendMode: "multiply",
              }}
            >
              <Dots opacity={0.13} />
            </div>
          </>
        )}
      </div>
    </div>
  );
};
