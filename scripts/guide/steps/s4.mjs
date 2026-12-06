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
  { id: "s4-pharisee-here", on: [181, 180], off: [182], onlyHere: true, map: 71, ev: 27, text: "s4-pharisee" }, // already in the wheat field: the spot that starts it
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
  { id: "s4-bread", on: [262], off: [263], noItem: 16, map: 70, ev: 60 }, // no bread yet: the seller first
  { id: "s4-poor", on: [262], off: [263], map: 70, ev: 53 }, // give the bread to the poor man
  { id: "s4-pray", on: [263], off: [264], map: 70, ev: 63 }, // into the house: pray in secret
  // I-J. Fasting, treasures in heaven
  { id: "s4-fasting", on: [265], off: [266], map: 77, ev: 9 }, // find the man who fasts
  { id: "s4-ginosar-up-here", on: [266], off: [717], onlyHere: true, map: 70, ev: 70, text: "s4-ginosar-up" }, // already up the mountain: the place of the talk
  { id: "s4-ginosar-up", on: [266], off: [717], map: 77, ev: 10 }, // back up Mount Ginosar
  // no gold in hand: the arrow points to gold not yet picked up (the chest takes one at a time)
  { id: "s4-gold-1", on: [717], off: [267], noItem: 20, map: 70, ev: 64, untilSelf: "A", text: "s4-treasure" },
  { id: "s4-gold-2", on: [717], off: [267], noItem: 20, map: 70, ev: 65, untilSelf: "A", text: "s4-treasure" },
  { id: "s4-gold-3", on: [717], off: [267], noItem: 20, map: 70, ev: 66, untilSelf: "A", text: "s4-treasure" },
  { id: "s4-gold-4", on: [717], off: [267], noItem: 20, map: 70, ev: 67, untilSelf: "A", text: "s4-treasure" },
  { id: "s4-gold-5", on: [717], off: [267], noItem: 20, map: 70, ev: 68, untilSelf: "A", text: "s4-treasure" },
  { id: "s4-gold-6", on: [717], off: [267], noItem: 20, map: 70, ev: 69, untilSelf: "A", text: "s4-treasure" },
  { id: "s4-treasure", on: [717], off: [267], map: 70, ev: 70 }, // collect the gold, put it in the chest
  // K-O. Ask and it will be given, the narrow gate, good fruit, the house on the rock
  { id: "s4-father", on: [267], off: [269], map: 70, ev: 76 }, // through the door: God the Father
  { id: "s4-owls-door", on: [269], off: [270], map: 70, ev: 78 }, // the next door
  { id: "s4-fruit", on: [270], off: [271], map: 70, ev: 86 }, // past the owls: the fruit
  { id: "s4-neighbour", on: [271], off: [272], map: 70, ev: 93 }, // through the door: the neighbour
  // no bread yet: the bread on the table first
  { id: "s4-son-pan", on: [272], off: [273], noItem: 16, map: 70, ev: 104, untilSelf: "A", text: "s4-son-bread" },
  { id: "s4-son-bread", on: [272], off: [273], map: 70, ev: 95 }, // the house: bread (EV104) for the son
  { id: "s4-son-meal", on: [273], off: [274], noItem: 32, map: 70, ev: 105, untilSelf: "A", text: "s4-son-food" },
  { id: "s4-son-food", on: [273], off: [274], map: 70, ev: 103 }, // the food (EV105) for the son
  { id: "s4-son-door", on: [274], off: [275], map: 70, ev: 106 }, // the door out
  { id: "s4-good-fruit", on: [275], off: [276], map: 70, ev: 119 }, // among the wolves: the good fruit
  { id: "s4-rock", on: [276], off: [278], map: 70, ev: 127 }, // through the door: the house on the rock
  { id: "s4-sermon-end", on: [278], off: [286], map: 70, ev: 129 }, // the last door: back to Jesus
  // --- 31. Capernaum: the centurion's servant -------------------------------------------------
  // S287 goes OFF in Jairus's house (Map80 EV3): S548 (the port of Tiberias opens) stays ON
  { id: "s4-centurion", on: [286], off: [548], map: 43, ev: 35 }, // the centurion in Capernaum
  // --- 32. Tiberias: the woman with the haemorrhage, Jairus's daughter ------------------------
  { id: "s4-tiberias", on: [287], off: [288], map: 79, ev: 25 }, // by boat to Tiberias: the crowd
  { id: "s4-jairus", on: [288], off: [290], map: 80, ev: 3 }, // Jairus's house: the girl's room
  { id: "s4-jairus-leave", on: [292], off: [293], map: 80, ev: 11 }, // leave the house
  // --- 33. Nain: the widow's son, the disciples of John ---------------------------------------
  { id: "s4-widow", on: [295], off: [296], map: 5, ev: 5 }, // the widow at the funeral
  // S297 goes OFF in the synagogue of Nain (Map6 EV2), which turns S303 ON
  { id: "s4-inn", on: [298], off: [297, 299, 303], map: 8, ev: 6 }, // rest at the inn in Nain
  // after the night at the inn the disciples of John come in the street (Map5 EV15, by itself)
  { id: "s4-nain", on: [297], off: [299], map: 5 },
  // S492 goes OFF when the demon is driven out, which turns S301 ON
  { id: "s4-sick-girl", on: [299], off: [492, 301], map: 5, ev: 20 }, // heal the sick: the girl
  { id: "s4-demon", on: [492], off: [301], map: 5, ev: 22 }, // drive out the demon
  // --- 34. Nazareth: rejected in the synagogue ------------------------------------------------
  { id: "s4-nazareth", on: [303], off: [306], map: 9, ev: 1 }, // the synagogue in Nazareth
  { id: "s4-cliff-sick", on: [309], off: [308], map: 31, ev: 46 }, // flee west to the cliff: the sick
  // --- 35. Jesus sends out the Twelve ---------------------------------------------------------
  { id: "s4-twelve", on: [308], off: [321], map: 10, ev: 14 }, // the mountain between Nazareth and Cana
  // mission 1: raise the dead, cleanse the leper in the cave
  { id: "s4-m1-coffin", on: [321], off: [315, 318], map: 14, ev: 4 }, // the coffin
  { id: "s4-m1-leper", on: [321], off: [318], map: 15, ev: 5 }, // the leper in the cave
  { id: "s4-m1-back", on: [318], off: [319], map: 14, ev: 2 }, // end of the road: back to Jesus
  // mission 2: persecuted by the authorities
  { id: "s4-m2-village", on: [322], off: [378], map: 85, ev: 16 }, // through to the village
  { id: "s4-m2-back", on: [378], off: [379], map: 85, ev: 27 }, // run from the villagers: back to Jesus
  // mission 3: the frightened villager, holy water from the well
  { id: "s4-m3-villager", on: [323], off: [381], map: 87, ev: 10 }, // the frightened villager
  { id: "s4-m3-well", on: [381], off: [383], map: 87, ev: 14 }, // the well (then hold out against the demons)
  { id: "s4-m3-back", on: [382], off: [384], map: 87, ev: 11 }, // back to Jesus
  // mission 4: a daughter against her father
  { id: "s4-m4-start", on: [324], off: [385, 387], map: 88, ev: 1 },
  { id: "s4-m4-woman", on: [385], off: [387], map: 88, ev: 2 }, // the woman who thirsts for Christ
  { id: "s4-m4-back", on: [387], off: [388], map: 88, ev: 5 }, // back to Jesus
  // S390 goes OFF in Herod's palace (Map40 EV34), which turns S546 ON
  { id: "s4-mission-end", on: [389], off: [390, 546], map: 10, ev: 21 }, // leave the mountain (east)
  // --- 36. Herod's palace: John the Baptist ---------------------------------------------------
  { id: "s4-herodias-daughter", on: [390], off: [546], map: 40, ev: 34 }, // Herodias's daughter
  // --- 37. Feeding of the five thousand -------------------------------------------------------
  // S393 goes OFF at the ghost boat (Map43 EV41), but S392 is already OFF by then
  { id: "s4-jesus-nazareth", on: [392], off: [393], map: 12, ev: 105 }, // meet Jesus near Nazareth
  // S395 goes OFF at the ghost boat together with S393 (this step's "on")
  { id: "s4-loaves-boat", on: [393], off: [395], map: 43, ev: 38 }, // boat from Magdala to Capernaum
  { id: "s4-loaves", on: [395], off: [398], map: 43, ev: 50 }, // the crowd: five loaves and two fish
  // --- 38. Jesus walks on the water -----------------------------------------------------------
  // S393 goes OFF when this boat is taken (Map43 EV41)
  { id: "s4-ghost-boat", on: [398, 393], off: [403], map: 43, ev: 41 }, // the boat to Bethsaida
  // the bridge needs the ax (to chop wood), 50 wood and the hammer (sessions 5-7 start with the tools):
  // the ax in a chest in a house of Gergesea, the 10 piles of wood there (5 each, they grow back),
  // the hammer in a chest on the mountain of the mission (Map010); not while the bridge is being
  // repaired (the wood is gone before S422 goes ON)
  { id: "s4-ax", on: [403], off: [422], doneSelf: [12, 107, "A"], needWeapon: 23, map: 75, ev: 21, untilSelf: "A" },
  { id: "s4-wood", on: [403], off: [422], doneSelf: [12, 107, "A"], needItem: [21, 50], map: 74, ev: 33, evs: [33, 34, 35, 36, 37, 38, 39, 40, 41, 42], untilSelf: "A" },
  { id: "s4-hammer", on: [403], off: [422], doneSelf: [12, 107, "A"], needWeapon: 25, map: 10, ev: 39, untilSelf: "A" },
  { id: "s4-bridge", on: [403], off: [422], map: 12, ev: 107 }, // 50 wood (Gergesea): repair the bridge
  // --- 39. The bread of life ------------------------------------------------------------------
  // S424 goes OFF when leaving the synagogue (Map43 EV75), which turns S426 ON
  { id: "s4-crowd", on: [422], off: [424, 426], map: 43, ev: 67 }, // the crowd in Capernaum
  { id: "s4-bread-of-life", on: [424], off: [426], map: 57, ev: 30 }, // the synagogue: Jesus speaks
  { id: "s4-leave-synagogue", on: [426], off: [1058], map: 43 }, // go out (Map43 EV75): back to class
  // --- 39. Present day: the killed dog --------------------------------------------------------
  // S510 goes OFF at the police (Map16 EV51), which turns S512 ON
  { id: "s4-creepy-house", on: [1060], off: [510, 512], map: 104 }, // the creepy house (the shadow)
  { id: "s4-footprints", on: [510], off: [511], map: 107, ev: 14 }, // follow the footprints to the church
  // the proof (item 34) is not a switch: the chest in the basement until it is in the bag, then the police
  { id: "s4-proof", on: [511], off: [512], noItem: 34, map: 108, ev: 6, untilSelf: "A" },
  { id: "s4-police", on: [511], off: [512], map: 16, ev: 51 },
  { id: "s4-sleep", on: [1061], off: [205], map: 81, ev: 13 }, // go home to bed: end of session 4
];
