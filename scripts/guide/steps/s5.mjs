// Session 5: objectives for the guide arrow. Format: see ../README.md.
export default [
  // --- Session 5 start: present day ----------------------------------------------------------
  { id: "s5-school", on: [1065], off: [1066], map: 67 }, // from home to the classroom (Map67 EV38)
  // --- 40. Bethsaida: clean and unclean -------------------------------------------------------
  // S427 is also set at the end of session 4 (Map43 EV75): S1066 keeps this for session 5
  { id: "s5-bethsaida", on: [427, 1066], off: [428], map: 23 }, // go to Bethsaida (Map23 EV8)
  { id: "s5-thaddeus", on: [428], off: [429], map: 23, ev: 16 }, // Thaddeus in front of his house
  { id: "s5-thaddeus-house", on: [429], off: [432], map: 89, ev: 2 }, // inside: Jesus speaks
  { id: "s5-thaddeus-bed", on: [432], off: [433], map: 89, ev: 13 }, // Jesus sleeps in the bed
  // --- 41. Tyre: the Syrophoenician woman -----------------------------------------------------
  { id: "s5-tyre", on: [434], off: [435], map: 90, ev: 3 }, // the hidden house in western Tyre
  // --- 42. Decapolis: Ephphatha, feeding of the four thousand ---------------------------------
  // touching him takes you to Map093 (his self switch A); there Jesus takes him aside (EV2, a
  // place to walk on), then the deaf man comes by himself (EV1)
  { id: "s5-deaf-man-here", on: [438], off: [439], onlyHere: true, map: 93, ev: 2, text: "s5-deaf-man" }, // already off the road: the deaf man there
  { id: "s5-deaf-man", on: [438], off: [439], map: 12, ev: 113, untilSelf: "A" }, // the deaf man on the road
  { id: "s5-deaf-aside", on: [438], off: [439], map: 93, ev: 2 },
  { id: "s5-deaf-ephphatha", on: [439], off: [440], map: 93, ev: 1, text: "s5-deaf-man" },
  { id: "s5-blind-woman", on: [440], off: [441], map: 93, ev: 7 }, // heal the blind woman
  { id: "s5-loaves", on: [441], off: [442], map: 93, ev: 20 }, // the seven loaves (top right)
  // --- 43. Magadan: the sign of Jonah ---------------------------------------------------------
  { id: "s5-magadan", on: [443], off: [444], map: 94, ev: 1 }, // the Pharisee in Magadan
  // --- 44. Bethsaida: the blind man -----------------------------------------------------------
  { id: "s5-blind-man", on: [445], off: [447], map: 23, ev: 21 }, // the blind man on the road
  // --- 45. Caesarea Philippi: Peter's confession ----------------------------------------------
  { id: "s5-nathanael", on: [447], off: [450], map: 96, ev: 2 }, // Nathanael's house: Jesus
  { id: "s5-nathanael-bed", on: [450], off: [452, 727], map: 96, ev: 12 }, // the guest bed (S452 goes OFF again after Tabor: S727 = exorcism done)
  // --- 46-47. Mount Tabor: Transfiguration, the possessed boy ---------------------------------
  { id: "s5-tabor", on: [452], off: [525], map: 97, ev: 28 }, // up the mountain, through the cave
  { id: "s5-tabor-down", on: [525], off: [725], map: 97, ev: 65 }, // back down: the possessed boy
  // the exorcism is a fight (Map097 EV73): the spirit (EV74) until S727
  { id: "s5-tabor-spirit", on: [725], off: [727], map: 97, ev: 74 },
  // S727 = exorcism done; S525 goes OFF when this step's event runs (S728 is turned OFF later)
  { id: "s5-tabor-leave", on: [525, 727], off: [728], map: 97, ev: 76 }, // leave Mount Tabor
  // --- 48. Feast of Tabernacles: Jerusalem ----------------------------------------------------
  { id: "s5-jerusalem", on: [731], off: [734], map: 44 }, // lower city (Map44 EV175)
  { id: "s5-temple", on: [734], off: [737, 740], map: 41 }, // the Temple (Map41 EV216; S737 goes OFF again on the Mount of Olives, which turns S740 ON)
  // --- 49. Mount of Olives, the woman caught in adultery --------------------------------------
  { id: "s5-olives", on: [737], off: [740], map: 147, ev: 9 }, // pray on the Mount of Olives
  { id: "s5-olives-temple", on: [740], off: [742], map: 41 }, // back to the Temple (Map41 EV232)
  // --- 50. "Before Abraham was, I am" ---------------------------------------------------------
  { id: "s5-abraham", on: [742], off: [744], map: 41, ev: 254 }, // the person in the Temple market
  // --- 51. The man born blind, the Good Shepherd ----------------------------------------------
  { id: "s5-pool", on: [747], off: [748], map: 44, ev: 178 }, // the blind man at the pool
  // the Good Shepherd parable on Map148: the gatekeeper at the gate (EV2), then push the sheep
  // out through the gate (Map148 EV6 counts them, then S752): no arrow for the sheep
  { id: "s5-sheep-gate", on: [750], off: [752], onlyHere: true, map: 148, ev: 2, untilSelf: "A" },
  { id: "s5-sheep-out", on: [750], off: [752], onlyHere: true, map: 148 },
  { id: "s5-hippodrome", on: [750], off: [752], map: 44, ev: 195 }, // the people at the hippodrome
  // --- 52. Capernaum: the Temple tax ----------------------------------------------------------
  { id: "s5-peter-house", on: [755], off: [757, 761], map: 43, ev: 239 }, // Peter's house
  { id: "s5-jesus-fish", on: [757], off: [758], map: 7, ev: 26 }, // talk to Jesus inside
  // fishing needs the net (weapon 21): the chest in Peter's house (Map007 EV27)
  { id: "s5-net", on: [758], off: [759], needWeapon: 21, map: 7, ev: 27, untilSelf: "A" },
  // the red fish is out on the lake: the boat at Capernaum needs the boating license (S706, a side
  // test at Gennesaret, Map053 EV130, 30 denarii). The test (Map144) is to find the winning beacon: no arrow
  { id: "s5-licence-test", on: [758], off: [759, 706], onlyHere: true, map: 144 },
  { id: "s5-licence", on: [758], off: [759, 706], map: 53, ev: 130 },
  { id: "s5-red-fish", on: [758], off: [759], map: 43, ev: 243 }, // catch the red fish
  { id: "s5-fish-jesus", on: [759], off: [760, 761], map: 7, ev: 26 }, // back to Jesus
  { id: "s5-pay-tax", on: [760], off: [761], map: 43, ev: 241 }, // pay the tax collector
  { id: "s5-tax-jesus", on: [761], off: [764], map: 7, ev: 26 }, // back to Jesus
  { id: "s5-lost-sheep-start", on: [764], off: [766], map: 43 }, // go out (Map43 EV265)
  // --- 52.B The lost sheep --------------------------------------------------------------------
  { id: "s5-lost-sheep", on: [766], off: [767], map: 149, ev: 12 }, // find the lost sheep
  { id: "s5-sheepfold", on: [767], off: [772], map: 149, ev: 1 }, // bring it to the fold
  // --- 52.C The unforgiving servant -----------------------------------------------------------
  { id: "s5-king", on: [774], off: [775], map: 150, ev: 2 }, // the king
  { id: "s5-released", on: [775], off: [777], map: 150, ev: 5 }, // go out, freed
  { id: "s5-debtor", on: [777], off: [778], map: 150, ev: 12 }, // the fellow servant who owes
  { id: "s5-prison", on: [778], off: [781], map: 150, ev: 17 }, // take him to prison
  { id: "s5-king-again", on: [781], off: [784], map: 150, ev: 2 }, // the king calls the servant
  // --- 52.D The seventy-two -------------------------------------------------------------------
  { id: "s5-seventy-two", on: [786], off: [787], map: 43, ev: 262 }, // send the chosen men
  // --- 53. Synagogue: the good Samaritan ------------------------------------------------------
  { id: "s5-synagogue", on: [787], off: [789], map: 57, ev: 37 }, // the "ark" in the synagogue
  { id: "s5-samaritan", on: [790], off: [793], map: 151, ev: 1 }, // down the road
  { id: "s5-inn", on: [793], off: [796], map: 152, ev: 2 }, // the innkeeper
  // --- 53. Present day: cafeteria -------------------------------------------------------------
  { id: "s5-alex", on: [1071], off: [1072], map: 83, ev: 43 }, // the cafeteria: talk to Alex
];
