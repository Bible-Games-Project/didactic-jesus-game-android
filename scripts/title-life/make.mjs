// Cuts the sky boxes of the title picture into layers for moving clouds:
// img/system/TitleSky_*.png (three layers stacked: sky without clouds, clouds,
// what is in front). Shown by BGP_Frontend.js (TITLE_LIFE). Boxes in boxes.json.
//   bun run build && node scripts/title-life/make.mjs
// Needs the `play` browser of the console (/opt/bgp-agent/play.mjs).
import { openGame } from "/opt/bgp-agent/play.mjs";
import { readFileSync, writeFileSync } from "node:fs";
const here = new URL(".", import.meta.url).pathname;
const code = readFileSync(here + "layers.js", "utf8")
  .replace("__PICTURE__", JSON.stringify("Portada Final (Mida portada Joc).png"))
  .replace("__BOXES__", readFileSync(here + "boxes.json", "utf8"));
const game = await openGame(new URL("../../dist", import.meta.url).pathname);
const out = await game.page.evaluate(`(async () => { ${code} })()`);
for (const [name, data] of Object.entries(out)) {
  writeFileSync(new URL(`../../img/system/${name}.png`, import.meta.url), Buffer.from(data.split(",")[1], "base64"));
  console.log(`img/system/${name}.png`);
}
await game.close();
