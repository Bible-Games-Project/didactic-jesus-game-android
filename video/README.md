# Videos (reels) for the channel

Short vertical videos (1080x1920, about 20 s) that make people want to play Didactic Jesus
Game. Everything published is in English. From 20 Dec 2026 the Brand_2_BibleFun profile
publishes only these (until the 19th, another project's Exodus Survivors videos: never touch them).

## The shape of a video

1. **Hook**: a curious, little-known question about Jesus, big on screen and spoken first,
   with the teacher (the woman of the title picture) talking.
2. **Answer**: short, shown with the game's people and things, not with text: no message
   boxes, no long quotes on screen (the owner: "less reading, more seeing"); only the
   reference in a small label (`ref: "John 8:6"`). Only facts checked
   in the Bible (`node scripts/i18n/bible.mjs`, BSB): never invent a fact or a verse number;
   if unsure, leave it out.
3. **Question** inviting comments (the teacher again).
4. **Call to action** card, five that the videos take turns with (`story.cta`): `play` (the game:
   title picture, Steam/Android/iPhone, Jesus walks in with a heart), `community` (Discord: a chat
   bubble, the game's people gather around Jesus), `donate` (help the Bible reach more people: a
   heart, people pop up around it), `games` (our other games: covers of The Lost Sheep, Bible
   Unlocked, Bible Trivia Run, Bibledoo from the website, in `studio/cta/`), `follow` (the
   teacher and a Follow button that gets tapped; no link). They move, with game sounds, little text.
   Moments and sounds in `CTA_KINDS` (`lib/plan.mjs`), drawing in `CTA_DRAW` (`studio/studio.js`);
   the post's description gets the matching link (`ctaText` in `schedule.mjs`). One alone:
   `node video/render.mjs --cta games --review`.

## Criteria agreed with the owner (also for automatic reels)

Follow all of these for every reel, also when the console's automatic-reels switch asks for
one without the owner in the chat (16 Dec 2026):

- **Topic**: a curious, little-known fact of the Bible, above all of the New Testament and of
  Jesus (the game is about Him): a detail most people missed, a number, something only one
  Gospel tells. Every fact and verse number checked with `node scripts/i18n/bible.mjs` (BSB)
  and written in the story's header comment; never invent; if unsure, leave it out. Don't
  repeat a topic (made so far: john8-writing, magi-how-many, coin-in-fish, blind-two-steps,
  cana-jars, storm-cushion, boy-jesus-lost, fish-153, shepherds-first, joseph-silent,
  simeon-promise, zacchaeus-tree, leftovers-baskets, peter-walks, widow-coins, mountain-shine, pool-38-years, baptism-thirty, talitha-twelve, well-jar,
  lazarus-four-days, malchus-ear, emmaus-seven-miles). Filmed on the game's own map of that
  scene when there is one (scout with `--stills` and `PROBE`).
- **Shape**: hook question (spoken) → the answer in 4–6 short lines, shown with the game's
  people, balloons, light and props, a small `ref` label per fact, `pop` for the big number
  or word → the **ask** (`role: "ask"`): a question in the teacher's voice that makes people
  write in the comments, ending "Tell us below!" → the CTA card. About 25–35 s.
- **Thumbnail = frame 0**: always the teacher (her pose), the hook as a **suspense question that
  does not give the answer** (`hook` with `*stars*` for the coloured words), the `kicker`
  ("Did you notice?", "Do the math", "Count them"…) and its `accent` colour (a different one
  per video), and the topic visible in the scene behind (the place and its people/props, about
  30–55% down the picture, not hidden by the text or the teacher; no balloons on frame 0).
  Each cover must look different from the others. `--review` saves it as `review/<id>.jpg`.
- **Post title**: the same suspense, never the answer, one emoji at the end.
- **No reading**: no message boxes, no long quotes; captions three words at most.
- **Voice** Laura (config.json). **Poses** v1, v2, v3 in turn. **Music**: the owner's six songs
  in `music/`, in turn, each from a lively moment (`from`).
- **CTA** in turn: play, follow, games, play, community, follow, donate (then again).
- **Scheduling** (owner, 21 Dec 2026): reels made for the console's weekly brief are scheduled
  by Claude without asking, following the rules of Publishing below; the owner looks at them on
  the console afterwards and says which one to change or take back (`cancel <id>`).

Tricks learnt: `pop: ["*153*", 0.9]` or a list `[["*6*", 0.4], ["*20-30*", 2.3]]` (big word
after n s); `Props.thing(name, "coin"|"star"|"cushion"|"net", x, y, {scale})` with
`Props.show/move`, `Props.light/lightTo`, `Props.blur`; walk steps `{balloon: id}` (1 !,
2 ?, 3 ♪, 4 heart, 6 sweat, 8 …, 9 idea, 10 Zzz) and `{script: "js"}` to time things inside
a line; a tile marked as ladder (beds) turns the player up: `$gamePlayer.isOnLadder = () =>
false`. Keep the view inside the map: past its edge the picture is black (or put a background behind it, e.g. `$gameMap.changeParallax("Ocean", true, true, 0, 0)` by the sea) (visible height
20/zoom tiles, width 11.25/zoom); below zoom ~0.5 the tilemap is not drawn. `--stills` whose
first still is at 18 s or later times out: put an early one first.

## Making one

1. Write `video/stories/<id>.mjs` (copy `john8-writing.mjs`): `lines` (what she says, with
   `role: "hook"` first and `role: "ask"` last; `shot`, `cut`, `slow`, `ref`, `sfx`
   (the game's sounds, `[after, "Sand", volume]`), `also` (more shots within a line)),
   `prepare` and `shots` (functions run in the game page with `BGP_Film` and `Props`:
   effects on the map from `video/studio/props.js`: earth to write in, bending down, soft
   light; plus the game's balloons, animations and screen flashes), `post` (summary, citation, hashtags),
   `cta`, `music`: `{ file: "Secrets1.mp3", from: 20 }` = one of the owner's songs in `video/music/`
   (the same as the Eden to Heaven videos: Secrets 1/2, Ancient Mystery 1/2, The Discovery 1/2),
   or `{ track }` = a track of the game (`audio/bgm`).
2. `bun run build`, then try pictures: `node video/render.mjs <id> --stills 1,5,9`
   (in `video/out/<id>/`; `PROBE="js"` prints something from the game at each).
3. The voice: `bun video/voice.mjs <id>` (ElevenLabs, voice Laura and the key's variable
   in `config.json`; only changed
   lines cost characters; `--credits` shows what is left). Kept in `video/voices/<id>/`.
4. `node video/render.mjs <id> --review` -> `video/out/<id>/<id>.mp4` (the real one) and a
   small copy in `video/review/` for the owner (`/review/` on the preview site; `--mix` redoes
   only the sound). Heavy steps one at a time (little memory). About 4 s per video second.
5. Show it to the owner and wait for their yes before scheduling.

Captions: three words at most, on a dark box (the owner found white text on the floor hard to
read). Voice samples for choosing a narrator: `review/voces.html` (`review/voices2/`, second round: the owner did not like the first eleven nor Lily Wolff).

### Filming mode (`js/plugins/BGP_Film.js`)

Only with `?film=1` in the address. Virtual clock (`BGP_Film.freeze()`, `step(n)`), new game
on any map (`newGame(map, x, y, {size, dir, switches})`: switches only in that recording,
never in the game data), camera (`cam(x, y, zoom, frames)`), hide the interface
(`setClean(true | "messages")`), size (`resize(w, h, scale)`: 540x960 portrait, 1280x720
landscape), messages (`say(face, index, name, text)`), people (`who`/`set`/`spawn`/`remove`/`walk`/`hideEvents`, `anim`, `balloon`, `hold`/`press` to play with keys). The studio on top (`video/studio/`) draws the texts, the teacher (the
owner's drawn poses in `narrator/poses/`: `<pose>-closed.png` + `<pose>-open.png`, the open mouth
fades in and grows from the upper lip as her voice gets louder (smoothed, no snapping), its box,
shift and lip line in `poses.json`; `story.pose` or `--pose v2`, which names the
video `<id>-v2`. Without a pose: the old cut-out `narrator/teacher.png` with a drawn mouth) and the cards.

## Weekly reels from the console (Videos page)

The console's Videos page sends a weekly brief: one reel per day it names, never for a day that
already has a post on Brand_2 (check `video/schedule.json` and `bun video/schedule.mjs list`),
nothing moved or cancelled. Make them as above, then copy `review/<id>.mp4` to
`public/shorts/<id>.mp4` (the preview build serves it at `/shorts/<id>.mp4`) and answer with the
```reels block the brief asks for. **Then schedule them yourself** (owner, 21 Dec 2026: "tú los
programas, no me lo preguntes"): `bun video/schedule.mjs add <id> --approved --date <day>` for
each day of the brief, with all the rules of Publishing; the owner reviews them afterwards. If a
brief says not to post, its words were written before this; the owner's chat decision wins.

## Publishing (`bun video/schedule.mjs`)

- `list`: everything scheduled on the account (look before scheduling) and our next free day.
- `preview <id>`, then `add <id> --approved` (the weekly reels: without asking, see above; any other video: after the owner's yes): one video a day
  at **23:00 UTC** on Brand_2_BibleFun (YouTube, TikTok, Instagram, Facebook, Pinterest).
  Never at or near 16:52 UTC (Brand_1, 17:52 in Spain) or 20:00 UTC (Brand_3, 21:00 in Spain): 23:00 UTC is evening in America; never a day that already has a Brand_2 post; never touch other
  profiles. Pinterest refuses descriptions over 800 characters: keep `post.summary` under ~350.
  Description: hook, summary, citation, the Steam link (TikTok and Instagram add
  "link in bio"), hashtags. **First comment**: the video's ask question without "Tell us
  below!" (owner, 17 Dec 2026), sent as `first_comment`.
- **YouTube is its own post** (20 Dec 2026): Upload-Post shares one daily YouTube quota among all
  its users and it runs out at night (our midnight videos came out on YouTube the next morning).
  So `add` sends two posts: YouTube at `youtubeUploadUTC` (11:00 UTC), private, made public by
  YouTube at 23:00 (`youtube_publish_at`), and the other four networks at 23:00 with the first
  comment. A private video takes no comments: `bun video/comments.mjs firsts` posts the YouTube
  first comment once it is public (the nightly comments task runs it first). `split <id>` did
  this to the posts made before; never cancel an old post before the new ones are accepted.
- Each scheduled video is written in `video/schedule.json` (commit it). `cancel <id>` takes
  one of ours back.

## Comments (`bun video/comments.mjs`)

`list` (new comments of the last 7 days, not answered, discarded or already replied to; not
before 20 Dec 2026; Pinterest cannot be read), `reply <key> <text>`, `discard <key> [why]`.
State in `video/comments.json` (commit it). The rules for answering are in AGENTS.md.
