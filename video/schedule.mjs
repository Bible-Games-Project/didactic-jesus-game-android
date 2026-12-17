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
      const ours = book.find(b => b.job_id === s.job_id);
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

  const f = new FormData();
  f.append("user", PROFILE);
  for (const p of UP.platforms) f.append("platform[]", p);
  f.append("video", new Blob([readFileSync(file)], { type: "video/mp4" }), id + ".mp4");
  f.append("title", t.title);
  f.append("description", t.description);
  f.append("youtube_title", t.youtubeTitle);
  f.append("youtube_description", t.description);
  f.append("facebook_title", t.title);
  f.append("pinterest_title", t.title);
  f.append("pinterest_description", t.description);
  f.append("tiktok_title", t.bioDescription);
  f.append("instagram_title", t.bioDescription);
  // the video's own question as the first comment, to start the talk below it
  if (ask) f.append("first_comment", ask);
  f.append("scheduled_date", when(day).toISOString().replace(".000Z", "Z"));
  // the same settings as the profile's earlier posts
  const fields = {
    privacy_level: "PUBLIC_TO_EVERYONE", thumb_offset: "0", is_aigc: "true", cover_timestamp: "0",
    media_type: "REELS", share_to_feed: "true", facebook_media_type: "REELS", facebook_page_id: UP.facebookPageId,
    categoryId: "20", privacyStatus: "public", selfDeclaredMadeForKids: "false", containsSyntheticMedia: "false",
    pinterest_board_id: UP.pinterestBoardId, pinterest_link: LINKS.steam, pinterest_cover_image_key_frame_time: "0",
    external_id: "djg-" + id,
  };
  for (const [k, v] of Object.entries(fields)) f.append(k, v);
  const res = await call("/upload", { method: "POST", form: f });
  // find it on the calendar to keep its job id (needed to take it back)
  const after = await scheduled();
  const job = after.find(s => s.profile_username === PROFILE && s.day === day);
  book.push({ date: day, time: UP.timeUTC, id, title: t.title, job_id: job?.job_id || res.job_id || null, at: new Date().toISOString() });
  save();
  console.log(job ? `Scheduled: ${job.scheduled_date} UTC, job ${job.job_id}` : "Sent, but not on the calendar yet: " + JSON.stringify(res).slice(0, 300));
  if (job && !job.scheduled_date.startsWith(`${day}T${UP.timeUTC}`)) console.log(`WARNING: it is at ${job.scheduled_date}, not ${day} ${UP.timeUTC}: cancel it and check.`);
} else if (cmd === "cancel") {
  const b = book.find(x => x.id === id);
  if (!b || !b.job_id) throw new Error(`${id} is not one of ours in video/schedule.json`);
  await call(`/uploadposts/schedule/${b.job_id}`, { method: "DELETE" });
  book.splice(book.indexOf(b), 1);
  save();
  console.log(`Taken back: ${id} (${b.date})`);
} else {
  console.log("usage: bun video/schedule.mjs list | preview <id> | add <id> --approved [--date D] | cancel <id>");
}
