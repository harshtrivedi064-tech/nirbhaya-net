"use client";

import { useEffect, useRef } from "react";
import type {
  CityId,
  PhysicalIncident,
  RouteComparison,
  SafetyCheckpoint,
} from "@/lib/types";
import { CITIES } from "@/lib/safety-data";

interface LiveSafetyMapProps {
  city: CityId;
  tileTheme: "dark" | "bright";
  incidents: PhysicalIncident[];
  checkpoints: SafetyCheckpoint[];
  comparison: RouteComparison | null;
  activeLayer: "both" | "safer" | "fastest";
  selectedIncidentId: string | null;
  draftCoords: { lat: number; lng: number } | null;
  userLocation?: { lat: number; lng: number } | null;
  onSelectIncident: (inc: PhysicalIncident) => void;
  onMapClick: (coords: { lat: number; lng: number }) => void;
}

export function LiveSafetyMap({
  city,
  tileTheme,
  incidents,
  checkpoints,
  comparison,
  activeLayer,
  selectedIncidentId,
  draftCoords,
  userLocation,
  onSelectIncident,
  onMapClick,
}: LiveSafetyMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const tileLayerRef = useRef<import("leaflet").TileLayer | null>(null);
  const overlayGroupRef = useRef<import("leaflet").LayerGroup | null>(null);
  const prevCityRef = useRef<CityId | null>(null);
  const onSelectRef = useRef(onSelectIncident);
  const onClickRef = useRef(onMapClick);

  useEffect(() => {
    onSelectRef.current = onSelectIncident;
    onClickRef.current = onMapClick;
  }, [onSelectIncident, onMapClick]);

  // Initialize Leaflet map once
  useEffect(() => {
    let mounted = true;
    let mapInstance: import("leaflet").Map | null = null;

    (async () => {
      const L = (await import("leaflet")).default;
      if (!mounted || !containerRef.current || mapRef.current) return;

      const cfg = CITIES[city];
      mapInstance = L.map(containerRef.current, {
        center: cfg.center,
        zoom: cfg.zoom,
        zoomControl: true,
      });

      const tileUrl = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

      const tl = L.tileLayer(tileUrl, {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(mapInstance);

      const overlays = L.layerGroup().addTo(mapInstance);

      mapInstance.on("click", (ev: import("leaflet").LeafletMouseEvent) => {
        onClickRef.current({
          lat: Number(ev.latlng.lat.toFixed(5)),
          lng: Number(ev.latlng.lng.toFixed(5)),
        });
      });

      mapRef.current = mapInstance;
      tileLayerRef.current = tl;
      overlayGroupRef.current = overlays;
      prevCityRef.current = city;
    })();

    return () => {
      mounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        tileLayerRef.current = null;
        overlayGroupRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch dark/bright tile filter dynamically (uses zero-key OpenStreetMap tiles)
  useEffect(() => {
    if (!containerRef.current) return;
    if (tileTheme === "dark") {
      containerRef.current.classList.add("leaflet-dark-tiles");
    } else {
      containerRef.current.classList.remove("leaflet-dark-tiles");
    }
  }, [tileTheme]);

  // Fly to city when city changes
  useEffect(() => {
    if (!mapRef.current) return;
    if (prevCityRef.current !== city) {
      const cfg = CITIES[city];
      mapRef.current.flyTo(cfg.center, cfg.zoom, { duration: 0.9 });
      prevCityRef.current = city;
    }
  }, [city]);

  // Render routes, heat circles, checkpoints, and incidents
  useEffect(() => {
    let active = true;
    (async () => {
      const L = (await import("leaflet")).default;
      if (!active || !mapRef.current || !overlayGroupRef.current) return;
      const group = overlayGroupRef.current;
      group.clearLayers();

      // 1. Heat circles
      for (const inc of incidents) {
        const high = inc.severity >= 8;
        L.circle([inc.lat, inc.lng], {
          radius: 320 + inc.severity * 42,
          color: high ? "#FF4D6D" : "#F0C276",
          weight: 1,
          opacity: 0.45,
          fillColor: high ? "#8F1434" : "#DCAB6B",
          fillOpacity: 0.25,
        }).addTo(group);
      }

      // 2. Route Polylines
      if (comparison) {
        if (activeLayer === "both" || activeLayer === "fastest") {
          const fastLatLngs = comparison.fastest.waypoints.map(
            (w) => [w.lat, w.lng] as [number, number]
          );
          L.polyline(fastLatLngs, {
            color: "#FF4D6D",
            weight: 4.5,
            opacity: 0.9,
            dashArray: "9 8",
          })
            .bindPopup(
              `<div style="font-size:12px"><strong>Fastest Route</strong><br/>Safety Score: ${comparison.fastest.safetyScore}/100 • ${comparison.fastest.durationMin} min<br/>Nearby Incidents: ${comparison.fastest.nearbyIncidents}</div>`
            )
            .addTo(group);
        }

        if (activeLayer === "both" || activeLayer === "safer") {
          const safeLatLngs = comparison.safer.waypoints.map(
            (w) => [w.lat, w.lng] as [number, number]
          );
          // Outer gold glow + inner cream line
          L.polyline(safeLatLngs, {
            color: "#F0C276",
            weight: 8,
            opacity: 0.42,
          }).addTo(group);

          L.polyline(safeLatLngs, {
            color: "#FFFFC8",
            weight: 4.2,
            opacity: 0.98,
          })
            .bindPopup(
              `<div style="font-size:12px"><strong>NirbhayaNet Safer Route</strong><br/>Safety Score: ${comparison.safer.safetyScore}/100 • ${comparison.safer.durationMin} min<br/>24x7 Safe-Havens: ${comparison.safer.checkpointCount}</div>`
            )
            .addTo(group);
        }
      }

      // 3. Safe-Haven Checkpoints
      for (const chk of checkpoints) {
        const icon = L.divIcon({
          className: "",
          iconSize: [24, 24],
          iconAnchor: [12, 12],
          html: `<div style="width:24px;height:24px;border-radius:999px;background:#14060B;border:2.5px solid #FFFFC8;box-shadow:0 0 14px rgba(255,255,200,0.75);display:flex;align-items:center;justify-content:center;color:#F0C276;font-size:11px;font-weight:700;">★</div>`,
        });

        L.marker([chk.lat, chk.lng], { icon })
          .bindPopup(
            `<div style="font-size:12px;line-height:1.4">
              <strong style="color:#FFFFC8">${chk.name}</strong><br/>
              <span style="color:#F0C276">${chk.area} • ${chk.type.toUpperCase()}</span><br/>
              <span>${chk.status}</span><br/>
              <span style="color:#FFFFC8">Helpline: ${chk.helpline || "112"}</span>
            </div>`
          )
          .addTo(group);
      }

      // 4. Incident Markers
      for (const inc of incidents) {
        const isSelected = inc.id === selectedIncidentId;
        const high = inc.severity >= 8;
        const bg = high ? "#FF4D6D" : "#F0C276";
        const size = isSelected ? 30 : 24;

        const icon = L.divIcon({
          className: "",
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
          html: `<div style="width:${size}px;height:${size}px;border-radius:999px;background:${bg};border:${
            isSelected ? "3px solid #FFFFC8" : "2px solid #120509"
          };box-shadow:0 0 ${isSelected ? "18px" : "10px"} ${bg};display:flex;align-items:center;justify-content:center;color:#120509;font-family:monospace;font-size:11px;font-weight:800;">${
            inc.severity
          }</div>`,
        });

        const marker = L.marker([inc.lat, inc.lng], { icon })
          .bindPopup(
            `<div style="font-size:12px;line-height:1.45;max-width:240px">
              <strong style="color:#FFFFC8">${inc.title}</strong><br/>
              <span style="color:#F0C276">${inc.category} • Severity ${inc.severity}/10</span><br/>
              <span>${inc.description}</span><br/>
              <span style="color:#F0C276">Lighting:</span> ${inc.lightingLevel} | <span style="color:#F0C276">Crowd:</span> ${inc.crowdDensity}<br/>
              <span style="color:#FFFFC8">Safe-Haven: ${inc.nearestSafeHaven}</span>
            </div>`
          )
          .addTo(group);

        marker.on("click", () => {
          onSelectRef.current(inc);
        });
      }

      // 5. Draft pin for reporting drawer
      if (draftCoords) {
        const draftIcon = L.divIcon({
          className: "",
          iconSize: [22, 22],
          iconAnchor: [11, 11],
          html: `<div style="width:22px;height:22px;border-radius:999px;background:#FFFFC8;border:3px solid #8F1434;box-shadow:0 0 16px #FFFFC8;"></div>`,
        });
        L.marker([draftCoords.lat, draftCoords.lng], { icon: draftIcon }).addTo(group);
      }

      // 6. Live User GPS Beacon
      if (userLocation) {
        L.circle([userLocation.lat, userLocation.lng], {
          radius: 260,
          color: "#FFFFC8",
          weight: 1.5,
          fillColor: "#F0C276",
          fillOpacity: 0.2,
        }).addTo(group);

        const gpsIcon = L.divIcon({
          className: "",
          iconSize: [20, 20],
          iconAnchor: [10, 10],
          html: `<div style="width:20px;height:20px;border-radius:999px;background:#38BDF8;border:3px solid #FFFFC8;box-shadow:0 0 16px #38BDF8;"></div>`,
        });
        L.marker([userLocation.lat, userLocation.lng], { icon: gpsIcon })
          .bindPopup(
            `<div style="font-size:12px"><strong>Your Live GPS Location</strong><br/>${userLocation.lat.toFixed(
              5
            )}, ${userLocation.lng.toFixed(5)}</div>`
          )
          .addTo(group);
      }
    })();

    return () => {
      active = false;
    };
  }, [incidents, checkpoints, comparison, activeLayer, selectedIncidentId, draftCoords, userLocation]);

  // Pan smoothly to GPS location when newly captured
  useEffect(() => {
    if (mapRef.current && userLocation) {
      mapRef.current.flyTo([userLocation.lat, userLocation.lng], 14, { duration: 0.9 });
    }
  }, [userLocation]);

  return (
    <div
      ref={containerRef}
      className={`w-full h-[430px] sm:h-[490px] rounded-2xl overflow-hidden border border-[#F0C276]/40 z-0 ${
        tileTheme === "dark" ? "leaflet-dark-tiles" : ""
      }`}
    />
  );
}
