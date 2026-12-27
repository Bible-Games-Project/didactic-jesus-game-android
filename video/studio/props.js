// Things added to the game's own scene for a video (only the recorder loads this, after
// BGP_Film): they live on the map, so the camera, the zoom and slow motion move them too.
//   Props.dirt(name, x, y, {w, h, seed})   a patch of earth on the ground (tile x, y)
//   Props.write(name, amount, frames)       lines being written in it (0..1 of all its lines),
//                                           with dust at the finger
//   Props.bend(who, on, frames)             someone bends down (and back up)
//   Props.light(name, x, y, {r, color})     a soft light on the ground; Props.lightTo(name, a, frames, wait)
//   Props.thing(name, kind, x, y, {scale})   a small pixel thing over the people: "coin", "star",
//                                           "cushion", "net", "bread", "fish", "well", "jar"; Props.show(name, on, frames) pops it in/out,
//                                           Props.move(name, x, y, frames, wait) moves it (tiles)
//   Props.blur(amount, frames)              the whole scene goes blurred (amount in pixels) and back
// Everything is drawn in the game's pixel style and moves with the game's frames.
(() => {
  "use strict";
  const P = (window.Props = { items: {} });
  const rnd = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  // a value that goes to `to` over game frames (eased), read with .now
  class Tween {
    constructor(v) { this.from = this.to = v; this.t = this.n = 0; }
    // (after `wait` frames)
    go(to, frames, wait = 0) {
      // (several waiting changes may be queued: a show and a later hide)
      if (wait > 0) { (this.later = this.later || []).push([to, frames, wait]); return; }
      this.later = null; this.start(to, frames);
    }
    start(to, frames) { this.from = this.now; this.to = to; this.n = frames || 0; this.t = 0; }
    step() {
      if (this.later) {
        for (const l of this.later) l[2]--;
        for (const l of this.later.filter(l => l[2] <= 0)) this.start(l[0], l[1]);
        this.later = this.later.filter(l => l[2] > 0);
        if (!this.later.length) this.later = null;
      }
      if (this.t < this.n) this.t++;
    }
    get now() {
      if (!this.n || this.t >= this.n) return this.to;
      const k = this.t / this.n, e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      return this.from + (this.to - this.from) * e;
    }
  }

  // a sprite on the map at tile x, y (its centre), under the people
  class MapSprite extends Sprite {
    constructor(x, y, z) { super(); this.mx = x; this.my = y; this.z = z; this.anchor.set(0.5, 0.5); }
    update() {
      super.update();
      const tw = $gameMap.tileWidth(), th = $gameMap.tileHeight();
      this.x = Math.round(($gameMap.adjustX(this.mx) + 0.5) * tw);
      this.y = Math.round(($gameMap.adjustY(this.my) + 0.5) * th);
    }
  }
  function addToMap(sprite) {
    const set = SceneManager._scene && SceneManager._scene._spriteset;
    if (!set) throw new Error("Props: no map on screen");
    set._tilemap.addChild(sprite);
  }

  //---------------------------------------------------------------------------
  // Earth to write in
  //---------------------------------------------------------------------------
  class Dirt extends MapSprite {
    constructor(x, y, o) {
      super(x, y, 1);
      this.w = o.w || 100;
      this.h = o.h || 52;
      this.bitmap = new Bitmap(this.w, this.h);
      this.bitmap.smooth = false;
      this.amount = new Tween(0);
      this.dust = [];
      this.rand = rnd(o.seed || 11);
      this.base = this.drawBase();
      this.lines = this.makeLines();
      this.total = this.lines.reduce((s, l) => s + l.len, 0);
      this.drawn = -1;
    }
    // the earth itself: a flat oval of packed earth, shaded in a few tones like the game's
    // tiles (soft patches, a darker rim, a few small stones)
    drawBase() {
      const { w, h } = this, r = rnd(97);
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const g = c.getContext("2d");
      // smooth noise from a coarse grid
      const gw = 8, cells = [];
      for (let i = 0; i < (Math.ceil(w / gw) + 2) * (Math.ceil(h / gw) + 2); i++) cells.push(r());
      const cols = Math.ceil(w / gw) + 2;
      const noise = (x, y) => {
        const fx = x / gw, fy = y / gw, ix = Math.floor(fx), iy = Math.floor(fy), kx = fx - ix, ky = fy - iy;
        const v = (i, j) => cells[(iy + j) * cols + ix + i];
        const sx = kx * kx * (3 - 2 * kx), sy = ky * ky * (3 - 2 * ky);
        return (v(0, 0) * (1 - sx) + v(1, 0) * sx) * (1 - sy) + (v(0, 1) * (1 - sx) + v(1, 1) * sx) * sy;
      };
      const tones = ["#9a7547", "#a98252", "#b48d5c", "#bf9866"];
      const edge = a => 1 + 0.07 * Math.sin(a * 3 + 1.3) + 0.05 * Math.sin(a * 5 + 0.4);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const dx = (x - w / 2 + 0.5) / (w / 2 - 1), dy = (y - h / 2 + 0.5) / (h / 2 - 1);
        const d = Math.hypot(dx, dy) / edge(Math.atan2(dy, dx));
        if (d > 1) continue;
        // (a pixel or two of dither at the rim)
        if (d > 0.94 && (x + y) % 2) continue;
        let tone = Math.min(3, Math.floor(noise(x, y) * 3.2 + 0.6 - (d > 0.85 ? 1 : 0) - (dy < -0.5 ? 0.5 : 0)));
        let col = tones[Math.max(0, tone)];
        const v = r();
        if (v > 0.992) col = "#7a5a36";
        else if (v < 0.006) col = "#d4b07c";
        g.fillStyle = col;
        g.fillRect(x, y, 1, 1);
      }
      return c;
    }
    // lines of signs nobody can read (the Bible doesn't say what He wrote)
    makeLines() {
      const { w, h } = this, r = this.rand, lines = [];
      const rows = [h * 0.3, h * 0.5, h * 0.7];
      rows.forEach((ry, i) => {
        const half = (w / 2 - 8) * Math.sqrt(1 - Math.pow((ry - h / 2) / (h / 2), 2)) - 4;
        let x = w / 2 - half;
        while (x < w / 2 + half - 6) {
          const gw = 4 + r() * 6, pts = [];
          const n = 3 + Math.floor(r() * 3);
          for (let k = 0; k <= n; k++) pts.push([x + (gw * k) / n, ry + (r() - 0.5) * 5]);
          let len = 0;
          for (let k = 1; k < pts.length; k++) len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
          lines.push({ pts, len, row: i });
          x += gw + 2 + r() * 3;
        }
      });
      return lines;
    }
    update() {
      super.update();
      this.amount.step();
      const goal = this.amount.now * this.total;
      // dust where the finger is, while writing
      if (goal > this.drawn + 0.01 && this.drawn >= 0) {
        const tip = this.tipAt(goal);
        if (tip) for (let k = 0; k < 2; k++) this.dust.push({ x: tip[0] + (this.rand() - 0.5) * 4, y: tip[1], vx: (this.rand() - 0.5) * 0.5, vy: -0.25 - this.rand() * 0.45, life: 26 + this.rand() * 18, age: 0 });
      }
      for (const d of this.dust) { d.age++; d.x += d.vx; d.y += d.vy; d.vy += 0.012; }
      this.dust = this.dust.filter(d => d.age < d.life);
      if (goal !== this.drawn || this.dust.length || this.hadDust) this.redraw(goal);
      this.hadDust = this.dust.length > 0;
      this.drawn = goal;
    }
    tipAt(len) {
      for (const l of this.lines) {
        if (len > l.len) { len -= l.len; continue; }
        for (let k = 1; k < l.pts.length; k++) {
          const [ax, ay] = l.pts[k - 1], [bx, by] = l.pts[k], s = Math.hypot(bx - ax, by - ay);
          if (len <= s) return [ax + ((bx - ax) * len) / s, ay + ((by - ay) * len) / s];
          len -= s;
        }
      }
      return null;
    }
    redraw(goal) {
      const b = this.bitmap, g = b.context;
      g.clearRect(0, 0, this.w, this.h);
      g.drawImage(this.base, 0, 0);
      // grooves: dark line with a light rim below, pixel by pixel
      let left = goal;
      for (const l of this.lines) {
        if (left <= 0) break;
        let rem = Math.min(left, l.len);
        left -= l.len;
        for (let k = 1; k < l.pts.length && rem > 0; k++) {
          const [ax, ay] = l.pts[k - 1], [bx, by] = l.pts[k], s = Math.hypot(bx - ax, by - ay);
          const part = Math.min(1, rem / s);
          rem -= s;
          const n = Math.ceil(s * part * 2);
          for (let i = 0; i <= n; i++) {
            const x = Math.round(ax + ((bx - ax) * part * i) / n), y = Math.round(ay + ((by - ay) * part * i) / n);
            g.fillStyle = "#d8b987"; g.fillRect(x, y + 2, 2, 1);
            g.fillStyle = "#4f351d"; g.fillRect(x, y, 2, 2);
          }
        }
      }
      for (const d of this.dust) {
        const a = 1 - d.age / d.life;
        g.fillStyle = `rgba(222,196,150,${(0.85 * a).toFixed(2)})`;
        g.fillRect(Math.round(d.x), Math.round(d.y), 1, 1);
      }
      b._baseTexture.update();
    }
  }
  P.dirt = (name, x, y, o = {}) => {
    const s = new Dirt(x, y, o);
    s.redraw(0);
    s.drawn = 0;
    P.items[name] = s;
    addToMap(s);
    return s;
  };
  P.write = (name, amount, frames = 60) => P.items[name].amount.go(amount, frames);

  //---------------------------------------------------------------------------
  // Bending down: the sprite gets a little shorter and leans forward, feet in place
  //---------------------------------------------------------------------------
  const bends = new Map();
  P.bend = (who, on, frames = 14) => {
    const c = BGP_Film.who(who);
    if (!bends.has(c)) bends.set(c, new Tween(0));
    bends.get(c).go(on ? 1 : 0, frames);
  };
  const _update = Sprite_Character.prototype.update;
  Sprite_Character.prototype.update = function() {
    _update.call(this);
    const tw = bends.get(this._character);
    if (!tw) return;
    tw.step();
    const k = tw.now;
    this.scale.y = 1 - 0.16 * k;
    this.scale.x = 1 + 0.04 * k;
    this.y += Math.round(2 * k);
  };

  //---------------------------------------------------------------------------
  // A soft light on the ground (over the floor, under the people)
  //---------------------------------------------------------------------------
  P.light = (name, x, y, o = {}) => {
    const r = o.r || 70;
    const s = new MapSprite(x, y, 2);
    s.bitmap = new Bitmap(r * 2, r * 2);
    const g = s.bitmap.context;
    const grad = g.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, o.color || "rgba(255,236,170,0.55)");
    grad.addColorStop(1, "rgba(255,236,170,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, r * 2, r * 2);
    s.bitmap._baseTexture.update();
    s.blendMode = 1; // add
    s.fade = new Tween(0);
    const up = s.update.bind(s);
    s.update = () => { up(); s.fade.step(); s.opacity = 255 * s.fade.now; };
    P.items[name] = s;
    addToMap(s);
    return s;
  };
  P.lightTo = (name, a, frames = 30, wait = 0) => P.items[name].fade.go(a, frames, wait);

  //---------------------------------------------------------------------------
  // Small things drawn in pixels: a coin, a star, a cushion
  //---------------------------------------------------------------------------
  const PIXELS = {
    // . clear  o outline  y/Y gold  w shine  b/B blue-white  r/R red  s seam
    coin: [
      "...oooooo...", "..oyyyyyyo..", ".oyYYYYYYwyo", "oyYYyyyyYwYo", "oyYyYYYYyYYo", "oyYyYwYYyYYo",
      "oyYyYYYYyYYo", "oyYyYYYYyYYo", "oyYYyyyyYYYo", ".oyYYYYYYYyo", "..oyyyyyyyo.", "...oooooo...",
    ],
    star: [
      ".....w.....", ".....w.....", "....wbw....", "....wbw....", "wwwwbbbwwww", ".wbbbBbbbw.",
      "..wbBBBbw..", "..wbbBbbw..", ".wbbw.wbbw.", ".wbw...wbw.", "wbw.....wbw",
    ],
    cushion: [
      "..oooooooooooo..", ".oRRRRRRRRRRRRo.", "oRrrrrrrrrrrrrRo", "oRrrsrrrrrrsrrRo", "oRrrrrrrrrrrrrRo",
      "oRrrrrrrrrrrrrRo", "oRrrsrrrrrrsrrRo", ".oRRRRRRRRRRRRo.", "..oooooooooooo..",
    ],
    bread: [
      "....oooooo....", "..ookKKKKkoo..", ".okKKcKKcKKko.", "okKKKcKKcKKKko", "okkKKKKKKKKkko", "okkkkkkkkkkkko", ".okkkkkkkkkko.", "..oooooooooo..",
    ],
    fish: [
      "....ooooo.......", "..oobbbbboo..oo.", ".obbbbbbbbbo.obo", "obobbbbbbbbbobbo", "obbbbbbbbbbbbbo.", ".oggggggggggo.ob", "..oogggggoo..oo.", "....ooooo.......",
    ],
    // a stone well with dark water (well-jar), and a clay water jar
    // (18 x 19 and 10 x 13 pixels)
    well: [
      ".oooooooooooooooo.", ".okKKKKKKKKKKKKko.", ".oooooooonooooooo.", "..ok.....n....ko..", "..ok.....n....ko..", "..ok....okko..ko..",
      "..ok....okko..ko..", "..ok....oooo..ko..", ".oohhhhhhhhhhhhoo.", "ohhGGGGGGGGGGGGhho", "ohGddddddddddddGho", "ohGdDDddddDDdddGho",
      "ohhGGGGGGGGGGGGhho", "oGhhhhhhhhhhhhhhGo", "oGGhGGGhGGGhGGGhGo", "oGGGGhGGGGhGGGGGGo", "oGGhGGGhGGGhGGGhGo", ".oGGGGGGGGGGGGGGo.",
      "..oooooooooooooo..",
    ],
    jar: [
      "..oooooo..", "..okKKko..", "...okko...", "..okKKko..", ".okKKKKKo.", "okKKKKKKko", "okKcccccKo",
      "okKKKKKKko", "okKKKKKKko", "okkKKKKkko", ".okkkkkko.", "..okkkko..", "...oooo...",
    ],
  };
  // a fishing net: rope in diamonds, a thicker rope round its edge
  PIXELS.net = Array.from({ length: 36 }, (_, j) => Array.from({ length: 48 }, (_, i) =>
    j === 0 || j === 35 || i === 0 || i === 47 ? "N" : (i + j) % 8 === 0 || (i - j + 64) % 8 === 0 ? "n" : ".").join(""));
  const COLORS = { o: "#3a2408", y: "#c98d1c", Y: "#f3c34a", w: "#fffbe0", b: "#dff1ff", B: "#ffffff",
    r: "#b8423a", R: "#7d2722", s: "#e2c27a", n: "#e8dcb4", N: "#8a6a3a",
    k: "#b5682a", K: "#e3a456", c: "#8a4a1c", g: "#9fb7c9",
    G: "#8e8a80", h: "#c4bfb2", d: "#1d3b52", D: "#3f86a8" };
  P.thing = (name, kind, x, y, o = {}) => {
    const rows = PIXELS[kind];
    const s = new MapSprite(x, y, 5);
    s.bitmap = new Bitmap(rows[0].length, rows.length);
    s.bitmap.smooth = false;
    const g = s.bitmap.context;
    rows.forEach((row, j) => [...row].forEach((c, i) => {
      if (c === ".") return;
      g.fillStyle = COLORS[c];
      g.fillRect(i, j, 1, 1);
    }));
    s.bitmap._baseTexture.update();
    const size = o.scale || 1;
    s.pop = new Tween(o.visible === false ? 0 : 1);
    s.pos = { x: new Tween(x), y: new Tween(y) };
    s.age = 0;
    const up = s.update.bind(s);
    s.update = () => {
      s.pop.step(); s.pos.x.step(); s.pos.y.step(); s.age++;
      s.mx = s.pos.x.now; s.my = s.pos.y.now;
      up();
      const k = s.pop.now;
      // a little bounce as it comes, then it floats and (a star, a coin) twinkles
      const still = kind === "cushion" || kind === "net" || kind === "well" || kind === "jar";
      const pulse = still ? 1 : 1 + 0.06 * Math.sin(s.age / 9);
      s.scale.set(size * k * pulse, size * k * pulse);
      s.y += Math.round(Math.sin(s.age / 14) * (still ? 0 : 2));
      s.opacity = 255 * Math.min(1, k * 1.5);
    };
    P.items[name] = s;
    // over the people (on the map's upper layer)
    const set = SceneManager._scene && SceneManager._scene._spriteset;
    if (!set) throw new Error("Props: no map on screen");
    set._tilemap.addChild(s);
    return s;
  };
  P.show = (name, on, frames = 18, wait = 0) => P.items[name].pop.go(on ? 1 : 0, frames, wait);
  P.move = (name, x, y, frames = 40, wait = 0) => { const s = P.items[name]; s.pos.x.go(x, frames, wait); s.pos.y.go(y, frames, wait); };

  //---------------------------------------------------------------------------
  // The whole scene blurred (what the blind man saw first) and clear again
  //---------------------------------------------------------------------------
  let blur = null;
  P.blur = (amount, frames = 40) => {
    const set = SceneManager._scene && SceneManager._scene._spriteset;
    if (!set) throw new Error("Props: no map on screen");
    if (!blur || !set.filters || !set.filters.includes(blur.filter)) {
      blur = { filter: new PIXI.filters.BlurFilter(0, 6), tw: new Tween(0) };
      set.filters = (set.filters || []).concat([blur.filter]);
      const up = set.update.bind(set);
      set.update = () => { up(); blur.tw.step(); blur.filter.blur = blur.tw.now; };
    }
    blur.tw.go(amount, frames);
  };
})();
