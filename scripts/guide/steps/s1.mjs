// Session 1 (chapters 0-10): objectives for the guide arrow. Format: see ../README.md.
export default [
  // --- Session 1: present day ---------------------------------------------------------------
  { id: "school", on: [347], off: [341], map: 82 }, // first day: walk into the school (Map82 EV15)
  { id: "classroom", on: [341], off: [146], map: 67 }, // go up to the classroom (Map67 EV6)
  { id: "seat", on: [146], off: [148], map: 67, ev: 10 }, // sit at your desk -> Bible story
  // --- Heaven -------------------------------------------------------------------------------
  { id: "god-father", on: [156], off: [2], map: 28, ev: 2 }, // talk to God the Father
  { id: "jump", on: [157], off: [37], map: 28, ev: 34 }, // jump down to the earth (temple)
  // --- 3. Temple: Zechariah -----------------------------------------------------------------
  { id: "sheep", on: [33], off: [29], map: 41, ev: 13 }, // catch the lamb
  { id: "altar", on: [29], off: [30], map: 41, ev: 3 }, // bring it to the altar
  { id: "incense", on: [7], off: [8], map: 30, ev: 6 }, // burn the incense in the sanctuary
  { id: "leave-sanctuary", on: [6], off: [158], map: 41 }, // go out: the priests wait (Map41 EV10)
  // --- 4. Nazareth --------------------------------------------------------------------------
  { id: "anne-mary", on: [158], off: [159], map: 32, ev: 1 }, // Mary's room: walk to Anne
  { id: "joachim", on: [159], off: [11], map: 33, ev: 1 }, // talk to Joachim
  { id: "well", on: [11], off: [10], map: 31, ev: 83 }, // the well: the Annunciation
  // --- 5. Hebron: the Visitation ------------------------------------------------------------
  // first buy the candlestick (Nazareth shop, Map31 EV17 -> Map109): the dark cave is very hard without it
  { id: "s1-candle", on: [160], off: [149], noItem: 42, map: 109, ev: 8 },
  { id: "s1-cave", on: [160], off: [149], map: 56, ev: 2 }, // Hebron cave: a touch tile sends you to class (Map67)
  { id: "s1-elizabeth", on: [161], off: [14], map: 35, ev: 6 }, // Zechariah's house (Map35 EV4 talk), then the guest bed
  // --- 6. Birth of John ---------------------------------------------------------------------
  { id: "s1-neighbour", on: [17], off: [18], map: 36, ev: 7 }, // the neighbour's house (Map34 EV22): circumcision
  // --- 7. Joseph ----------------------------------------------------------------------------
  { id: "s1-joseph-house", on: [18, 15], off: [21], onlyHere: true, map: 37, ev: 2, text: "s1-joseph" }, // already in his house: Joseph there
  { id: "s1-joseph", on: [18, 15], off: [21], map: 31, ev: 87 }, // Nazareth: talk to Joseph (takes you into his house)
  { id: "s1-joseph-dream", on: [18], off: [21], map: 37, ev: 2 }, // Joseph's house: the angel in the dream
  { id: "s1-joseph-leave", on: [21], off: [22, 457], map: 37, ev: 4 }, // walk towards the way out (narration)
  // --- 8. Bethlehem -------------------------------------------------------------------------
  { id: "s1-mary-census", on: [22], off: [457], map: 33, ev: 6 }, // Mary's house: we must go to Bethlehem
  { id: "s1-donkey", on: [457], off: [163], map: 31, ev: 51 }, // catch the donkey in Nazareth (it walks around)
  { id: "s1-stable", on: [163], off: [164], map: 38, ev: 11 }, // Bethlehem: the stable, the birth of Jesus
  { id: "s1-herod", on: [164], off: [35], map: 40, ev: 1 }, // the wise men in Jerusalem: talk to Herod
  { id: "s1-magi", on: [36], off: [165], map: 38, ev: 37 }, // back to the stable in Bethlehem: adoration
  // --- 9. Presentation in the Temple --------------------------------------------------------
  { id: "s1-temple", on: [165], off: [167], map: 41, ev: 17 }, // Temple in Jerusalem: talk to the priest
  // S167: buy 2 doves at the Temple shop (Map41 EV21), then bring them to the priest (EV17)
  { id: "s1-doves", on: [167], off: [45], noItem: [66, 67], map: 41, ev: 21 },
  { id: "s1-doves-priest", on: [167], off: [45], map: 41, ev: 17 },
  // --- 10. Flight to Egypt ------------------------------------------------------------------
  { id: "s1-bethlehem-house", on: [45], off: [166], map: 45, ev: 2 }, // Bethlehem, the innkeeper's house: Joseph's dream
  { id: "s1-egypt-inn", on: [166], off: [48], map: 47, ev: 3 }, // Egypt: the innkeeper (a room costs 70 coins)
  { id: "s1-egypt-sleep", on: [48], off: [568], map: 48, ev: 1 }, // go down to the room and sleep
  // --- 10. Present day: Christmas at home ---------------------------------------------------
  { id: "s1-mom", on: [356], off: [557], map: 22, ev: 3 }, // go home and talk to Mom
  { id: "s1-decorations", on: [557, 356], off: [360], map: 84, ev: 4 }, // the decorations, in the storage room upstairs
  { id: "s1-decorate", on: [360, 356], off: [359], map: 22, ev: 17 }, // decorate the ground floor (session starts set S360, not S356)
  { id: "s1-sleep", on: [359], off: [202], map: 81, ev: 3 }, // go to bed: end of session 1
];
