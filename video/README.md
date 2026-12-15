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

## Publishing (`bun video/schedule.mjs`)

- `list`: everything scheduled on the account (look before scheduling) and our next free day.
- `preview <id>`, then, **only after the owner's yes**, `add <id> --approved`: one video a day
  at **23:00 UTC** on Brand_2_BibleFun (YouTube, TikTok, Instagram, Facebook, Pinterest).
  Never at or near 17:00 UTC; never a day that already has a Brand_2 post; never touch other
  profiles. Description: hook, summary, citation, the Steam link (TikTok and Instagram add
  "link in bio"), hashtags.
- Each scheduled video is written in `video/schedule.json` (commit it). `cancel <id>` takes
  one of ours back.

## Comments (`bun video/comments.mjs`)

`list` (new comments of the last 7 days, not answered, discarded or already replied to; not
before 20 Dec 2026; Pinterest cannot be read), `reply <key> <text>`, `discard <key> [why]`.
State in `video/comments.json` (commit it). The rules for answering are in AGENTS.md.
