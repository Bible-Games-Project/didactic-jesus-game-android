// The teacher's voice for a story, line by line, with the time of every letter (for the
// captions and her mouth): ElevenLabs, the voice in video/config.json.
//   bun video/voice.mjs <story id>        -> video/voices/<id>/ (kept in the repository)
//   bun video/voice.mjs --credits         -> how many characters are left this month
// Run it with bun (it goes through the container's proxy). The key: video/config.json
// voice.keyEnv (ELEVENLABS_API_KEY = the jsmsabe account, which may not read its credits;
// ELEVENLABS_API_KEY_2 was pasted as "Sk_…": a capital first letter is made lowercase here).
// Never print it or write it anywhere.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const VIDEO = new URL("./", import.meta.url).pathname;
const KEY_ENV = JSON.parse(readFileSync(join(VIDEO, "config.json"), "utf8")).voice.keyEnv || "ELEVENLABS_API_KEY";
const raw = (process.env[KEY_ENV] || "").trim();
if (!raw) throw new Error(KEY_ENV + " is missing (Settings → Claude → Internet and keys)");
const KEY = raw.startsWith("Sk_") ? "s" + raw.slice(1) : raw;
const API = "https://api.elevenlabs.io/v1";
const headers = { "xi-api-key": KEY, "Content-Type": "application/json" };

async function credits() {
  const r = await fetch(`${API}/user/subscription`, { headers });
  if (!r.ok) throw new Error(`ElevenLabs answered ${r.status}`);
  const s = await r.json();
  return { left: s.character_limit - s.character_count, limit: s.character_limit, resets: new Date(s.next_character_count_reset_unix * 1000).toISOString() };
}

const arg = process.argv[2];
if (arg === "--credits") {
  console.log(await credits());
  process.exit(0);
}
if (!arg) throw new Error("usage: bun video/voice.mjs <story id> | --credits");
const config = JSON.parse(readFileSync(join(VIDEO, "config.json"), "utf8")).voice;
if (!config.id) throw new Error("No voice chosen yet: video/config.json voice.id (the owner picks it on review/voces.html)");
const story = (await import(join(VIDEO, "stories", arg + ".mjs"))).default;
const dir = join(VIDEO, "voices", arg);
mkdirSync(dir, { recursive: true });
const old = existsSync(join(dir, "voice.json")) ? JSON.parse(readFileSync(join(dir, "voice.json"), "utf8")) : null;

// only the lines that changed (or a new voice) cost characters
const lines = story.lines.map(l => l.say);
const reuse = i => old && old.voiceId === config.id && old.lines[i] && old.lines[i].text === lines[i] && existsSync(join(dir, old.lines[i].file));
const need = lines.reduce((n, t, i) => n + (reuse(i) ? 0 : t.length), 0);
// (a key without the "user_read" permission cannot tell: then it just tries)
const c = await credits().catch(e => (console.log("(credits unknown: " + e.message + ")"), null));
if (c && need > c.left) throw new Error(`This needs ${need} characters and only ${c.left} are left (they come back on ${c.resets})`);

const out = [];
for (let i = 0; i < lines.length; i++) {
  if (reuse(i)) { out.push(old.lines[i]); continue; }
  const r = await fetch(`${API}/text-to-speech/${config.id}/with-timestamps?output_format=mp3_44100_128`, {
    method: "POST",
    headers,
    body: JSON.stringify({ text: lines[i], model_id: config.model, voice_settings: config.settings,
      previous_text: lines[i - 1] || undefined, next_text: lines[i + 1] || undefined }),
  });
  if (!r.ok) throw new Error(`ElevenLabs answered ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const j = await r.json();
  const file = `line-${i + 1}.mp3`;
  writeFileSync(join(dir, file), Buffer.from(j.audio_base64, "base64"));
  out.push({ text: lines[i], file, ...timing(j.alignment) });
  console.log(`${file}: ${out[i].duration.toFixed(2)} s`);
}
writeFileSync(join(dir, "voice.json"), JSON.stringify({ voiceId: config.id, voice: config.name, lines: out }, null, 1) + "\n");
console.log(`${dir}/voice.json (${need} characters used)`);

// words (for the captions) and the moments her mouth opens (each group of vowels)
function timing(a) {
  const ch = a.characters, st = a.character_start_times_seconds, en = a.character_end_times_seconds;
  const words = [], visemes = [];
  let w = null, inVowel = false;
  for (let k = 0; k < ch.length; k++) {
    if (/\s/.test(ch[k])) { if (w) words.push(w); w = null; inVowel = false; continue; }
    if (!w) w = { w: "", from: st[k], to: en[k] };
    w.w += ch[k];
    w.to = en[k];
    const vowel = /[aeiouyAEIOUY]/.test(ch[k]);
    if (vowel && !inVowel) visemes.push(st[k]);
    inVowel = vowel;
  }
  if (w) words.push(w);
  return { duration: en[en.length - 1] + 0.05, words, visemes };
}
