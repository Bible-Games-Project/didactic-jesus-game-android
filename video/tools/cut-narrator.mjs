// Cuts the teacher out of the title picture (video/narrator/teacher.png), once.
// Needs a background-removal model, too big for the repository: in an empty folder
//   npm i --ignore-scripts @imgly/background-removal-node onnxruntime-node@1.17.0 pngjs
// then: node video/tools/cut-narrator.mjs <that folder> [x y size]
// The crop (700 160 560) and the offsets of her eyes and mouth are in teacher.json.
import fs from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const [mods, X = 700, Y = 160, S = 560] = process.argv.slice(2);
if (!mods) throw new Error("usage: node cut-narrator.mjs <folder with the npm packages> [x y size]");
const require = createRequire(join(mods, "x.js"));
const { PNG } = require("pngjs");
const ort = require("onnxruntime-node");
const ROOT = new URL("../../", import.meta.url).pathname;
const dir = join(mods, "node_modules/@imgly/background-removal-node/dist/");
const res = JSON.parse(fs.readFileSync(dir + "resources.json"));
const m = res["/models/medium"];
const buf = Buffer.alloc(m.size);
for (const c of m.chunks) fs.readFileSync(dir + c.hash).copy(buf, c.offsets[0]);
const sess = await ort.InferenceSession.create(buf);
const img = PNG.sync.read(fs.readFileSync(join(ROOT, "img/titles1/Portada Final (Mida portada Joc).png")));
const x0 = +X, y0 = +Y, s = +S, N = 1024;
const px = (x, y, c) => img.data[(Math.min(img.height - 1, y) * img.width + Math.min(img.width - 1, x)) * 4 + c];
const data = new Float32Array(3 * N * N);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const fx = x0 + (i + 0.5) * s / N - 0.5, fy = y0 + (j + 0.5) * s / N - 0.5;
  const ix = Math.floor(fx), iy = Math.floor(fy), ax = fx - ix, ay = fy - iy;
  for (let c = 0; c < 3; c++) {
    const v = px(ix, iy, c) * (1 - ax) * (1 - ay) + px(ix + 1, iy, c) * ax * (1 - ay) + px(ix, iy + 1, c) * (1 - ax) * ay + px(ix + 1, iy + 1, c) * ax * ay;
    data[c * N * N + j * N + i] = (v - 128) / 256;
  }
}
const out = await sess.run({ [sess.inputNames[0]]: new ort.Tensor("float32", data, [1, 3, N, N]) });
const mask = out[sess.outputNames[0]].data;
const o = new PNG({ width: s, height: s });
for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
  const mi = Math.min(N - 1, Math.floor((y + 0.5) * N / s)) * N + Math.min(N - 1, Math.floor((x + 0.5) * N / s));
  const k = (y * s + x) * 4;
  for (let c = 0; c < 3; c++) o.data[k + c] = px(x0 + x, y0 + y, c);
  o.data[k + 3] = Math.max(0, Math.min(255, Math.round(mask[mi] * 255)));
}
// edges: take the colour of the hair/skin next to them, not the sky behind (no blue fringe)
const d = Buffer.from(o.data), M = s;
for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
  const k = (y * M + x) * 4, al = d[k + 3];
  if (al === 0 || al >= 245) continue;
  let r = 0, g = 0, b = 0, c = 0;
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const xx = x + dx, yy = y + dy;
    if (xx < 0 || yy < 0 || xx >= M || yy >= M) continue;
    const q = (yy * M + xx) * 4;
    if (d[q + 3] >= 245) { r += d[q]; g += d[q + 1]; b += d[q + 2]; c++; }
  }
  if (c) { o.data[k] = r / c; o.data[k + 1] = g / c; o.data[k + 2] = b / c; } else o.data[k + 3] = Math.round(al * 0.5);
}
for (let i = 0; i < M * M; i++) {
  const k = i * 4, [r, g, b] = [d[k], d[k + 1], d[k + 2]];
  if (b > r + 40 && b > g + 10 && d[k + 3] < 255 && d[k + 3] > 0) o.data[k + 3] = Math.round(o.data[k + 3] * 0.3);
}
fs.writeFileSync(join(ROOT, "video/narrator/teacher.png"), PNG.sync.write(o));
console.log("video/narrator/teacher.png");
