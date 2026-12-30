import React, { useId } from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile } from "remotion";
import { CORAL, FLOOR_Y, FONT, LINE } from "./theme";
import type { P } from "./Figure";

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** One shot: a drawing with an optional push-in and shake. */
export const Shot: React.FC<{
  children: React.ReactNode;
  zoom?: number;
  focus?: P;
  shake?: P;
  background?: string;
}> = ({ children, zoom = 1, focus = [960, 540], shake = [0, 0], background = "#07080b" }) => (
  <AbsoluteFill style={{ backgroundColor: background }}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      <g
        transform={`translate(${focus[0] + shake[0]} ${focus[1] + shake[1]}) scale(${zoom}) translate(${-focus[0]} ${-focus[1]})`}
      >
        {children}
      </g>
    </svg>
  </AbsoluteFill>
);

export const Glow: React.FC<{
  at: P;
  r: number;
  ry?: number;
  color: string;
  o?: number;
}> = ({ at, r, ry = r, color, o = 1 }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <>
      <radialGradient id={id}>
        {[0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1].map((t) => (
          <stop key={t} offset={t} stopColor={color} stopOpacity={(1 - t) ** 2.4} />
        ))}
      </radialGradient>
      <ellipse
        cx={at[0]}
        cy={at[1]}
        rx={r}
        ry={ry}
        fill={`url(#${id})`}
        opacity={o}
        style={{ mixBlendMode: "screen" }}
      />
    </>
  );
};

/** Flat shape with a thin hand-drawn outline that drifts smoothly. */
export const Prop: React.FC<{
  pts: P[];
  fill: string;
  seed: string;
  frame: number;
  stroke?: string;
  width?: number;
  open?: boolean;
  amp?: number;
}> = ({ pts, fill, seed, frame, stroke = LINE, width = 3, open, amp = 2 }) => {
  const out: string[] = [];
  const n = open ? pts.length - 1 : pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const steps = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 45));
    for (let j = 0; j < steps + (open && i === n - 1 ? 1 : 0); j++) {
      const k = `${seed}${i}-${j}`;
      const ph = random(k) * 6.28;
      const px = a[0] + ((b[0] - a[0]) * j) / steps + Math.sin(frame / 9 + ph) * amp;
      const py = a[1] + ((b[1] - a[1]) * j) / steps + Math.cos(frame / 11 + ph * 2) * amp;
      out.push(`${px.toFixed(2)} ${py.toFixed(2)}`);
    }
  }
  return (
    <path
      d={`M${out.join("L")}${open ? "" : "Z"}`}
      fill={fill}
      stroke={stroke}
      strokeWidth={width}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  );
};

export const box = (x: number, y: number, w: number, h: number): P[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

export const Floor: React.FC<{ frame: number }> = ({ frame }) => (
  <Prop open pts={[[-100, FLOOR_Y], [2020, FLOOR_Y]]} fill="none" seed="floor" frame={frame} amp={1.2} />
);

const text = {
  fontFamily: FONT,
  fontWeight: 700,
  position: "absolute",
  whiteSpace: "nowrap",
} as const;

export const Narrator: React.FC<{ frame: number; from: number; to: number; children: string }> = ({
  frame,
  from,
  to,
  children,
}) => (
  <div
    style={{
      ...text,
      top: 104,
      width: "100%",
      textAlign: "center",
      color: "white",
      fontSize: 44,
      opacity: interpolate(frame, [from, from + 7, to - 7, to], [0, 1, 1, 0], clamp),
    }}
  >
    {children}
  </div>
);

export const ShadowLine: React.FC<{
  frame: number;
  from: number;
  x: number;
  y: number;
  size?: number;
  children: string;
}> = ({ frame, from, x, y, size = 64, children }) => (
  <div
    style={{
      ...text,
      left: x + Math.sin(frame / 3) * 2,
      top: y + Math.cos(frame / 4) * 2,
      color: CORAL,
      fontSize: size,
      opacity: interpolate(frame, [from, from + 6], [0, 1], clamp),
      transform: `scale(${interpolate(frame, [from, from + 8], [0.85, 1], clamp)})`,
      textShadow: `0 0 26px ${CORAL}99`,
    }}
  >
    {children}
  </div>
);

export const Day: React.FC<{ n: number; frame: number }> = ({ n, frame }) => (
  <div
    style={{
      ...text,
      left: 64,
      top: 92,
      fontSize: 38,
      letterSpacing: 2,
      color: "#e8eaee",
      transformOrigin: "left center",
      transform: `scale(${interpolate(frame, [0, 3, 9], [1.35, 1.35, 1], clamp)})`,
    }}
  >
    DAY {n}
  </div>
);

/** Letterbox bars plus fine grain, which hides banding in the soft glows. */
export const Finish: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill>
    <div
      style={{
        position: "absolute",
        width: 2560,
        fontSize: 0,
        left: -Math.floor(random(`gx${frame}`) * 512),
        top: -Math.floor(random(`gy${frame}`) * 512),
        opacity: 0.025,
        mixBlendMode: "screen",
      }}
    >
      {[...Array(20)].map((_, i) => (
        <Img key={i} src={staticFile("grain.png")} width={512} height={512} />
      ))}
    </div>
    <div style={{ position: "absolute", top: 0, width: "100%", height: 60, background: "#000" }} />
    <div style={{ position: "absolute", bottom: 0, width: "100%", height: 60, background: "#000" }} />
  </AbsoluteFill>
);
