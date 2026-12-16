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
    el.kicker = make("div", "kicker");
    el.hook = make("div", "hook");
    el.pop = make("div", "pop");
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
      // a few words above it in the story's colour (story.kicker, story.accent): each video looks its own
      if (p.hook.kicker) {
        el.kicker.textContent = p.hook.kicker;
        el.kicker.style.background = p.hook.accent || "#ffd45e";
      } else el.kicker.style.display = "none";
      if (p.hook.accent) root.style.setProperty("--accent", p.hook.accent);
    }
    if (p.ask) el.ask.innerHTML = `${marked(p.ask.text)}${p.ask.sub ? `<span class="small">${marked(p.ask.sub)}</span>` : ""}`;
    if (p.cta) {
      await loadCta(p.cta.kind);
      el.cta.innerHTML = ctaHtml(p.cta);
      el.cta.classList.add(p.cta.kind);
    }
    return true;
  };

  // The last card, one of five (story.cta; their moments and sounds: CTA_KINDS in
  // lib/plan.mjs). Always alive and with little text: gold sparkles rise, the words and
  // the buttons pop in one by one, something of the game moves.
  //   play      the game's picture drops in (its two people blink, a shine goes over it),
  //             the stores; Jesus walks in at the bottom and a heart comes up over Him
  //   community a chat bubble that types, people of the game gather around Jesus with balloons
  //   donate    a heart beats, people pop up around it in wider and wider rings; Jesus
  //   games     the covers of our other games dealt like cards; Jesus
  //   follow    the teacher with her Bible shows a Follow button, which gets tapped
  const CTA_TEXT = {
    play: { big: "Play<br><b>Didactic</b> <b>Jesus</b> <b>Game</b>", pills: [["steam", "Steam"], ["android", "Android"], ["iphone", "iPhone"]] },
    community: { big: "Join our <b>community</b>", pills: [["discord", "Discord"]] },
    donate: { big: "Help the Bible reach <b>more</b> <b>people</b>", pills: [["donate", "Donate"]] },
    games: { big: "More <b>Bible</b> <b>games</b> to play", pills: [["site", "biblegamesproject.com"]] },
    follow: { big: "Follow for more <b>Bible</b> <b>stories</b>", pills: [], noLink: true },
  };
  function ctaHtml(c) {
    const T = CTA_TEXT[c.kind];
    const words = t => t.split(/(<br>| )/).filter(w => w && w !== " ").map(w => (w === "<br>" ? w : `<span class="w">${w}</span>`)).join(" ");
    return `<canvas class="ctafx" width="1080" height="1920"></canvas>
      <div class="big">${words(T.big)}</div>
      <div class="pills">${T.pills.map(([cls, txt]) => `<span class="p ${cls}">${txt}</span>`).join("")}</div>
      ${T.noLink ? "" : `<div class="line"><i class="arrow"></i>Link in the description</div>`}`;
  }
  // the pictures each card needs (loaded in setup)
  const CTA_PICTURES = {
    community: { people: ["2. Simón Pedro", "13. Maria Joven", "5. Juan", "1.1 Niños Random B1", "3. Andrés", "1.1 Mujeres Random A1"] },
    donate: { people: ["1.1 Mujeres Random A1", "1.1. Hombre Random A2", "1.1 Niños Random B1", "1.1 Hombres Random B1", "1.1 Mujeres Random E1",
      "1.1 Niños Random C2", "1.1 Hombres Random C1", "1.1 Mujer Random A2", "1.1 Hombres (Jerusalen) Random D1", "1.1 Niños Random C1",
      "1.1 Mujeres Random B2", "1.1 Hombres Random E2", "1.1 Mujeres Random E3", "1.1. Hombre Random A5", "1.1 Niños Random C3", "1.1 Mujer Random A6"] },
    games: { covers: ["the-lost-sheep", "bible-unlocked", "bible-trivia-run", "bibledoo"] },
    follow: { teacher: "v3" },
  };
  async function loadCta(kind) {
    const P = CTA_PICTURES[kind] || {};
    img.people = await Promise.all((P.people || []).map(n => load("/img/characters/" + encodeURIComponent(n + ".png"))));
    img.covers = await Promise.all((P.covers || []).map(n => load(`/__video/studio/cta/${n}.webp`)));
    if (P.teacher) img.ctaTeacher = await load(`/__video/narrator/poses/${P.teacher}-closed.png`);
  }
  const backOut = k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  const pop = (k, d = 0.32) => { const x = clamp(k / d); return x <= 0 ? 0 : backOut(x); };
  const CARD = { x: 60, y: 300, w: 960, h: 540 };
  const SPARKS = (() => {
    let s = 3;
    const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    return Array.from({ length: 46 }, () => ({ x: r() * 1080, y: r() * 1920, v: 40 + r() * 90, size: 3 + r() * 6, ph: r() * 6.28, sw: r() * 30 }));
  })();
  // a character of an RPG Maker sheet (up to 8 people, 3x4 frames of 48 px; the game's
  // townspeople sheets have only the first): n = which person,
  // row 0 down / 1 left / 2 right / 3 up, pat 0-2; drawn with its feet at (x, y)
  function sprite(g, sheet, n, row, pat, x, y, scale) {
    const fw = 48, sx = (n % 4) * 144 + pat * fw, sy = Math.floor(n / 4) * 192 + row * fw;
    g.save();
    g.globalAlpha *= 0.32;
    g.fillStyle = "#000";
    g.beginPath();
    g.ellipse(x, y - 2, fw * scale * 0.3, fw * scale * 0.08, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.imageSmoothingEnabled = false;
    g.drawImage(sheet, sx, sy, fw, fw, x - (fw * scale) / 2, y - fw * scale + 4 * scale, fw * scale, fw * scale);
    g.imageSmoothingEnabled = true;
  }
  // a balloon of the game (img/system/Balloon.png): row 0 !, 2 music, 3 heart, 7 ..., 8 idea
  function balloon(g, row, bk, x, y, scale) {
    if (bk < 0 || bk > 1.4) return;
    const f = bk < 0.72 ? Math.min(7, Math.floor(bk / 0.09)) : 5 + (Math.floor(bk / 0.12) % 3);
    g.imageSmoothingEnabled = false;
    g.drawImage(img.balloon, f * 48, row * 48, 48, 48, x - 24 * scale, y - 48 * scale, 48 * scale, 48 * scale);
    g.imageSmoothingEnabled = true;
  }
  // Jesus walks in from the left to the middle, looks at us, a heart comes up over Him
  function walkingJesus(g, k, J) {
    const walkK = clamp((k - J.from) / (J.stop - J.from));
    const jx = -120 + (540 + 120) * (1 - Math.pow(1 - walkK, 1.6)), jy = 1720;
    const walking = k >= J.from && k < J.stop;
    const row = k < J.stop + 0.12 ? 2 : 0;
    const pat = walking ? [0, 1, 2, 1][Math.floor((k - J.from) / 0.14) % 4] : 1;
    if (k < J.from) return;
    sprite(g, img.jesus, 0, row, pat, jx, jy + 10, 6);
    balloon(g, 3, k - J.heart, jx + 40, jy - 196, 4);
  }
  // a rounded picture with a gold border and a shadow, centred on (0, 0)
  function framed(g, picture, w, h, r, shineAt, k) {
    const X = -w / 2, Y = -h / 2;
    const rr = () => { g.beginPath(); g.roundRect(X, Y, w, h, r); };
    g.save();
    g.shadowColor = "rgba(0,0,0,.6)";
    g.shadowBlur = 40;
    g.shadowOffsetY = 14;
    rr(); g.fillStyle = "#0b1730"; g.fill();
    g.restore();
    g.save();
    rr(); g.clip();
    g.drawImage(picture, X, Y, w, h);
    for (const s of shineAt || []) {
      const q = (k - s) / 0.55;
      if (q < 0 || q > 1) continue;
      const sxp = X - 300 + q * (w + 600);
      const grad = g.createLinearGradient(sxp - 120, 0, sxp + 120, 0);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(0.5, "rgba(255,250,225,.45)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.save();
      g.transform(1, 0, -0.35, 1, 0, 0);
      g.fillStyle = grad;
      g.fillRect(sxp - 140, Y - 20, 280, h + 40);
      g.restore();
    }
    g.restore();
    rr();
    g.lineWidth = 6;
    g.strokeStyle = "rgba(255,212,94,.9)";
    g.stroke();
  }
  function heartPath(g, x, y, s) {
    g.beginPath();
    g.moveTo(x, y + s * 0.35);
    g.bezierCurveTo(x - s * 1.1, y - s * 0.35, x - s * 0.55, y - s * 1.05, x, y - s * 0.5);
    g.bezierCurveTo(x + s * 0.55, y - s * 1.05, x + s * 1.1, y - s * 0.35, x, y + s * 0.35);
    g.closePath();
  }

  const CTA_DRAW = {
    play(g, k, b, c) {
      const d = pop(k - b.card, 0.55);
      const drop = 1 - clamp((k - b.card) / 0.55);
      g.save();
      g.translate(CARD.x + CARD.w / 2, CARD.y + CARD.h / 2 - 300 * Math.pow(drop, 2));
      g.rotate(-0.06 * drop);
      g.scale(0.8 + 0.2 * d, 0.8 + 0.2 * d);
      g.globalAlpha = clamp((k - b.card) / 0.2);
      // the picture, slowly coming closer, its two people blinking (title screen frames)
      const pic = document.createElement("canvas");
      pic.width = CARD.w; pic.height = CARD.h;
      const p = pic.getContext("2d");
      const z = 1 + 0.07 * ease(clamp((k - b.card) / (c.to - c.from)));
      p.translate(CARD.w / 2, CARD.h / 2); p.scale(z, z); p.translate(-CARD.w / 2, -CARD.h / 2);
      p.drawImage(img.cover, 0, 0, CARD.w, CARD.h);
      const sx = CARD.w / 1280, sy = CARD.h / 720;
      for (const [im, box, at] of [[img.blinkJ, [224, 247, 126, 49], b.blink[0]], [img.blink, [882, 326, 136, 47], b.blink[1]]]) {
        const f = BLINK_STEPS[Math.floor((k - at) * 60)];
        if (k >= at && f) p.drawImage(im, 0, (f - 1) * box[3], box[2], box[3], box[0] * sx, box[1] * sy, box[2] * sx, box[3] * sy);
      }
      framed(g, pic, CARD.w, CARD.h, 30, b.shine, k);
      g.restore();
      walkingJesus(g, k, b.jesus);
    },
    community(g, k, b) {
      // a chat bubble drops in and types, then a heart in it
      const q = pop(k - b.bubble, 0.5);
      if (q > 0) {
        g.save();
        g.translate(540, 560);
        g.scale(q, q);
        g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 40; g.shadowOffsetY = 14;
        const grad = g.createLinearGradient(0, -190, 0, 190);
        grad.addColorStop(0, "#7b86ff"); grad.addColorStop(1, "#5865f2");
        g.fillStyle = grad;
        g.beginPath(); g.roundRect(-330, -190, 660, 340, 90); g.fill();
        g.beginPath(); g.moveTo(-170, 140); g.lineTo(-250, 250); g.lineTo(-60, 148); g.fill();
        g.shadowColor = "transparent";
        g.fillStyle = "#fff";
        const typing = k < b.balloons[0];
        if (typing) {
          for (let i = 0; i < 3; i++) {
            const bounce = Math.max(0, Math.sin((k - b.bubble) * 9 - i * 0.9)) * 26;
            g.beginPath(); g.arc(-130 + i * 130, -20 - bounce, 38, 0, Math.PI * 2); g.fill();
          }
        } else {
          const hq = pop(k - b.balloons[0], 0.4);
          g.fillStyle = "#ff5c7a";
          heartPath(g, 0, -10, 120 * hq * (1 + 0.05 * Math.sin(k * 8)));
          g.fill();
        }
        g.restore();
      }
      // people come from both sides and stand around Jesus; balloons over them in turn
      const spots = [-330, 330, -175, 175, -470, 470];
      const groundOf = x => 1770 - Math.abs(x) * 0.12;
      const balloons = [3, 2, 8, 0, 3, 2];
      const people = img.people.map((sheet, i) => {
        const tx = spots[i], from = b.people[i], kk = clamp((k - from) / b.walk);
        const sx = tx < 0 ? -700 : 700;
        const x = 540 + sx + (tx - sx) * (1 - Math.pow(1 - kk, 2));
        const walking = k >= from && kk < 1;
        const row = !walking && kk >= 1 ? 0 : tx < 0 ? 2 : 1;
        return { sheet, x, y: groundOf(tx), row, pat: walking ? [0, 1, 2, 1][Math.floor((k - from) / 0.13) % 4] : 1, scale: 4.2 - Math.abs(tx) * 0.0012, i };
      });
      const all = [...people, { sheet: img.jesus, x: 540, y: 1780, row: 0, pat: 1, scale: 4.6, i: -1 }].sort((a, c) => a.y - c.y);
      for (const p of all) {
        if (p.i >= 0 && k < b.people[p.i]) continue;
        sprite(g, p.sheet, 0, p.row, p.pat, p.x, p.y, p.scale);
        if (p.i >= 0) balloon(g, balloons[p.i], k - b.balloons[p.i], p.x + 20, p.y - 48 * p.scale, 3);
      }
    },
    donate(g, k, b) {
      // a beating heart, and people popping up around it, more and more
      const cx = 540, cy = 560;
      const hq = pop(k - b.heart, 0.5);
      const beat = 1 + 0.08 * Math.max(0, Math.sin(k * 7)) ** 3;
      g.save();
      g.shadowColor = "rgba(255,190,80,.8)"; g.shadowBlur = 60;
      const grad = g.createLinearGradient(0, cy - 120, 0, cy + 60);
      grad.addColorStop(0, "#ffe07a"); grad.addColorStop(1, "#f0a52e");
      g.fillStyle = grad;
      heartPath(g, cx, cy + 30, 130 * hq * beat);
      g.fill();
      g.restore();
      const rings = [[6, 170, 1.9], [10, 255, 1.6]];
      let n = 0;
      rings.forEach(([count, r, scale], ri) => {
        for (let i = 0; i < count; i++, n++) {
          const at = b.rings[ri] + i * 0.035;
          const q = pop(k - at, 0.3);
          if (q <= 0) continue;
          const a = -Math.PI / 2 + (i + ri * 0.5) * ((Math.PI * 2) / count);
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.92 + 40;
          // a thin gold line from the heart to them
          g.save();
          g.globalAlpha = 0.35 * clamp((k - at) / 0.3);
          g.strokeStyle = "#ffd45e"; g.lineWidth = 3;
          g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (x - cx) * 0.8, cy + (y - 40 - cy) * 0.8); g.stroke();
          g.restore();
          g.save();
          g.translate(x, y);
          g.scale(q, q);
          sprite(g, img.people[n % img.people.length], 0, 0, 1, 0, 0, scale);
          g.restore();
        }
      });
      // a third, wider ring that just glows: and more people
      const wq = clamp((k - b.rings[2]) / 0.6);
      if (wq > 0) {
        g.save();
        g.globalAlpha = 0.5 * (1 - wq * 0.4);
        g.strokeStyle = "#ffd45e"; g.lineWidth = 5;
        g.setLineDash([4, 22]);
        g.beginPath(); g.ellipse(cx, cy + 40, 300 + 60 * ease(wq), 260 + 55 * ease(wq), 0, 0, Math.PI * 2); g.stroke();
        g.restore();
      }
      walkingJesus(g, k, b.jesus);
    },
    games(g, k, b) {
      // the covers dealt like cards, a little fanned
      const size = 250;
      img.covers.forEach((cover, i) => {
        const at = b.cards[i], q = pop(k - at, 0.45), m = clamp((k - at) / 0.45);
        if (k < at) return;
        const x = 540 + (i - 1.5) * 238, y = 575 + Math.abs(i - 1.5) * 22;
        const rot = (i - 1.5) * 0.07;
        g.save();
        g.translate(x, y + (1 - ease(m)) * 900);
        g.rotate(rot + (1 - m) * (i % 2 ? 0.5 : -0.5));
        g.scale(0.85 + 0.15 * q, 0.85 + 0.15 * q);
        // a little float
        g.translate(0, Math.sin(k * 2.2 + i) * 6);
        framed(g, cover, size, size, 24, b.shine.map(s => s + i * 0.12), k);
        g.restore();
      });
      walkingJesus(g, k, b.jesus);
    },
    follow(g, k, b) {
      // the teacher comes up from below, a Follow button pops in beside her hand and gets tapped
      const tq = ease(clamp((k - b.teacher) / 0.45));
      const t = img.ctaTeacher;
      if (t) {
        const w = 1000, h = (w * t.height) / t.width;
        g.drawImage(t, 40, 1920 - h + 60 + (1 - tq) * 500 + Math.sin(k * 2.1) * 4, w, h);
      }
      const bq = pop(k - b.button, 0.4);
      if (bq <= 0) return;
      const tapped = k >= b.tap, press = k >= b.tap - 0.12 && k < b.tap + 0.1 ? 0.92 : 1;
      g.save();
      g.translate(540, 640);
      g.scale(bq * press, bq * press);
      g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 30; g.shadowOffsetY = 12;
      g.fillStyle = tapped ? "#ffffff" : "#ff3d5a";
      g.beginPath(); g.roundRect(-330, -95, 660, 190, 95); g.fill();
      g.shadowColor = "transparent";
      g.fillStyle = tapped ? "#1a1f33" : "#fff";
      g.strokeStyle = g.fillStyle;
      g.lineWidth = 16; g.lineCap = "round"; g.lineJoin = "round";
      g.beginPath();
      if (tapped) { g.moveTo(-250, 0); g.lineTo(-215, 34); g.lineTo(-155, -36); }
      else { g.moveTo(-245, 0); g.lineTo(-165, 0); g.moveTo(-205, -40); g.lineTo(-205, 40); }
      g.stroke();
      g.font = '76px "BGPRound"';
      g.textAlign = "left"; g.textBaseline = "middle";
      g.fillText(tapped ? "Following" : "Follow", -120, 6);
      g.restore();
      // the tap: a ring, then hearts flying up
      const rk = k - b.tap;
      if (rk > -0.1 && rk < 0.5) {
        g.save();
        g.globalAlpha = clamp(1 - rk / 0.5);
        g.strokeStyle = "#fff"; g.lineWidth = 8;
        g.beginPath(); g.arc(700, 660, 40 + Math.max(0, rk) * 260, 0, Math.PI * 2); g.stroke();
        g.restore();
      }
      if (rk > 0) {
        for (let i = 0; i < 7; i++) {
          const hk = rk - i * 0.05;
          if (hk < 0 || hk > 1.6) continue;
          const a = -Math.PI / 2 + (i - 3) * 0.32;
          const dist = 160 + hk * 420;
          g.save();
          g.globalAlpha = clamp(1.6 - hk);
          g.fillStyle = i % 2 ? "#ff5c7a" : "#ffd45e";
          heartPath(g, 540 + Math.cos(a) * dist, 640 + Math.sin(a) * dist, 34 + (i % 3) * 8);
          g.fill();
          g.restore();
        }
      }
    },
  };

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
    CTA_DRAW[c.kind](g, k, b, c);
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
    if (!line) return;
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

    // the question at the start: whole from the first frame (the platforms take the first
    // frame as the video's cover), its gold words beating gently while she says it
    if (plan.hook) {
      const a = t < plan.hook.to - 0.2 ? 1 : life(t, plan.hook.from, plan.hook.to, 0.2);
      el.hook.style.opacity = a;
      el.kicker.style.opacity = a;
      el.kicker.style.transform = `translateX(-50%) rotate(-2deg) scale(${1 + 0.03 * Math.sin(t * 4)})`;
      el.hook.querySelectorAll(".word").forEach((w, i) => {
        const gold = w.querySelector("b");
        w.style.transform = gold ? `scale(${1 + 0.05 * Math.max(0, Math.sin(t * 5 - i * 0.6))})` : "";
      });
    }

    // a big number or word that pops up over the scene (a line's `pop`)
    const pp = within(plan.pops, t);
    if (pp) {
      if (el.pop.dataset.text !== pp.text) {
        el.pop.dataset.text = pp.text;
        el.pop.innerHTML = marked(pp.text);
        // (long ones smaller, so they fit the width)
        const len = pp.text.split("*").join("").length;
        el.pop.style.fontSize = (len > 5 ? Math.round(230 * 5.6 / len) : 230) + "px";
      }
      const k = clamp((t - pp.from) / 0.35);
      const bounce = k < 1 ? 1 + Math.sin(k * Math.PI) * 0.25 * (1 - k) : 1;
      el.pop.style.display = "block";
      el.pop.style.opacity = life(t, pp.from, pp.to, 0.12);
      el.pop.style.transform = `translateX(-50%) scale(${(0.3 + 0.7 * ease(k)) * bounce}) rotate(${(1 - k) * -8}deg)`;
    } else el.pop.style.display = "none";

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
    // (at the start she is there from the first frame: it is the video's cover)
    const a = n.from === 0 ? Math.min(1, (n.to - t) / 0.3) : life(t, n.from, n.to, 0.3);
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
