/*
 * Joshua
 *
 * This file has the campus building names and where they go on the map.
 * I added a way to match a report to a building and give reports at the
 * same spot one pin.
 */

export type Hall = {
  name: string;
  lng: number;
  lat: number;
  height: number;
};

// Footprint centers. The library is inside St. Augustine Hall, so it shares that center.
export const HALLS: Hall[] = [
  { name: "D’Angelo Center", lng: -73.7961792, lat: 40.7225298, height: 31.6 },
  { name: "St. Augustine Hall", lng: -73.7950156, lat: 40.7219196, height: 20.5 },
  { name: "University Library", lng: -73.7950156, lat: 40.7219196, height: 20.5 },
  // shortcut: Albert, Marillac, and St. John heights are estimates, replace them if the 3D model is measured
  { name: "St. Albert Hall", lng: -73.7959736, lat: 40.7212897, height: 18 },
  { name: "Marillac Hall", lng: -73.7949541, lat: 40.7230034, height: 20 },
  { name: "St. John Hall", lng: -73.7931404, lat: 40.7219452, height: 22 },
];

function letters(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function hallFor(place: string): Hall | null {
  const key = letters(place);
  if (!key) return null;
  const named = HALLS.find(function (hall) {
    return key.includes(letters(hall.name));
  });
  if (named) return named;
  if (key.length < 8) return null;
  return HALLS.find(function (hall) {
    return letters(hall.name).includes(key);
  }) || null;
}

export function spotKey(hall: Hall) {
  return hall.lng.toFixed(5) + "," + hall.lat.toFixed(5);
}

export function groupByHall<T extends { place: string }>(reports: T[]) {
  const groups: { hall: Hall; reports: T[] }[] = [];
  for (const report of reports) {
    const hall = hallFor(report.place);
    if (!hall) continue;
    const key = spotKey(hall);
    let group = groups.find(function (item) {
      return spotKey(item.hall) === key;
    });
    if (!group) {
      group = { hall, reports: [] };
      groups.push(group);
    }
    group.reports.push(report);
  }
  return groups;
}
