import React, { useId } from "react";
import { CORAL, MINT } from "./theme";

export type P = [number, number];

/** Local space: faces right, y is up-negative, floor is y=0. */
export type Pose = {
  hip: P;
  /** Torso angle in degrees. 0 is upright, positive leans forward. */
  lean: number;
  /** Direction from shoulder to head. Defaults to `lean`. */
  neck?: number;
  headTilt?: number;
  near: { hand: P; foot: P };
  far: { hand: P; foot: P };
  elbow?: number;
};

export type Face = {
  /** -1 sad and worried, 0 neutral, 1 furious. */
  mood: number;
  /** 0 shut, 1 open. */
  eyes?: number;
  /** -1 frown, 1 smile. */
  mouth?: number;
};

const TORSO = 118;
const HEAD = 70;
const ARM = 78;
const LEG = 82;
const DEG = Math.PI / 180;

const limb = (a: P, b: P, l: number, bend: number) => {
  let dx = b[0] - a[0];
  let dy = b[1] - a[1];
  const d = Math.hypot(dx, dy) || 1;
  const reach = Math.min(d, l * 1.995);
  dx = (dx / d) * reach;
  dy = (dy / d) * reach;
  const h = Math.sqrt(l * l - (reach / 2) ** 2) * bend;
  const mx = a[0] + dx / 2 + (dy / reach) * h;
  const my = a[1] + dy / 2 - (dx / reach) * h;
  const end: P = [a[0] + dx, a[1] + dy];
  const cx = 2 * mx - (a[0] + end[0]) / 2;
  const cy = 2 * my - (a[1] + end[1]) / 2;
  return { d: `M${a[0]} ${a[1]}Q${cx} ${cy} ${end[0]} ${end[1]}`, end };
};

export const Figure: React.FC<{
  x: number;
  y: number;
  s: number;
  pose: Pose;
  face: Face;
  flip?: boolean;
  squash?: number;
  rotate?: number;
  shadow?: boolean;
  /** World position of the light, its radius and tint. */
  light?: { at: P; r: number; tint?: string };
  headband?: boolean;
  frame: number;
  opacity?: number;
}> = ({
  x,
  y,
  s,
  pose,
  face,
  flip,
  squash = 1,
  rotate = 0,
  shadow,
  light,
  headband,
  frame,
  opacity = 1,
}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { hip, lean, near, far } = pose;
  const neck = pose.neck ?? lean;
  const sh: P = [
    hip[0] + Math.sin(lean * DEG) * TORSO,
    hip[1] - Math.cos(lean * DEG) * TORSO,
  ];
  const armRoot: P = [
    hip[0] + Math.sin(lean * DEG) * (TORSO - 14),
    hip[1] - Math.cos(lean * DEG) * (TORSO - 14),
  ];
  const head: P = [
    sh[0] + Math.sin(neck * DEG) * (HEAD + 8),
    sh[1] - Math.cos(neck * DEG) * (HEAD + 8),
  ];
  const e = pose.elbow ?? -1;
  const nArm = limb(armRoot, near.hand, ARM, e);
  const fArm = limb(armRoot, far.hand, ARM, e);
  const nLeg = limb(hip, near.foot, LEG, 1);
  const fLeg = limb(hip, far.foot, LEG, 1);
  const foot = (p: P) => `M${p[0]} ${p[1] - 12}h20`;

  const sx = (flip ? -1 : 1) * s * (1 / Math.sqrt(squash));
  const sy = s * squash;
  const paint = shadow ? "#000" : `url(#${id})`;

  const Arm = (a: { d: string; end: P }, c: string, g: number) => (
    <g stroke={c} fill={c}>
      <path d={a.d} fill="none" strokeWidth={24 + g} strokeLinecap="round" />
      <circle cx={a.end[0]} cy={a.end[1]} r={16 + g / 2} stroke="none" />
    </g>
  );
  const Leg = (l: { d: string; end: P }, c: string, g: number) => (
    <g stroke={c} fill="none" strokeLinecap="round" strokeWidth={25 + g}>
      <path d={l.d} />
      <path d={foot(l.end)} />
    </g>
  );
  const Torso = (c: string, g: number) => (
    <path
      d={`M${hip[0]} ${hip[1] - 8}L${sh[0]} ${sh[1]}`}
      stroke={c}
      strokeWidth={62 + g}
      strokeLinecap="round"
    />
  );
  const Head = (c: string, g: number) => (
    <circle cx={head[0]} cy={head[1]} r={HEAD + g / 2} fill={c} />
  );
  const All = (c: string, g: number) => (
    <>
      {Arm(fArm, c, g)}
      {Leg(fLeg, c, g)}
      {Torso(c, g)}
      {Leg(nLeg, c, g)}
      {Head(c, g)}
      {Arm(nArm, c, g)}
    </>
  );

  const ink = "#04100e";
  const m = face.mood;
  const open = face.eyes ?? 1;
  const smile = face.mouth ?? -m * 0.2;
  // Inner brow ends drop with anger and rise with sadness.
  const browIn = -24 + m * 13;
  const browOut = -26 - m * 9;

  const lit = light ?? { at: [x, y - 400] as P, r: 700 };
  const lx = (lit.at[0] - x) / sx;
  const ly = (lit.at[1] - y) / sy;

  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotate}) scale(${sx} ${sy})`}
      opacity={opacity}
    >
      <defs>
        <radialGradient
          id={id}
          gradientUnits="userSpaceOnUse"
          cx={lx}
          cy={ly}
          r={lit.r / s}
        >
          <stop offset="0" stopColor={lit.tint ?? "#b6efe1"} />
          <stop offset="0.35" stopColor={MINT} />
          <stop offset="0.7" stopColor="#4a8c80" />
          <stop offset="1" stopColor="#1d3d39" />
        </radialGradient>
        <filter id={`${id}g`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>
      {shadow ? (
        <>
          <g filter={`url(#${id}g)`} opacity={0.75 + 0.15 * Math.sin(frame / 5)}>
            {All(CORAL, 18)}
          </g>
          {All(CORAL, 7)}
          {All(paint, 0)}
        </>
      ) : (
        <>
          {Arm(fArm, ink, 8)}
          {Arm(fArm, paint, 0)}
          <g opacity={0.35}>{Arm(fArm, ink, 0)}</g>
          {Leg(fLeg, ink, 8)}
          {Leg(fLeg, paint, 0)}
          <g opacity={0.35}>{Leg(fLeg, ink, 0)}</g>
          {Torso(ink, 8)}
          {Leg(nLeg, ink, 8)}
          {Torso(paint, 0)}
          {Leg(nLeg, paint, 0)}
          {Head(ink, 8)}
          {Head(paint, 0)}
        </>
      )}
      <g
        transform={`translate(${head[0]} ${head[1]}) rotate(${pose.headTilt ?? 0})`}
        strokeLinecap="round"
        fill="none"
      >
        {shadow ? (
          <g fill={CORAL}>
            <ellipse cx="12" cy="-6" rx="13" ry={5 * open} transform="rotate(20 12 -6)" />
            <ellipse cx="48" cy="-6" rx="11" ry={5 * open} transform="rotate(-20 48 -6)" />
          </g>
        ) : (
          <g stroke={ink} strokeWidth="6">
            <ellipse cx="10" cy="4" rx="7" ry={Math.max(1, 8 * open)} fill={ink} stroke="none" />
            <ellipse cx="46" cy="4" rx="6.5" ry={Math.max(1, 8 * open)} fill={ink} stroke="none" />
            <path d={`M-8 ${browOut}L22 ${browIn}`} />
            <path d={`M36 ${browIn}L60 ${browOut}`} />
            <path d={`M16 34Q30 ${34 + smile * 16} 44 34`} strokeWidth="5" />
          </g>
        )}
        {headband && (
          <g stroke="#FFC857">
            {[0, 1].map((i) => (
              <path
                key={i}
                strokeWidth="9"
                d={`M-58 -38Q-95 ${-40 + i * 16 + 8 * Math.sin(frame / 2.2 + i)} -128 ${-30 + i * 24 + 16 * Math.sin(frame / 2.2 + i + 1)}`}
              />
            ))}
            <path d="M-58 -38Q0 -58 57 -41" strokeWidth="15" strokeLinecap="butt" />
          </g>
        )}
      </g>
      {!shadow && (
        <>
          {Arm(nArm, ink, 8)}
          {Arm(nArm, paint, 0)}
        </>
      )}
    </g>
  );
};
