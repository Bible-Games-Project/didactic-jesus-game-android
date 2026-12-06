// Session 2 (chapters 11-20): objectives for the guide arrow. Format: see ../README.md.
export default [
  // --- 11. Back from Egypt ------------------------------------------------------------------
  { id: "s2-seat", on: [367], off: [368], map: 67, ev: 10 }, // school: sit at your desk -> Egypt (Map67 EV10 p4)
  { id: "s2-squatter", on: [368], off: [54], map: 33, ev: 7 }, // Nazareth: someone lives in Mary's old house
  { id: "s2-joseph-house", on: [54], off: [57], map: 37 }, // go to Joseph's old house (Map37 EV3 autorun)
  // --- 12. Jesus in the Temple at 12 ----------------------------------------------------------
  // (teachers before temple: S56 goes OFF again when the chapter ends, S168 then ends both)
  { id: "s2-teachers", on: [56], off: [168], map: 41, ev: 31 }, // the teacher of the Law up north ends the chapter
  { id: "s2-temple", on: [57], off: [168], map: 41, ev: 28 }, // Jerusalem: walk into the Temple courtyard
  // --- 13-15. Baptism -----------------------------------------------------------------------
  { id: "s2-john", on: [169], off: [370], map: 1, ev: 1 }, // after the genealogy class: John the Baptist
  // --- 16. Temptations in the desert ----------------------------------------------------------
  { id: "s2-exorcism1", on: [459], off: [61], map: 2 }, // fighting the first demons: no arrow in the desert
  { id: "s2-temptation1", on: [370], off: [61], map: 2, ev: 1 }, // desert of Jericho: first temptation
  { id: "s2-temptation2", on: [61], off: [372], map: 2, ev: 9 }, // second temptation (north of the desert)
  { id: "s2-exorcism2", on: [461], off: [62], map: 2 }, // fighting the second demons: no arrow in the desert
  { id: "s2-cave", on: [62], off: [63], map: 3, ev: 1 }, // the cave: third temptation
  // --- 17. First disciples ------------------------------------------------------------------
  { id: "s2-peter-shore", on: [170], off: [68], onlyHere: true, map: 4, ev: 4, text: "s2-peter" }, // already on the shore: Simon Peter there
  { id: "s2-peter", on: [170], off: [68], map: 12, ev: 7 }, // out of the cave, Peter on the road (-> shore Map4)
  { id: "s2-andrew", on: [65], off: [66], map: 4, ev: 5 }, // shore: Andrew
  // John and James at the boat: the first one stands in front of the other, so first him
  { id: "s2-john-james-1", on: [66], off: [67], map: 4, ev: 6, untilSelf: "A" },
  { id: "s2-john-james", on: [66], off: [67], map: 4, ev: 7 }, // John and James at the boat
  { id: "s2-philip-here", on: [171], off: [70], onlyHere: true, map: 26, ev: 1, text: "s2-philip" }, // already past the road: Philip there
  { id: "s2-philip", on: [171], off: [70], map: 12, ev: 19 }, // Philip on the road (-> Map26, Philip and Nathanael)
  // --- 18-19. Wedding at Cana ---------------------------------------------------------------
  { id: "s2-cana", on: [172], off: [71], map: 29, ev: 12 }, // Cana: the wedding (north entrance)
  { id: "s2-mary", on: [71], off: [74], map: 39, ev: 10 }, // the wedding house: talk to Mary
  { id: "s2-waiter", on: [74], off: [73], map: 39, ev: 17 }, // the servant with the water jars
  { id: "s2-inn", on: [173], off: [82], map: 49, ev: 1 }, // sleep at the Capernaum inn (35 denarii)
  { id: "s2-baptize-jordan", on: [82], off: [174], onlyHere: true, map: 50, ev: 1, text: "s2-baptize" }, // already at the Jordan: the man who wants baptism there (-> Map51)
  { id: "s2-baptize", on: [82], off: [174], map: 12, ev: 54 }, // man who wants baptism (-> Jordan, Aenon)
  // --- 20. Sychar, then school ----------------------------------------------------------------
  { id: "s2-sychar", on: [174], off: [504], map: 52, ev: 4 }, // Sychar: Jacob's well (the Samaritan woman)
  { id: "s2-goal", on: [497], off: [498], map: 100, ev: 18 }, // football: take the ball to the goal
  { id: "s2-ball", on: [499], off: [498], map: 100, ev: 12 }, // playground: pick up the ball
  { id: "s2-back-to-class", on: [498], off: [505], map: 67, ev: 10 }, // back to your desk -> end of session
];
