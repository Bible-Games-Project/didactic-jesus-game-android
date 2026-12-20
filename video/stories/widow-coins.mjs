// Who gave the most at the Temple? (Mark 12:41-44) — the Temple court of the game (Map041), by
// the big offering vessel where the game's poor widow (EV339, switch 946) gives her coins.
// Checked with scripts/i18n/bible.mjs (BSB): Jesus sat opposite the treasury and watched the
// crowd putting money into it; many rich people put in large amounts (12:41); one poor widow put
// in two small copper coins, a small fraction of a denarius (12:42); He called His disciples:
// "this poor widow has put more than all the others into the treasury" (12:43); "they all
// contributed out of their surplus, but she out of her poverty has put in all she had to live
// on" (12:44).
export default {
  id: "widow-coins",
  title: "Who gave the most at the Temple? Jesus was watching 👀",
  kicker: "Jesus was watching",
  accent: "#ff5f5f",
  pose: "v2",
  cta: "follow",
  music: { file: "The-Discovery-2.mp3", from: 22 },
  post: {
    summary: "Jesus sat opposite the Temple treasury and watched people giving. Many rich people put in large amounts. Then a poor widow put in two small copper coins. Jesus called His disciples and told them she had put in more than all the others: they gave out of their surplus, but she gave all she had to live on.",
    citation: "Mark 12:41-44",
    hashtags: ["#Jesus", "#WidowsMite", "#Generosity", "#Bible", "#BibleFacts", "#GospelOfMark", "#Christian", "#Faith", "#DidacticJesusGame"],
  },
  lines: [
    { role: "hook", say: "Who gave the most money at the Temple? Jesus was watching.", hook: "Who gave the *most* at the Temple?", hold: 0.2 },
    { say: "Jesus sat down opposite the treasury, and watched people giving.", shot: "watch", cut: true, ref: "Mark 12:41",
      sfx: [[1.2, "Move1", 25]] },
    { say: "Many rich people put in large amounts.", shot: "rich", cut: true, ref: "Mark 12:41",
      pop: ["*Large amounts*", 1.0], sfx: [[0.6, "Coin", 35], [1.2, "Coin", 35], [1.8, "Coin", 35]] },
    { say: "Then a poor widow came, and put in two small copper coins.", shot: "widow", cut: true, ref: "Mark 12:42",
      pop: ["*2 coins*", 2.6], sfx: [[2.6, "Coin", 30], [3.1, "Coin", 30]] },
    { say: "Jesus called His disciples: she has put in more than all the others!", shot: "more", cut: true, ref: "Mark 12:43",
      pop: ["*More than all*", 2.4], sfx: [[2.4, "Decision2", 45]] },
    { say: "They gave what they had left over. She gave all she had to live on.", shot: "all", cut: true, ref: "Mark 12:44",
      sfx: [[2.6, "Saint5", 35]] },
    { role: "ask", say: "What do you think made her gift so big? Tell us below!", ask: "Why was hers *bigger*?", sub: "Tell us below!", shot: "end",
      sfx: [[0.1, "Saint2", 30]] },
  ],
  // Run in the game page (window.BGP_Film = F, window.Props): no outside variables in them
  prepare: F => {
    F.newGame(41, 54, 53, { size: [540, 960], dir: 8, switches: { 946: true } });
  },
  shots: {
    start: F => {
      F.setClean(true);
      F.set("player", { visible: false });
      F.set(187, { visible: false });
      // Jesus sitting opposite the offering vessel; a rich man giving; the widow waiting
      F.spawn("jesus", "1. Jesús", 0, 57, 49, 4, { speed: 3 });
      F.spawn("rich1", "1.1 Fariseo", 0, 54, 48, 8, { speed: 3 });
      F.spawn("rich2", "19. Maestro de la ley", 0, 54, 50, 8, { speed: 3 });
      F.spawn("rich3", "1.1 Hombres (Jerusalen) Random D6", 0, 53, 51, 8, { speed: 3 });
      F.spawn("peter", "2. Simón Pedro", 0, 58, 52, 8, { visible: false, speed: 4 });
      F.spawn("john", "5. Juan", 0, 59, 52, 8, { visible: false, speed: 4 });
      F.set(339, { x: 54, y: 53, dir: 8, speed: 3, through: true, visible: false });
      F.cam(55.4, 48.3, 2.0);
      F.cam(55.4, 48.2, 2.2, 240);
    },
    watch: F => {
      F.walk("jesus", [{ wait: 30 }, { balloon: 8 }]);
      F.cam(56.4, 48.6, 2.8);
      F.cam(56, 48.6, 3.0, 200);
    },
    rich: F => {
      // coin after coin into the vessel
      for (let i = 0; i < 9; i++) {
        Props.thing("r" + i, "coin", 53.8 + (i % 3) * 0.2, 47.2, { scale: 1.4, visible: false });
        Props.show("r" + i, true, 6, 20 + i * 9);
        Props.move("r" + i, 54.5, 46.8, 14, 26 + i * 9);
        Props.show("r" + i, false, 6, 42 + i * 9);
      }
      F.walk("rich1", [{ wait: 100 }, { turn: 4 }, 4, 4, 4]);
      F.walk("rich2", [{ wait: 110 }, 8]);
      F.cam(54.6, 48.6, 2.4);
      F.cam(54.6, 48.4, 2.6, 200);
    },
    widow: F => {
      for (const n of ["rich1", "rich2", "rich3"]) F.set(n, { visible: false });
      F.set(339, { x: 54, y: 51, dir: 8, visible: true });
      F.walk(339, [{ wait: 20 }, 8, 8, 8, { wait: 30 }]);
      for (let i = 0; i < 2; i++) {
        Props.thing("w" + i, "coin", 53.9 + i * 0.25, 47.2, { scale: 1.0, visible: false });
        Props.show("w" + i, true, 10, 140 + i * 30);
        Props.move("w" + i, 54.5, 46.8, 20, 150 + i * 30);
        Props.show("w" + i, false, 8, 170 + i * 30);
      }
      F.cam(54.6, 48.6, 2.9);
      F.cam(54.6, 48.4, 3.2, 230);
    },
    more: F => {
      // He calls His disciples and points to her
      F.set("peter", { x: 58, y: 52, dir: 8, visible: true });
      F.set("john", { x: 59, y: 52, dir: 8, visible: true });
      F.walk("peter", [{ wait: 10 }, 8, 8, { turn: 4 }]);
      F.walk("john", [{ wait: 20 }, 8, 8, { turn: 4 }]);
      F.walk("jesus", [{ wait: 10 }, { turn: 2 }, { wait: 60 }, { turn: 4 }, { balloon: 1 }]);
      F.walk(339, [{ wait: 120 }, { turn: 6 }]);
      Props.light("her", 54, 48.6, { r: 70 });
      Props.lightTo("her", 0.7, 30, 100);
      F.cam(56, 49.2, 2.3);
      F.cam(56, 49, 2.5, 220);
    },
    all: F => {
      F.walk(339, [{ wait: 40 }, { balloon: 4 }]);
      F.walk("peter", [{ wait: 80 }, { balloon: 1 }]);
      F.cam(55.2, 48.6, 2.8);
      F.cam(55.2, 48.6, 3.1, 220);
    },
    end: F => {
      F.cam(55.6, 48.8, 2.2);
      F.cam(55.6, 48.8, 2.5, 240);
    },
  },
};
