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
    [img.teacher, img.blink, img.cover] = await Promise.all([
      load("/__video/narrator/teacher.png?" + Date.now()),
      load("/img/system/TitleBlink_Woman.png"),
      load("/img/titles1/" + encodeURIComponent("Portada Final (Mida portada Joc).png")),
    ]);
    S.narratorInfo = await (await fetch("/__video/narrator/teacher.json")).json();
    await document.fonts.load('80px "BGPRound"');
    if (p.hook) {
      el.hook.innerHTML = p.hook.text.split(/\s+/).map(w => `<span class="word">${marked(w)}</span>`).join(" ");
    }
    if (p.ask) el.ask.innerHTML = `${marked(p.ask.text)}${p.ask.sub ? `<span class="small">${marked(p.ask.sub)}</span>` : ""}`;
    if (p.cta) el.cta.innerHTML = ctaHtml(p.cta);
    return true;
  };

  function ctaHtml(c) {
    const cover = `<img class="cover" src="${img.cover.src}">`;
    if (c.kind === "discord") {
      return `${cover}<div class="big">Join our <b>Discord</b></div>
        <div class="line">Talk about the Bible and the game with other players</div>
        <div class="pill">discord.gg/fY465r2kDx</div>`;
    }
    if (c.kind === "donate") {
      return `${cover}<div class="big">Help us make <b>more Bible games</b></div>
        <div class="line">Bible Games Project is made by a small team</div>
        <div class="pill">biblegamesproject.com/donate</div>`;
    }
    return `${cover}<div class="big">Live the Gospel in<br><b>Didactic Jesus Game</b></div>
      <div class="pills"><span>Steam</span><span>Android</span><span>iPhone</span></div>
      <div class="line">Link in the description</div>`;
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
        el.caption.innerHTML = c.words.map((w, i) => (i === now ? `<span class="now">${esc(w.w)}</span>` : esc(w.w))).join(" ");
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
    if (plan.cta) {
      const k = clamp((t - plan.cta.from) / 0.5);
      el.cta.style.transform = `scale(${1.04 - 0.04 * ease(k)})`;
    }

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
  function drawNarrator(t) {
    const n = within(plan.narrator, t);
    const cv = el.narrator;
    if (!n) {
      cv.style.display = "none";
      return;
    }
    const a = life(t, n.from, n.to, 0.3);
    const size = n.mode === "big" ? 1000 : 800;
    cv.style.display = "block";
    cv.style.width = cv.style.height = size + "px";
    cv.style.left = (W - size) / 2 + (n.mode === "big" ? 40 : 60) + "px";
    cv.style.top = H - size + (1 - ease(a)) * 160 + "px";
    cv.style.opacity = a;
    const ctx = cv.getContext("2d");
    const info = S.narratorInfo;
    ctx.clearRect(0, 0, 560, 560);
    // a little life: breathing, and a nod while she talks
    const talking = mouthOpen(t) > 0 || within(plan.speech, t);
    const bob = Math.sin(t * 2.1) * 2 + (talking ? Math.sin(t * 5.3) * 1.6 : 0);
    ctx.save();
    ctx.translate(280, 560);
    ctx.rotate((talking ? Math.sin(t * 3.1) * 0.006 : 0) + Math.sin(t * 0.9) * 0.003);
    ctx.translate(-280, -560 + bob);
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
