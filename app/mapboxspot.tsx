/*
 * Joshua
 *
 * This file draws the campus map using Mapbox. I added the pins that show
 * where reports came from. Click a pin to see the reports for that spot.
 */

/*
 * Geovani Tzul
 *
 * I split the report pins into two groups: reports that have exact coordinates
 * get their own standalone marker at that spot, and the rest get grouped by
 * building like before. I also added a draggable blue pick marker that appears
 * when you're dropping a precise pin from the report form. When you stop
 * dragging it, the new coordinates get sent back to the form. I also moved the
 * onOpen callback assignment into useInsertionEffect to fix a React warning
 * about updating a ref during render.
 *
 * useInsertionEffect — runs before the browser paints, used here so the ref
 *                      always holds the latest callback without triggering a re-render.
 * pickMode — a prop that tells the map to show the draggable pin instead of
 *            just the report markers.
 */

"use client";

import { useEffect, useInsertionEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { groupByHall, type Hall } from "@/lib/halls";

//Brian: This is where the map opens on st johns queens
const stjohnsspot: [number, number] = [-73.7948, 40.7219];

export type MapReport = {
  id: string;
  title: string;
  place: string;
  status: string;
  pin: string;
  iconFile: string;
  lat?: number;
  lng?: number;
};

function pinButton(report: MapReport, count: number, chosen: boolean) {
  const button = document.createElement("button");
  button.type = "button";
  button.style.position = "relative";
  button.style.width = "36px";
  button.style.height = "36px";
  button.style.borderRadius = "999px";
  button.style.border = chosen ? "2px solid #c92338" : "2px solid white";
  button.style.background = "#fff";
  button.style.boxShadow = "0 2px 8px rgba(23,40,35,0.25)";
  button.style.cursor = "pointer";
  button.style.padding = "0";
  const icon = document.createElement("img");
  icon.src = report.iconFile;
  icon.alt = "";
  icon.width = 18;
  icon.height = 18;
  icon.style.margin = "7px auto 0";
  icon.style.display = "block";
  button.appendChild(icon);
  if (count > 1) {
    const badge = document.createElement("span");
    badge.textContent = String(count);
    badge.style.position = "absolute";
    badge.style.top = "-6px";
    badge.style.right = "-6px";
    badge.style.minWidth = "18px";
    badge.style.height = "18px";
    badge.style.borderRadius = "999px";
    badge.style.background = "#c92338";
    badge.style.color = "white";
    badge.style.fontSize = "11px";
    badge.style.fontWeight = "700";
    badge.style.lineHeight = "18px";
    badge.style.textAlign = "center";
    button.appendChild(badge);
  }
  const label = count > 1 ? count + " reports at " + report.place : report.title + " at " + report.place;
  button.setAttribute("aria-label", label);
  return button;
}

function popupNode(reports: MapReport[], selectedId: string | null, onOpen: (id: string) => void) {
  const box = document.createElement("div");
  box.style.fontFamily = "Inter, sans-serif";
  box.style.maxHeight = "220px";
  box.style.overflowY = "auto";
  for (const report of reports) {
    const row = document.createElement("button");
    row.type = "button";
    row.style.display = "block";
    row.style.width = "100%";
    row.style.textAlign = "left";
    row.style.border = "0";
    row.style.background = report.id === selectedId ? "#fff0f2" : "transparent";
    row.style.borderRadius = "8px";
    row.style.padding = "6px 4px";
    row.style.cursor = "pointer";
    const title = document.createElement("div");
    title.textContent = report.title;
    title.style.fontSize = "13px";
    title.style.fontWeight = "600";
    title.style.color = "#172823";
    const meta = document.createElement("div");
    meta.textContent = report.place + " · " + report.status;
    meta.style.fontSize = "11px";
    meta.style.color = report.pin;
    meta.style.marginTop = "2px";
    row.appendChild(title);
    row.appendChild(meta);
    row.addEventListener("click", function () {
      onOpen(report.id);
    });
    box.appendChild(row);
  }
  return box;
}

function pickMarkerEl() {
  const el = document.createElement("div");
  el.style.width = "24px";
  el.style.height = "24px";
  el.style.borderRadius = "999px";
  el.style.background = "#2868c6";
  el.style.border = "3px solid white";
  el.style.boxShadow = "0 2px 8px rgba(0,0,0,0.3)";
  el.style.cursor = "grab";
  return el;
}

export default function Mapboxspot(props: {
  reports: MapReport[];
  selectedId: string | null;
  onOpen: (id: string) => void;
  pickMode?: boolean;
  pickLngLat?: [number, number];
  onPickLocation?: (lng: number, lat: number) => void;
}) {
  const mapdiv = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const onOpenRef = useRef(props.onOpen);
  const onPickLocationRef = useRef(props.onPickLocation);
  const [ready, setReady] = useState(false);
  const mytoken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  useInsertionEffect(function () {
    onOpenRef.current = props.onOpen;
    onPickLocationRef.current = props.onPickLocation;
  });

  useEffect(function () {
    if (!mapdiv.current || !mytoken || mapRef.current) return;

    //Brian: I added the mapbox map, tilted with 3d buildings
    const campusmap = new mapboxgl.Map({
      container: mapdiv.current,
      accessToken: mytoken,
      style: "mapbox://styles/mapbox/standard",
      center: stjohnsspot,
      zoom: 16.2,
      pitch: 62,
      bearing: -18,
      projection: "globe",
      antialias: true,
      config: {
        basemap: {
          lightPreset: "day",
          show3dObjects: true,
          show3dBuildings: true,
          show3dTrees: true,
        },
      },
    });
    mapRef.current = campusmap;
    campusmap.on("load", function () {
      setReady(true);
    });

    //Brian: I remove the map when you leave the page
    return function () {
      campusmap.remove();
      mapRef.current = null;
    };
  }, [mytoken]);

  // Report markers effect — precise reports at custom coords, rest grouped by hall
  useEffect(function () {
    const campusmap = mapRef.current;
    if (!campusmap || !ready) return;

    const markers: mapboxgl.Marker[] = [];

    // Reports with custom coordinates — one standalone marker each
    const preciseReports = props.reports.filter(function (r) {
      return r.lat !== undefined && r.lng !== undefined;
    });
    for (const report of preciseReports) {
      const chosen = report.id === props.selectedId;
      const altitude = 0;
      const popup = new mapboxgl.Popup({
        offset: 20,
        maxWidth: "240px",
        closeButton: true,
        altitude,
      }).setDOMContent(popupNode([report], props.selectedId, function (id) {
        onOpenRef.current(id);
      }));
      const marker = new mapboxgl.Marker({
        element: pinButton(report, 1, chosen),
        anchor: "center",
        altitude,
      })
        .setLngLat([report.lng!, report.lat!])
        .setPopup(popup)
        .addTo(campusmap);
      if (chosen) {
        marker.togglePopup();
        campusmap.flyTo({
          center: [report.lng!, report.lat!],
          zoom: 17.2,
          pitch: 62,
          bearing: -18,
        });
      }
      markers.push(marker);
    }

    // Reports without custom coordinates — grouped by hall
    const hallReports = props.reports.filter(function (r) {
      return r.lat === undefined;
    });
    const groups = groupByHall(hallReports);
    let chosenHall: Hall | null = null;

    for (const group of groups) {
      const chosen = group.reports.find(function (report) {
        return report.id === props.selectedId;
      });
      const shown = chosen || group.reports[0];
      if (chosen) chosenHall = group.hall;
      const altitude = group.hall.height / 2;
      const popup = new mapboxgl.Popup({
        offset: 20,
        maxWidth: "240px",
        closeButton: true,
        altitude,
      }).setDOMContent(popupNode(group.reports, props.selectedId, function (id) {
        onOpenRef.current(id);
      }));
      const marker = new mapboxgl.Marker({
        element: pinButton(shown, group.reports.length, Boolean(chosen)),
        anchor: "center",
        altitude,
      })
        .setLngLat([group.hall.lng, group.hall.lat])
        .setPopup(popup)
        .addTo(campusmap);
      if (chosen) marker.togglePopup();
      markers.push(marker);
    }

    if (chosenHall) {
      campusmap.flyTo({
        center: [chosenHall.lng, chosenHall.lat],
        zoom: 17.2,
        pitch: 62,
        bearing: -18,
      });
    }

    return function () {
      for (const marker of markers) marker.remove();
    };
  }, [props.reports, props.selectedId, ready]);

  // Draggable pick-marker effect
  useEffect(function () {
    const campusmap = mapRef.current;
    if (!campusmap || !ready || !props.pickMode || !props.pickLngLat) return;

    const pickMarker = new mapboxgl.Marker({
      element: pickMarkerEl(),
      draggable: true,
      anchor: "center",
    })
      .setLngLat(props.pickLngLat)
      .addTo(campusmap);

    campusmap.flyTo({
      center: props.pickLngLat,
      zoom: 18,
      pitch: 45,
      bearing: -18,
    });

    pickMarker.on("dragend", function () {
      const ll = pickMarker.getLngLat();
      onPickLocationRef.current?.(ll.lng, ll.lat);
    });

    return function () {
      pickMarker.remove();
    };
  }, [props.pickMode, props.pickLngLat, ready]);

  //Brian: This is for if case where if theres no mapbox token, show this instead of the map
  if (!mytoken) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-[13px] text-[#65736d]">add your mapbox token in .env.local</p>
      </div>
    );
  }

  return <div ref={mapdiv} className="h-full w-full" />;
}
