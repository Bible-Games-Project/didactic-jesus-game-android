// What happened to the leftovers when Jesus fed five thousand? (John 6:5-13) — the grass by
// Capernaum where the game tells it (Map043), with the game's own crowd (EV39-49), Andrew (EV52)
// and baskets (tile 574 of the scene's basket events).
// Checked with scripts/i18n/bible.mjs (BSB): Andrew: "Here is a boy with five barley loaves and
// two small fish" (6:8-9); plenty of grass, the men sat down, about five thousand (6:10); Jesus
// gave thanks and distributed as much as they wanted (6:11); "Gather the pieces that are left
// over, so that nothing will be wasted" (6:12); they filled twelve baskets with the pieces of the
// five barley loaves (6:13). Only John names the boy, Andrew and the barley.
export default {
  id: "leftovers-baskets",
  title: "What happened to the leftovers when Jesus fed 5,000? 🧺",
  kicker: "Read to the end",
  accent: "#ff6fb5",
  pose: "v3",
  cta: "games",
  music: { file: "Secrets1.mp3", from: 34 },
  post: {
    summary: "When Jesus fed the crowd, it all started with a boy's lunch: five barley loaves and two small fish. About five thousand men sat down on the grass and everyone ate as much as they wanted. Then Jesus told His disciples to gather the pieces left over, so that nothing would be wasted, and they filled twelve baskets.",
    citation: "John 6:5-13",
    hashtags: ["#Jesus", "#Miracle", "#FeedingThe5000", "#Bible", "#BibleFacts", "#GospelOfJohn", "#Christian", "#Faith", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "When Jesus fed five thousand people, what happened to the leftovers?", hook: "What happened to the *leftovers*?", hold: 0.2 },
    { say: "It all started with a boy's lunch: five barley loaves and two small fish.", shot: "boy", cut: true, ref: "John 6:9",
      pop: ["*5 + 2*", 2.6], sfx: [[2.6, "Decision1", 40]] },
    { say: "About five thousand men sat down on the grass.", shot: "crowd", cut: true, ref: "John 6:10",
      pop: ["*5,000*", 1.2], sfx: [[1.2, "Decision2", 40]] },
    { say: "Jesus gave thanks, and everyone ate as much as they wanted.", shot: "ate", cut: true, ref: "John 6:11",
      sfx: [[0.4, "Saint5", 35], [1.8, "Item3", 30]] },
    { say: "Then He said: gather the pieces left over, so nothing is wasted.", shot: "gather", cut: true, ref: "John 6:12",
      sfx: [[1.2, "Move1", 30]] },
    { say: "They filled twelve baskets, from just five loaves!", shot: "baskets", cut: true, ref: "John 6:13",
      pop: ["*12*", 1.0], sfx: [[0.6, "Item3", 30], [1.0, "Decision2", 45]] },
    { role: "ask", say: "Why do you think Jesus didn't want anything wasted? Tell us below!", ask: "Why *nothing* *wasted*?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
  prepare: F => {
    F.newGame(43, 23, 44, { size: [540, 960], dir: 8, switches: { 394: true, 397: true, 399: true } });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { visible: false });
      // more people on the grass, all facing Jesus (EV66) and the basket of bread (EV53)
      const looks = ["1.1 Hombres Random C1", "1.1 Mujeres Random B2", "1.1 Hombres Random C3", "1.1 Mujeres Random B3",
        "1.1 Hombres Random C5", "1.1 Mujeres Random B4", "1.1 Hombres Random C2", "1.1 Niños Random B1"];
      const spots = [[18, 33], [21, 34], [24, 34], [27, 33], [17, 35], [19, 31], [23, 31], [26, 31], [28, 35], [21, 30], [25, 30], [18, 29], [27, 29]];
      spots.forEach((p, i) => F.spawn("m" + i, looks[i % looks.length], 0, p[0], p[1], 2));
      for (const id of [39, 40, 42, 43, 44, 46, 47, 48, 49]) F.set(id, { dir: 2 });
      F.set(66, { dir: 2 });
      F.set(52, { x: 21, y: 36, dir: 6 });
      F.set(51, { visible: false });
      F.spawn("boy", "1.1 Niños Random C3", 0, 22, 36, 6, {});
      // the twelve baskets, still empty and hidden
      for (let i = 0; i < 12; i++) {
        const b = F.spawn("b" + i, "", 0, 18 + (i % 6) * 2 + (i < 6 ? 0 : 1), i < 6 ? 37 : 38, 2, { visible: false });
        b.setTileImage(574);
      }
      F.cam(21, 36.7, 1.7);
      F.cam(21, 36.6, 1.8, 240);
    },
    boy: F => {
      // Andrew and the boy with five barley loaves and two small fish
      for (let i = 0; i < 5; i++) Props.thing("l" + i, "bread", 21.4 + i * 0.3, 35.3 - (i % 2) * 0.2, { scale: 1.1, visible: false });
      for (let i = 0; i < 2; i++) Props.thing("f" + i, "fish", 21.7 + i * 0.6, 34.8, { scale: 1.1, visible: false });
      for (let i = 0; i < 5; i++) Props.show("l" + i, true, 10, 90 + i * 8);
      for (let i = 0; i < 2; i++) Props.show("f" + i, true, 10, 136 + i * 8);
      F.walk(52, [{ wait: 20 }, { balloon: 1 }]);
      F.walk("boy", [{ wait: 60 }, { turn: 2 }, { wait: 20 }, { turn: 6 }]);
      F.cam(22.4, 35.6, 2.9);
      F.cam(22.4, 35.4, 3.1, 220);
    },
    crowd: F => {
      for (let i = 0; i < 5; i++) Props.show("l" + i, false, 8);
      for (let i = 0; i < 2; i++) Props.show("f" + i, false, 8);
      F.cam(22.6, 33.8, 1.25);
      F.cam(22.6, 33.4, 1.4, 200);
    },
    ate: F => {
      // He gives thanks; bread for everyone, as much as they want
      F.set(66, { dir: 8 });
      F.walk(66, [{ wait: 6 }, { script: "$gameTemp.requestAnimation([this], 96)" }]);
      Props.light("thanks", 23, 35.6, { r: 80 });
      Props.lightTo("thanks", 0.8, 30);
      const heads = [[20, 36], [22, 32], [25, 34], [20, 32], [26, 35], [19, 34], [24, 32], [23, 34], [22, 33], [18, 33], [21, 34], [24, 34], [27, 33], [17, 35]];
      heads.forEach((p, i) => {
        Props.thing("e" + i, "bread", p[0], p[1] - 1.1, { scale: 0.9, visible: false });
        Props.show("e" + i, true, 8, 50 + i * 5);
        Props.show("e" + i, false, 10, 150 + i * 3);
      });
      for (const [k, id] of [39, 42, 46, 48].entries()) F.walk(id, [{ wait: 130 + k * 12 }, { balloon: 3 }]);
      F.cam(22.6, 34, 1.6);
      F.cam(22.6, 34.2, 1.8, 220);
    },
    gather: F => {
      Props.lightTo("thanks", 0, 20);
      F.set(66, { dir: 2 });
      F.set(52, { x: 19, y: 36, dir: 2, speed: 5 });
      F.set(51, { x: 26, y: 36, dir: 2, visible: true, speed: 5 });
      F.walk(52, [{ wait: 10 }, 6, 6, { balloon: 1 }]);
      F.walk(51, [{ wait: 10 }, 4, 4]);
      for (let i = 0; i < 12; i++) F.walk("b" + i, [{ wait: 40 + i * 9 }, { script: "this.setTransparent(false); this.jump(0, 0)" }]);
      F.cam(22.8, 36.6, 1.9);
      F.cam(22.8, 36.8, 2.0, 220);
    },
    baskets: F => {
      Props.light("twelve", 23, 37.4, { r: 120 });
      Props.lightTo("twelve", 0.8, 24);
      F.walk(66, [{ wait: 50 }, { balloon: 4 }]);
      F.cam(23.2, 36.6, 1.6);
      F.cam(23.2, 36.6, 1.75, 200);
    },
    end: F => {
      F.cam(23, 35.8, 1.6);
      F.cam(23, 35.6, 1.8, 240);
    },
  },
};
