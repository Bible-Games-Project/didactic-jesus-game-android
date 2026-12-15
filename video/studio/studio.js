// The layer on top of the game in the videos: the question at the start, what the teacher
// says, where it is in the Bible, the teacher herself (blinking, talking), the question at the end and
// the last card. The recorder (video/render.mjs) loads it into the filming page and calls
// Studio.render(t) for every frame with the video's time t in seconds: nothing here depends
// on the real clock, so every frame is the same however slow the computer is.
(() => {
  "use strict";
  const W = 1080, H = 1920;
  const S = (window.Studio = {});
  let plan = null, root = null, el = {}, img = {}, lastCaption = null, lastRef = null;

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  // 0 before `from`, 1 between, back to 0 after `to`, with fades of `fade` seconds
  const life = (t, from, to, fade = 0.25) => clamp(Math.min((t - from) / fade, (to - t) / fade));
  const within = (list, t) => (list || []).find(x => t >= x.from && t < x.to);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  // *word* in a text is drawn gold
  const marked = s => esc(s).replace(/\*([^*]+)\*/g, "<b>$1</b>");
  const make = (tag, cls, parent = root) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    parent.appendChild(e);
    return e;
  };
  const load = src => new Promise((ok, fail) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => fail(new Error("Studio: no picture " + src));
    i.src = src;
  });

  // plan: the video's timeline, made by render.mjs from a story (see video/README.md)
  S.setup = async p => {
    plan = p;
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "/__video/studio/studio.css";
    document.head.appendChild(css);
    await new Promise(ok => { css.onload = ok; css.onerror = ok; });
    root = document.createElement("div");
    root.id = "studio";
    document.body.appendChild(root);
    // behind the game (seen above and below landscape gameplay): the title picture, dim
    el.back = document.createElement("div");
    el.back.className = "studio-back";
    document.body.appendChild(el.back);
    el.shadeTop = make("div", "shade top");
    el.shadeBottom = make("div", "shade bottom");
    el.frame = make("div", "gameframe");
    el.tag = make("div", "tag");
    el.hook = make("div", "hook");
    el.ref = make("div", "ref");
    el.caption = make("div", "caption");
    el.narrator = make("canvas", "narrator");
    el.narrator.width = 560;
    el.narrator.height = 560;
    el.ask = make("div", "ask");
    el.cta = make("div", "cta");
    el.dip = make("div", "dip");
    [img.teacher, img.blink, img.blinkJ, img.jesus, img.balloon, img.cover] = await Promise.all([
      load("/__video/narrator/teacher.png?" + Date.now()),
      load("/img/system/TitleBlink_Woman.png"),
      load("/img/system/TitleBlink_Jesus.png"),
      load("/img/characters/" + encodeURIComponent("1. Jesús.png")),
      load("/img/system/Balloon.png"),
      load("/img/titles1/" + encodeURIComponent("Portada Final (Mida portada Joc).png")),
    ]);
    S.narratorInfo = await (await fetch("/__video/narrator/teacher.json")).json();
    // a pose drawn by the owner (narrator/poses/): closed mouth + the open mouth laid on it
    if (p.pose) {
      const info = (await (await fetch("/__video/narrator/poses/poses.json")).json())[p.pose];
      const box = info.box, [dx, dy] = info.shift || [0, 0];
      const [closed, open] = await Promise.all(["closed", "open"].map(m => load(`/__video/narrator/poses/${p.pose}-${m}.png`)));
      const [x, y, w, h] = box, patch = document.createElement("canvas");
      patch.width = w;
      patch.height = h;
      const g = patch.getContext("2d");
      // shift: where the open mouth must move to sit on the closed one
      g.drawImage(open, x - dx, y - dy, w, h, 0, 0, w, h);
      // soft edges: only the middle of the box shows
      g.globalCompositeOperation = "destination-in";
      g.translate(w / 2, h / 2);
      g.scale(1, h / w);
      const grad = g.createRadialGradient(0, 0, w * 0.4, 0, 0, w / 2);
      grad.addColorStop(0, "#000");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grad;
      g.fillRect(-w / 2, -w / 2, w, w);
      S.pose = { closed, patch, box, top: info.top ?? box[1] + box[3] / 4 };
      el.narrator.width = closed.width;
      el.narrator.height = closed.height;
    }
    await document.fonts.load('80px "BGPRound"');
    if (p.hook) {
      el.hook.innerHTML = p.hook.text.split(/\s+/).map(w => `<span class="word">${marked(w)}</span>`).join(" ");
    }
    if (p.ask) el.ask.innerHTML = `${marked(p.ask.text)}${p.ask.sub ? `<span class="small">${marked(p.ask.sub)}</span>` : ""}`;
    if (p.cta) el.cta.innerHTML = ctaHtml(p.cta);
    return true;
  };

  // The last card, alive: the game's picture drops in (the two people on it blink, a shine
  // goes over it), the words and the stores pop in one by one, Jesus walks in at the bottom
  // and a heart comes up over Him, gold sparkles rise all the time. Little text.
  // Its moments (seconds after the card starts) are in plan.cta.beats (lib/plan.mjs), where
  // their sounds are too.
  function ctaHtml(c) {
    const words = t => t.split(" ").map(w => `<span class="w">${w}</span>`).join(" ");
    if (c.kind === "discord") {
      return `<canvas class="ctafx" width="1080" height="1920"></canvas>
        <div class="big">${words("Join us on <b>Discord</b>")}</div>
        <div class="pills"><span class="p discord">discord.gg/fY465r2kDx</span></div>
        <div class="line"><i class="arrow"></i>Link in the description</div>`;
    }
    if (c.kind === "donate") {
      return `<canvas class="ctafx" width="1080" height="1920"></canvas>
        <div class="big">${words("Help us make <b>more Bible games</b>")}</div>
        <div class="pills"><span class="p donate">biblegamesproject.com/donate</span></div>
        <div class="line"><i class="arrow"></i>Link in the description</div>`;
    }
    return `<canvas class="ctafx" width="1080" height="1920"></canvas>
      <div class="big">${words("Play")}<br>${words("<b>Didactic</b> <b>Jesus</b> <b>Game</b>")}</div>
      <div class="pills"><span class="p steam">Steam</span><span class="p android">Android</span><span class="p iphone">iPhone</span></div>
      <div class="line"><i class="arrow"></i>Link in the description</div>`;
  }
  const backOut = k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  const pop = (k, d = 0.32) => { const x = clamp(k / d); return x <= 0 ? 0 : backOut(x); };
  const CARD = { x: 60, y: 300, w: 960, h: 540 };
  const SPARKS = (() => {
    let s = 3;
    const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    return Array.from({ length: 46 }, () => ({ x: r() * 1080, y: r() * 1920, v: 40 + r() * 90, size: 3 + r() * 6, ph: r() * 6.28, sw: r() * 30 }));
  })();
  function renderCta(t) {
    const c = plan.cta, b = c.beats, k = t - c.from;
    const cv = el.cta.querySelector("canvas.ctafx");
    const g = cv.getContext("2d");
    g.clearRect(0, 0, 1080, 1920);
    // sparkles rising
    for (const p of SPARKS) {
      const y = ((p.y - (k + 2) * p.v) % 1920 + 1920) % 1920;
      const x = p.x + Math.sin(k * 1.3 + p.ph) * p.sw;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(k * 2.4 + p.ph));
      g.globalAlpha = tw * clamp(k / 0.4);
      g.fillStyle = "#ffe08a";
      g.save();
      g.translate(x, y);
      g.rotate(Math.PI / 4);
      g.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      g.restore();
    }
    g.globalAlpha = 1;
    // the picture: drops in, then slowly comes closer
    const d = pop(k - b.card, 0.55);
    const drop = 1 - clamp((k - b.card) / 0.55);
    g.save();
    g.translate(CARD.x + CARD.w / 2, CARD.y + CARD.h / 2 - 300 * Math.pow(drop, 2));
    g.rotate(-0.06 * drop);
    g.scale(0.8 + 0.2 * d, 0.8 + 0.2 * d);
    g.globalAlpha = clamp((k - b.card) / 0.2);
    g.shadowColor = "rgba(0,0,0,.6)";
    g.shadowBlur = 50;
    g.shadowOffsetY = 18;
    const R = 30, X = -CARD.w / 2, Y = -CARD.h / 2;
    const rr = () => { g.beginPath(); g.roundRect(X, Y, CARD.w, CARD.h, R); };
    rr(); g.fillStyle = "#0b1730"; g.fill();
    g.shadowColor = "transparent";
    g.save();
    rr(); g.clip();
    const z = 1 + 0.07 * ease(clamp((k - b.card) / (c.to - c.from)));
    g.translate(0, 0);
    g.scale(z, z);
    g.drawImage(img.cover, X, Y, CARD.w, CARD.h);
    // the two people blink (frames of the title screen)
    const sx = CARD.w / 1280, sy = CARD.h / 720;
    for (const [im, box, at] of [[img.blinkJ, [224, 247, 126, 49], b.blink[0]], [img.blink, [882, 326, 136, 47], b.blink[1]]]) {
      const f = BLINK_STEPS[Math.floor((k - at) * 60)];
      if (k >= at && f) g.drawImage(im, 0, (f - 1) * box[3], box[2], box[3], X + box[0] * sx, Y + box[1] * sy, box[2] * sx, box[3] * sy);
    }
    g.restore();
    // a shine going over it
    for (const s of b.shine) {
      const q = (k - s) / 0.55;
      if (q < 0 || q > 1) continue;
      g.save();
      rr(); g.clip();
      const sxp = X - 300 + q * (CARD.w + 600);
      const grad = g.createLinearGradient(sxp - 120, 0, sxp + 120, 0);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(0.5, "rgba(255,250,225,.45)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.transform(1, 0, -0.35, 1, 0, 0);
      g.fillStyle = grad;
      g.fillRect(sxp - 140, Y - 20, 280, CARD.h + 40);
      g.restore();
    }
    rr();
    g.lineWidth = 6;
    g.strokeStyle = "rgba(255,212,94,.9)";
    g.stroke();
    g.restore();
    // Jesus walks in and looks at us; a heart comes up
    const J = b.jesus, S = 6, fw = 48;
    const walkK = clamp((k - J.from) / (J.stop - J.from));
    const jx = -120 + (540 + 120) * (1 - Math.pow(1 - walkK, 1.6));
    const jy = 1720;
    const walking = k >= J.from && k < J.stop;
    const row = k < J.stop + 0.12 ? 2 : 0; // facing right while walking, then down to us
    const pat = walking ? [0, 1, 2, 1][Math.floor((k - J.from) / 0.14) % 4] : 1;
    if (k >= J.from) {
      g.save();
      g.globalAlpha = 0.35;
      g.fillStyle = "#000";
      g.beginPath();
      g.ellipse(jx, jy + 10, 84, 20, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
      g.imageSmoothingEnabled = false;
      g.drawImage(img.jesus, pat * fw, row * fw, fw, fw, jx - (fw * S) / 2, jy - fw * S + 24 - (walking && pat !== 1 ? 0 : 0), fw * S, fw * S);
      const bk = k - J.heart;
      if (bk >= 0 && bk < 1.4) {
        const bf = Math.min(7, Math.floor(bk / 0.09));
        const showFrame = bk < 0.72 ? bf : 5 + (Math.floor(bk / 0.12) % 3);
        g.drawImage(img.balloon, showFrame * 48, 3 * 48, 48, 48, jx - 24 * 4 + 40, jy - fw * S - 100, 48 * 4, 48 * 4);
      }
      g.imageSmoothingEnabled = true;
    }
    // the words, one after the other
    el.cta.querySelectorAll(".big .w").forEach((w, i) => {
      const q = pop(k - b.title - i * 0.11, 0.3);
      w.style.opacity = clamp((k - b.title - i * 0.11) / 0.12);
      w.style.transform = `translateY(${(1 - q) * 50}px) scale(${0.6 + 0.4 * q})`;
    });
    el.cta.querySelectorAll(".pills .p").forEach((p, i) => {
      const q = pop(k - b.pills[i], 0.35);
      p.style.opacity = clamp((k - b.pills[i]) / 0.08);
      p.style.transform = `scale(${q})`;
    });
    const line = el.cta.querySelector(".line");
    const lq = clamp((k - b.link) / 0.3);
    line.style.opacity = lq;
    line.style.transform = `scale(${0.9 + 0.1 * ease(lq) + (k > b.link + 0.3 ? 0.04 * Math.sin((k - b.link) * 6) : 0)})`;
    line.querySelector(".arrow").style.transform = `translateY(${Math.abs(Math.sin((k - b.link) * 5)) * 12}px) rotate(45deg)`;
  }

  // The layout of the moment: "portrait" (staged scene, whole screen) or "landscape"
  // (real gameplay in a band across the middle)
  const layoutAt = t => (within(plan.layout, t) || { kind: "portrait" }).kind;

  S.render = t => {
    if (!plan) return;
    const landscape = layoutAt(t) === "landscape";
    // where the game is drawn (landscape gameplay: a band across the middle)
    const r = window.Graphics && Graphics._canvas ? Graphics._canvas.getBoundingClientRect() : { top: 0, height: H };
    const band = { top: Math.max(0, r.top), height: Math.min(H, r.height) };

    // shades: on everywhere except the last card
    const ctaOn = plan.cta ? life(t, plan.cta.from, plan.cta.to + 10, 0.35) : 0;
    el.shadeTop.style.opacity = el.shadeBottom.style.opacity = landscape ? 0 : 1;

    // landscape band
    el.frame.style.display = landscape ? "block" : "none";
    el.back.style.display = landscape ? "block" : "none";
    el.frame.style.top = band.top - 6 + "px";
    el.frame.style.height = band.height + 12 + "px";
    const L = within(plan.layout, t);
    el.tag.style.display = landscape && L && L.tag ? "block" : "none";
    if (L && L.tag) {
      el.tag.textContent = L.tag;
      el.tag.style.top = band.top - 36 + "px";
    }

    // the question at the start: words come in one after the other
    if (plan.hook) {
      const a = life(t, plan.hook.from, plan.hook.to, 0.2);
      el.hook.style.opacity = a;
      const words = el.hook.querySelectorAll(".word");
      words.forEach((w, i) => {
        const k = clamp((t - plan.hook.from - i * 0.12) / 0.18);
        w.style.opacity = k;
        w.style.transform = `translateY(${(1 - ease(k)) * 40}px) scale(${0.9 + 0.1 * ease(k)})`;
      });
    }

    // where it is in the Bible (only the reference)
    const v = within(plan.refs, t);
    if (v !== lastRef) {
      lastRef = v;
      if (v) el.ref.innerHTML = `<span class="book"></span>${esc(v.ref)}`;
    }
    if (v) {
      const a = life(t, v.from, v.to, 0.2);
      el.ref.style.display = "block";
      el.ref.style.opacity = a;
      el.ref.style.top = (landscape ? band.top - 36 : 150) + "px";
      el.ref.style.transform = `translateX(-50%) scale(${0.85 + 0.15 * ease(a)})`;
    } else el.ref.style.display = "none";

    // what she says, the word being said in gold
    const c = within(plan.captions, t);
    if (c) {
      const now = c.words.findIndex(w => t >= w.from && t < w.to);
      const key = c.from + ":" + now;
      if (key !== lastCaption) {
        lastCaption = key;
        el.caption.innerHTML = `<span class="box">${c.words.map((w, i) => (i === now ? `<span class="now">${esc(w.w)}</span>` : esc(w.w))).join(" ")}</span>`;
      }
      const k = clamp((t - c.from) / 0.12);
      el.caption.style.display = "block";
      el.caption.style.opacity = life(t, c.from, c.to, 0.08);
      el.caption.style.transform = `scale(${0.88 + 0.12 * ease(k)})`;
      el.caption.style.top = (landscape ? band.top + band.height + 70 : 1300) + "px";
    } else el.caption.style.display = "none";

    // the question at the end
    if (plan.ask) {
      const a = life(t, plan.ask.from, plan.ask.to, 0.25);
      el.ask.style.opacity = a;
      el.ask.style.transform = `scale(${0.92 + 0.08 * ease(a)})`;
    }

    drawNarrator(t);

    // the last card
    el.cta.style.display = ctaOn > 0 ? "flex" : "none";
    el.cta.style.opacity = ctaOn;
    if (plan.cta && ctaOn > 0) renderCta(t);

    // dips to black at the cuts
    let dip = 0;
    for (const d of plan.dips || []) dip = Math.max(dip, 1 - Math.abs(t - d.at) / (d.dur / 2));
    el.dip.style.opacity = clamp(dip);
  };

  //---------------------------------------------------------------------------
  // The teacher: cut out of the title picture, blinking now and then, her mouth opening on
  // each vowel of what she says (plan.visemes, from the voice's timing)
  //---------------------------------------------------------------------------
  const BLINK_STEPS = [1, 2, 3, 3, 2, 2, 1, 1]; // frames of 1/60 s, as on the title
  function blinkFrame(t) {
    // blinks at fixed, uneven times: the same in every render
    let at = 0.9, seed = 7;
    while (at < t + 1) {
      const step = Math.floor((t - at) * 60);
      if (step >= 0 && step < BLINK_STEPS.length) return BLINK_STEPS[step];
      seed = (seed * 9301 + 49297) % 233280;
      at += 2.2 + (seed / 233280) * 2.6;
    }
    return 0;
  }
  function mouthOpen(t) {
    // with her voice: how loud it is now (plan.mouth, 60 values a second, from render.mjs)
    if (plan.mouth) {
      const i = t * plan.mouth.rate, i0 = Math.floor(i), k = i - i0;
      const v = plan.mouth.values, at = j => v[Math.max(0, Math.min(v.length - 1, j))] || 0;
      return clamp(((at(i0) * (1 - k) + at(i0 + 1) * k) - 0.1) / 0.55);
    }
    let open = 0;
    for (const s of plan.visemes || []) {
      const d = t - s;
      if (d < -0.07 || d > 0.2) continue;
      open = Math.max(open, d < 0 ? 1 + d / 0.07 : 1 - d / 0.2);
    }
    return clamp(open);
  }
  function poseMouth(t) {
    // average of the loudness just before and after t: the mouth eases open and shut
    let sum = 0, wsum = 0;
    for (let i = -4; i <= 2; i++) {
      const wgt = 1 - Math.abs(i) / 5;
      sum += mouthOpen(t + i * 0.017) * wgt;
      wsum += wgt;
    }
    return clamp((sum / wsum - 0.06) / 0.55);
  }
  function drawNarrator(t) {
    const n = within(plan.narrator, t);
    const cv = el.narrator;
    if (!n) {
      cv.style.display = "none";
      return;
    }
    const a = life(t, n.from, n.to, 0.3);
    const size = n.mode === "big" ? 1000 : 800, tall = (size * cv.height) / cv.width;
    cv.style.display = "block";
    cv.style.width = size + "px";
    cv.style.height = tall + "px";
    cv.style.left = (W - size) / 2 + (S.pose ? 0 : n.mode === "big" ? 40 : 60) + "px";
    cv.style.top = H - tall + (S.pose ? 40 : 0) + (1 - ease(a)) * 160 + "px";
    cv.style.opacity = a;
    const ctx = cv.getContext("2d");
    const info = S.narratorInfo;
    const CW = cv.width, CH = cv.height;
    ctx.clearRect(0, 0, CW, CH);
    // a little life: breathing, and a nod while she talks
    const talking = mouthOpen(t) > 0 || within(plan.speech, t);
    const bob = Math.sin(t * 2.1) * 2 + (talking ? Math.sin(t * 5.3) * 1.6 : 0);
    ctx.save();
    ctx.translate(CW / 2, CH);
    ctx.rotate((talking ? Math.sin(t * 3.1) * 0.006 : 0) + Math.sin(t * 0.9) * 0.003);
    ctx.translate(-CW / 2, -CH + bob * (CW / 560));
    if (S.pose) {
      // the owner's drawing: the open mouth fades in and grows down from the upper lip,
      // following her voice smoothed over a few frames (no snapping open/closed)
      ctx.drawImage(S.pose.closed, 0, 0);
      const o = poseMouth(t);
      if (o > 0.03) {
        const [x, y, w, h] = S.pose.box, top = S.pose.top, k = 0.3 + 0.7 * o;
        ctx.globalAlpha = clamp(o / 0.3);
        ctx.drawImage(S.pose.patch, x, top + (y - top) * k, w, h * k);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      return;
    }
    ctx.drawImage(img.teacher, 0, 0);
    // eyes
    const f = blinkFrame(t);
    if (f) {
      const [bx, by, bw, bh] = info.blink.box;
      ctx.drawImage(img.blink, 0, (f - 1) * bh, bw, bh, bx, by, bw, bh);
    }
    // mouth
    const o = mouthOpen(t);
    if (o > 0.02) drawMouth(ctx, info.mouth, o);
    ctx.restore();
  }
  function drawMouth(ctx, m, o) {
    // an open mouth hanging from the smile's line: wider and deeper the louder she speaks
    const [lx, ly] = m.left, [rx, ry] = m.right;
    const k = x => ly + (ry - ly) * ((x - lx) / (rx - lx)); // the line's height at x
    const x1 = lx + 6 - o * 1.5, x2 = rx - 5 + o * 1.5, xm = (x1 + x2) / 2 + 1;
    const depth = 2.5 + o * 15;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x1, k(x1));
    ctx.quadraticCurveTo(xm, k(xm) + 1.2, x2, k(x2));
    ctx.bezierCurveTo(x2 - 1, k(x2) + depth * 0.75, xm + 7, k(xm) + depth, xm, k(xm) + depth);
    ctx.bezierCurveTo(xm - 7, k(xm) + depth, x1 + 1, k(x1) + depth * 0.8, x1, k(x1));
    ctx.closePath();
    ctx.fillStyle = "#4e1a1f";
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = "rgba(110,40,40,.9)";
    ctx.stroke();
    ctx.clip();
    // teeth at the top, tongue at the bottom
    if (o > 0.3) {
      ctx.fillStyle = "#fbf1ea";
      ctx.fillRect(x1 + 4, Math.min(k(x1), k(x2)) - 1, x2 - x1 - 8, 2.2 + o * 1.6);
    }
    ctx.beginPath();
    ctx.ellipse(xm + 1, k(xm) + depth + 1, 8 + o * 2, 2.5 + o * 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#c45f68";
    ctx.fill();
    ctx.restore();
  }
})();
