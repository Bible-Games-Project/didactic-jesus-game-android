// Makes one short video from a story (video/stories/<id>.mjs): plays the staged scenes in
// the game frame by frame (a virtual clock, so it is smooth on a slow computer), lays the
// studio on top (video/studio/), and mixes the voice (video/voice.mjs) and the game's music.
//
//   bun run build && node video/render.mjs <id>              -> video/out/<id>/<id>.mp4
//   node video/render.mjs <id> --stills 1.5,6,12             -> only these pictures (jpg)
//   node video/render.mjs <id> --review                      -> also a small copy for the
//                                                              preview: video/review/<id>.mp4
//   node video/render.mjs --cta games --review               -> only a last card (cta-games.mp4)
// Heavy steps run one after the other (the server has little memory).
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import { openStage, ROOT, VIDEO } from "./lib/stage.mjs";
import { makePlan, makeCtaPlan } from "./lib/plan.mjs";

const require = createRequire(import.meta.url);
const FFMPEG = require("@ffmpeg-installer/ffmpeg").path;
const FPS = 30;

const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1] ?? true; };
const ctaKind = opt("--cta");
const id = ctaKind ? "cta-" + ctaKind : args.find(a => !a.startsWith("--"));
if (!id) throw new Error("usage: node video/render.mjs <story id> [--stills t1,t2] [--review]");
const story = ctaKind
  ? { id, title: "Last card: " + ctaKind, lines: [], shots: {}, music: { file: "The-Discovery.mp3", from: 30, volume: 0.45 },
      prepare: F => F.newGame(41, 70, 77, { size: [540, 960], dir: 2 }) } // (any map: the card covers it)
  : (await import(join(VIDEO, "stories", id + ".mjs"))).default;
const out = join(VIDEO, "out", id);
mkdirSync(out, { recursive: true });
// the voice (video/voice.mjs) is kept in the repository: it costs credits to make again
const voiceDir = join(VIDEO, "voices", id);
const voiceFile = join(voiceDir, "voice.json");
const voice = existsSync(voiceFile) ? JSON.parse(readFileSync(voiceFile, "utf8")) : null;
const plan = ctaKind ? makeCtaPlan(ctaKind) : makePlan(story, voice);
// the teacher: one of the owner's poses (narrator/poses/, --pose v2 to try another; its
// video is then <id>-<pose>.mp4) or the old cut-out with a drawn mouth
const poseArg = opt("--pose");
plan.pose = poseArg || story.pose || null;
const name = id + (poseArg ? "-" + poseArg : "");
// her mouth follows how loud her voice is (60 values a second)
if (plan.voice.length) plan.mouth = { rate: 60, values: await loudness(plan) };
writeFileSync(join(out, "plan.json"), JSON.stringify(plan, null, 1));
const stills = opt("--stills") ? String(opt("--stills")).split(",").map(Number) : null;
console.log(`${id}: ${plan.duration.toFixed(1)} s, ${voice ? "with" : "without"} voice`);

const run = (cmd, argv, input) => new Promise((ok, fail) => {
  const p = spawn(cmd, argv, { stdio: [input ? "pipe" : "ignore", "ignore", "pipe"] });
  let err = "";
  p.stderr.on("data", d => { err = (err + d).slice(-3000); });
  p.on("close", code => (code === 0 ? ok() : fail(new Error(`${cmd} failed: ${err}`))));
  if (input) input(p.stdin);
});

// ---------------------------------------------------------------- pictures
// (--mix: only the sound again, on the pictures of the last render)
const framesFile = join(out, poseArg ? `frames-${poseArg}.mp4` : "frames.mp4");
const mixOnly = args.includes("--mix") && existsSync(framesFile);
let encoder = null, frames = null;
if (!mixOnly) {
const { page, close } = await openStage({ log: m => console.log("  " + m) });
try {
  await page.addScriptTag({ url: "/__video/studio/studio.js" });
  await page.addScriptTag({ url: "/__video/studio/props.js" });
  await page.evaluate(p => Studio.setup(p), plan);
  await page.evaluate(() => BGP_Film.freeze());
  const inPage = (fn, arg) => page.evaluate(`(${fn})(BGP_Film, ${JSON.stringify(arg ?? null)})`);
  // run frames until the game is ready (loading a map, after a cut): not part of the video
  const settle = async () => {
    for (let i = 0; i < 600; i++) {
      if (await page.evaluate(() => BGP_Film.ready() && ImageManager.isReady())) return;
      await page.evaluate(() => BGP_Film.step(1));
    }
    throw new Error("the scene never got ready");
  };
  if (story.prepare) await inPage(story.prepare);
  await settle();
  if (story.shots.start) await inPage(story.shots.start);
  // a few frames so people stand where they belong before the first picture, and their
  // pictures loaded (else the first frames show a shadow without anyone on it)
  await page.evaluate(() => BGP_Film.step(4));
  await settle();
  await page.evaluate(() => BGP_Film.step(2));

  const total = Math.round(plan.duration * FPS);
  if (!stills) {
    let stdin;
    encoder = run(FFMPEG, ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "-threads", "2", framesFile], s => { stdin = s; });
    frames = { write: buf => new Promise(ok => (stdin.write(buf) ? ok() : stdin.once("drain", ok))), end: () => stdin.end() };
  }
  const cues = plan.cues.slice();
  let gameTime = 0; // game frames owed (slow motion makes fewer)
  const started = Date.now();
  for (let i = 0; i < total; i++) {
    const t = i / FPS;
    // what happens now in the scene (at the cuts the screen is black: load what is needed)
    while (cues.length && cues[0].at <= t + 1e-6) {
      const cue = cues.shift();
      await inPage(story.shots[cue.shot], cue.arg);
      await settle();
    }
    gameTime += (60 / FPS) * speedAt(plan, t);
    const n = Math.floor(gameTime);
    gameTime -= n;
    await page.evaluate(([n, t]) => { BGP_Film.step(n); Studio.render(t); }, [n, t]);
    if (stills) {
      for (const s of stills) if (Math.abs(s - t) < 0.5 / FPS) {
        await page.screenshot({ path: join(out, `still-${s}.jpg`), type: "jpeg", quality: 85 });
        console.log("  " + join(out, `still-${s}.jpg`));
        // PROBE="js expression" prints something from the game at each still (to set scenes up)
        if (process.env.PROBE) console.log("    " + JSON.stringify(await page.evaluate(process.env.PROBE)));
      }
      if (t > Math.max(...stills)) break;
      continue;
    }
    await frames.write(await page.screenshot({ type: "jpeg", quality: 92 }));
    if (i % 60 === 0) console.log(`  ${t.toFixed(0)} s / ${plan.duration.toFixed(0)} s (${((Date.now() - started) / 1000).toFixed(0)} s)`);
  }
} finally {
  await close();
  if (frames) frames.end();
}
if (stills) process.exit(0);
await encoder;
}

// ---------------------------------------------------------------- sound
const final = join(out, name + ".mp4");
// the music: one of the owner's songs (video/music/, story.music.file) or one of the game's
const music = story.music?.file ? join(VIDEO, "music", story.music.file) : join(ROOT, "audio/bgm", (story.music?.track || "Scene5") + ".ogg");
const clips = plan.voice.filter(v => existsSync(join(voiceDir, v.file)));
const D = plan.duration.toFixed(2);
const mv = story.music?.volume ?? (clips.length ? 0.2 : 0.5);
const inputs = ["-i", framesFile, "-stream_loop", "-1", "-ss", String(story.music?.from || 0), "-i", music];
let filter = `[1:a]atrim=0:${D},volume=${mv},afade=t=in:d=0.6,afade=t=out:st=${(plan.duration - 1.2).toFixed(2)}:d=1.2[m]`;
// each line of the voice at its moment
clips.forEach((c, i) => {
  inputs.push("-i", join(voiceDir, c.file));
  const ms = Math.round(c.at * 1000);
  // (padded to the whole length: amix then keeps the same loudness all along)
  filter += `;[${i + 2}:a]adelay=${ms}|${ms},apad,atrim=0:${D}[v${i}]`;
});
// the game's sound effects
const sfx = (plan.sfx || []).filter(s => existsSync(join(ROOT, "audio/se", s.name + ".ogg")));
sfx.forEach((s, i) => {
  const n = clips.length + 2 + i;
  inputs.push("-i", join(ROOT, "audio/se", s.name + ".ogg"));
  const ms = Math.max(0, Math.round(s.at * 1000));
  const rate = s.pitch !== 100 ? `asetrate=44100*${s.pitch / 100},aresample=44100,` : "";
  filter += `;[${n}:a]${rate}volume=${(s.volume / 100) * 0.55},adelay=${ms}|${ms},apad,atrim=0:${D}[s${i}]`;
});
const parts = ["[m]", ...clips.map((_, i) => `[v${i}]`), ...sfx.map((_, i) => `[s${i}]`)];
filter += parts.length > 1 ? `;${parts.join("")}amix=inputs=${parts.length}:duration=first,volume=${parts.length}[a]` : ";[m]anull[a]";
await run(FFMPEG, ["-y", "-loglevel", "error", ...inputs, "-filter_complex", filter, "-map", "0:v", "-map", "[a]",
  "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-t", D, "-movflags", "+faststart", final]);
console.log(final);

// a small copy for the preview page (reviewing before anything is published)
if (args.includes("--review")) {
  mkdirSync(join(VIDEO, "review"), { recursive: true });
  const small = join(VIDEO, "review", name + ".mp4");
  await run(FFMPEG, ["-y", "-loglevel", "error", "-i", final, "-vf", "scale=540:960", "-c:v", "libx264", "-preset", "veryfast",
    "-crf", "26", "-pix_fmt", "yuv420p", "-threads", "2", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", small]);
  console.log(small);
  // the cover: the first frame (the platforms show it before the video plays)
  if (!ctaKind) await run(FFMPEG, ["-y", "-loglevel", "error", "-i", final, "-frames:v", "1", "-vf", "scale=540:960", "-q:v", "3",
    join(VIDEO, "review", name + ".jpg")]);
  const listFile = join(VIDEO, "review", "list.json");
  const list = existsSync(listFile) ? JSON.parse(readFileSync(listFile, "utf8")).filter(v => v.id !== name) : [];
  list.unshift({ id: name, title: story.title, cover: !ctaKind, ask: story.lines.find(l => l.role === "ask")?.say, seconds: Math.round(plan.duration), made: Date.now(),
    note: ctaKind ? "final del vídeo (CTA)" : (plan.voice.length ? "con voz" : "sin voz todavía") + (poseArg ? `, pose ${poseArg}` : "") });
  writeFileSync(listFile, JSON.stringify(list, null, 1) + "\n");
}

// how loud the voice is along the video, 0..1 (each line against its own loud parts)
async function loudness(plan) {
  const rate = 60, values = new Array(Math.ceil(plan.duration * rate)).fill(0);
  for (const c of plan.voice) {
    const pcm = await new Promise((ok, fail) => {
      const p = spawn(FFMPEG, ["-loglevel", "error", "-i", join(voiceDir, c.file), "-ac", "1", "-ar", "12000", "-f", "s16le", "-"]);
      const bufs = [];
      p.stdout.on("data", d => bufs.push(d));
      p.on("close", code => (code === 0 ? ok(Buffer.concat(bufs)) : fail(new Error("ffmpeg could not read " + c.file))));
    });
    const n = pcm.length / 2, win = 12000 / rate, rms = [];
    for (let i = 0; i * win < n; i++) {
      let s = 0;
      const a = Math.floor(i * win), b = Math.min(n, Math.floor((i + 1) * win));
      for (let j = a; j < b; j++) { const v = pcm.readInt16LE(j * 2) / 32768; s += v * v; }
      rms.push(Math.sqrt(s / Math.max(1, b - a)));
    }
    const top = rms.slice().sort((x, y) => x - y)[Math.floor(rms.length * 0.95)] || 1;
    rms.forEach((v, i) => {
      const j = Math.round(c.at * rate) + i;
      if (j < values.length) values[j] = Math.max(values[j], Math.min(1, v / top));
    });
  }
  return values.map(v => Math.round(v * 100) / 100);
}

function speedAt(plan, t) {
  for (const s of plan.slow) if (t >= s.from && t < s.to) return s.speed;
  return 1;
}
