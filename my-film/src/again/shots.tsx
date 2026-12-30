import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { Figure, type P, type Pose } from "../kit/Figure";
import { box, clamp, Day, Floor, Glow, Narrator, Prop, ShadowLine, Shot } from "../kit/Scene";
import { CORAL, FLOOR_Y, FONT } from "../kit/theme";
import t from "./timing.json";

const LAMP = "#ffb56b";
const MOON = "#9fb8e8";
const AMBER = "#ffb340";
const mix = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: Easing.inOut(Easing.cubic) });

export const Bed: React.FC = () => {
  const f = useCurrentFrame();
  const breathe = Math.sin(f / 8);
  const flicker = 0.92 + 0.05 * Math.sin(f / 2.3) + 0.03 * Math.sin(f / 0.9);
  const lamp: P = [1430, 520];
  const grow = mix(f, 0, 62, 1.16, 1.5);
  const sag = mix(f, 20, 60, 0, 1);
  const blink = f > 40 && f < 46 ? 0.1 : 0.75 - sag * 0.2;
  const sit: Pose = {
    hip: [0, -112],
    lean: 24 + sag * 12 + breathe,
    neck: 36 + sag * 18 + breathe,
    headTilt: 14 + sag * 14,
    near: { hand: [96, -92], foot: [92, 0] },
    far: { hand: [116, -100], foot: [122, 0] },
  };
  const loom: Pose = {
    hip: [0, -158 + breathe * 2],
    lean: 8 + sag * 12,
    neck: 22 + sag * 16,
    headTilt: 10,
    near: { hand: [70 + sag * 40, -170 + breathe * 5], foot: [28, 0] },
    far: { hand: [-40, -140], foot: [-34, 0] },
  };
  return (
    <AbsoluteFill>
      <Shot zoom={interpolate(f, [0, 66], [1, 1.09])} focus={[1000, 620]}>
        <Glow at={lamp} r={980} ry={760} color={LAMP} o={0.34 * flicker} />
        <Floor frame={f} />
        <Figure x={690} y={FLOOR_Y} s={grow} pose={loom} face={{ mood: 1 }} shadow frame={f} />
        <Prop pts={box(420, 640, 34, 210)} fill="#111318" seed="head" frame={f} />
        <Prop pts={box(454, 786, 600, 34)} fill="#14161c" seed="frame" frame={f} />
        <Prop pts={box(454, 732, 600, 56)} fill="#1b1e27" seed="mattress" frame={f} />
        <Prop pts={[[462, 732], [470, 696], [590, 694], [606, 732]]} fill="#242834" seed="pillow" frame={f} />
        <Prop pts={box(1036, 820, 18, 30)} fill="#14161c" seed="leg" frame={f} />
        <Prop pts={box(1330, 690, 200, 160)} fill="#13151a" seed="stand" frame={f} />
        <Prop pts={box(1352, 730, 156, 44)} fill="#191c23" seed="drawer" frame={f} />
        <Prop pts={box(1422, 580, 16, 108)} fill="#22252c" seed="pole" frame={f} />
        <Glow at={[1430, 560]} r={330} color="#ffd9a0" o={0.75 * flicker} />
        <Prop pts={[[1388, 480], [1472, 480], [1504, 584], [1356, 584]]} fill="#e9b270" seed="lampshade" frame={f} />
        <Figure
          x={1000}
          y={FLOOR_Y}
          s={1.12}
          squash={1 + breathe * 0.008 - sag * 0.03}
          pose={sit}
          face={{ mood: -0.9, eyes: blink, mouth: -0.9 }}
          light={{ at: lamp, r: 880, tint: "#ffe2b8" }}
          frame={f}
        />
      </Shot>
      <Narrator frame={f} from={3} to={62}>
        Every morning, the same voice.
      </Narrator>
      <ShadowLine frame={f} from={t.whisper} x={250} y={330} size={76}>
        Stay down.
      </ShadowLine>
      <Day n={1} frame={f} />
    </AbsoluteFill>
  );
};

const SEG = ["1110111", "0010010", "1011101", "1011011", "0111010", "1101011", "1101111", "1010010", "1111111", "1111011"];
const Digit: React.FC<{ n: number; x: number; y: number }> = ({ n, x, y }) => {
  const h = (dx: number, dy: number) => `M${x + dx + 12} ${y + dy}h66`;
  const v = (dx: number, dy: number) => `M${x + dx} ${y + dy + 12}v76`;
  const d = [h(0, 0), v(0, 0), v(90, 0), h(0, 100), v(0, 100), v(90, 100), h(0, 200)];
  return (
    <g strokeWidth={17} strokeLinecap="round">
      {d.map((p, i) => (
        <path key={i} d={p} stroke={AMBER} opacity={SEG[n][i] === "1" ? 1 : 0.06} />
      ))}
    </g>
  );
};

export const Clock: React.FC = () => {
  const f = useCurrentFrame();
  const five = f >= t.clockFlip;
  const since = f - t.clockSlam;
  const ringing = five && since < 0;
  const shake: P = ringing ? [Math.sin(f * 2.4) * 9, Math.cos(f * 3.1) * 5] : [0, 0];
  const sq = since < 0 ? 1 : 1 - 0.3 * Math.exp(-since / 2.2) * Math.cos(since * 1.2);
  const handY = interpolate(f, [t.clockSlam - 6, t.clockSlam, t.clockSlam + 3, 27], [-140, 352, 372, 366], clamp);
  const topY = 760 - 420 * sq;
  const pulse = ringing ? 0.75 + 0.25 * Math.sin(f * 1.05) : 0.6;
  const digits = five ? [5, 0, 0] : [4, 5, 9];
  return (
    <AbsoluteFill>
      <Shot shake={since >= 0 ? [0, 16 * Math.exp(-since / 2) * Math.cos(since * 2)] : [0, 0]}>
        <Glow at={[960, 560]} r={1050} ry={720} color={AMBER} o={0.38 * pulse} />
        <Prop open pts={[[-50, 768], [1970, 768]]} fill="none" seed="table" frame={f} />
        <g transform={`translate(${960 + shake[0]} ${760 + shake[1]}) rotate(${ringing ? Math.sin(f * 2) * 1.6 : 0}) scale(${2 - sq} ${sq}) translate(-960 -760)`}>
          <Prop pts={[[610, 380], [650, 340], [1270, 340], [1310, 380], [1310, 720], [1270, 760], [650, 760], [610, 720]]} fill="#15171d" seed="clock" frame={f} width={4} />
          <Prop pts={box(670, 400, 580, 296)} fill="#050506" seed="screen" frame={f} />
          <Digit n={digits[0]} x={735} y={448} />
          <circle cx={885} cy={508} r={11} fill={AMBER} />
          <circle cx={885} cy={590} r={11} fill={AMBER} />
          <Digit n={digits[1]} x={945} y={448} />
          <Digit n={digits[2]} x={1105} y={448} />
        </g>
        <Glow at={[960, 550]} r={520} ry={330} color={AMBER} o={0.4 * pulse} />
        {f > t.clockSlam - 7 && (
          <g strokeLinecap="round" fill="none">
            {[
              { c: "#04100e", w: 94 },
              { c: "#69b3a4", w: 82 },
            ].map(({ c, w }) => (
              <path key={c} d={`M1420 -80Q1240 ${handY - 330} 1000 ${since < 0 ? handY - 20 : topY - 28}`} stroke={c} strokeWidth={w} />
            ))}
          </g>
        )}
        {since >= 0 &&
          since < 7 &&
          [...Array(9)].map((_, i) => {
            const a = Math.PI + (i / 8) * Math.PI;
            const r = 400 + since * 45;
            return (
              <path
                key={i}
                d={`M${960 + Math.cos(a) * r} ${460 + Math.sin(a) * r * 0.7}l${Math.cos(a) * 70} ${Math.sin(a) * 50}`}
                stroke="#dfe3ea"
                strokeWidth={6}
                strokeLinecap="round"
                opacity={1 - since / 7}
              />
            );
          })}
      </Shot>
      <Day n={1} frame={f + 30} />
    </AbsoluteFill>
  );
};

export const Pushups: React.FC = () => {
  const f = useCurrentFrame();
  const L = t.repLength;
  const rep = Math.floor(f / L);
  const low = (1 - Math.cos((f / L) * Math.PI * 2)) / 2;
  const h = 138 - low * 84;
  const a = Math.asin((h - 18) / 282);
  const foot: P = [-150, 0];
  const hip: P = [foot[0] + Math.cos(a) * 164, -18 - Math.sin(a) * 164];
  const lean = 90 - (a * 180) / Math.PI;
  const shX = hip[0] + Math.cos(a) * 118;
  const pose: Pose = {
    hip,
    lean,
    neck: 58 - low * 4,
    headTilt: 12,
    near: { hand: [142, -14], foot },
    elbow: -1 + low * 0.55,
    far: { hand: [shX * 0.15 + 142, -16], foot: [foot[0] + 14, 0] },
  };
  const age = f - rep * L - L / 2;
  const lamp: P = [960, 190];
  const swing = Math.sin(f / 10) * 5;
  const b = Math.sin(f / 7);
  const stand: Pose = {
    hip: [0, -158 + b * 2],
    lean: 8,
    neck: 20,
    headTilt: 8,
    near: { hand: [76, -196 + b * 5], foot: [30, 0] },
    far: { hand: [-34, -140], foot: [-30, 0] },
  };
  const shown = rep + (age >= 0 ? 1 : 0);
  const pop = age >= 0 ? interpolate(age, [0, 2, 6], [1.7, 1.25, 1], clamp) : 1;
  return (
    <AbsoluteFill>
      <Shot>
        <Glow at={[960, 700]} r={900} ry={560} color={LAMP} o={0.28} />
        <g transform={`rotate(${swing} 960 0)`}>
          <defs>
            <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.3" />
              <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M910 200L500 860H1420L1010 200Z" fill="url(#cone)" />
          <path d="M960 0V150" stroke="#6b7078" strokeWidth={3} />
          <Prop pts={[[935, 145], [985, 145], [1030, 200], [890, 200]]} fill="#22252c" seed="hang" frame={f} />
          <Glow at={lamp} r={260} color="#ffe2b8" o={0.9} />
        </g>
        <Floor frame={f} />
        <Figure x={430} y={FLOOR_Y} s={1.28} pose={stand} face={{ mood: 1 }} shadow frame={f} />
        <ellipse cx={915} cy={FLOOR_Y + 14} rx={300 - low * 20} ry={11} fill="#000" opacity={0.55} />
        <Figure
          x={890}
          y={FLOOR_Y}
          s={1.35}
          squash={1 - low * 0.05}
          pose={pose}
          face={{ mood: 0.85, eyes: 0.8, mouth: -0.6 }}
          light={{ at: lamp, r: 1050, tint: "#ffe2b8" }}
          headband
          frame={f}
        />
      </Shot>
      {shown > 0 && (
        <div
          style={{
            position: "absolute",
            left: 1360,
            top: 360,
            width: 300,
            textAlign: "center",
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 190,
            color: "white",
            transform: `scale(${pop}) rotate(${-5 + shown * 3}deg)`,
          }}
        >
          {47 + shown}
        </div>
      )}
      <ShadowLine frame={f} from={3} x={120} y={300}>
        Give up.
      </ShadowLine>
      <Day n={12} frame={f} />
    </AbsoluteFill>
  );
};

const stride = (f: number, off = 0): Pose => {
  const p = (f / (t.stepLength * 2)) * Math.PI * 2 + off;
  const leg = (q: number): P => [8 + Math.cos(q) * 98, -Math.max(0, -Math.sin(q)) * 82 - 2];
  const arm = (q: number): P => [46 + Math.cos(q) * 88, -196 - Math.cos(q) * 34];
  const bob = Math.abs(Math.sin(p)) * 16;
  return {
    hip: [0, -138 - bob],
    lean: 17,
    neck: 21,
    headTilt: -4 + Math.sin(p * 2) * 2,
    near: { foot: leg(p), hand: arm(p + Math.PI) },
    far: { foot: leg(p + Math.PI), hand: arm(p) },
  };
};

const Buildings: React.FC<{ f: number; speed: number; seed: string; base: number; tall: number; fill: string; lit: number }> = ({
  f, speed, seed, base, tall, fill, lit,
}) => {
  const W = 210;
  const off = f * speed + 5000;
  const first = Math.floor(off / W) - 1;
  return (
    <>
      {[...Array(12)].map((_, i) => {
        const k = first + i;
        const r = (n: string) => random(`${seed}${k}${n}`);
        const h = tall * (0.45 + r("h") * 0.55);
        const w = W * (0.8 + r("w") * 0.32);
        return (
          <g key={k} transform={`translate(${k * W - off} ${base - h})`}>
            <Prop pts={box(0, 0, w, h)} fill={fill} seed={`${seed}${k}`} frame={f} stroke="#343842" width={2} amp={1.2} />
            {[...Array(Math.floor(h / 62))].map((__, row) =>
              [0, 1, 2].map((c) =>
                r(`${row}${c}`) < lit ? (
                  <rect key={`${row}${c}`} x={24 + c * (w / 3.4)} y={24 + row * 62} width={24} height={30} fill="#f0bd78" opacity={0.25 + r(`o${row}${c}`) * 0.35} />
                ) : null,
              ),
            )}
          </g>
        );
      })}
    </>
  );
};

export const Run: React.FC = () => {
  const f = useCurrentFrame();
  const speed = 30;
  const gap = 860;
  const lampX = (n: number) => n * gap + 330 - f * speed;
  const heroX = mix(f, 0, 45, 1080, 1240);
  const shadeX = mix(f, 0, 45, 640, 400);
  const lamps = [0, 1, 2, 3, 4].map(lampX).filter((x) => x > -700 && x < 2600);
  const nearest = lamps.reduce((a, b) => (Math.abs(b + 80 - heroX) < Math.abs(a + 80 - heroX) ? b : a));
  // Swing the light overhead between lamps so it never jumps from one side to the other.
  const reach = nearest + 80 - heroX;
  const between = Math.min(1, Math.abs(reach) / (gap / 2)) ** 2;
  const glowAt: P = [heroX + reach * (1 - between), 420 - between * 260];
  return (
    <AbsoluteFill>
      <Shot background="#060810">
        <Glow at={[1560, 250]} r={900} color={MOON} o={0.32} />
        <circle cx={1560} cy={250} r={66} fill="#dfe8fb" />
        <circle cx={1540} cy={236} r={13} fill="#c3cfe9" />
        <circle cx={1582} cy={272} r={9} fill="#c3cfe9" />
        <Buildings f={f} speed={5} seed="far" base={FLOOR_Y} tall={520} fill="#0b0e17" lit={0.12} />
        <Buildings f={f} speed={13} seed="near" base={FLOOR_Y} tall={370} fill="#0e111a" lit={0.3} />
        <Floor frame={f} />
        {lamps.map((x) => (
          <g key={Math.round(x + f * speed)}>
            <Glow at={[x + 80, 370]} r={640} ry={600} color={LAMP} o={0.5} />
            <Prop open pts={[[x, FLOOR_Y], [x, 340], [x + 84, 340]]} fill="none" stroke="#5a5f69" width={12} seed="pole" frame={f} amp={1} />
            <Prop pts={[[x + 58, 340], [x + 108, 340], [x + 120, 362], [x + 46, 362]]} fill="#ffe2b0" seed="bulb" frame={f} />
            <Glow at={[x + 82, FLOOR_Y + 8]} r={360} ry={36} color={LAMP} o={0.6} />
          </g>
        ))}
        {[...Array(9)].map((_, i) => {
          const x = 2300 - ((f * (speed + 14) + random(`d${i}`) * 2700) % 2700);
          return <path key={i} d={`M${x} ${FLOOR_Y + 24 + random(`e${i}`) * 130}h${120 + random(`l${i}`) * 160}`} stroke="#3a3f4a" strokeWidth={3} strokeLinecap="round" />;
        })}
        <Figure x={shadeX} y={FLOOR_Y} s={mix(f, 0, 45, 1.3, 1.16)} pose={stride(f, 1.1)} face={{ mood: 1 }} shadow frame={f} />
        {[0, 1, 2, 3].map((i) => {
          const c = (f + i * 4) % 16;
          return <circle key={i} cx={heroX - 60 - c * 22} cy={FLOOR_Y - 8 - c * 2} r={5 + c * 1.1} fill="#7d8492" opacity={0.35 * (1 - c / 16)} />;
        })}
        <Figure
          x={heroX}
          y={FLOOR_Y}
          s={1.12}
          squash={1 + 0.045 * Math.sin((f / t.stepLength) * Math.PI * 2 - 1)}
          pose={stride(f)}
          face={{ mood: 0.65, mouth: 0.1 }}
          light={{ at: glowAt, r: 900, tint: "#ffe2b8" }}
          headband
          frame={f}
        />
      </Shot>
      <Narrator frame={f} from={2} to={44}>
        So he got up anyway.
      </Narrator>
      <ShadowLine frame={f} from={3} x={shadeX - 335} y={330} size={52}>
        Slow down.
      </ShadowLine>
      <Day n={30} frame={f} />
    </AbsoluteFill>
  );
};

export const Hit: React.FC = () => {
  const f = useCurrentFrame();
  const I = t.impact;
  const a = f - I;
  const wind = mix(f, 0, I - 4, 0, 1);
  const go = interpolate(f, [I - 3, I], [0, 1], clamp);
  const settle = a > 0 ? Math.exp(-a / 5) : 0;
  const fist: P = [
    interpolate(go, [0, 1], [70 - wind * 100, 156]),
    interpolate(go, [0, 1], [-190 - wind * 10, -232]),
  ];
  const pose: Pose = {
    hip: [-wind * 26 + go * 58, -146 + wind * 20 - go * 8],
    lean: 4 - wind * 14 + go * 30,
    neck: 4 - wind * 8 + go * 22,
    near: { hand: [fist[0] + go * 60, fist[1]], foot: [-62, 0] },
    far: { hand: [66 - go * 70, -206 + go * 30], foot: [74, 0] },
  };
  const fly = a > 0 ? 1 - Math.exp(-a / 7) : 0;
  const foe: Pose = {
    hip: [0, -158],
    lean: 6 - fly * 46,
    neck: 14 - fly * 62,
    near: { hand: [74 + fly * 40, -210 - fly * 40], foot: [30 + fly * 70, -fly * 40] },
    far: { hand: [-30 + fly * 120, -140 - fly * 100], foot: [-30 + fly * 60, 0] },
    elbow: fly ? 0.3 : -1,
  };
  const shake: P = a >= 0 ? [Math.sin(a * 2.6) * 26 * settle, Math.cos(a * 3.3) * 18 * settle] : [0, 0];
  const hx = 1112;
  const hy = 525;
  const lines = a >= -1 ? interpolate(a, [-1, 0, 10], [0.6, 1, 0], clamp) : 0;
  return (
    <AbsoluteFill>
      <Shot
        shake={shake}
        zoom={interpolate(f, [0, I - 1, I, 33], [1, 1.05, 1.16, 1.1], clamp)}
        focus={[1040, 560]}
      >
        <defs>
          <linearGradient id="spot" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#dfe8fb" stopOpacity="0.34" />
            <stop offset="1" stopColor="#dfe8fb" stopOpacity="0.03" />
          </linearGradient>
        </defs>
        <Glow at={[1000, FLOOR_Y]} r={900} ry={420} color={MOON} o={0.35} />
        <path d="M940 -40L420 860H1580L1060 -40Z" fill="url(#spot)" />
        <Glow at={[1000, 0]} r={420} ry={300} color="#eef3ff" o={0.8} />
        <Floor frame={f} />
        <Figure
          x={1250 + fly * 420}
          y={FLOOR_Y - fly * 60 + (a > 8 ? (a - 8) * 2 : 0)}
          s={1.34 - fly * 0.62}
          squash={a >= 0 ? 1 + 0.35 * settle * Math.cos(a * 0.9) : 1 + wind * 0.03}
          pose={foe}
          face={{ mood: 1, eyes: a >= 0 ? 2 : 1 }}
          flip
          shadow
          frame={f}
        />
        <Figure
          x={840}
          y={FLOOR_Y}
          s={1.24}
          squash={1 - wind * 0.09 + go * 0.12 - settle * 0.04}
          pose={pose}
          face={{ mood: 1, mouth: -0.8, eyes: 0.85 }}
          light={{ at: [1000, 60], r: 1000, tint: "#e9fff9" }}
          headband
          frame={f}
        />
        {a >= 0 &&
          [...Array(20)].map((_, i) => {
            const an = -1.5 + random(`a${i}`) * 2.2;
            const v = 16 + random(`v${i}`) * 34;
            const px = hx + Math.cos(an) * v * a * 0.95;
            const py = hy + Math.sin(an) * v * a * 0.8 + a * a * 0.7;
            const z = (7 + random(`z${i}`) * 15) * Math.max(0, 1 - a / 24);
            return <path key={i} d={`M0 ${-z}L${z} ${z}L${-z} ${z * 0.5}Z`} transform={`translate(${px} ${py}) rotate(${a * (12 + i * 2)})`} fill={i % 3 ? CORAL : "#fff"} />;
          })}
        {lines > 0 && (
          <g opacity={lines}>
            {[...Array(46)].map((_, i) => {
              const an = (i / 46) * Math.PI * 2 + random(`s${i}`) * 0.1;
              const r0 = 330 + random(`r${i}`) * 220 + Math.max(0, a) * 24;
              const w = 0.006 + random(`w${i}`) * 0.012;
              const pt = (r: number, d: number) => `${hx + Math.cos(an + d) * r} ${hy + Math.sin(an + d) * r}`;
              return <path key={i} d={`M${pt(r0, 0)}L${pt(1700, w)}L${pt(1700, -w)}Z`} fill="#eef2f8" />;
            })}
          </g>
        )}
        {a >= 0 && a < 9 && (
          <circle cx={hx} cy={hy} r={50 + a * 46} fill="none" stroke="#fff" strokeWidth={26 - a * 2.7} opacity={1 - a / 9} />
        )}
      </Shot>
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(a, [-1, 0, 6], [0, 0.85, 0], clamp) }} />
      <Day n={100} frame={f} />
    </AbsoluteFill>
  );
};

export const Title: React.FC = () => {
  const f = useCurrentFrame();
  const word = "AGAIN.";
  const drawn = mix(f, 28, 42, 0, 1);
  const W = 800;
  const wave = [...Array(81)]
    .map((_, i) => `${560 + (i / 80) * W} ${30 + Math.sin(i / 3.2 + f / 7) * 9}`)
    .join("L");
  const line = (from: number, color: string, top: number, size: number, children: string) => (
    <div
      style={{
        position: "absolute", top, width: "100%", textAlign: "center",
        fontFamily: FONT, fontWeight: 700, fontSize: size, color,
        opacity: interpolate(f, [from, from + 6], [0, 1], clamp),
        transform: `translateY(${interpolate(f, [from, from + 9], [14, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}px)`,
      }}
    >
      {children}
    </div>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#050608" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${interpolate(f, [0, 93], [1, 1.035])})`,
          opacity: interpolate(f, [80, 91], [1, 0], clamp),
        }}
      >
        <div
          style={{
            position: "absolute", top: 285, width: "100%", display: "flex", justifyContent: "center",
            fontFamily: FONT, fontWeight: 700, fontSize: 250, lineHeight: 1, color: "white",
          }}
        >
          {word.split("").map((c, i) => {
            const at = t.typeStart + i * t.typeEvery;
            return (
              <span
                key={i}
                style={{
                  display: "inline-block", opacity: f >= at ? 1 : 0, transformOrigin: "50% 80%",
                  transform: `scale(${interpolate(f, [at, at + 2, at + 6], [1.35, 0.94, 1], clamp)}, ${interpolate(f, [at, at + 2, at + 6], [0.7, 1.08, 1], clamp)})`,
                }}
              >
                {c}
              </span>
            );
          })}
        </div>
        <svg viewBox="0 0 1920 60" width={1920} height={60} style={{ position: "absolute", top: 540, overflow: "visible" }}>
          <clipPath id="draw"><rect x={540} y={-30} width={(W + 40) * drawn} height={120} /></clipPath>
          <path d={`M${wave}`} clipPath="url(#draw)" fill="none" stroke={CORAL} strokeWidth={11} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 16px ${CORAL})` }} />
        </svg>
        {line(38, "white", 660, 56, "The voice never leaves.")}
        {line(53, CORAL, 756, 52, "Get up anyway.")}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
