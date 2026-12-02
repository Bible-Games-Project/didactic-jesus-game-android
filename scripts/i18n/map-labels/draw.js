// font size (preview px) and max width per label; default size = box height * 0.8
const SIZE = { caesarea: 40, hermon: 34, ginosar: 34, tabor: 34, galilee: 36, deadsea: 52, egypt: 70, israel: 52, jerusalem: 64 };
const MAXW = { galilee: 230, deadsea: 200, israel: 285, sychar: 200, samaria: 235, capernaum: 270, bethsaida: 210, egypt: 260, tiberias: 190, hermon: 300, caesarea: 250, jerusalem: 440 };
const STYLE = { white: ["#f6f2e8", "#2a1f16"], gold: ["#f3c14b", "#3a2711"], blue: ["#4f87e2", "#162238"] };
function styleText(g, size, kind) {
  const [fill, stroke] = STYLE[kind];
  g.lineJoin = "round"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = Math.max(3, size * 0.13); g.strokeStyle = stroke; g.fillStyle = fill;
  return (t, x, y) => { g.save(); g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = size * 0.12; g.shadowOffsetY = size * 0.04; g.strokeText(t, x, y); g.restore(); g.fillText(t, x, y); };
}
async function render(lang, clean) {
  const names = NAMES[lang].split(","); const [family, weight, k] = FONTS[lang] || LATIN;
  const c = document.createElement("canvas"); c.width = clean.width; c.height = clean.height; const g = c.getContext("2d"); g.drawImage(clean, 0, 0);
  g.direction = lang === "ar" ? "rtl" : "ltr";
  for (let i = 0; i < KEYS.length; i++) {
    const key = KEYS[i], [, b, kind] = LABELS.find(l => l[0] === key); const text = names[i]; const lines = text.split("|");
    let size = (SIZE[key] || (b[3] - b[1]) * 0.8) * k * S; const maxW = (MAXW[key] || (b[2] - b[0]) * 1.12) * S;
    const font = s => `${weight} ${s}px "${family}"`;
    await document.fonts.load(font(size), text);
    g.font = font(size); const w = Math.max(...lines.map(l => g.measureText(l).width)); if (w > maxW) size *= maxW / w; else { const want = (b[2] - b[0]) * S * 0.8; if (w < want) size *= Math.min(1.3, want / w); } g.font = font(size);
    const draw = styleText(g, size, kind);
    const cx = (b[0] + b[2]) / 2 * S, cy = (b[1] + b[3]) / 2 * S, lh = size * (FONTS[lang] ? 1.15 : 1.0);
    if (key === "jerusalem" && lang !== "ar") { arc(g, text, size, draw); continue; }
    const ww = Math.max(...lines.map(l => g.measureText(l).width)), x0 = Math.min(Math.max(cx, ww / 2 + 14), c.width - ww / 2 - 14);
    lines.forEach((l, j) => draw(l, x0, cy + (j - (lines.length - 1) / 2) * lh));
  }
  return c;
}
function arc(g, text, size, draw) {
  // smile-shaped arc like the original: centre of the circle above the text
  const mx = 835 * S, my = 1162 * S, R = 560 * S, ox = mx, oy = my - R;
  const chars = [...text], ws = chars.map(ch => g.measureText(ch).width * 1.02), total = ws.reduce((a, b) => a + b, 0);
  let a = total / 2 / R; // start angle (left side positive)
  for (let i = 0; i < chars.length; i++) {
    const mid = a - ws[i] / 2 / R; const x = ox - Math.sin(mid) * R, y = oy + Math.cos(mid) * R;
    g.save(); g.translate(x, y); g.rotate(mid); draw(chars[i], 0, 0); g.restore(); a -= ws[i] / R;
  }
}
async function main(a) {
  await document.fonts.ready;
  const img = await loadImage("/map.png"); const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
  const g = c.getContext("2d"); g.drawImage(img, 0, 0); clean(g, c.width, c.height, LABELS, a.D || 11);
  const out = {};
  for (const lang of a.langs) { const r = await render(lang, c); out[`out-${lang}.png`] = r.toDataURL(); }
  return out;
}
