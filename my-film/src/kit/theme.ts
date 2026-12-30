import { continueRender, delayRender, staticFile } from "remotion";

export const MINT = "#7FD1C0";
export const CORAL = "#FF4D6D";
export const LINE = "#6b7078";
export const FLOOR_Y = 850;
export const FONT = "Comic Neue";

const handle = delayRender("Loading Comic Neue");
new FontFace(
  FONT,
  `url(${staticFile("fonts/comic-neue-latin-700-normal.woff2")}) format("woff2")`,
  { weight: "700" },
)
  .load()
  .then((f) => {
    document.fonts.add(f);
    continueRender(handle);
  });
