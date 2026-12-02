// Draws the place names of the map of Israel in each language:
//   node scripts/i18n/map-labels/make.mjs fr de …   -> img/pictures/Mapa Israel Png_<code>.png
// Needs (not in the repo): the @fontsource packages unpacked in $FONTS (default /tmp/fonts:
// uncial-antiqua, kurale, amiri, noto-serif-jp/kr/sc, `npm pack @fontsource/<name>` + tar xf),
// Playwright + Chromium, and `sharp` in $SHARP_DIR/node_modules (makes the 256-colour PNG).
// Erases the old labels (inpaint.js), then draws names.js at the places in labels.js (draw.js).
import { createServer } from "node:http";
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { chromium } from "/opt/bgp-agent/node_modules/playwright-core/index.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "../../..");
const fonts = process.env.FONTS ?? "/tmp/fonts";
const langs = process.argv.slice(2);
if (!langs.length) { console.log("usage: node make.mjs <code> …"); process.exit(1); }

const css = readdirSync(fonts).filter(d => !d.endsWith(".tgz")).map(d => {
  const p = join(fonts, d, "package");
  const f = existsSync(join(p, "700.css")) && !/uncial|kurale/.test(d) ? "700.css" : "index.css";
  return `<link rel="stylesheet" href="/fonts/${d}/package/${f}">`;
}).join("\n");
const page = `<!doctype html><html><head>${css}</head><body></body></html>`;
const script = ["labels.js", "names.js", "inpaint.js", "draw.js"].map(f => readFileSync(join(here, f), "utf8")).join("\n");
const types = { ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".css": "text/css; charset=utf-8" };
const srv = createServer((q, r) => {
  const url = decodeURIComponent(q.url.split("?")[0]);
  if (url === "/blank.html") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(page); }
  if (url === "/all.js") { r.writeHead(200, { "content-type": "text/javascript; charset=utf-8" }); return r.end(script); }
  const p = url === "/map.png" ? join(repo, "img/pictures/Mapa Israel Png.png") : url.startsWith("/fonts/") ? join(fonts, url.slice(7)) : null;
  if (!p || !existsSync(p)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": types[extname(p)] || "application/octet-stream" }); r.end(readFileSync(p));
});
await new Promise(ok => srv.listen(0, ok));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium" });
const tab = await browser.newPage();
tab.on("console", m => console.log("[page]", m.text()));
tab.on("pageerror", e => console.log("[pageerror]", e.message));
await tab.goto(`http://127.0.0.1:${srv.address().port}/blank.html`);
await tab.addScriptTag({ url: "/all.js" });
const out = await tab.evaluate(a => main(a), { langs });
await browser.close(); srv.close();

const sharp = createRequire(join(process.env.SHARP_DIR ?? "/tmp/sharp", "x.js"))("sharp");
for (const [name, url] of Object.entries(out)) {
  const code = name.replace(/^out-|\.png$/g, "");
  const file = join(repo, `img/pictures/Mapa Israel Png_${code}.png`);
  await sharp(Buffer.from(url.split(",")[1], "base64")).removeAlpha()
    .png({ palette: true, colours: 256, quality: 95, dither: 1, compressionLevel: 9, effort: 10 }).toFile(file);
  console.log("wrote", file);
}
