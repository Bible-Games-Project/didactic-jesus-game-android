// Session 7, second half (chapters 81-93): objectives for the guide arrow. Format: see ../README.md.
export default [
  // --- 81-83. Pilate and Herod --------------------------------------------------------------
  { id: "s7b-pilate", on: [992], off: [996], map: 181, ev: 6 }, // Antonia Fortress: Jesus before Pilate
  { id: "s7b-herod", on: [996], off: [998], map: 40, ev: 55 }, // Herod's palace (Upper City)
  { id: "s7b-pilate-again", on: [998], off: [1000], map: 181, ev: 38 }, // back to Pilate: Barabbas
  { id: "s7b-scourging", on: [1000], off: [1001], map: 181, ev: 40 }, // take Jesus to be whipped
  // S1007 goes OFF after the crucifixion (Map182 EV13), which also turns S1013 ON for good
  { id: "s7b-ecce-homo", on: [1001], off: [1007, 1013], map: 181, ev: 41 }, // Jesus shown to the crowd
  // --- 84. The way of the cross, the crucifixion --------------------------------------------
  // the crucifixion (Map182 EV13) runs by itself after EV1 and turns S1013 ON
  { id: "s7b-calvary", on: [1007], off: [1013], map: 182, ev: 1 }, // carry the cross up to Golgotha
  // --- 85-87. The tomb, Jesus among the dead (the other souls are optional) -------------------
  { id: "s7b-sheol", on: [1013], off: [1019], map: 183, ev: 25 }, // Sheol: the soul at the far east
  // --- 88-89. The resurrection: Mary Magdalene at the tomb (the guards are optional) ----------
  { id: "s7b-empty-tomb", on: [1019], off: [1027], map: 182, ev: 32 }, // Mary sees the open tomb
  // --- 90. The road to Emmaus ---------------------------------------------------------------
  // S211 is ON from Sheol (Map183 EV25) until Map180 EV85 (arriving there) turns it OFF
  { id: "s7b-emmaus-road", on: [1027, 211], off: [1030], map: 180 }, // to the New City (Map180 EV85)
  // talking to Cleopas on the way only sets the event's own switch
  { id: "s7b-emmaus", on: [1027], off: [1030], map: 185, ev: 1 }, // the house in Emmaus: the table
  // --- 91-92. Jesus appears to the Eleven and to Thomas; the Sea of Tiberias ----------------
  // the upper room (Map179 EV17) runs by itself and leaves the player outside Jerusalem.
  // S1092 is turned ON by the Ascension right after EV279 (Map186 EV17)
  { id: "s7b-tiberias", on: [1035], off: [1092], map: 43, ev: 279 }, // Capernaum: the lakeshore
  // --- 93. Ascension; present day: the end --------------------------------------------------
  // the Ascension and the questions in the classroom (Map67 EV43) run by themselves
  { id: "s7b-go-home", on: [1093], off: [1095], map: 16, ev: 176 }, // walk home through the town
  // nothing turns a switch ON after this: Jesus (EV11) returns to the title. S1021 is only ON
  // for a moment in Map182 EV32 (chapter 88), so it is OFF here
  { id: "s7b-heaven", on: [1096], off: [1021], map: 28, ev: 11 }, // heaven: meet Jesus
];
