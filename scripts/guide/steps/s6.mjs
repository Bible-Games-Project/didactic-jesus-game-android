// Session 6 (chapters 54-68): objectives for the guide arrow. Format: see ../README.md.
export default [
  // --- Session 6 start: school canteen ---------------------------------------------------------
  // S1075 is set by the canteen (Map83 EV49 at the end of session 5, EV48 by session start)
  { id: "s6-school", on: [1075], off: [1076], map: 67 }, // from the canteen to the classroom (Map67 EV40)
  // --- 54. Bethany: the friend at midnight -----------------------------------------------------
  { id: "s6-bethany", on: [799], off: [801], map: 154 }, // house of Martha and Mary (Map154 EV4)
  { id: "s6-friend-door", on: [801], off: [804], map: 155, ev: 4 }, // knock on the friend's door
  // --- 55. The barren fig tree -----------------------------------------------------------------
  { id: "s6-leave-house", on: [807], off: [809], map: 153 }, // get out of the house (Map153 EV69)
  { id: "s6-fig-tree", on: [809], off: [811], map: 156, ev: 2 }, // the keeper of the fig tree
  // --- 56. Feast of Dedication (then run until the timer ends: no objective) -------------------
  { id: "s6-temple", on: [813], off: [814], map: 41 }, // the Temple, Solomon's porch (Map41 EV262)
  // --- 57. Perea: the crippled woman, mustard seed and leaven ----------------------------------
  // the only way to Perea crosses the broken bridge south of the Jordan (Map12 EV20: 50 wood and
  // the hammer, no switch): first to the bridge, until it is repaired (its self switch A)
  // 50 wood first (the ax and the hammer come with the session start): Gethsemane, Bethany, then
  // the lower city of Jerusalem and Jericho (piles chopped earlier grow back only while you are there)
  { id: "s6-wood", on: [819], off: [821], doneSelf: [12, 20, "A"], needItem: [21, 50], map: 147, ev: 30, evs: [30, 31, 32, 33, 34], untilSelf: "A" }, // Gethsemane, 5 piles
  { id: "s6-wood-bethany", on: [819], off: [821], doneSelf: [12, 20, "A"], needItem: [21, 50], map: 153, ev: 1, evs: [1, 2, 3, 113, 114, 115], untilSelf: "A", text: "s6-wood" }, // Bethany, 6 piles
  { id: "s6-wood-jerusalem", on: [819], off: [821], doneSelf: [12, 20, "A"], needItem: [21, 50], map: 44, ev: 5, evs: [5, 6, 7, 8, 208], untilSelf: "A", text: "s6-wood" }, // lower city, 5 piles
  { id: "s6-wood-jericho", on: [819], off: [821], doneSelf: [12, 20, "A"], needItem: [21, 50], map: 24, ev: 118, evs: [118, 119, 120], untilSelf: "A", text: "s6-wood" }, // Jericho, 3 piles
  { id: "s6-bridge", on: [819], off: [821], map: 12, ev: 20, untilSelf: "A" },
  { id: "s6-perea-synagogue", on: [819], off: [821], map: 159 }, // synagogue in Perea (Map159 EV14)
  { id: "s6-demon", on: [823], off: [826], map: 159, ev: 20 }, // drive out the demon
  { id: "s6-mustard", on: [825], off: [827], map: 160, ev: 2 }, // sow the mustard seed
  { id: "s6-leaven", on: [827], off: [828], map: 161, ev: 2 }, // the leaven in the dough
  // --- 58. The narrow door ---------------------------------------------------------------------
  { id: "s6-narrow-man", on: [834], off: [833], map: 12, ev: 6 }, // the young man outside the synagogue
  { id: "s6-narrow-door", on: [833], off: [836], map: 162, ev: 1 }, // the narrow door (S834 goes OFF here)
  // --- 59. At a Pharisee's table: dropsy, the places at table, the great banquet ---------------
  { id: "s6-upper-city", on: [836], off: [837], map: 42 }, // Jerusalem, upper city (Map42 EV185)
  { id: "s6-pharisee", on: [837], off: [838], map: 163, ev: 8 }, // the Pharisee's house: Jesus' place
  // first the seat at the first table (EV15): the king moves out of the way to the second table
  { id: "s6-first-seat", on: [838], off: [839], map: 164, ev: 15, untilSelf: "A" },
  { id: "s6-lowest-seat", on: [838], off: [839], map: 164, ev: 33 }, // the wedding feast: the last seat
  { id: "s6-guest-1", on: [839], off: [842], map: 165, ev: 16 }, // the great banquet: first guest
  { id: "s6-guest-2", on: [842], off: [843], map: 165, ev: 17 }, // second guest
  { id: "s6-guest-3", on: [843], off: [844], map: 165, ev: 18 }, // third guest
  { id: "s6-master", on: [844], off: [845], map: 165, ev: 13 }, // tell the master
  { id: "s6-poor-1", on: [845], off: [846], map: 165, ev: 19 }, // bring in the crippled man
  { id: "s6-poor-2", on: [846], off: [847], map: 165, ev: 21 }, // the injured girl
  { id: "s6-poor-3", on: [847], off: [848], map: 165, ev: 22 }, // the third one
  { id: "s6-master-end", on: [848], off: [849], map: 165, ev: 13 }, // back to the master
  // --- 60. The raising of Lazarus --------------------------------------------------------------
  { id: "s6-leave-pharisee", on: [852], off: [855], map: 42 }, // out to the upper city (Map42 EV187)
  { id: "s6-bethany-lazarus", on: [855], off: [857], map: 153 }, // go to Bethany (Map153 EV73)
  // S866 goes OFF when Lazarus is found: S867 ends the step for good
  { id: "s6-tomb", on: [863], off: [866, 867], map: 153, ev: 83 }, // the tomb: push the stone aside
  { id: "s6-lazarus", on: [863, 866], off: [867], map: 166, ev: 15 }, // find the tomb of Lazarus
  { id: "s6-leave-tomb", on: [870], off: [868], map: 153 }, // out of the cave (Map153 EV86)
  // --- 61. Ephraim -----------------------------------------------------------------------------
  // S875 goes OFF when James is spoken to: S876 ends the step for good
  { id: "s6-ephraim-inn", on: [873], off: [875, 876], map: 169, ev: 11 }, // the inn at Ephraim (35 coins)
  { id: "s6-james", on: [875], off: [876], map: 169, ev: 8 }, // talk to James in the inn
  // --- 62. Samaria: the ten lepers -------------------------------------------------------------
  { id: "s6-samaria", on: [879], off: [881], map: 52, ev: 82 }, // Sychar: the ten lepers
  // S883 goes OFF when the parables end (Map171 EV19), together with S887 ON
  { id: "s6-leper", on: [881], off: [883, 887], map: 52, ev: 92 }, // the one who comes back
  // --- 63. Capernaum: parables to the children (inside the parable: no switch, no arrow) -------
  { id: "s6-judge", on: [883], off: [887], map: 170, ev: 4, onlyHere: true }, // the parable of the judge (after the child)
  { id: "s6-children", on: [883], off: [887], map: 43, ev: 278 }, // the children by the lake
  // --- 64. Perea: divorce, the rich young man --------------------------------------------------
  { id: "s6-perea", on: [887], off: [890], map: 158 }, // go to Perea (Map158 EV13)
  // --- 65. Going up to Jerusalem: James and John -----------------------------------------------
  { id: "s6-twelve", on: [890], off: [891], map: 172, ev: 1 }, // on the road (Map12 EV202): Jesus and the Twelve
  // --- 66. Jericho: Zacchaeus, the parable of the minas ----------------------------------------
  { id: "s6-jericho", on: [895], off: [896], map: 24 }, // go to Jericho (Map24 EV106)
  { id: "s6-zacchaeus", on: [896], off: [897], map: 24, ev: 108 }, // Zacchaeus in the tree
  // the parable starts on Map173: the nobleman gives his servants the money (S898)
  { id: "s6-mina-servants", on: [897], off: [898], onlyHere: true, map: 173, ev: 2 },
  { id: "s6-zacchaeus-house", on: [897], off: [898], map: 132, ev: 18 }, // Zacchaeus' house (then the first servant)
  { id: "s6-mina-king", on: [898], off: [900], map: 173, ev: 6 }, // go far away to be made king
  { id: "s6-mina-return", on: [900], off: [901], map: 173, ev: 9 }, // come back as king
  { id: "s6-mina-servant-1", on: [901], off: [903], map: 173, ev: 2 }, // the first servant's account
  // the second servant (only his own switch: then the third comes forward)
  { id: "s6-mina-servant-2", on: [903], off: [906], map: 173, ev: 12, untilSelf: "A" },
  { id: "s6-mina-servant-3", on: [903], off: [906], map: 173, ev: 15 }, // the servant who hid the mina
  // --- 67. Bartimaeus, the workers in the vineyard ---------------------------------------------
  { id: "s6-bartimaeus-crowd", on: [906], off: [907], map: 24, ev: 116 }, // north road out of Jericho: the crowd
  { id: "s6-bartimaeus", on: [907], off: [908], map: 24, ev: 107 }, // talk to Bartimaeus
  // the parable starts on Map174: the owner agrees a denarius with the first workers (S908)
  { id: "s6-vineyard-hire", on: [907], off: [908], onlyHere: true, map: 174, ev: 2, text: "s6-vineyard-1" },
  // S909 and S911 go OFF at the end of the parable: S913 ends these steps for good
  { id: "s6-vineyard-1", on: [908], off: [909, 913], map: 174, ev: 3 }, // the owner hires at dawn
  { id: "s6-vineyard-2", on: [909], off: [910, 913], map: 174, ev: 5 }, // the second worker
  { id: "s6-vineyard-3", on: [910], off: [911, 913], map: 174, ev: 6 }, // back to the owner
  { id: "s6-vineyard-4", on: [911], off: [912, 913], map: 174, ev: 8 }, // the last worker
  { id: "s6-vineyard-pay", on: [912], off: [913], map: 174, ev: 9 }, // the owner pays them all
  // --- 68. Bethany: Mary Magdalene and the seven demons ----------------------------------------
  { id: "s6-simon-house", on: [917], off: [918], map: 175 }, // Simon the Pharisee's house (Map175 EV10)
  // S919, S920 and S922 go OFF when the exorcism ends: S1078 ends these steps for good
  { id: "s6-magdalene", on: [918], off: [919, 1078], map: 175, ev: 11 }, // Mary Magdalene
  { id: "s6-possessed-mary", on: [920], off: [922, 1078], map: 153, ev: 91 }, // Mary outside, possessed
  // the exorcism is a fight with seven demons around her (Map153 EV92, until S1078): no arrow
  { id: "s6-magdalene-demons", on: [922], off: [1078], map: 153, text: "s2-exorcism1" },
  // --- 68. Present day: the bullies, the church, the youth group -------------------------------
  { id: "s6-alex", on: [1079], off: [1082], map: 16, ev: 52 }, // in town: Alex and the bullies
  // S1083 and S1084 go OFF when session 7 starts (Map187 EV2): S1089 ends these steps
  { id: "s6-church", on: [1082], off: [1083, 1089], map: 107 }, // hide in the church (Map107 EV17)
  { id: "s6-anne-church", on: [1083], off: [1084, 1089], map: 107, ev: 18 }, // Anne in the church
  { id: "s6-youth-group", on: [1084], off: [1089], map: 187, ev: 2 }, // follow Anne: the youth group
];
