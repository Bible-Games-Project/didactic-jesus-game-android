// Jesus asleep in the storm (Mark 4:35-41) — the boat of the game (Map060: the boat of the
// parables and the storm, with Peter, John, James, Andrew and Matthew; the crowd of the
// parables, Mary and the woman of the lamp are hidden: Mark names only the disciples).
// Checked with scripts/i18n/bible.mjs (BSB): a violent windstorm, the waves breaking over the
// boat (4:37); Jesus in the stern, sleeping on the cushion; "Teacher, don't You care that we
// are perishing?" (4:38); "Silence! Be still!", and it was perfectly calm (4:39).
// Matthew 8:24 and Luke 8:23 say only that He slept: the cushion is only in Mark.
export default {
  id: "storm-cushion",
  title: "What was Jesus doing in the middle of the storm? ⛈️",
  kicker: "Did you notice?",
  accent: "#5fd3e8",
  pose: "v2",
  cta: "community",
  music: { file: "Ancient-Mystery-2.mp3", from: 4 },
  post: {
    summary: "A violent windstorm came up on the sea, and the waves were breaking over the boat. And Jesus? He was in the stern, sleeping on the cushion: a little detail that only Mark tells us. The disciples woke Him: \"Teacher, don't You care that we are perishing?\" He said: \"Silence! Be still!\" And it was perfectly calm.",
    citation: "Mark 4:35-41",
    hashtags: ["#Jesus", "#Bible", "#Miracle", "#GospelOfMark", "#BibleFacts", "#Faith", "#Christian", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "What was Jesus doing in the middle of this storm?", hook: "What was Jesus *doing* in the middle of this storm?", hold: 0.2 },
    { say: "A violent windstorm hit the boat, and the waves were breaking over it.", shot: "waves", cut: true, ref: "Mark 4:37",
      sfx: [[0.2, "Thunder1", 45], [1.8, "Wind10", 45], [3.2, "Water5", 40]] },
    { say: "And Jesus? He was in the stern, sleeping on the cushion!", shot: "asleep", cut: true, ref: "Mark 4:38",
      pop: ["*Zzz*", 1.4], sfx: [[1.2, "Sleep", 45]] },
    { say: "Only Mark tells us about that cushion.", shot: "cushion", cut: true,
      sfx: [[0.3, "Item3", 35], [1.6, "Thunder2", 30]] },
    { say: "They woke Him: Teacher, don't You care that we are perishing?", shot: "wake", cut: true, ref: "Mark 4:38",
      sfx: [[0.4, "Move1", 40], [1.0, "Thunder4", 35]] },
    { say: "He said: Silence! Be still! And it was perfectly calm.", shot: "calm", cut: true, ref: "Mark 4:39",
      sfx: [[1.3, "Magic6", 40], [2.6, "Saint5", 40]] },
    { role: "ask", say: "Could you sleep through a storm like that? Tell us below!", ask: "Could *you* sleep through that storm?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  prepare: F => {
    F.newGame(60, 11, 9, { size: [540, 960], dir: 2 });
  },
  shots: {
    start: F => {
      F.setClean(true);
      // only the disciples on board: the crowd of the parables, Mary and the woman away
      for (const id of [2, 3, 4, 5, 6, 7, 8, 10, 14]) F.set(id, { visible: false });
      // Jesus in the stern, on the bed with its cushion (not seen yet on the cover)
      // (the bed is marked as a ladder in the tileset, which turns people to face up)
      $gamePlayer.isOnLadder = () => false;
      F.set("player", { image: ["1. Jesús", 0], x: 15, y: 13, dir: 2, visible: true, through: true, fixed: true });
      F.set(12, { x: 12, y: 9, dir: 2 });
      F.set(13, { x: 10, y: 10, dir: 6 });
      F.set(15, { x: 13, y: 8, dir: 2 });
      F.set(19, { x: 9, y: 9, dir: 6 });
      F.set(20, { x: 11, y: 11, dir: 8 });
      // the storm
      $gameScreen.changeWeather("storm", 9, 0);
      $gameScreen.startTint([-45, -40, -5, 40], 1);
      $gameScreen.startShake(3, 5, 600);
      F.cam(11.4, 9.6, 2.0);
      F.cam(11.4, 9.7, 2.2, 200);
      for (const id of [12, 19, 20]) $gameTemp.requestBalloon($gameMap.event(id), 6);
      F.walk(13, [{ wait: 20 }, { turn: 2 }, { wait: 20 }, { turn: 6 }, { wait: 20 }, { turn: 8 }]);
      $gameScreen.startFlash([255, 255, 255, 170], 12);
    },
    waves: F => {
      // the disciples run about the deck
      F.cam(11.5, 9.8, 1.7);
      F.cam(11.5, 9.8, 1.9, 200);
      $gameScreen.startShake(6, 7, 240);
      $gameScreen.startFlash([255, 255, 255, 200], 14);
      F.set(12, { speed: 5 });
      F.set(13, { speed: 5 });
      F.walk(12, [4, 4, 6, 6, 4]);
      F.walk(13, [6, 6, 4, 4]);
      F.walk(19, [{ wait: 10 }, 2, 8, 2]);
      for (const id of [15, 20]) $gameTemp.requestBalloon($gameMap.event(id), 1);
    },
    asleep: F => {
      // and Jesus asleep, as if nothing were happening
      F.cam(15, 13.4, 3.6);
      F.cam(15, 13.3, 3.9, 200);
      $gameScreen.startShake(2, 4, 300);
      F.walk("player", [{ wait: 20 }, { balloon: 10 }]);
      $gameTemp.requestBalloon($gamePlayer, 10);
    },
    cushion: F => {
      // the cushion, glowing for a moment
      F.cam(15, 13.1, 4.6);
      F.cam(15, 13.0, 5.0, 150);
      Props.light("cushion", 15, 12.7, { r: 46, color: "rgba(255,220,140,0.85)" });
      Props.lightTo("cushion", 1, 16);
      Props.lightTo("cushion", 0.4, 30, 60);
      $gameTemp.requestBalloon($gamePlayer, 10);
    },
    wake: F => {
      Props.lightTo("cushion", 0, 1);
      // Peter runs to Him
      F.set(12, { x: 12, y: 15, dir: 6, speed: 5, through: true });
      F.cam(14.4, 13.8, 3.0);
      F.cam(14.6, 13.8, 3.3, 160);
      F.walk(12, [6, 6, { turn: 8 }]);
      F.set("player", { fixed: false });
      F.walk("player", [{ wait: 60 }, { turn: 4 }]);
      $gameScreen.startShake(5, 7, 200);
      $gameScreen.startFlash([255, 255, 255, 170], 12);
      $gameTemp.requestBalloon($gameMap.event(12), 1);
    },
    calm: F => {
      // He stands up: the wind dies down
      F.set("player", { x: 15, y: 13, dir: 2 });
      F.set(12, { x: 14, y: 15, dir: 8 });
      F.cam(14.8, 14.0, 2.7);
      F.cam(14.8, 13.8, 2.4, 260);
      // at "Silence!" He gets up; at "calm" the wind and the rain stop
      F.walk("player", [{ wait: 50 }, { jump: [0, 2] }, { wait: 110 },
        { script: "$gameScreen.startShake(0, 0, 1); $gameScreen.changeWeather('none', 0, 50); $gameScreen.startTint([0, 0, 0, 0], 50)" }]);
      F.walk(12, [{ wait: 110 }, { turn: 6 }]);
      for (const [id, w] of [[13, 200], [15, 206], [19, 212], [20, 218]]) F.walk(id, [{ wait: w }, { balloon: 1 }]);
    },
    end: F => {
      F.cam(15, 15.0, 2.0);
      F.cam(15, 15.4, 2.4, 240);
      $gameTemp.requestBalloon($gamePlayer, 4);
    },
  },
};
