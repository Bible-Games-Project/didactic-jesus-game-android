// A story + the voice's timing -> the video's timeline (what shows when), used by
// render.mjs and by the studio in the page. Without a voice yet, the timing is estimated
// from the length of each line, so a story can be tried before the voice is made.
const GAP = 0.3; // silence between two lines
const LEAD = 0.25; // before the first word
const CTA_SECONDS = 4.2;
// The last card (story.cta), one of five that the videos take turns with (drawn by studio.js):
//   play      Didactic Jesus Game: its picture, the stores, Jesus walks in with a heart
//   community the Discord: a chat bubble, people of the game gather around Jesus
//   donate    help the Bible reach more people: a heart, people pop up around it
//   games     our other Bible games: their covers dealt like cards
//   follow    follow the channel: the teacher, a Follow button that gets tapped
// Its moments (seconds after it starts) and their sounds:
const JESUS = { from: 0.25, stop: 1.85, heart: 2.05 };
export const CTA_KINDS = {
  play: { title: 0.45, pills: [0.95, 1.15, 1.35], link: 1.7, card: 0, shine: [0.55, 2.7], blink: [1.9, 2.05], jesus: JESUS,
    sfx: [[0.1, "Starlight", 45], [0.95, "Decision1", 55], [1.15, "Decision1", 55, 112], [1.35, "Decision1", 55, 124], [2.05, "Item3", 40, 110]] },
  community: { title: 0.5, pills: [1.05], link: 1.45, bubble: 0.05, people: [0.15, 0.3, 0.45, 0.6, 0.75, 0.9], walk: 1.0,
    balloons: [1.45, 1.7, 1.95, 2.2, 2.45, 2.7],
    sfx: [[0.1, "Starlight", 40], [1.05, "Decision1", 55], ...[1.45, 1.7, 1.95, 2.2, 2.45, 2.7].map((t, i) => [t, "Cursor2", 40, 100 + i * 8])] },
  donate: { title: 0.55, pills: [1.25], link: 1.65, heart: 0.05, rings: [0.35, 0.75, 1.15], jesus: JESUS,
    sfx: [[0.1, "Saint5", 40], [0.35, "Cursor3", 45], [0.75, "Cursor3", 45, 115], [1.15, "Cursor3", 45, 130], [1.25, "Decision1", 55], [2.05, "Item3", 40, 110]] },
  games: { title: 0.95, pills: [1.4], link: 1.75, cards: [0.05, 0.25, 0.45, 0.65], shine: [1.6], jesus: JESUS,
    sfx: [...[0.05, 0.25, 0.45, 0.65].map((t, i) => [t + 0.05, "Book1", 50, 100 + i * 8]), [1.4, "Decision1", 55], [2.05, "Item3", 40, 110]] },
  follow: { title: 0.5, pills: [], teacher: 0.0, button: 0.35, tap: 1.55,
    sfx: [[0.1, "Starlight", 40], [0.35, "Decision1", 55], [1.55, "Decision2", 60], [1.6, "Item3", 45, 110]] },
};

// the last card from `from` to the end: what shows and its sounds
export function addCta(plan, kind, from) {
  const beats = CTA_KINDS[kind];
  if (!beats) throw new Error(`unknown last card "${kind}": ${Object.keys(CTA_KINDS).join(", ")}`);
  plan.cta = { kind, from, to: plan.duration, beats };
  for (const [at, name, volume, pitch] of beats.sfx) plan.sfx.push({ at: from + at, name, volume, pitch: pitch ?? 100 });
  plan.dips.push({ at: from, dur: 0.3 });
}

// timing of one line without a recording: words spread over an estimated length
export function estimateLine(text) {
  const words = text.split(/\s+/).filter(Boolean);
  const duration = Math.max(1.1, text.length / 14.5);
  const weights = words.map(w => w.length + 1.5);
  const sum = weights.reduce((a, b) => a + b, 0);
  let t = 0;
  const timed = words.map((w, i) => {
    const d = (weights[i] / sum) * duration;
    const r = { w, from: t, to: t + d };
    t += d;
    return r;
  });
  const visemes = [];
  for (const w of timed) {
    const groups = w.w.match(/[aeiouyAEIOUY]+/g) || [w.w];
    groups.forEach((_, k) => visemes.push(w.from + ((k + 0.4) / groups.length) * (w.to - w.from)));
  }
  return { duration, words: timed, visemes };
}

export function makePlan(story, voice) {
  const lines = story.lines;
  const timing = lines.map((l, i) => (voice && voice.lines[i] && voice.lines[i].text === l.say ? voice.lines[i] : estimateLine(l.say)));
  const plan = { duration: 0, layout: [], captions: [], refs: [], sfx: [], narrator: [], visemes: [], speech: [], dips: [], slow: [],
    cues: [], voice: [], pops: [], voiced: !!voice };
  let t = LEAD;
  const segs = [];
  lines.forEach((l, i) => {
    const tm = timing[i];
    const from = t, to = t + tm.duration;
    segs.push({ from, to });
    plan.speech.push({ from, to });
    for (const v of tm.visemes) plan.visemes.push(from + v);
    if (voice && voice.lines[i] && voice.lines[i].file && voice.lines[i].text === l.say) plan.voice.push({ file: voice.lines[i].file, at: from });
    t = to + GAP + (l.hold || 0);
  });
  // each line's part of the video: from a little before its words to the next line's
  segs.forEach((s, i) => {
    s.start = i === 0 ? 0 : Math.max(segs[i - 1].to, s.from - 0.2);
    s.end = i + 1 < segs.length ? Math.max(s.to, segs[i + 1].from - 0.2) : s.to + 0.5;
  });
  const ctaFrom = segs[segs.length - 1].end + 0.2;
  plan.duration = ctaFrom + (story.ctaSeconds || CTA_SECONDS);

  lines.forEach((l, i) => {
    const s = segs[i], tm = timing[i];
    if (l.role === "hook") {
      plan.hook = { text: l.hook || l.say, from: 0, to: s.end, kicker: story.kicker || "", accent: story.accent || "" };
      plan.narrator.push({ from: 0, to: s.end, mode: "big" });
    } else if (l.role === "ask") {
      plan.ask = { text: l.ask || l.say, sub: l.sub || "", from: s.start, to: ctaFrom };
      plan.narrator.push({ from: s.start, to: ctaFrom + 0.3, mode: "medium" });
    } else if (l.caption !== false) {
      // a few words at a time, the one being said in gold
      let chunk = [];
      const flush = () => {
        if (!chunk.length) return;
        plan.captions.push({ from: s.from + chunk[0].from - 0.05, to: s.from + chunk[chunk.length - 1].to + 0.05,
          words: chunk.map(w => ({ w: w.w, from: s.from + w.from, to: s.from + w.to })) });
        chunk = [];
      };
      for (const w of tm.words) {
        chunk.push(w);
        if (chunk.length >= 3 || /[.,;:!?…"”]$/.test(w.w)) flush();
      }
      flush();
      // no gaps between a line's chunks
      for (let k = plan.captions.length - 1; k > 0; k--) {
        const a = plan.captions[k - 1], b = plan.captions[k];
        if (b.from - a.to < 0.25) a.to = b.from;
      }
    }
    // where it is in the Bible: only the reference, small (people watch, they don't read)
    // a big number or word over the scene: pop: "153" (or [text, seconds after the line starts])
    // (several: pop: [["6", 0.4], ["20-30", 2.1]], each until the next)
    if (l.pop) {
      const list = Array.isArray(l.pop) && Array.isArray(l.pop[0]) ? l.pop : [Array.isArray(l.pop) ? l.pop : [l.pop, 0.3]];
      list.forEach(([text, after], k) => plan.pops.push({ text, from: s.start + after, to: k + 1 < list.length ? s.start + list[k + 1][1] : s.end - 0.05 }));
    }
    if (l.ref) plan.refs.push({ ref: l.ref, from: s.start + 0.15, to: s.end - 0.05 });
    // the game's sound effects (audio/se): [seconds after the line starts, name, volume 0-100, pitch]
    for (const [after, name, volume, pitch] of l.sfx || []) plan.sfx.push({ at: s.start + after, name, volume: volume ?? 70, pitch: pitch ?? 100 });
    if (l.layout) plan.layout.push({ kind: l.layout, tag: l.tag || "", from: s.start, to: s.end });
    if (l.slow) plan.slow.push({ from: s.start, to: s.end, speed: l.slow });
    if (l.shot) {
      plan.cues.push({ at: s.start, shot: l.shot, arg: l.arg ?? null });
      if (l.cut && i > 0) plan.dips.push({ at: s.start, dur: 0.4 });
    }
    for (const a of l.also || []) plan.cues.push({ at: s.start + a.after, shot: a.shot, arg: a.arg ?? null });
  });
  plan.cues.sort((a, b) => a.at - b.at);
  addCta(plan, story.cta || "play", ctaFrom);
  return plan;
}

// only the last card (to look at it alone: render.mjs --cta <kind>)
export function makeCtaPlan(kind) {
  const plan = { duration: CTA_SECONDS + 0.4, layout: [], captions: [], refs: [], sfx: [], narrator: [], visemes: [], speech: [], dips: [],
    slow: [], cues: [], voice: [], voiced: false };
  addCta(plan, kind, 0.2);
  plan.dips = [];
  return plan;
}
