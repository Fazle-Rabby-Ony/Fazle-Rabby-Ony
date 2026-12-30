// Creates the sound effects and the film grain for "Again" from pure maths.
// Run from the my-film folder: node scripts/make-again-assets.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";

const t = JSON.parse(readFileSync("src/again/timing.json", "utf8"));
const SR = 48000;
const N = Math.round((t.total / t.fps) * SR);
const L = new Float64Array(N);
const R = new Float64Array(N);
let s = 7;
const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 31 - 1);
const TAU = Math.PI * 2;

/** Adds a sound at a frame. fn(time) returns a sample. */
const add = (frame, dur, vol, fn, pan = 0) => {
  const at = Math.round((frame / t.fps) * SR);
  const len = Math.round(dur * SR);
  for (let i = 0; i < len && at + i < N; i++) {
    const time = i / SR;
    const edge = Math.min(1, i / 60, (len - i) / 400);
    const v = fn(time) * vol * edge;
    L[at + i] += v * Math.min(1, 1 - pan);
    R[at + i] += v * Math.min(1, 1 + pan);
  }
};
/** Noise through a resonant band filter with a moving centre. */
const noise = (freq, q = 1) => {
  let lo = 0;
  let band = 0;
  return (time) => {
    const f = 2 * Math.sin((Math.PI * freq(time)) / SR);
    lo += f * band;
    band += f * (rnd() - lo - band / q);
    return band;
  };
};
/** Tone with a moving pitch. */
const tone = (freq) => {
  let p = 0;
  return (time) => Math.sin((p += (TAU * freq(time)) / SR));
};
const thump = (frame, vol, from = 120, to = 45, decay = 0.09, pan = 0) => {
  const o = tone((x) => to + (from - to) * Math.exp(-x / 0.03));
  add(frame, decay * 6, vol, (x) => o(x) * Math.exp(-x / decay), pan);
};
const whoosh = (frame, dur, vol, a, b, pan = 0) => {
  const n = noise((x) => a + (b - a) * (x / dur), 1.6);
  add(frame, dur, vol, (x) => n(x) * Math.sin((Math.PI * x) / dur) ** 2, pan);
};
const click = (frame, vol, freq = 2400) => {
  const n = noise(() => freq, 2);
  add(frame, 0.05, vol, (x) => n(x) * Math.exp(-x / 0.008));
};

// 1. Bedroom: uneasy hum, heartbeat, the shadow's whisper.
const room = t.clock / t.fps;
add(0, room, 0.13, (x) => {
  const g = Math.min(1, x / 0.5) * (0.6 + (0.6 * x) / room);
  return g * (Math.sin(TAU * 55 * x) + 0.7 * Math.sin(TAU * 58.3 * x) + 0.4 * Math.sin(TAU * 110.5 * x) + 0.22 * Math.sin(TAU * 164 * x));
});
for (const b of [6, 28, 48]) {
  thump(b, 0.55, 95, 48, 0.07);
  thump(b + 6, 0.38, 85, 44, 0.07);
}
whoosh(t.whisper - 8, 0.55, 0.3, 300, 1500, -0.4);
{
  // Two breathy syllables: "stay", "down".
  const hi = noise(() => 4200, 2);
  const mid = noise((x) => (x < 0.35 ? 1900 : 900), 5);
  const voice = tone((x) => 74 - 14 * x);
  const env = (x, a, d) => (x < a || x > a + d ? 0 : Math.sin((Math.PI * (x - a)) / d));
  add(t.whisper, 0.95, 0.5, (x) => hi(x) * env(x, 0, 0.13) * 0.55 + mid(x) * (env(x, 0.1, 0.25) + env(x, 0.42, 0.42)) * 0.55 + voice(x) * (env(x, 0.1, 0.28) + env(x, 0.42, 0.48)) * 0.7, -0.35);
}
whoosh(t.clock - 11, 0.37, 0.4, 300, 3800);

// 2. Alarm clock, then the slam that stops it.
click(t.clock + 1, 0.3, 3000);
click(t.clock + t.clockFlip, 0.5, 1800);
for (let i = 0; i < 4; i++) {
  add(t.clock + t.clockFlip + i * 3, 0.065, 0.17, (x) => Math.sign(Math.sin(TAU * 1960 * x)) * 0.5 + Math.sin(TAU * 1960 * x) * 0.6);
}
whoosh(t.clock + t.clockSlam - 6, 0.2, 0.4, 500, 2200);
thump(t.clock + t.clockSlam, 0.95, 210, 58, 0.09);
click(t.clock + t.clockSlam, 1.3, 1100);
click(t.clock + t.clockSlam + 2, 0.4, 2600);

// Pulse that drives the training shots.
for (let f = t.pushups; f < t.hit + t.impact - 4; f += 12) thump(f, 0.4, 130, 50, 0.1);

// 3. Push-ups: effort breath, floor thud, pop for each rep.
for (let i = 0; i < 3; i++) {
  const f = t.pushups + i * t.repLength;
  whoosh(f + 1, 0.2, 0.2, 900, 500, 0.1);
  thump(f + t.repLength / 2, 0.55, 160, 65, 0.06);
  const o = tone((x) => 420 + i * 110 + 900 * x);
  add(f + t.repLength / 2, 0.14, 0.24, (x) => o(x) * Math.exp(-x / 0.045), 0.35);
}

// 4. Run: footsteps on each landing, night wind, street lights whipping past.
const runLen = (t.hit - t.run) / t.fps;
const wind = noise((x) => 520 + 180 * Math.sin(x * 5), 1);
add(t.run, runLen, 0.16, (x) => wind(x) * Math.min(1, x / 0.1));
for (let f = 0, i = 0; f < t.hit - t.run; f += t.stepLength, i++) {
  thump(t.run + f, 0.42, 190, 80, 0.035, i % 2 ? 0.15 : -0.15);
  click(t.run + f, 0.55, 900);
  if (f + 3 < t.hit - t.run) click(t.run + f + 3, 0.13, 700);
}
for (let n = 0; n < 4; n++) {
  const pass = (n * 860 + 410 - 1160) / 30;
  if (pass > 0 && pass < 45) whoosh(t.run + pass - 5, 0.36, 0.38, 1500, 450, -0.1);
}

// 5. The hit: rising tension, a beat of silence, then the punch.
const boom = t.hit + t.impact;
{
  const d = (t.impact - 3) / t.fps;
  const n = noise((x) => 300 + 3600 * (x / d) ** 2, 2);
  const o = tone((x) => 90 + 330 * (x / d) ** 2);
  add(t.hit, d, 0.42, (x) => (n(x) * 0.7 + o(x) * 0.4) * (x / d) ** 1.5);
}
whoosh(boom - 3, 0.12, 0.5, 900, 3000, -0.2);
thump(boom, 1.25, 230, 38, 0.3);
click(boom, 2.2, 1300);
{
  const n = noise((x) => 180 + 3200 * Math.exp(-x / 0.12), 1);
  add(boom, 1.3, 0.8, (x) => n(x) * Math.exp(-x / 0.24));
}
for (let i = 0; i < 9; i++) {
  const f0 = 2100 + Math.abs(rnd()) * 3200;
  add(boom + 2 + i * 1.4, 0.3, 0.05, (x) => Math.sin(TAU * f0 * x) * Math.exp(-x / 0.07), rnd() * 0.6);
}

// 6. Title: typed letters, underline swipe, warm final chord.
for (let i = 0; i < 6; i++) {
  const f = t.title + t.typeStart + i * t.typeEvery;
  click(f, 1.1, 1700 + (i % 3) * 260);
  thump(f, 0.28, 240, 110, 0.03);
}
whoosh(t.title + 27, 0.52, 0.3, 700, 2600, 0.1);
[73.42, 110, 146.83, 220, 293.66].forEach((f0, i) => {
  add(t.title + 38, 1.75, 0.13 / (1 + i * 0.35), (x) => (Math.sin(TAU * f0 * x) + 0.4 * Math.sin(TAU * f0 * 1.003 * x)) * Math.min(1, x / 0.12) * Math.exp(-x / 1.1), (i - 2) * 0.12);
});
[587.33, 739.99].forEach((f0, i) =>
  add(t.title + 53 + i * 4, 1.1, 0.07, (x) => Math.sin(TAU * f0 * x) * Math.exp(-x / 0.35), i ? 0.3 : -0.3),
);

// Small room echo, then level.
const echo = (ch, taps) => {
  const dry = ch.slice();
  for (const [ms, g] of taps) {
    const d = Math.round((ms / 1000) * SR);
    for (let i = d; i < N; i++) ch[i] += dry[i - d] * g;
  }
};
echo(L, [[37, 0.14], [83, 0.1], [149, 0.06], [241, 0.035]]);
echo(R, [[43, 0.14], [91, 0.1], [163, 0.06], [257, 0.035]]);
const fade = Math.round(0.3 * SR);
const wav = Buffer.alloc(44 + N * 4);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + N * 4, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(SR, 24);
wav.writeUInt32LE(SR * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  const g = Math.min(1, (N - i) / fade);
  wav.writeInt16LE(Math.round(Math.tanh(L[i] * 1.5) * 0.88 * g * 32767), 44 + i * 4);
  wav.writeInt16LE(Math.round(Math.tanh(R[i] * 1.5) * 0.88 * g * 32767), 46 + i * 4);
}
writeFileSync("public/sounds/again.wav", wav);

// Film grain: a 512 px greyscale noise tile.
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
};
const S = 512;
const raw = Buffer.alloc((S + 1) * S);
for (let y = 0; y < S; y++) for (let x = 1; x <= S; x++) raw[y * (S + 1) + x] = Math.floor((rnd() + 1) * 127.9);
const head = Buffer.alloc(13);
head.writeUInt32BE(S, 0);
head.writeUInt32BE(S, 4);
head[8] = 8;
writeFileSync(
  "public/grain.png",
  Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]),
);
console.log("Made public/sounds/again.wav and public/grain.png");
