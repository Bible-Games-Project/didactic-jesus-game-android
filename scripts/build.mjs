// Copies the RPG Maker MZ web export into dist/, which is where the bgp-admin
// deploy workflows look for the built web app before wrapping it with Capacitor.
// RPG Maker has no build step of its own, so this is only a copy.
//
// Files ending in "_" (e.g. "Battle1.ogg_", "IconSet.png_") are the game's
// encrypted assets, not leftovers: an encrypted RPG Maker export needs them all.
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const GAME_ENTRIES = ["index.html", "audio", "css", "data", "effects", "fonts", "icon", "img", "js"];

rmSync("dist", { recursive: true, force: true });
for (const entry of GAME_ENTRIES) {
  cpSync(entry, `dist/${entry}`, { recursive: true, filter: (path) => !path.endsWith(".DS_Store") });
}
console.log("Copied the game into dist/");

// Plugin settings that change per build (written into dist/js/plugins.js only).
function setPluginParameters(name, values) {
  const file = "dist/js/plugins.js";
  const lines = readFileSync(file, "utf8").split("\n");
  const line = lines.findIndex((l) => l.startsWith(`{"name":"${name}"`));
  if (line < 0) throw new Error(`${name} is missing from js/plugins.js`);
  const comma = lines[line].endsWith(",") ? "," : "";
  const entry = JSON.parse(lines[line].replace(/,$/, ""));
  Object.assign(entry.parameters, values);
  lines[line] = JSON.stringify(entry) + comma;
  writeFileSync(file, lines.join("\n"));
}
const env = process.env;

// Demo builds (BGP_DEMO=1 bun run build): the game ends after the Annunciation at the
// well (js/plugins/BGP_Demo.js). BGP_STORE_URL changes where "Get the full game" leads.
if (env.BGP_DEMO === "1") {
  setPluginParameters("BGP_Demo", { demo: "true", ...(env.BGP_STORE_URL != null && { storeUrl: env.BGP_STORE_URL }) });
  console.log("Demo version: ends after the Annunciation at the well");
}

// Joan Sabé's "Rate the game" (js/plugins/BGP_Creator.js): BGP_PLATFORM=steam for the
// desktop build; BGP_RATE_ANDROID for an app with another Google Play page. The demo is
// rated on the demo app's own page (com.biblegamesproject.didacticjesusgame).
const DEMO_ANDROID = "https://play.google.com/store/apps/details?id=com.biblegamesproject.didacticjesusgame";
const rateAndroid = env.BGP_RATE_ANDROID || (env.BGP_DEMO === "1" ? DEMO_ANDROID : "");
const creator = {
  ...(env.BGP_PLATFORM && { platform: env.BGP_PLATFORM }),
  ...(rateAndroid && { rateAndroid }),
};
if (Object.keys(creator).length) {
  setPluginParameters("BGP_Creator", creator);
  console.log("Joan Sabé's links:", creator);
}

// The preview site only (not the apps, not Steam): the short videos waiting for the owner's
// OK and the narrator's voice choice, at /review/ (video/README.md).
if ((env.GITHUB_WORKFLOW || "").startsWith("Preview") || env.BGP_REVIEW === "1") {
  cpSync("video/review", "dist/review", { recursive: true });
  console.log("Added the videos to review: dist/review/");
  // the weekly reels made from the console's Videos page (served at /shorts/<id>.mp4)
  if (existsSync("public/shorts")) cpSync("public/shorts", "dist/shorts", { recursive: true });
}
