// Draws the blinking eyes of the two people on the title picture into
// img/system/TitleBlink_Jesus.png and TitleBlink_Woman.png (3 frames each, stacked:
// eyes 45% closed, 80% closed, closed). The eyes and their lids are found in the
// picture itself; eyes.json says where to look. Shown by BGP_Frontend.js (TITLE_BLINK).
//   bun run build && node scripts/title-blink/make.mjs
// Needs the `play` browser of the console (/opt/bgp-agent/play.mjs).
import { openGame } from "/opt/bgp-agent/play.mjs";
import { readFileSync, writeFileSync } from "node:fs";
const here = new URL(".", import.meta.url).pathname;
const code = readFileSync(here + "frames.js", "utf8")
  .replace("__EYES__", readFileSync(here + "eyes.json", "utf8"))
  .replace("__FRAMES__", "[0.45, 0.8, 1]");
const game = await openGame(new URL("../../dist", import.meta.url).pathname);
const out = await game.page.evaluate(`(async () => { ${code} })()`);
for (const who of ["jesus", "woman"]) {
  const name = `TitleBlink_${who[0].toUpperCase()}${who.slice(1)}.png`;
  writeFileSync(new URL(`../../img/system/${name}`, import.meta.url), Buffer.from(out[who].split(",")[1], "base64"));
  console.log(name, "box on the picture (x, y, width, height of one frame):", out[who + "_box"].join(", "));
}
await game.close();
