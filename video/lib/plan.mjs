// A story + the voice's timing -> the video's timeline (what shows when), used by
// render.mjs and by the studio in the page. Without a voice yet, the timing is estimated
// from the length of each line, so a story can be tried before the voice is made.
const GAP = 0.3; // silence between two lines
const LEAD = 0.25; // before the first word
const CTA_SECONDS = 4.2;
// the last card's moments (seconds after it starts; drawn by studio.js) and their sounds
const CTA_BEATS = { card: 0, title: 0.45, pills: [0.95, 1.15, 1.35], link: 1.7, shine: [0.55, 2.7], blink: [1.9, 2.05],
  jesus: { from: 0.25, stop: 1.85, heart: 2.05 } };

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
    cues: [], voice: [], voiced: !!voice };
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
      plan.hook = { text: l.hook || l.say, from: 0, to: s.end };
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
  plan.cta = { kind: story.cta || "play", from: ctaFrom, to: plan.duration, beats: CTA_BEATS };
  const B = CTA_BEATS, at = s => ctaFrom + s;
  plan.sfx.push({ at: at(B.card + 0.1), name: "Starlight", volume: 45, pitch: 100 });
  const pills = plan.cta.kind === "play" ? B.pills : B.pills.slice(0, 1);
  pills.forEach((s, i) => plan.sfx.push({ at: at(s), name: "Decision1", volume: 55, pitch: 100 + i * 12 }));
  plan.sfx.push({ at: at(B.jesus.heart), name: "Item3", volume: 40, pitch: 110 });
  plan.dips.push({ at: ctaFrom, dur: 0.3 });
  return plan;
}
