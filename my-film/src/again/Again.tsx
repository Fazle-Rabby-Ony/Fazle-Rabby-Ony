import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Finish } from "../kit/Scene";
import { Bed, Clock, Hit, Pushups, Run, Title } from "./shots";
import t from "./timing.json";

const shots = [
  { name: "Bed", from: t.bed, C: Bed },
  { name: "Clock", from: t.clock, C: Clock },
  { name: "Push-ups", from: t.pushups, C: Pushups },
  { name: "Run", from: t.run, C: Run },
  { name: "Hit", from: t.hit, C: Hit },
  { name: "Title", from: t.title, C: Title },
];

export const Again: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {shots.map(({ name, from, C }, i) => (
        <Sequence key={name} name={name} from={from} durationInFrames={(shots[i + 1]?.from ?? t.total) - from}>
          <C />
        </Sequence>
      ))}
      <Finish frame={frame} />
      <Html5Audio src={staticFile("sounds/again.wav")} />
    </AbsoluteFill>
  );
};
