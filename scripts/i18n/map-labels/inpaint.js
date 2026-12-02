const S = 2048 / 2000;
function isText(kind, r, g, b) {
  if (kind === "white") return Math.min(r, g, b) >= 205 && Math.max(r, g, b) - Math.min(r, g, b) < 45;
  if (kind === "gold") return r > 190 && g > 140 && b < 130 && r - b > 80;
  if (kind === "blue") return b > 160 && b - r > 60;
}
async function loadImage(src) { const i = new Image(); i.src = src; await i.decode(); return i; }
function clean(ctx, W, H, labels, D) {
  const id = ctx.getImageData(0, 0, W, H), px = id.data, orig = new Uint8ClampedArray(px);
  const boxes = [];
  for (const [name, b, kind, opt = {}] of labels) {
    if (opt.tile) { // banner: repeat a clean stretch of the same banner (its edges are straight)
      const [s1, s2, d1, d2, ty1, ty2] = opt.tile, n = s2 - s1;
      for (let x = d1; x < d2; x++) { const k = (x - d1) % (2 * n), sx = k < n ? s2 - 1 - k : s1 + (k - n);
        for (let y = ty1; y < ty2; y++) { const i = (y * W + x) * 4, j = (y * W + sx) * 4; px[i] = orig[j]; px[i+1] = orig[j+1]; px[i+2] = orig[j+2]; } }
      continue; }
    const x1 = Math.floor(b[0] * S), y1 = Math.floor(b[1] * S), x2 = Math.ceil(b[2] * S), y2 = Math.ceil(b[3] * S);
    const w = x2 - x1, h = y2 - y1;
    let m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y1 + y) * W + x1 + x) * 4; if (isText(kind, px[i], px[i+1], px[i+2])) m[y*w+x] = 1; }
    // drop isolated specks (needs >= 3 text neighbours)
    // dilate
    for (let k = 0; k < D; k++) { const n = m.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!m[y*w+x]) { if ((x>0&&m[y*w+x-1])||(x<w-1&&m[y*w+x+1])||(y>0&&m[(y-1)*w+x])||(y<h-1&&m[(y+1)*w+x])) n[y*w+x]=1; } m = n; }
    // add a margin of known pixels around the box for filling
    const P = 6, X1 = Math.max(0, x1 - P), Y1 = Math.max(0, y1 - P), X2 = Math.min(W, x2 + P), Y2 = Math.min(H, y2 + P), WW = X2 - X1, HH = Y2 - Y1;
    const M = new Uint8Array(WW * HH);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y*w+x]) M[(y + y1 - Y1) * WW + x + x1 - X1] = 1;
    const f = new Float32Array(WW * HH * 3); const known = new Uint8Array(WW * HH);
    for (let y = 0; y < HH; y++) for (let x = 0; x < WW; x++) { const j = y*WW+x, i = ((Y1+y)*W + X1+x)*4; f[j*3]=px[i]; f[j*3+1]=px[i+1]; f[j*3+2]=px[i+2]; known[j] = M[j] ? 0 : 1; }
    // onion peel fill
    let left = M.reduce((a, v) => a + v, 0);
    while (left > 0) {
      const add = [];
      for (let y = 0; y < HH; y++) for (let x = 0; x < WW; x++) { const j = y*WW+x; if (known[j]) continue; let c=0, r=0,g=0,bb=0;
        for (let dy=-1; dy<=1; dy++) for (let dx=-1; dx<=1; dx++) { const xx=x+dx, yy=y+dy; if (xx<0||yy<0||xx>=WW||yy>=HH) continue; const q=yy*WW+xx; if (known[q]) { c++; r+=f[q*3]; g+=f[q*3+1]; bb+=f[q*3+2]; } }
        if (c) add.push([j, r/c, g/c, bb/c]); }
      if (!add.length) break;
      for (const [j, r, g, bb] of add) { f[j*3]=r; f[j*3+1]=g; f[j*3+2]=bb; known[j]=1; left--; }
    }
    // relax (smooth) masked pixels
    for (let it = 0; it < 60; it++) for (let y = 1; y < HH-1; y++) for (let x = 1; x < WW-1; x++) { const j=y*WW+x; if (!M[j]) continue; for (let c=0;c<3;c++) f[j*3+c] = (f[(j-1)*3+c]+f[(j+1)*3+c]+f[(j-WW)*3+c]+f[(j+WW)*3+c])/4; }
    // texture: high-frequency detail from the unmasked area just above or below
    const all = labels.filter(l => l[0] !== name).map(l => l[1].map(v => v * S));
    const hit = (ox, oy) => X1+ox < 0 || Y1+oy < 0 || X2+ox > W || Y2+oy > H || all.some(q => X1+ox < q[2]+8 && X2+ox > q[0]-8 && Y1+oy < q[3]+8 && Y2+oy > q[1]-8);
    const cands = [[0,-HH],[0,HH],[-WW,0],[WW,0],[0,-2*HH],[0,2*HH],[-WW,-HH],[WW,HH]];
    const best = cands.find(([ox, oy]) => !hit(ox, oy)) || [0, -HH];
    if (opt.tex !== false)
    for (let y = 0; y < HH; y++) for (let x = 0; x < WW; x++) { const j=y*WW+x; if (!M[j]) continue; const sy = Y1 + y + best[1], sx = X1 + x + best[0]; if (sy < 1 || sy >= H-1) continue;
      for (let c=0;c<3;c++) { let avg=0; for (let dy=-1;dy<=1;dy++) for (let dx=-1;dx<=1;dx++) avg += orig[((sy+dy)*W + Math.min(W-1,Math.max(0,sx+dx)))*4+c]; avg/=9; f[j*3+c] += (orig[(sy*W+sx)*4+c]-avg)*0.9; } }
    for (let y = 0; y < HH; y++) for (let x = 0; x < WW; x++) { const j=y*WW+x; if (!M[j]) continue; const i=((Y1+y)*W+X1+x)*4; px[i]=f[j*3]; px[i+1]=f[j*3+1]; px[i+2]=f[j*3+2]; }
    boxes.push({ name, kind, x1, y1, x2, y2 });
  }
  ctx.putImageData(id, 0, 0);
  return boxes;
}
