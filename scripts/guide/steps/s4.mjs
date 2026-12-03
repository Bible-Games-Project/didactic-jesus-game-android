// Session 4 (chapters 26-39): objectives for the guide arrow. Format: see ../README.md.
export default [
  // --- Session 4 start: present day ----------------------------------------------------------
  { id: "s4-school", on: [1054], off: [1055], map: 67 }, // from home to the classroom (Map67 EV36)
  // --- 26. Bethesda: the paralytic at the pool ------------------------------------------------
  { id: "s4-bethesda", on: [145], off: [154], map: 68, ev: 2 }, // the man lying by the pool
  { id: "s4-healed-man", on: [154], off: [471], map: 41, ev: 14 }, // the healed man at the Temple
  // (then run away from the Jews for a minute: no objective)
  // --- 27. Grain on the Sabbath ---------------------------------------------------------------
  // S180 = the Temple chase is over; Map12 EV83 turns it OFF when it takes you to the field
  { id: "s4-pharisee", on: [181, 180], off: [182], map: 12, ev: 83 }, // the Pharisee on the road
  { id: "s4-grain", on: [181], off: [182], map: 71, ev: 27 }, // pick the heads of wheat
  { id: "s4-followers", on: [184], off: [185], map: 12, ev: 89 }, // people between Gennesaret and Magdala
  // --- 28. Gergesea: the Twelve ---------------------------------------------------------------
  { id: "s4-boat-gergesea", on: [185], off: [187], map: 73, ev: 22 }, // the boat to Gergesea
  { id: "s4-gergesea", on: [187], off: [191], map: 74, ev: 2 }, // Jesus in Gergesea
  // S192 goes OFF at the table in the house (Map75 EV10), which turns S196 ON
  { id: "s4-mountain", on: [191], off: [192, 196], map: 74, ev: 31 }, // the mountain north of Gergesea
  // --- 29. The house in Gergesea --------------------------------------------------------------
  { id: "s4-house-meal", on: [192], off: [196], map: 75, ev: 10 }, // the table in the house
  // --- 30. Sermon on the Mount ----------------------------------------------------------------
  { id: "s4-ginosar", on: [196], off: [197], map: 77, ev: 2 }, // Jesus on Mount Ginosar
  // A-B. Salt and light (Map70)
  { id: "s4-lamps", on: [227], off: [231], map: 70, ev: 12 }, // through the door: light the lamps
  { id: "s4-lamps-door", on: [231], off: [252], map: 70, ev: 25 }, // the next door
  // C. The ten commandments: each scroll, then the chest
  { id: "s4-cmd-1", on: [252], off: [232], map: 70, ev: 17 },
  { id: "s4-chest-1", on: [232], off: [233], map: 70, ev: 15 },
  { id: "s4-cmd-2", on: [233], off: [234], map: 70, ev: 16 },
  { id: "s4-chest-2", on: [234], off: [235], map: 70, ev: 15 },
  { id: "s4-cmd-3", on: [235], off: [236], map: 70, ev: 14 },
  { id: "s4-chest-3", on: [236], off: [244], map: 70, ev: 15 },
  { id: "s4-cmd-4", on: [244], off: [237], map: 70, ev: 18 },
  { id: "s4-chest-4", on: [237], off: [245], map: 70, ev: 15 },
  { id: "s4-cmd-5", on: [245], off: [238], map: 70, ev: 19 },
  { id: "s4-chest-5", on: [238], off: [246], map: 70, ev: 13 },
  { id: "s4-cmd-6", on: [246], off: [239], map: 70, ev: 20 },
  { id: "s4-chest-6", on: [239], off: [247], map: 70, ev: 13 },
  { id: "s4-cmd-7", on: [247], off: [240], map: 70, ev: 21 },
  { id: "s4-chest-7", on: [240], off: [248], map: 70, ev: 13 },
  { id: "s4-cmd-8", on: [248], off: [241], map: 70, ev: 22 },
  { id: "s4-chest-8", on: [241], off: [249], map: 70, ev: 13 },
  { id: "s4-cmd-9", on: [249], off: [242], map: 70, ev: 23 },
  { id: "s4-chest-9", on: [242], off: [250], map: 70, ev: 26 },
  { id: "s4-cmd-10", on: [250], off: [243], map: 70, ev: 24 },
  { id: "s4-chest-10", on: [243], off: [251], map: 70, ev: 26 },
  // S253 goes OFF at the pool door (EV29), after Andrew has set S255
  { id: "s4-cmd-door", on: [251], off: [253, 255], map: 70, ev: 10 }, // the door after the chest
  // D-E. Reconcile with your brother, the pool, the bride
  { id: "s4-andrew", on: [253], off: [255], map: 70, ev: 27 }, // make peace with Andrew
  { id: "s4-pool-door", on: [255], off: [254], map: 70, ev: 29 }, // the door to the pool
  { id: "s4-bride", on: [254], off: [256], map: 70, ev: 37 }, // run past the pool: the bride
  { id: "s4-bride-door", on: [256], off: [257], map: 70, ev: 39 }, // the door: back to the mountain
  // F-H. The thieves, bread for the poor, the Our Father
  { id: "s4-thieves", on: [268], off: [262], map: 70, ev: 47 }, // fight the thieves
  { id: "s4-poor", on: [262], off: [263], map: 70, ev: 53 }, // buy bread (seller EV60), give it to the poor man
  { id: "s4-pray", on: [263], off: [264], map: 70, ev: 63 }, // into the house: pray in secret
  // I-J. Fasting, treasures in heaven
  { id: "s4-fasting", on: [265], off: [266], map: 77, ev: 9 }, // find the man who fasts
  { id: "s4-ginosar-up", on: [266], off: [717], map: 77, ev: 10 }, // back up Mount Ginosar
  { id: "s4-treasure", on: [717], off: [267], map: 70, ev: 70 }, // collect the gold, put it in the chest
  // K-O. Ask and it will be given, the narrow gate, good fruit, the house on the rock
  { id: "s4-father", on: [267], off: [269], map: 70, ev: 76 }, // through the door: God the Father
  { id: "s4-owls-door", on: [269], off: [270], map: 70, ev: 78 }, // the next door
  { id: "s4-fruit", on: [270], off: [271], map: 70, ev: 86 }, // past the owls: the fruit
  { id: "s4-neighbour", on: [271], off: [272], map: 70, ev: 93 }, // through the door: the neighbour
  { id: "s4-son-bread", on: [272], off: [273], map: 70, ev: 95 }, // the house: bread (EV104) for the son
  { id: "s4-son-food", on: [273], off: [274], map: 70, ev: 103 }, // the food (EV105) for the son
  { id: "s4-son-door", on: [274], off: [275], map: 70, ev: 106 }, // the door out
  { id: "s4-good-fruit", on: [275], off: [276], map: 70, ev: 119 }, // among the wolves: the good fruit
  { id: "s4-rock", on: [276], off: [278], map: 70, ev: 127 }, // through the door: the house on the rock
  { id: "s4-sermon-end", on: [278], off: [286], map: 70, ev: 129 }, // the last door: back to Jesus
];
