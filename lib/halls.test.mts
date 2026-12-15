/*
 * Joshua
 *
 * I wrote these checks to make sure a report finds the right building
 * and that the library and St. Augustine Hall share one pin.
 */

import { groupByHall, hallFor } from "./halls.ts";

const library = hallFor("University Library");
const augustine = hallFor("St. Augustine Hall");
if (!library || !augustine) throw new Error("missing halls");
if (library.lng !== augustine.lng || library.lat !== augustine.lat) {
  throw new Error("library should sit in the middle of St. Augustine Hall");
}

const dangelo = hallFor("near D’Angelo Center entrance");
if (!dangelo || dangelo.name !== "D’Angelo Center") throw new Error("D’Angelo match failed");
if (hallFor("hall")) throw new Error("a bare hall should not pin");

const groups = groupByHall([
  { place: "University Library" },
  { place: "St. Augustine Hall" },
  { place: "Marillac Hall" },
]);
if (groups.length !== 2) throw new Error("library and Augustine should share one pin");
if (groups[0].reports.length !== 2) throw new Error("shared pin should list both reports");

console.log("halls ok");
