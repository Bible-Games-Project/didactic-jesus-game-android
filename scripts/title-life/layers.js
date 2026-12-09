// Runs in the browser (see make.mjs). Splits each sky box of the title picture into
// three layers, stacked in one image: the sky without clouds, the clouds alone (they
// can move) and what is in front of the clouds (trees, hair, mountains...).
const img = new Image(); img.src = "img/titles1/" + encodeURIComponent(__PICTURE__); await img.decode();
const W = img.width, H = img.height;
const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0);
const src = g.getImageData(0, 0, W, H).data;
const BOXES = __BOXES__;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function solve(A, y) { // normal equations, Gauss-Jordan
  const n = A[0].length, M = Array.from({ length: n }, () => new Array(n + 1).fill(0));
  for (let i = 0; i < A.length; i++) for (let r = 0; r < n; r++) { for (let c = 0; c < n; c++) M[r][c] += A[i][r] * A[i][c]; M[r][n] += A[i][r] * y[i]; }
  for (let c = 0; c < n; c++) { let m = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[m][c])) m = r; [M[c], M[m]] = [M[m], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
  return M.map((row, i) => row[n] / row[i]);
}
const terms = (x, y) => { const u = x / 640 - 1, v = y / 360 - 1; return [1, u, v, u * u, u * v, v * v]; };
const result = {};
for (const box of BOXES) {
  const [x0, y0, x1, y1] = box.rect, bw = x1 - x0, bh = y1 - y0;
  // 1. the sky: a smooth fit of the clear blue pixels
  const A = [], R = [], G = [], B = [];
  for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) {
    const i = (y * W + x) * 4, r = src[i], gg = src[i + 1], b = src[i + 2];
    if (b - r > 110 && b > 170 && gg < b - 20) { A.push(terms(x, y)); R.push(r); G.push(gg); B.push(b); }
  }
  const cr = solve(A, R), cg = solve(A, G), cb = solve(A, B);
  const lo = [Math.min(...R), Math.min(...G), Math.min(...B)], hi = [Math.max(...R), Math.max(...G), Math.max(...B)];
  const sky = (x, y) => { const t = terms(x, y); const d = (c) => c.reduce((s, k, j) => s + k * t[j], 0); return [d(cr), d(cg), d(cb)].map((v, j) => Math.min(hi[j], Math.max(lo[j], v))); };
  // what stays in front of the clouds: warm or green colours (logo, hair, trees),
  // very dark outlines, and everything below the "ground" line (mountains)
  const ground = (x) => {
    const p = box.ground; if (!p) return Infinity;
    const k = p.findIndex((q) => q[0] >= x);
    if (k < 0) return p[p.length - 1][1]; if (k === 0) return p[0][1];
    return p[k - 1][1] + (p[k][1] - p[k - 1][1]) * (x - p[k - 1][0]) / (p[k][0] - p[k - 1][0]);
  };
  const fg = new Float32Array(bw * bh);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y * W + x) * 4, r = src[i], gg = src[i + 1], b = src[i + 2];
    const l = 0.299 * r + 0.587 * gg + 0.114 * b;
    const warm = Math.max(smooth(12, 32, r - b), smooth(12, 32, gg - b));
    const solid = Math.max(0, ...(box.solid || []).map(([a, b2, c, d]) => {
      if (x < a || y < b2 || x >= c || y >= d) return 0;
      const e = Math.min(a > x0 ? x - a : 99, b2 > y0 ? y - b2 : 99, c < x1 ? c - 1 - x : 99, d < y1 ? d - 1 - y : 99);
      return Math.min(1, (e + 1) / 8);
    }));
    fg[(y - y0) * bw + (x - x0)] = Math.max(warm, smooth(80, 60, l), smooth(150, 130, b), solid, y >= ground(x) - 1 ? 1 : 0);
  }
  // grow by one pixel so the edges of trees and letters stay whole
  const fg2 = fg.slice();
  for (let y = 1; y < bh - 1; y++) for (let x = 1; x < bw - 1; x++) {
    const k = y * bw + x; fg2[k] = Math.max(fg[k], 0.6 * Math.max(fg[k - 1], fg[k + 1], fg[k - bw], fg[k + bw]));
  }
  // the clouds alone: how much each pixel differs from the sky (alpha) and the colour
  // that gives back the picture over the sky, so they can move over a still sky
  const n = bw * bh, ca = new Float32Array(n), cc = new Float32Array(n * 3), known = new Uint8Array(n);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y * W + x) * 4, k = (y - y0) * bw + (x - x0), s = sky(x, y);
    if (fg2[k] > 0.1) continue;
    let a = 0;
    for (let j = 0; j < 3; j++) { const p = src[i + j]; a = Math.max(a, p > s[j] ? (p - s[j]) / (255 - s[j]) : (s[j] - p) / s[j]); }
    a = Math.min(1, a); ca[k] = a; known[k] = 1;
    for (let j = 0; j < 3; j++) cc[k * 3 + j] = a * (s[j] + (src[i + j] - s[j]) / Math.max(a, 1e-3)); // premultiplied
  }
  // behind trees and hair the clouds go on a little, softly and fading, so moving
  // them shows no cut
  const orig = known.slice(), dist = new Uint8Array(n);
  for (let pass = 1; pass <= 30; pass++) {
    const add = [];
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const k = y * bw + x; if (known[k]) continue;
      let m = 0, a = 0, c0 = 0, c1 = 0, c2 = 0;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= bw || yy >= bh) continue;
        const q = yy * bw + xx; if (!known[q]) continue;
        m++; a += ca[q]; c0 += cc[q * 3]; c1 += cc[q * 3 + 1]; c2 += cc[q * 3 + 2];
      }
      if (m) add.push([k, a / m, c0 / m, c1 / m, c2 / m]);
    }
    for (const [k, a, c0, c1, c2] of add) { known[k] = 1; dist[k] = pass; ca[k] = a; cc[k * 3] = c0; cc[k * 3 + 1] = c1; cc[k * 3 + 2] = c2; }
  }
  for (let it = 0; it < 40; it++) for (let y = 1; y < bh - 1; y++) for (let x = 1; x < bw - 1; x++) {
    const k = y * bw + x; if (orig[k] || !known[k]) continue;
    let m = 0, a = 0, c0 = 0, c1 = 0, c2 = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const q = k + dy * bw + dx; if (!known[q]) continue;
      m++; a += ca[q]; c0 += cc[q * 3]; c1 += cc[q * 3 + 1]; c2 += cc[q * 3 + 2];
    }
    ca[k] = a / m; cc[k * 3] = c0 / m; cc[k * 3 + 1] = c1 / m; cc[k * 3 + 2] = c2 / m;
  }
  for (let k = 0; k < n; k++) if (dist[k]) {
    const f = Math.max(0, 1 - dist[k] / 30); ca[k] *= f; cc[k * 3] *= f; cc[k * 3 + 1] *= f; cc[k * 3 + 2] *= f;
  }
  // image: row 1 the sky (bw wide), row 2 the clouds (pad more on each side, mirrored,
  // so they never run out at the edges), row 3 what is in front (bw wide)
  const pad = box.pad || 24, ow = bw + 2 * pad;
  const out = new ImageData(ow, bh * 3);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y * W + x) * 4, p = [src[i], src[i + 1], src[i + 2]], s = sky(x, y);
    const k = ((y - y0) * ow + (x - x0)) * 4, front = fg2[(y - y0) * bw + (x - x0)];
    for (let j = 0; j < 3; j++) out.data[k + j] = Math.round(s[j]);
    out.data[k + 3] = 255;
    const k3 = k + ow * bh * 8;
    if (front > 0.02) { for (let j = 0; j < 3; j++) out.data[k3 + j] = p[j]; out.data[k3 + 3] = Math.round(front * 255); }
  }
  for (let y = 0; y < bh; y++) for (let x = -pad; x < bw + pad; x++) {
    const sx = x < 2 ? 4 - x : x > bw - 3 ? 2 * (bw - 3) - x : x, q = y * bw + sx, a = ca[q];
    const k = ((bh + y) * ow + x + pad) * 4;
    if (a <= 0) continue;
    for (let j = 0; j < 3; j++) out.data[k + j] = Math.round(Math.min(255, Math.max(0, cc[q * 3 + j] / a)));
    out.data[k + 3] = Math.round(a * 255);
  }
  const c = document.createElement("canvas"); c.width = ow; c.height = bh * 3;
  c.getContext("2d").putImageData(out, 0, 0);
  result[box.name] = c.toDataURL();
}
return result;
