"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

//Looks for St Johns data to center the map on
const  stjohnsspot: [number, number] = [-73.7948, 40.7219];

export default function Mapboxspot() {
      const  mapdiv = useRef<HTMLDivElement | null>(null);
  const  mytoken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  useEffect(function () {
    if (!mapdiv.current) {
             return;
                  }

    if (!mytoken) {
          return;
                        }

       //To make the buildings look 3d
    const  campusmap = new mapboxgl.Map({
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

    return function () {
      campusmap.remove();
    };
         }, [mytoken]);

  //If no token, show a note
  if (!mytoken) {
    return (
      <div className="flex  h-full  items-center  justify-center">
        <p className="text-[13px]  text-[#65736d]">add your mapbox token in .env.local</p>
      </div>
    );
  }

  return <div ref={mapdiv} className="h-full  w-full" />;
          }
