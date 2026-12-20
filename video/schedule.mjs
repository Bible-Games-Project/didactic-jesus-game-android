// Publishing the videos: one a day at 23:00 UTC on the Brand_2_BibleFun profile of
// Upload-Post (YouTube, TikTok, Instagram, Facebook, Pinterest). Run with bun.
//
//   bun video/schedule.mjs list               -> what is scheduled (all profiles, to look at)
//                                                 and the next free day of ours
//   bun video/schedule.mjs preview <id>       -> the day, title and texts it would send
//   bun video/schedule.mjs add <id> --approved [--date 2026-12-20]
//                                             -> uploads video/out/<id>/<id>.mp4 for that day
//                                                (first comment: the video's question)
//   bun video/schedule.mjs cancel <id>        -> takes back one of OUR scheduled videos
//
// Only with the owner's yes in the chat after seeing the video (--approved says so).
// Never at or near 16:52 or 20:00 UTC (Brand_1 and Brand_3 publish then) and never on a day this profile
// already has a post. Other profiles (Brand_1, Brand_3) are never touched. Every video put
// on the calendar is written down in video/schedule.json (commit it).
import { existsSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { call, scheduled, config, PROFILE, VIDEO } from "./lib/uploadpost.mjs";

const UP = config.uploadPost;
const LINKS = config.links;
const BOOK = join(VIDEO, "schedule.json");
const book = existsSync(BOOK) ? JSON.parse(readFileSync(BOOK, "utf8")) : [];
const save = () => writeFileSync(BOOK, JSON.stringify(book.sort((a, b) => a.date.localeCompare(b.date)), null, 1) + "\n");

const [cmd, id] = process.argv.slice(2).filter(a => !a.startsWith("--"));
const flag = n => process.argv.includes(n);
const optDate = (() => { const i = process.argv.indexOf("--date"); return i < 0 ? null : process.argv[i + 1]; })();

const [HH, MM] = UP.timeUTC.split(":").map(Number);
if (HH >= 14 && HH <= 21) throw new Error(`timeUTC ${UP.timeUTC} is too close to the other profiles (16:52 and 20:00 UTC): not allowed`);
const dayOf = d => d.toISOString().slice(0, 10);
const when = day => new Date(`${day}T${UP.timeUTC}:00Z`);

async function loadStory(id) {
  return (await import(join(VIDEO, "stories", id + ".mjs"))).default;
}

// the first comment: the question asked at the end of the video, without "Tell us below!"
function firstComment(story) {
  const line = story.lines.find(l => l.role === "ask");
  return line ? line.say.replace(/\s*Tell us below!?\s*$/i, "").trim() : "";
}

// the line of the post that goes with the video's last card (story.cta, lib/plan.mjs CTA_KINDS):
// its link first; the game is always named
function ctaText(kind, bio) {
  const inBio = bio ? " (link in bio)" : "";
  const game = `🎮 Live the Gospel in Didactic Jesus Game. Play it on Steam: ${LINKS.steam}${inBio}\nAlso on Android and iPhone.`;
  if (kind === "community") return `💬 Join our community on Discord: ${LINKS.discord}${inBio}\n\n` + game;
  if (kind === "donate") return `❤️ Help the Bible reach more people: ${LINKS.donate}${inBio}\n\n` + game;
  if (kind === "games") return `🕹️ More Bible games to play: ${LINKS.games}${inBio}\n\n` + game;
  return game; // play, follow
}

// the texts of the post (English): hook, summary, citation, the last card's link, hashtags
export function texts(story) {
  const hook = story.lines.find(l => l.role === "hook").say;
  const emoji = (story.title.match(/\p{Extended_Pictographic}️?$/u) || [""])[0];
  const p = story.post;
  const body = bio => [
    `${hook}${emoji ? " " + emoji : ""}`,
    p.summary,
    `📖 ${p.citation}`,
    ctaText(story.cta || "play", bio),
    p.hashtags.join(" "),
  ].join("\n\n");
  let title = story.title;
  const yt = (title + " #shorts").length <= 100 ? title + " #shorts" : title.slice(0, 100);
  return { title, youtubeTitle: yt, description: body(false), bioDescription: body(true) };
}

// YouTube's own post. Upload-Post shares one daily YouTube upload quota among all its users and
// it runs out at night (posts waited until the next morning, Dec 2026): so the video goes up at
// UP.youtubeUploadUTC, private, and YouTube itself makes it public at our time (youtube_publish_at)
const YT_ONLY = /^(youtube_|privacyStatus|categoryId|selfDeclaredMadeForKids|containsSyntheticMedia|tags\[\])/;
const COMMON = new Set(["user", "title", "description", "thumb_offset", "cover_timestamp", "is_aigc", "external_id"]);
async function send(fields, platforms, video, at, label) {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) for (const one of String(v).split(k.endsWith("[]") ? "," : "\u0000")) f.append(k, one);
  for (const p of platforms) f.append("platform[]", p);
  if (typeof video === "string") f.append("video", video); // the copy kept by Upload-Post
  else f.append("video", video, String(fields.external_id || "video") + ".mp4");
  f.append("scheduled_date", at);
  const res = await call("/upload", { method: "POST", form: f });
  const cal = await scheduled();
  const job = cal.find(s => s.job_id === res.job_id) ||
    cal.find(s => s.profile_username === PROFILE && s.scheduled_date.startsWith(at.slice(0, 16)) && s.platforms.join() === platforms.join());
  if (!job) throw new Error(`${label}: sent but not on the calendar: ${JSON.stringify(res).slice(0, 200)}`);
  console.log(`${label}: ${job.scheduled_date} UTC, job ${job.job_id}`);
  return job.job_id;
}
async function sendYouTube(fields, video, day) {
  const own = Object.fromEntries(Object.entries(fields).filter(([k]) => YT_ONLY.test(k) || COMMON.has(k)));
  own.external_id = String(own.external_id || "") + "-yt";
  own.youtube_publish_at = `${day}T${UP.timeUTC}:00Z`;
  return send(own, ["youtube"], video, `${day}T${UP.youtubeUploadUTC}:00Z`, "YouTube (public at " + UP.timeUTC + ")");
}
async function sendRest(fields, video, day) {
  const own = Object.fromEntries(Object.entries(fields).filter(([k]) => !YT_ONLY.test(k) && k !== "youtube_publish_at"));
  return send(own, UP.platforms.filter(p => p !== "youtube"), video, `${day}T${UP.timeUTC}:00Z`, "Other networks");
}

async function nextFreeDay(all) {
  const taken = new Set(all.filter(s => s.profile_username === PROFILE).map(s => s.day).concat(book.map(b => b.date)));
  let d = new Date(Math.max(Date.now() + 3600e3, Date.parse(UP.firstDay + "T00:00:00Z")));
  for (let i = 0; i < 400; i++, d = new Date(d.getTime() + 864e5)) {
    const day = dayOf(d);
    if (when(day).getTime() > Date.now() + 3600e3 && !taken.has(day)) return day;
  }
  throw new Error("no free day found");
}

if (cmd === "list") {
  const all = await scheduled();
  const days = [...new Set(all.map(s => s.day))].sort();
  for (const day of days) {
    console.log(day);
    for (const s of all.filter(s => s.day === day).sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date))) {
      const ours = book.find(b => b.job_id === s.job_id || b.yt_job_id === s.job_id);
      console.log(`  ${s.scheduled_date.slice(11, 16)} ${s.profile_username}${ours ? " [ours: " + ours.id + "]" : ""}  ${String(s.title).slice(0, 60)}`);
    }
  }
  console.log("\nIn video/schedule.json:", book.length ? "" : "(nothing yet)");
  for (const b of book) console.log(`  ${b.date} ${b.id}  ${b.title}`);
  console.log("\nNext free day for", PROFILE + ":", await nextFreeDay(all), "at", UP.timeUTC, "UTC");
} else if (cmd === "preview" || cmd === "add") {
  if (!id) throw new Error("usage: bun video/schedule.mjs " + cmd + " <story id>");
  const story = await loadStory(id);
  const file = join(VIDEO, "out", id, id + ".mp4");
  if (!existsSync(file)) throw new Error(`${file} is missing: node video/render.mjs ${id} first`);
  if (book.some(b => b.id === id)) throw new Error(`${id} is already scheduled (video/schedule.json)`);
  const all = await scheduled();
  const day = optDate || (await nextFreeDay(all));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error("--date must look like 2026-12-20");
  if (day < UP.firstDay) throw new Error(`before ${UP.firstDay}: those days belong to the other project's videos`);
  if (when(day).getTime() < Date.now() + 3600e3) throw new Error(`${day} ${UP.timeUTC} UTC is too soon or past`);
  const clash = all.find(s => s.profile_username === PROFILE && s.day === day) || book.find(b => b.date === day);
  if (clash) throw new Error(`${day} already has a post on ${PROFILE}: ${clash.title}`);
  const t = texts(story);
  console.log(`Day: ${day} ${UP.timeUTC} UTC on ${PROFILE} (${UP.platforms.join(", ")})`);
  console.log(`Video: ${file} (${(statSync(file).size / 1e6).toFixed(1)} MB)`);
  const ask = firstComment(story);
  console.log(`First comment: ${ask || "(none)"}`);
  console.log(`Title: ${t.title}\nYouTube title: ${t.youtubeTitle}\n--- description ---\n${t.description}\n--- TikTok / Instagram ---\n${t.bioDescription}`);
  if (cmd === "preview") process.exit(0);
  if (!flag("--approved")) throw new Error("Only after the owner approved this video in the chat: add --approved");

  const video = new Blob([readFileSync(file)], { type: "video/mp4" });
  const fields = { user: PROFILE, title: t.title, description: t.description, youtube_title: t.youtubeTitle,
    youtube_description: t.description, facebook_title: t.title, pinterest_title: t.title,
    pinterest_description: t.description, tiktok_title: t.bioDescription, instagram_title: t.bioDescription,
    // the same settings as the profile's earlier posts
    privacy_level: "PUBLIC_TO_EVERYONE", thumb_offset: "0", is_aigc: "true", cover_timestamp: "0",
    media_type: "REELS", share_to_feed: "true", facebook_media_type: "REELS", facebook_page_id: UP.facebookPageId,
    categoryId: "20", privacyStatus: "public", selfDeclaredMadeForKids: "false", containsSyntheticMedia: "false",
    pinterest_board_id: UP.pinterestBoardId, pinterest_link: LINKS.steam, pinterest_cover_image_key_frame_time: "0",
    external_id: "djg-" + id };
  // the video's own question as the first comment, to start the talk below it (not on YouTube:
  // it is still private when uploaded; comments.mjs firsts adds it there once it is public)
  if (ask) fields.first_comment = ask;
  const rest = await sendRest(fields, video, day);
  const yt = await sendYouTube(fields, video, day);
  book.push({ date: day, time: UP.timeUTC, id, title: t.title, job_id: rest, yt_job_id: yt, yt_comment: ask || null, at: new Date().toISOString() });
  save();
} else if (cmd === "split") {
  // an old post of ours with YouTube inside it: YouTube on its own in the morning, the rest as before
  const b = book.find(x => x.id === id);
  if (!b || !b.job_id) throw new Error(`${id} is not one of ours in video/schedule.json`);
  if (b.yt_job_id) throw new Error(`${id} is already split`);
  const old = await call("/uploadposts/schedule/" + b.job_id);
  if (!old.platforms.includes("youtube")) throw new Error(`${id}: its post has no YouTube`);
  const form = Object.fromEntries(Object.entries(old.form).filter(([k]) => k !== "platform[]" && k !== "scheduled_date"));
  const ask = firstComment(await loadStory(id));
  const yt = await sendYouTube(form, old.media_urls[0], b.date);
  const rest = await sendRest(form, old.media_urls[0], b.date);
  // only now that both new ones are on the calendar, the old one goes
  await call(`/uploadposts/schedule/${b.job_id}`, { method: "DELETE" });
  Object.assign(b, { job_id: rest, yt_job_id: yt, yt_comment: ask || null });
  save();
  console.log(`Split: ${id} (${b.date}); old post ${old.job_id} taken back`);
} else if (cmd === "cancel") {
  const b = book.find(x => x.id === id);
  if (!b || !b.job_id) throw new Error(`${id} is not one of ours in video/schedule.json`);
  await call(`/uploadposts/schedule/${b.job_id}`, { method: "DELETE" });
  if (b.yt_job_id) await call(`/uploadposts/schedule/${b.yt_job_id}`, { method: "DELETE" });
  book.splice(book.indexOf(b), 1);
  save();
  console.log(`Taken back: ${id} (${b.date})`);
} else {
  console.log("usage: bun video/schedule.mjs list | preview <id> | add <id> --approved [--date D] | cancel <id>");
}
