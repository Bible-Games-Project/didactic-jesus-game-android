// The objectives for the guide arrow, in story order, one file per session (steps/sN.mjs).
// The first one whose "on" switches are all ON and whose "off" switches are all OFF is the
// current one. Format and how to write them: README.md.
import s1 from "./steps/s1.mjs";
import s2 from "./steps/s2.mjs";
import s3 from "./steps/s3.mjs";
import s4 from "./steps/s4.mjs";
import s5 from "./steps/s5.mjs";
import s6 from "./steps/s6.mjs";
import s7 from "./steps/s7.mjs";
import s7b from "./steps/s7b.mjs";

export const STEPS = [...s1, ...s2, ...s3, ...s4, ...s5, ...s6, ...s7, ...s7b];
