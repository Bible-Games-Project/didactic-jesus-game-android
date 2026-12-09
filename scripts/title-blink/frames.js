const img = new Image(); img.src = "img/titles1/" + encodeURIComponent("Portada Final (Mida portada Joc).png");
await img.decode();
const W = img.width, H = img.height;
const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0);
const src = g.getImageData(0, 0, W, H).data;
const px = (x, y) => { const i = (y * W + x) * 4; return [src[i], src[i + 1], src[i + 2]]; };
const luma = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function fit(xs, ys, deg) { // least squares polynomial, robust (drop outliers twice)
  let idx = xs.map((_, i) => i), coef;
  for (let pass = 0; pass < 3; pass++) {
    const n = deg + 1, A = Array.from({ length: n }, () => new Array(n + 1).fill(0));
    for (const i of idx) { const p = []; for (let k = 0; k < n; k++) p.push(xs[i] ** k);
      for (let r = 0; r < n; r++) { for (let c = 0; c < n; c++) A[r][c] += p[r] * p[c]; A[r][n] += p[r] * ys[i]; } }
    for (let c = 0; c < n; c++) { let m = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; [A[c], A[m]] = [A[m], A[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; } }
    coef = A.map((row, i) => row[n] / row[i]);
    const ev = (x) => coef.reduce((s, c, k) => s + c * x ** k, 0);
    idx = xs.map((_, i) => i).filter((i) => Math.abs(ev(xs[i]) - ys[i]) < 2.5);
  }
  return (x) => coef.reduce((s, c, k) => s + c * x ** k, 0);
}
function clipAt(c, x) {
  const k = c.findIndex((p) => p[0] >= x);
  if (k < 0) return c[c.length - 1][1];
  if (k === 0) return c[0][1];
  return c[k - 1][1] + (c[k][1] - c[k - 1][1]) * (x - c[k - 1][0]) / (c[k][0] - c[k - 1][0]);
}
const EYES = __EYES__;
const FRAMES = __FRAMES__;
const result = {};
for (const e of EYES) {
  const [x0, y0, x1, y1] = e.box, ref = px(e.skin[0], e.skin[1]);
  const xs = [], ts = [], bs = [], raw = {};
  for (let x = x0; x <= x1; x++) {
    let top = -1, bot = -1;
    for (let y = y0; y <= y1; y++) if (luma(px(x, y)) < e.dark) { top = y; break; }
    for (let y = y1; y >= y0; y--) if (dist(px(x, y), ref) > e.diff) { bot = y; break; }
    if (top < 0 || bot - top < 2) continue;
    raw[x] = [top, bot];
    if (x >= e.fit[0] && x <= e.fit[1]) { xs.push(x - x0); ts.push(top); bs.push(bot); }
  }
  // the eye spans from the first to the last fitted column; ends taper to a point
  const T0 = fit(xs, ts, 2), B0 = fit(xs, bs, 2);
  const xa = e.fit[0], xb = e.fit[1];
  e.T = (x) => e.clipTop ? Math.max(T0(x - x0), clipAt(e.clipTop, x) + 1) : T0(x - x0); e.B = (x) => B0(x - x0);
  // mask of the whole eye (to be covered by skin when closed)
  e.mask = {};
  const mg = e.margin || 2;
  for (let x = xa - mg; x <= xb + mg; x++) {
    let t = e.T(x) - 1.5 - (e.topPad || 0), b = e.B(x) + 0.5;
    const r = raw[x];
    if (r && Math.abs(r[0] - e.T(x)) < 4) t = Math.min(t, r[0] - 1 - (e.topPad || 0));
    if (r && Math.abs(r[1] - e.B(x)) < 4) b = Math.max(b, r[1]);
    if (x < xa || x > xb) { const k = Math.min(1, (x < xa ? xa - x : x - xb) / (mg + 1)); const m = (t + b) / 2; t = Math.round(t + (m - 1 - t) * k); b = Math.round(b + (m + 1 - b) * k); }
    // clipTop: a line the lid never goes above (hair crossing the eye's corner stays)
    if (e.clipTop) t = Math.max(t, clipAt(e.clipTop, x));
    e.mask[x] = [Math.floor(t), Math.ceil(b)];
  }
  e.xa = xa; e.xb = xb;
}
// skin fill: smooth diffusion from the pixels around each eye's mask
const fillImg = new Float32Array(W * H * 3);
for (const e of EYES) {
  const inM = (x, y) => e.mask[x] && y >= e.mask[x][0] && y <= e.mask[x][1];
  const pts = []; for (const x in e.mask) for (let y = e.mask[x][0]; y <= e.mask[x][1]; y++) pts.push([+x, y]);
  const val = new Map(); const key = (x, y) => y * W + x;
  const ref = px(e.skin[0], e.skin[1]);
  const okOut = (x, y) => { const c = px(x, y); if (e.okLuma) return luma(c) > e.okLuma; return dist(c, ref) < (e.tol || 40) && luma(c) > luma(ref) - (e.tol || 40) * 0.6; };
  const get = (x, y) => inM(x, y) ? val.get(key(x, y)) : okOut(x, y) ? px(x, y) : null;
  const avg = ref;
  for (const [x, y] of pts) val.set(key(x, y), avg.slice());
  for (let it = 0; it < 1500; it++) for (const [x, y] of pts) {
    const n = [get(x - 1, y), get(x + 1, y), get(x, y - 1), get(x, y + 1)];
    // the eye's lower edge is not skin: only use what is above, left, right and below the mask
    const ok = n.filter(Boolean); if (!ok.length) continue;
    val.set(key(x, y), [0, 1, 2].map((j) => ok.reduce((t, c) => t + c[j], 0) / ok.length));
  }
  let lc = [0, 0, 0], ln = 0;
  for (const x in e.mask) for (let y = e.mask[x][0] - 7; y < e.mask[x][0] - 2; y++) if (okOut(+x, y)) { const c = px(+x, y); lc = lc.map((v, j) => v + c[j]); ln++; }
  lc = ln ? lc.map((v) => v / ln) : ref;
  const lb = e.lidBlend || 0;
  e.fill = (x, y) => val.get(key(x, y)).map((v, j) => v * (1 - lb) + lc[j] * lb);
  e.lc = lc;
}
const people = {};
for (const e of EYES) (people[e.who] ||= []).push(e);
for (const [who, eyes] of Object.entries(people)) {
  const bx0 = Math.min(...eyes.map((e) => e.box[0])) - 3, by0 = Math.min(...eyes.map((e) => e.box[1])) - 3;
  const bx1 = Math.max(...eyes.map((e) => e.box[2])) + 3, by1 = Math.max(...eyes.map((e) => e.box[3])) + 3;
  const bw = bx1 - bx0 + 1, bh = by1 - by0 + 1;
  const sheet = document.createElement("canvas"); sheet.width = bw; sheet.height = bh * FRAMES.length;
  const sg = sheet.getContext("2d");
  FRAMES.forEach((f, fi) => {
    const fc = document.createElement("canvas"); fc.width = bw; fc.height = bh;
    const fg = fc.getContext("2d"); fg.drawImage(img, bx0, by0, bw, bh, 0, 0, bw, bh);
    const d = fg.getImageData(0, 0, bw, bh);
    for (const e of eyes) for (const xk in e.mask) {
      const x = +xk, [t, b] = e.mask[x];
      const lid = e.T(x) + f * (e.B(x) - e.T(x));
      for (let y = t; y <= b; y++) {
        if (y > lid + 0.5) break;
        let c = e.fill(x, y);
        if (y === t && luma(px(x, y)) > 110) c = c.map((v, j) => (v + px(x, y)[j]) / 2);
        // soft ends: the outermost columns blend into the picture
        const edge = Math.min(x - e.xa + (e.margin || 2), e.xb + (e.margin || 2) - x);
        if (edge < 2) { const k = (edge + 1) / 3; c = c.map((v, j) => v * k + px(x, y)[j] * (1 - k)); }
        const near = lid - y; // darker lid skin right above the lash line
        if (near < 3) c = c.map((v) => v * (0.9 + near * 0.033));
        const i = ((y - by0) * bw + (x - bx0)) * 4;
        d.data[i] = c[0]; d.data[i + 1] = c[1]; d.data[i + 2] = c[2];
      }
    }
    fg.putImageData(d, 0, 0);
    // the lash line along the lid: tapered, thickest at the outer corner
    for (const e of eyes) {
      const pts = [];
      for (let x = e.xa - 0.5; x <= e.xb + 0.5; x += 0.5) {
        const lid = e.T(x) + f * (e.B(x) - e.T(x));
        const u = (x - e.xa) / (e.xb - e.xa), outer = e.outer === "left" ? 1 - u : u;
        const w = (f < 1 ? e.lashOpen : e.lashClosed) * (0.45 + 0.75 * Math.sin(Math.PI * Math.min(1, outer * 0.85 + 0.1)) ** 0.6 * (0.5 + 0.5 * outer));
        pts.push([x - bx0 + 0.5, lid - by0 + 0.5, w]);
      }
      fg.fillStyle = e.color; fg.beginPath();
      pts.forEach(([x, y, w], i) => i ? fg.lineTo(x, y - w * (f < 1 ? 0.75 : 0.5)) : fg.moveTo(x, y - w * 0.5));
      for (let i = pts.length - 1; i >= 0; i--) { const [x, y, w] = pts[i]; fg.lineTo(x, y + w * (f < 1 ? 0.25 : 0.5)); }
      fg.closePath(); fg.fill();
      // a couple of lashes at the outer corner
      if (f >= 0.8 && e.flick) {
        const xo = e.outer === "left" ? e.xa : e.xb, s = e.outer === "left" ? -1 : 1;
        const yo = e.T(xo) + f * (e.B(xo) - e.T(xo));
        fg.strokeStyle = e.color; fg.lineCap = "round";
        for (const [dx, dy, lw] of e.flick) { fg.lineWidth = lw; fg.beginPath(); fg.moveTo(xo - bx0 + 0.5 - s * 2, yo - by0 + 0.5); fg.quadraticCurveTo(xo - bx0 + 0.5 + s * dx * 0.6, yo - by0 + 0.5, xo - bx0 + 0.5 + s * dx, yo - by0 + 0.5 + dy); fg.stroke(); }
      }
    }
    // keep only changed pixels
    const out = fg.getImageData(0, 0, bw, bh);
    const base = g.getImageData(bx0, by0, bw, bh).data;
    for (let i = 0; i < base.length; i += 4) if (Math.abs(base[i] - out.data[i]) + Math.abs(base[i + 1] - out.data[i + 1]) + Math.abs(base[i + 2] - out.data[i + 2]) < 3) out.data[i + 3] = 0;
    sg.putImageData(out, 0, fi * bh);
  });
  result[who] = sheet.toDataURL();
  result[who + "_box"] = [bx0, by0, bw, bh];
  const s = 7, pv = document.createElement("canvas"); pv.width = bw * s * 2; pv.height = bh * s * Math.ceil((FRAMES.length + 1) / 2);
  const pg = pv.getContext("2d"); pg.imageSmoothingEnabled = false;
  for (let k = 0; k <= FRAMES.length; k++) {
    const X = (k % 2) * bw * s, Y = Math.floor(k / 2) * bh * s;
    pg.drawImage(img, bx0, by0, bw, bh, X, Y, bw * s, bh * s);
    if (k) pg.drawImage(sheet, 0, (k - 1) * bh, bw, bh, X, Y, bw * s, bh * s);
  }
  result[who + "_preview"] = pv.toDataURL();
}
return result;
