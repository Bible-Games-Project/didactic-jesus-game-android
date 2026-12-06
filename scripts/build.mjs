// Copies the RPG Maker MZ web export into dist/, which is where the bgp-admin
// deploy workflows look for the built web app before wrapping it with Capacitor.
// RPG Maker has no build step of its own, so this is only a copy.
//
// Files ending in "_" (e.g. "Battle1.ogg_", "IconSet.png_") are the game's
// encrypted assets, not leftovers: an encrypted RPG Maker export needs them all.
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const GAME_ENTRIES = ["index.html", "audio", "css", "data", "effects", "fonts", "icon", "img", "js"];

rmSync("dist", { recursive: true, force: true });
for (const entry of GAME_ENTRIES) {
  cpSync(entry, `dist/${entry}`, { recursive: true, filter: (path) => !path.endsWith(".DS_Store") });
}
console.log("Copied the game into dist/");

// Demo builds (BGP_DEMO=1 bun run build): the game ends after the Annunciation at the
// well (js/plugins/BGP_Demo.js). BGP_STORE_URL changes where "Get the full game" leads.
if (process.env.BGP_DEMO === "1") {
  const file = "dist/js/plugins.js";
  const text = readFileSync(file, "utf8");
  const line = text.split("\n").findIndex((l) => l.startsWith('{"name":"BGP_Demo"'));
  if (line < 0) throw new Error("BGP_Demo is missing from js/plugins.js");
  const lines = text.split("\n");
  const comma = lines[line].endsWith(",") ? "," : "";
  const entry = JSON.parse(lines[line].replace(/,$/, ""));
  entry.parameters.demo = "true";
  if (process.env.BGP_STORE_URL != null) entry.parameters.storeUrl = process.env.BGP_STORE_URL;
  lines[line] = JSON.stringify(entry) + comma;
  writeFileSync(file, lines.join("\n"));
  console.log("Demo version: ends after the Annunciation at the well");
}
