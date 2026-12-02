// The objectives for the guide arrow, in story order. The first one whose "on" switches are
// all ON and whose "off" switches are all OFF is the current one (the "off" switch is usually
// the one the objective itself turns on, so it stops when it is done).
//   map: where to go; ev: the event to reach there (a person, a seat...). Without ev, arriving
//   at the map is the objective (an automatic scene starts there).
// Written by reading the events; see scripts/guide/README.md.
export const STEPS = [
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
];
