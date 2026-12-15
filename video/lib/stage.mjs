// Opens the built game (dist/) in filming mode (?film=1, js/plugins/BGP_Film.js) in a
// headless Chromium of 1080x1920, with the studio overlay (video/studio/) on top.
import { serveFolder, chromiumPath, CHROMIUM_ARGS } from "/opt/bgp-agent/play.mjs";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { createRequire } from "node:module";

const require = createRequire("/opt/bgp-agent/play.mjs");
const { chromium } = require("playwright-core");
export const ROOT = new URL("../../", import.meta.url).pathname;
export const VIDEO = new URL("../", import.meta.url).pathname;
const TYPES = { ".png": "image/png", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf" };

export async function openStage({ width = 1080, height = 1920, log = () => {} } = {}) {
  if (!existsSync(join(ROOT, "dist/index.html"))) throw new Error("Build the game first: bun run build");
  const served = await serveFolder(join(ROOT, "dist"));
  const browser = await chromium.launch({ executablePath: chromiumPath(), args: [...CHROMIUM_ARGS, "--no-proxy-server"] });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.on("console", m => { if (["error", "warning"].includes(m.type())) log(`console ${m.type()}: ${m.text()}`); });
  page.on("pageerror", e => log(`uncaught error: ${e.stack || e.message}`));
  // the studio's files (video/studio/, video/narrator/) at /__video/
  await page.route("**/__video/**", route => {
    const rel = decodeURIComponent(new URL(route.request().url()).pathname.replace(/^\/__video\//, ""));
    const file = join(VIDEO, rel);
    if (!file.startsWith(VIDEO) || !existsSync(file)) return route.fulfill({ status: 404, body: "" });
    route.fulfill({ status: 200, contentType: TYPES[extname(file)] || "application/octet-stream", body: readFileSync(file) });
  });
  await page.goto(served.url + "?film=1", { waitUntil: "load", timeout: 60000 });
  await page.waitForFunction(() => window.BGP_Film && window.$dataSystem && window.SceneManager && SceneManager._scene, null, { timeout: 60000 });
  return {
    page,
    close: async () => { await browser.close().catch(() => {}); await served.close(); },
  };
}
