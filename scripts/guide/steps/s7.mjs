// Session 7: objectives for the guide arrow. Format: see ../README.md.
export default [
  // --- Session 7, chapters 69-80 (by session start: Map069 S1089 -> home Map81 EV15) --------
  { id: "s7-school", on: [1090], off: [1091], map: 67 }, // walk to school and up to the classroom (Map67 EV42)
  // --- 69. Fig tree, the colt, Palm Sunday ----------------------------------------------------
  { id: "s7-fig-tree", on: [1091, 927], off: [929], map: 12, ev: 203 }, // outside Bethany: the fig tree
  { id: "s7-colt", on: [929], off: [931], map: 176, ev: 2 }, // Bethphage: untie the colt
  { id: "s7-jesus-waits", on: [931], off: [933], map: 12, ev: 205 }, // bring it to Jesus
  { id: "s7-temple", on: [933], off: [934], map: 41 }, // enter Jerusalem: the Temple (Map41 EV281, EV289)
  // --- 71-72. Bethany, Nicodemus, the dead fig tree ---------------------------------------------
  { id: "s7-bethany-house", on: [941], off: [943], map: 154 }, // house of Martha and Mary (Map154 EV14)
  { id: "s7-bethany-road", on: [943], off: [946], map: 153, ev: 104 }, // leave Bethany: talk on the road
  { id: "s7-dead-fig", on: [946], off: [949], map: 12, ev: 214 }, // the withered fig tree
  // --- 73. Prodigal son (inside the parable only the last tile; the others have no switch) ---
  { id: "s7-prodigal", on: [949], off: [950], map: 41 }, // the Temple: the Pharisees (Map41 EV326)
  // inside the parable (Map177): each place tells a part when you step on it and sets its own A
  { id: "s7-prodigal-journey", on: [950], off: [951], map: 177, ev: 5, untilSelf: "A" }, // leave home
  { id: "s7-prodigal-famine", on: [950], off: [951], map: 177, ev: 13, untilSelf: "A" }, // the far country
  { id: "s7-prodigal-work", on: [950], off: [951], map: 177, ev: 17, untilSelf: "A" }, // the man who hires him
  { id: "s7-prodigal-pigs", on: [950], off: [951], map: 177, ev: 26, untilSelf: "A" }, // with the pigs
  { id: "s7-prodigal-return", on: [950], off: [951], map: 177, ev: 28 }, // back home: the father runs to him
  { id: "s7-prodigal-end", on: [951], off: [952], map: 177, ev: 35 }, // the feast: the elder brother
  // --- 75. Second anointing in Bethany, Judas betrays ------------------------------------------
  { id: "s7-anointing", on: [957], off: [958], map: 154 }, // house of Martha and Mary (Map154 EV19)
  // --- 77. Last Supper --------------------------------------------------------------------------
  { id: "s7-water-jar", on: [965], off: [966], map: 42, ev: 30 }, // upper city: the man by the water jar
  { id: "s7-upper-room", on: [966], off: [968], map: 179 }, // the upper room (Map179 EV3; S967 goes OFF later)
  { id: "s7-supper", on: [968], off: [972], map: 179, ev: 16 }, // Jesus' place at the table
  // --- 78. Gethsemane (S973-S975 go OFF in Map147 EV19 with S978 ON, never OFF again) ----------
  { id: "s7-gethsemane", on: [972], off: [973, 978], map: 147, ev: 11 }, // the disciples wait here
  { id: "s7-gethsemane-3", on: [972], off: [974, 978], map: 147, ev: 18 }, // Peter, James and John
  { id: "s7-pray", on: [972], off: [975, 978], map: 147, ev: 22 }, // pray alone
  { id: "s7-peter-sleeps", on: [975], off: [978], map: 147, ev: 19 }, // back to Peter: the arrest
  // --- 79-80. Caiaphas, Peter's denial, Judas (automatic up to S992, chapter 81) ---------------
  { id: "s7-caiaphas", on: [981], off: [982], map: 167, ev: 17 }, // house of Caiaphas: the trial
];
