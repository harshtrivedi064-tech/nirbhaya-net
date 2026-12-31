"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  MapPin,
  ShieldCheck,
  AlertTriangle,
  Plus,
  X,
  Navigation,
  Sun,
  Users,
  BookmarkCheck,
  Info,
  Train,
  Shield,
  Cross,
  Sparkles,
  PhoneCall,
  Layers,
  LocateFixed,
  Share2,
} from "lucide-react";
import type {
  CityId,
  IncidentCategory,
  PhysicalIncident,
  RouteComparison,
  SafetyCheckpoint,
} from "@/lib/types";
import { CITIES, CITY_AREAS, ROUTE_PRESETS } from "@/lib/safety-data";
import { AnimatedGauge, SPRING_TACTILE } from "@/components/ui/MotionPrimitives";
import { LiveSafetyMap } from "@/components/LiveSafetyMap";

const CITY_LIST: CityId[] = ["kanpur", "lucknow", "mumbai"];

export default function PhysicalSafetyPage() {
  const [city, setCity] = useState<CityId>("kanpur");
  const [tileTheme, setTileTheme] = useState<"dark" | "bright">("dark");
  const [incidents, setIncidents] = useState<PhysicalIncident[]>([]);
  const [checkpoints, setCheckpoints] = useState<SafetyCheckpoint[]>([]);
  const [comparison, setComparison] = useState<RouteComparison | null>(null);
  const [selectedScenario, setSelectedScenario] = useState<string>(ROUTE_PRESETS[0].id);
  const [activeLayer, setActiveLayer] = useState<"both" | "safer" | "fastest">("both");
  const [selectedIncident, setSelectedIncident] = useState<PhysicalIncident | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [routeSavedNotice, setRouteSavedNotice] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Incident form state
  const [formTitle, setFormTitle] = useState("");
  const [formCategory, setFormCategory] = useState<IncidentCategory>("Poor Lighting");
  const [formSeverity, setFormSeverity] = useState(7);
  const [formArea, setFormArea] = useState(CITY_AREAS.kanpur[0].name);
  const [formCoords, setFormCoords] = useState({
    lat: CITY_AREAS.kanpur[0].lat,
    lng: CITY_AREAS.kanpur[0].lng,
  });
  const [formLighting, setFormLighting] = useState<"Well-Lit" | "Dim" | "Dark">("Dark");
  const [formCrowd, setFormCrowd] = useState<"High" | "Moderate" | "Low">("Low");
  const [formDesc, setFormDesc] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const loadCityData = useCallback(async (targetCity: CityId, scenarioId?: string) => {
    setLoading(true);
    try {
      const presetForCity =
        ROUTE_PRESETS.find((p) => p.city === targetCity && p.id === scenarioId) ||
        ROUTE_PRESETS.find((p) => p.city === targetCity) ||
        ROUTE_PRESETS[0];

      const [incRes, routeRes] = await Promise.all([
        fetch(`/api/incidents?city=${encodeURIComponent(targetCity)}`),
        fetch(
          `/api/routes?city=${encodeURIComponent(targetCity)}&scenarioId=${encodeURIComponent(
            presetForCity.id
          )}`
        ),
      ]);
      const incJson = await incRes.json();
      const routeJson = await routeRes.json();
      const list = (incJson.incidents || []) as PhysicalIncident[];
      setIncidents(list);
      setCheckpoints(incJson.checkpoints || []);
      setComparison(routeJson.comparison || null);
      setSelectedScenario(presetForCity.id);
      setSelectedIncident(list[0] || null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const presetForCity = ROUTE_PRESETS[0];
        const [incRes, routeRes] = await Promise.all([
          fetch("/api/incidents?city=kanpur"),
          fetch(`/api/routes?city=kanpur&scenarioId=${encodeURIComponent(presetForCity.id)}`),
        ]);
        if (!active) return;
        const incJson = await incRes.json();
        const routeJson = await routeRes.json();
        const list = (incJson.incidents || []) as PhysicalIncident[];
        setIncidents(list);
        setCheckpoints(incJson.checkpoints || []);
        setComparison(routeJson.comparison || null);
        setSelectedScenario(presetForCity.id);
        setSelectedIncident(list[0] || null);
      } finally {
        if (active) setLoading(false);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  const handleCitySwitch = async (nextCity: CityId) => {
    setCity(nextCity);
    const defaultArea = CITY_AREAS[nextCity][0];
    setFormArea(defaultArea.name);
    setFormCoords({ lat: defaultArea.lat, lng: defaultArea.lng });
    setSubmitSuccess(null);
    await loadCityData(nextCity);
  };

  const handleScenarioChange = async (scenarioId: string) => {
    setSelectedScenario(scenarioId);
    const res = await fetch(
      `/api/routes?city=${encodeURIComponent(city)}&scenarioId=${encodeURIComponent(scenarioId)}`
    );
    const json = await res.json();
    setComparison(json.comparison || null);
  };

  const handleMapClick = (coords: { lat: number; lng: number }) => {
    setFormCoords(coords);
    if (!drawerOpen) setDrawerOpen(true);
  };

  const handleSubmitIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formDesc.trim()) return;
    setSubmitting(true);
    setSubmitSuccess(null);
    try {
      const res = await fetch("/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city,
          title: formTitle,
          category: formCategory,
          severity: formSeverity,
          area: formArea,
          lat: formCoords.lat,
          lng: formCoords.lng,
          lightingLevel: formLighting,
          crowdDensity: formCrowd,
          description: formDesc,
        }),
      });
      const json = await res.json();
      if (res.ok && json.incident) {
        setFormTitle("");
        setFormDesc("");
        setSubmitSuccess(
          `Pinned to ${CITIES[city].name} live map & recalculated corridor safety scores.`
        );
        await loadCityData(city, selectedScenario);
        setSelectedIncident(json.incident);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveRoute = async () => {
    if (!comparison) return;
    const res = await fetch("/api/routes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        origin: comparison.origin,
        destination: comparison.destination,
        safetyScore: comparison.safer.safetyScore,
        durationMin: comparison.safer.durationMin,
      }),
    });
    if (res.ok) {
      setRouteSavedNotice("Safer corridor saved to your Personal Dashboard.");
      setTimeout(() => setRouteSavedNotice(null), 3500);
    }
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setGpsStatus("Geolocation is not supported in this browser.");
      return;
    }
    setGpsStatus("Detecting GPS coordinates...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        };
        setUserLocation(coords);
        setFormCoords(coords);
        setGpsStatus(`Live GPS pinned: ${coords.lat}, ${coords.lng}`);
        setTimeout(() => setGpsStatus(null), 4000);
      },
      () => {
        setGpsStatus("Location permission denied or unavailable.");
        setTimeout(() => setGpsStatus(null), 3500);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSharePreAlert = async () => {
    if (!comparison) return;
    const locLine = userLocation
      ? `My Live GPS: https://maps.google.com/?q=${userLocation.lat},${userLocation.lng}`
      : `City: ${CITIES[city].name}`;
    const text = `[NirbhayaNet Pre-Alert]\nTaking Safer Corridor: ${comparison.origin} -> ${comparison.destination} (Safety Score: ${comparison.safer.safetyScore}/100, ETA ${comparison.safer.durationMin} min).\n${locLine}\nCheck in with me if I don't confirm arrival.`;

    if (navigator.share) {
      try {
        await navigator.share({ title: "NirbhayaNet Commute Pre-Alert", text });
        return;
      } catch {
        // Fallback to WhatsApp URL
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const cityInfo = CITIES[city];
  const cityPresets = ROUTE_PRESETS.filter((p) => p.city === city);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Banner */}
      <div className="rounded-2xl border border-[#F0C276]/45 bg-[#8F1434]/30 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#FFFFC8]/95">
          <Info className="w-4 h-4 text-[#F0C276] shrink-0" />
          <span>
            <strong className="text-[#F0C276]">Live Multi-City Safety Map</strong> — Interactive
            street map for <strong>Kanpur</strong>, <strong>Lucknow</strong> &amp;{" "}
            <strong>Mumbai</strong> combining simulated baselines with live session hazard pins.
          </span>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="btn-gold px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Pin Safety Report</span>
        </button>
      </div>

      {/* City Switcher & Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2">
          <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F0C276]">
            Pillar 01 • Live City Safety Intelligence
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#FFFFC8]">
            {cityInfo.name} Safe-Haven &amp; Corridor Map
          </h1>
          <p className="text-xs sm:text-sm text-[#FFFFC8]/80">{cityInfo.tagline}</p>
        </div>

        {/* Kanpur / Lucknow / Mumbai Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {CITY_LIST.map((cid) => {
            const active = city === cid;
            return (
              <button
                key={cid}
                type="button"
                onClick={() => handleCitySwitch(cid)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
                  active
                    ? "bg-gradient-to-r from-[#F5CB7F] to-[#FFFFC8] text-[#120509] border-[#FFFFC8] shadow-[0_0_24px_rgba(240,194,118,0.4)]"
                    : "glass-regal text-[#FFFFC8]/85 hover:border-[#F0C276]"
                }`}
              >
                {CITIES[cid].name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Route Presets & Helpline Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 glass-regal rounded-2xl p-3.5">
        <div className="flex flex-wrap gap-2">
          {cityPresets.map((preset) => {
            const active = selectedScenario === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleScenarioChange(preset.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border ${
                  active
                    ? "bg-[#8F1434] text-[#FFFFC8] border-[#F0C276]"
                    : "bg-[#120509]/70 text-[#FFFFC8]/75 border-[#F0C276]/25 hover:border-[#F0C276]/60"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-mono-tech text-[#F0C276]">
          <PhoneCall className="w-3.5 h-3.5" />
          <span>{cityInfo.emergencyDesk}</span>
        </div>
      </div>

      {/* Main Split: Live Leaflet Map + Route & Location Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 glass-regal rounded-3xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-mono-tech text-[#F0C276]">
              <Navigation className="w-4 h-4" />
              <span>
                {comparison
                  ? `${comparison.origin} → ${comparison.destination}`
                  : "Loading live corridor..."}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleLocateMe}
                className="px-3 py-1.5 rounded-xl bg-[#8F1434]/75 border border-[#F0C276]/55 text-[11px] font-mono-tech text-[#FFFFC8] inline-flex items-center gap-1.5 hover:bg-[#8F1434]"
              >
                <LocateFixed className="w-3.5 h-3.5 text-[#F0C276]" />
                <span>USE MY GPS</span>
              </button>

              {/* Map Tile Theme Toggle */}
              <button
                type="button"
                onClick={() => setTileTheme((t) => (t === "dark" ? "bright" : "dark"))}
                className="px-3 py-1.5 rounded-xl bg-[#120509] border border-[#F0C276]/40 text-[11px] font-mono-tech text-[#FFFFC8] inline-flex items-center gap-1.5"
              >
                <Layers className="w-3.5 h-3.5 text-[#F0C276]" />
                <span>{tileTheme === "dark" ? "MAP: DARK" : "MAP: BRIGHT"}</span>
              </button>

              <div className="flex items-center gap-1 bg-[#120509] p-1 rounded-xl border border-[#F0C276]/30">
                {(["both", "safer", "fastest"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setActiveLayer(mode)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-tech uppercase transition-colors ${
                      activeLayer === mode
                        ? "bg-[#8F1434] text-[#FFFFC8] border border-[#F0C276]/55"
                        : "text-[#FFFFC8]/65 hover:text-[#FFFFC8]"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {gpsStatus && (
            <p className="text-xs font-mono-tech text-[#F0C276] px-1">{gpsStatus}</p>
          )}

          <LiveSafetyMap
            city={city}
            tileTheme={tileTheme}
            incidents={incidents}
            checkpoints={checkpoints}
            comparison={comparison}
            activeLayer={activeLayer}
            selectedIncidentId={selectedIncident?.id || null}
            draftCoords={drawerOpen ? formCoords : null}
            userLocation={userLocation}
            onSelectIncident={(inc) => setSelectedIncident(inc)}
            onMapClick={handleMapClick}
          />

          {/* Map Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono-tech px-1">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-[#FFFFC8]">
                <span className="w-5 h-1 rounded bg-[#FFFFC8] inline-block" />
                NirbhayaNet Safer Route
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-300">
                <span className="w-5 h-1 border-t-2 border-dashed border-rose-400 inline-block" />
                Fastest (Higher Risk)
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#F0C276]">
                <span className="w-3 h-3 rounded-full bg-[#14060B] border-2 border-[#FFFFC8] inline-block" />
                24x7 Safe-Haven Hub
              </span>
            </div>
            <span className="text-[#FFFFC8]/70">
              Click any pin for details • Click map to drop new hazard pin
            </span>
          </div>

          {/* Rich Selected Incident Details Card */}
          {selectedIncident && (
            <div className="rounded-2xl border border-[#F0C276]/45 bg-[#1B080F]/90 p-4 sm:p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-[#8F1434] text-[#FFFFC8] font-mono-tech text-[11px] font-bold">
                    SEVERITY {selectedIncident.severity}/10
                  </span>
                  <span className="font-mono-tech text-xs text-[#F0C276]">
                    {selectedIncident.category} • {selectedIncident.area}
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#FFFFC8]/65">
                    ({selectedIncident.lat.toFixed(4)}, {selectedIncident.lng.toFixed(4)})
                  </span>
                </div>
                <span className="font-mono-tech text-[11px] text-[#FFFFC8]/75">
                  {selectedIncident.verifiedCount} Community Verifications
                </span>
              </div>

              <h3 className="font-display font-bold text-base sm:text-lg text-[#FFFFC8]">
                {selectedIncident.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#FFFFC8]/85 leading-relaxed">
                {selectedIncident.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                <div className="p-2.5 rounded-xl bg-[#120509]/85 border border-[#F0C276]/25 flex items-center gap-2">
                  <Sun className="w-4 h-4 text-[#F0C276] shrink-0" />
                  <span>
                    Lighting: <strong className="text-[#FFFFC8]">{selectedIncident.lightingLevel}</strong>
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#120509]/85 border border-[#F0C276]/25 flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#F0C276] shrink-0" />
                  <span>
                    Crowd: <strong className="text-[#FFFFC8]">{selectedIncident.crowdDensity}</strong>
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#120509]/85 border border-[#F0C276]/25 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#FFFFC8] shrink-0" />
                  <span className="truncate">{selectedIncident.nearestSafeHaven}</span>
                </div>
              </div>

              <p className="text-xs text-[#F0C276] bg-[#120509]/70 px-3 py-2 rounded-xl border border-[#F0C276]/30">
                <strong>Preventive Guidance:</strong> {selectedIncident.safetyTip}
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Route Comparison, Turn-by-Turn & City Checkpoints */}
        <div className="lg:col-span-4 space-y-5">
          {loading || !comparison ? (
            <div className="glass-regal rounded-3xl p-8 text-center text-sm text-[#FFFFC8]/75">
              Loading {cityInfo.name} corridors...
            </div>
          ) : (
            <>
              {/* Safer Route Card */}
              <div className="glass-mahogany rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[#FFFFC8]">
                    <ShieldCheck className="w-4 h-4 text-[#F0C276]" />
                    RECOMMENDED CORRIDOR
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFFFC8] text-[#120509] font-mono-tech text-[11px] font-bold">
                    +{Math.max(2, comparison.safer.durationMin - comparison.fastest.durationMin)} MIN SAFER
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <AnimatedGauge
                    value={comparison.safer.safetyScore}
                    label="Safety Index"
                    tone="safe"
                    size={126}
                  />
                  <div className="space-y-2 text-xs flex-1">
                    <div className="flex justify-between">
                      <span className="text-[#FFFFC8]/70">Duration</span>
                      <span className="font-mono-tech font-bold text-[#FFFFC8]">
                        {comparison.safer.durationMin} min ({comparison.safer.distanceKm} km)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#FFFFC8]/70">Lighting</span>
                      <span className="font-mono-tech font-bold text-[#F0C276]">
                        {comparison.safer.lightingScore}% Lit
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#FFFFC8]/70">Crowd Presence</span>
                      <span className="font-mono-tech font-bold text-[#FFFFC8]">
                        {comparison.safer.crowdScore}% Active
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#FFFFC8]/70">Safe-Havens</span>
                      <span className="font-mono-tech font-bold text-[#FFFFC8]">
                        {comparison.safer.checkpointCount} Hubs
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#F0C276]">
                    Safer Corridor Steps
                  </p>
                  <ul className="space-y-1 text-xs text-[#FFFFC8]/85 list-disc pl-4">
                    {comparison.safer.turnByTurn.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleSaveRoute}
                    className="btn-gold py-2.5 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <BookmarkCheck className="w-4 h-4" />
                    <span>Save Corridor</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSharePreAlert}
                    className="btn-crimson-glass py-2.5 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-4 h-4 text-[#F0C276]" />
                    <span>Share Pre-Alert</span>
                  </button>
                </div>
                {routeSavedNotice && (
                  <p className="text-[11px] font-mono-tech text-[#FFFFC8] text-center">
                    {routeSavedNotice}
                  </p>
                )}
              </div>

              {/* Fastest Route Comparison Card */}
              <div className="glass-regal rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-rose-300">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    FASTEST ROUTE (RISKIER)
                  </span>
                  <span className="font-mono-tech text-xs font-bold text-rose-300">
                    SCORE {comparison.fastest.safetyScore}/100
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center font-mono-tech text-[11px]">
                  <div className="p-2.5 rounded-xl bg-[#120509]/85 border border-[#F0C276]/25">
                    <p className="text-[#FFFFC8]/60 text-[10px]">ETA</p>
                    <p className="text-[#FFFFC8] font-bold mt-0.5">
                      {comparison.fastest.durationMin}m
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#120509]/85 border border-[#F0C276]/25">
                    <p className="text-[#FFFFC8]/60 text-[10px]">LIGHTING</p>
                    <p className="text-rose-300 font-bold mt-0.5">
                      {comparison.fastest.lightingScore}%
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#120509]/85 border border-[#F0C276]/25">
                    <p className="text-[#FFFFC8]/60 text-[10px]">INCIDENTS</p>
                    <p className="text-rose-300 font-bold mt-0.5">
                      {comparison.fastest.nearbyIncidents} Near
                    </p>
                  </div>
                </div>

                <ul className="space-y-1.5">
                  {comparison.fastest.riskAlerts.map((alert, idx) => (
                    <li
                      key={idx}
                      className="text-xs text-[#FFFFC8]/85 flex items-start gap-2 bg-[#8F1434]/30 px-3 py-2 rounded-lg border border-rose-400/35"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-300 shrink-0 mt-0.5" />
                      <span>{alert}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* City Safe-Haven Checkpoints List */}
              <div className="glass-regal rounded-2xl p-4 space-y-2.5">
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#F0C276]">
                  {cityInfo.name} Safe-Haven Hubs ({checkpoints.length})
                </p>
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {checkpoints.map((chk) => {
                    const Icon =
                      chk.type === "metro"
                        ? Train
                        : chk.type === "hospital"
                        ? Cross
                        : chk.type === "police"
                        ? Shield
                        : Sparkles;
                    return (
                      <div
                        key={chk.id}
                        className="p-2.5 rounded-xl bg-[#120509]/80 border border-[#F0C276]/25 space-y-0.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-2 font-semibold text-[#FFFFC8]">
                            <Icon className="w-3.5 h-3.5 text-[#F0C276] shrink-0" />
                            <span>{chk.name}</span>
                          </span>
                        </div>
                        <p className="font-mono-tech text-[10px] text-[#FFFFC8]/65 pl-5">
                          {chk.status} • {chk.helpline || "112"}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Incident Reporting Slide-Over Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex justify-end"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={SPRING_TACTILE}
              className="w-full max-w-md bg-[#18070D] border-l border-[#F0C276]/45 h-full overflow-y-auto p-6 space-y-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#F0C276]">
                    {cityInfo.name} Live Mesh
                  </span>
                  <h2 className="font-display text-xl font-bold text-[#FFFFC8]">
                    Report Physical Safety Hazard
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 rounded-xl border border-[#F0C276]/40 text-[#FFFFC8]/80 hover:text-[#FFFFC8]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitIncident} className="space-y-4">
                <div className="rounded-xl bg-[#120509] border border-[#F0C276]/35 p-3 flex items-center justify-between text-xs font-mono-tech">
                  <span className="inline-flex items-center gap-1.5 text-[#F0C276]">
                    <MapPin className="w-3.5 h-3.5" />
                    Pinned Lat / Lng
                  </span>
                  <span className="text-[#FFFFC8]">
                    {formCoords.lat.toFixed(4)}, {formCoords.lng.toFixed(4)}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-mono-tech text-[#F0C276] mb-1.5">
                    {cityInfo.name.toUpperCase()} CORRIDOR / LANDMARK
                  </label>
                  <select
                    value={formArea}
                    onChange={(e) => {
                      const areaName = e.target.value;
                      setFormArea(areaName);
                      const found = CITY_AREAS[city].find((a) => a.name === areaName);
                      if (found) setFormCoords({ lat: found.lat, lng: found.lng });
                    }}
                    className="w-full rounded-xl bg-[#120509] border border-[#F0C276]/45 px-3 py-2.5 text-sm text-[#FFFFC8] focus:outline-none focus:border-[#FFFFC8]"
                  >
                    {CITY_AREAS[city].map((area) => (
                      <option key={area.name} value={area.name}>
                        {area.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono-tech text-[#F0C276] mb-1.5">
                    HAZARD TITLE
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={`e.g., Dark stretch near ${formArea}`}
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full rounded-xl bg-[#120509] border border-[#F0C276]/45 px-3 py-2.5 text-sm text-[#FFFFC8] placeholder:text-[#FFFFC8]/40 focus:outline-none focus:border-[#FFFFC8]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-mono-tech text-[#F0C276] mb-1.5">
                      CATEGORY
                    </label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as IncidentCategory)}
                      className="w-full rounded-xl bg-[#120509] border border-[#F0C276]/45 px-3 py-2.5 text-xs text-[#FFFFC8]"
                    >
                      <option>Poor Lighting</option>
                      <option>Harassment Report</option>
                      <option>Isolated Stretch</option>
                      <option>Suspicious Loitering</option>
                      <option>Unsafe Transit Exit</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-mono-tech text-[#F0C276] mb-1.5">
                      SEVERITY ({formSeverity}/10)
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={formSeverity}
                      onChange={(e) => setFormSeverity(Number(e.target.value))}
                      className="w-full accent-[#F0C276] mt-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-mono-tech text-[#F0C276] mb-1.5">
                      LIGHTING
                    </label>
                    <select
                      value={formLighting}
                      onChange={(e) =>
                        setFormLighting(e.target.value as "Well-Lit" | "Dim" | "Dark")
                      }
                      className="w-full rounded-xl bg-[#120509] border border-[#F0C276]/45 px-3 py-2.5 text-xs text-[#FFFFC8]"
                    >
                      <option>Dark</option>
                      <option>Dim</option>
                      <option>Well-Lit</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-mono-tech text-[#F0C276] mb-1.5">
                      CROWD DENSITY
                    </label>
                    <select
                      value={formCrowd}
                      onChange={(e) =>
                        setFormCrowd(e.target.value as "High" | "Moderate" | "Low")
                      }
                      className="w-full rounded-xl bg-[#120509] border border-[#F0C276]/45 px-3 py-2.5 text-xs text-[#FFFFC8]"
                    >
                      <option>Low</option>
                      <option>Moderate</option>
                      <option>High</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono-tech text-[#F0C276] mb-1.5">
                    CONTEXTUAL DESCRIPTION
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describe visibility, time window, or unsafe behavior observed..."
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    className="w-full rounded-xl bg-[#120509] border border-[#F0C276]/45 px-3 py-2.5 text-sm text-[#FFFFC8] placeholder:text-[#FFFFC8]/40 focus:outline-none focus:border-[#FFFFC8]"
                  />
                </div>

                {submitSuccess && (
                  <div className="p-3 rounded-xl bg-[#F0C276]/20 border border-[#F0C276]/60 text-xs text-[#FFFFC8]">
                    {submitSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full btn-gold py-3 rounded-xl text-sm font-bold disabled:opacity-60"
                >
                  {submitting
                    ? "Pinning to Live Map..."
                    : `Pin to ${cityInfo.name} Map & Recalculate`}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
