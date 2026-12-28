import type {
  PhysicalIncident,
  RouteComparison,
  RouteVariant,
  SafetyCheckpoint,
} from "./types";

export const SAFETY_CHECKPOINTS: SafetyCheckpoint[] = [
  {
    id: "chk_1",
    name: "Rajiv Chowk Metro Women's Desk",
    type: "metro",
    area: "Rajiv Chowk Metro Hub",
    x: 180,
    y: 220,
    status: "Staffed 24x7 • CCTV Active",
  },
  {
    id: "chk_2",
    name: "Central Avenue Police Booth",
    type: "police",
    area: "Central Avenue",
    x: 410,
    y: 195,
    status: "Patrol Unit Stationed",
  },
  {
    id: "chk_3",
    name: "Lakshmi Plaza 24x7 Pharmacy & Hub",
    type: "hub24x7",
    area: "Lakshmi Market",
    x: 560,
    y: 235,
    status: "Safe-Haven Partner • Well-Lit",
  },
  {
    id: "chk_4",
    name: "Indira Tech Park Gate 1 Security",
    type: "hub24x7",
    area: "Indira Tech Park",
    x: 780,
    y: 190,
    status: "24x7 Guarded Access",
  },
  {
    id: "chk_5",
    name: "Vasant Medical Center ER",
    type: "hospital",
    area: "Vasant Vihar",
    x: 820,
    y: 375,
    status: "24x7 Emergency & Security",
  },
  {
    id: "chk_6",
    name: "North Campus Women's Help Booth",
    type: "police",
    area: "North Campus",
    x: 325,
    y: 105,
    status: "Campus Patrol • Emergency Phone",
  },
  {
    id: "chk_7",
    name: "Civic Promenade Metro Gate B",
    type: "metro",
    area: "Civic Promenade",
    x: 430,
    y: 345,
    status: "High Footfall • Bright LED",
  },
];

export interface RouteScenarioPreset {
  id: string;
  label: string;
  origin: string;
  destination: string;
  subtitle: string;
}

export const ROUTE_PRESETS: RouteScenarioPreset[] = [
  {
    id: "rajiv-to-techpark",
    label: "Late Office Commute",
    origin: "Rajiv Chowk Metro Hub",
    destination: "Indira Tech Park Gate 1",
    subtitle: "21:15 PM • Avoids Sector 18 dark underpass & rear service alley",
  },
  {
    id: "campus-to-vasant",
    label: "Campus to Vasant Medical Hub",
    origin: "North Campus Hostel Road",
    destination: "Vasant Medical Hub 24x7",
    subtitle: "20:30 PM • Routes via Central Avenue Police Booth & Plaza",
  },
  {
    id: "connaught-to-techpark",
    label: "Ring Road to Tech Corridor",
    origin: "Connaught Outer Ring",
    destination: "Indira Tech Park Gate 1",
    subtitle: "22:00 PM • Bypasses isolated canal strip & east bus terminal",
  },
];

export const MAP_AREAS: Array<{ name: string; x: number; y: number }> = [
  { name: "Rajiv Chowk Metro Hub", x: 185, y: 215 },
  { name: "Sector 18 Underpass", x: 345, y: 268 },
  { name: "North Campus Hostel Road", x: 425, y: 120 },
  { name: "Lakshmi Market Lane", x: 490, y: 295 },
  { name: "Central Bus Terminal East", x: 540, y: 410 },
  { name: "Indira Tech Park Gate 3", x: 695, y: 210 },
  { name: "Indira Tech Park Gate 1", x: 785, y: 192 },
  { name: "Vasant Vihar Footbridge", x: 780, y: 445 },
  { name: "Vasant Medical Hub 24x7", x: 820, y: 375 },
  { name: "Connaught Outer Ring", x: 265, y: 445 },
];

interface RouteDefinition {
  id: string;
  origin: string;
  destination: string;
  fastestWaypoints: Array<{ x: number; y: number; name?: string }>;
  saferWaypoints: Array<{ x: number; y: number; name?: string }>;
  fastestBaseDistance: number;
  fastestBaseDuration: number;
  saferBaseDistance: number;
  saferBaseDuration: number;
}

const ROUTE_DEFINITIONS: RouteDefinition[] = [
  {
    id: "rajiv-to-techpark",
    origin: "Rajiv Chowk Metro Hub",
    destination: "Indira Tech Park Gate 1",
    fastestWaypoints: [
      { x: 180, y: 220, name: "Rajiv Chowk Metro Hub" },
      { x: 250, y: 245 },
      { x: 345, y: 268, name: "Sector 18 Underpass" },
      { x: 490, y: 295, name: "Lakshmi Market Lane" },
      { x: 695, y: 210, name: "Tech Park Gate 3 Alley" },
      { x: 785, y: 192, name: "Indira Tech Park Gate 1" },
    ],
    saferWaypoints: [
      { x: 180, y: 220, name: "Rajiv Chowk Metro Hub" },
      { x: 235, y: 170, name: "Main Avenue North" },
      { x: 410, y: 195, name: "Central Police Booth" },
      { x: 560, y: 235, name: "Lakshmi 24x7 Hub" },
      { x: 665, y: 165, name: "Illuminated Boulevard" },
      { x: 785, y: 192, name: "Indira Tech Park Gate 1" },
    ],
    fastestBaseDistance: 4.1,
    fastestBaseDuration: 18,
    saferBaseDistance: 4.7,
    saferBaseDuration: 22,
  },
  {
    id: "campus-to-vasant",
    origin: "North Campus Hostel Road",
    destination: "Vasant Medical Hub 24x7",
    fastestWaypoints: [
      { x: 425, y: 120, name: "North Campus Hostel Road" },
      { x: 490, y: 295, name: "Lakshmi Market Lane" },
      { x: 540, y: 410, name: "Central Bus Terminal East" },
      { x: 780, y: 445, name: "Vasant Footbridge" },
      { x: 820, y: 375, name: "Vasant Medical Hub 24x7" },
    ],
    saferWaypoints: [
      { x: 425, y: 120, name: "North Campus Hostel Road" },
      { x: 325, y: 105, name: "Women's Help Booth" },
      { x: 410, y: 195, name: "Central Police Booth" },
      { x: 560, y: 235, name: "Lakshmi 24x7 Plaza" },
      { x: 780, y: 190, name: "Tech Park Gate 1" },
      { x: 820, y: 375, name: "Vasant Medical Hub 24x7" },
    ],
    fastestBaseDistance: 5.2,
    fastestBaseDuration: 21,
    saferBaseDistance: 6.0,
    saferBaseDuration: 25,
  },
  {
    id: "connaught-to-techpark",
    origin: "Connaught Outer Ring",
    destination: "Indira Tech Park Gate 1",
    fastestWaypoints: [
      { x: 265, y: 445, name: "Connaught Outer Ring" },
      { x: 540, y: 410, name: "Central Bus Terminal East" },
      { x: 695, y: 210, name: "Tech Park Gate 3 Alley" },
      { x: 785, y: 192, name: "Indira Tech Park Gate 1" },
    ],
    saferWaypoints: [
      { x: 265, y: 445, name: "Connaught Outer Ring" },
      { x: 180, y: 220, name: "Rajiv Chowk Metro Hub" },
      { x: 410, y: 195, name: "Central Police Booth" },
      { x: 560, y: 235, name: "Lakshmi 24x7 Hub" },
      { x: 785, y: 192, name: "Indira Tech Park Gate 1" },
    ],
    fastestBaseDistance: 5.6,
    fastestBaseDuration: 20,
    saferBaseDistance: 6.3,
    saferBaseDuration: 26,
  },
];

function pointToSegmentDist(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function minDistanceToPath(
  px: number,
  py: number,
  waypoints: Array<{ x: number; y: number }>
): number {
  let min = Infinity;
  for (let i = 0; i < waypoints.length - 1; i++) {
    const d = pointToSegmentDist(
      px,
      py,
      waypoints[i].x,
      waypoints[i].y,
      waypoints[i + 1].x,
      waypoints[i + 1].y
    );
    if (d < min) min = d;
  }
  return min;
}

function evaluatePath(
  label: string,
  waypoints: Array<{ x: number; y: number; name?: string }>,
  distanceKm: number,
  durationMin: number,
  incidents: PhysicalIncident[],
  isSaferCorridor: boolean
): RouteVariant {
  const nearby = incidents.filter((inc) => minDistanceToPath(inc.x, inc.y, waypoints) <= 68);
  const checkpointsNear = SAFETY_CHECKPOINTS.filter(
    (chk) => minDistanceToPath(chk.x, chk.y, waypoints) <= 55
  );

  const severityPenalty = nearby.reduce((acc, inc) => acc + inc.severity * 3.1, 0);
  const checkpointBonus = checkpointsNear.length * 4;

  const baseScore = isSaferCorridor ? 88 : 66;
  const safetyScore = Math.max(
    18,
    Math.min(97, Math.round(baseScore - severityPenalty + checkpointBonus))
  );
  const lightingScore = isSaferCorridor
    ? Math.max(72, 94 - nearby.filter((i) => i.lightingLevel === "Dark").length * 10)
    : Math.max(24, 62 - nearby.filter((i) => i.lightingLevel === "Dark").length * 12);
  const crowdScore = isSaferCorridor
    ? Math.min(94, 78 + checkpointsNear.length * 4)
    : Math.max(28, 55 - nearby.filter((i) => i.crowdDensity === "Low").length * 9);

  const riskAlerts =
    nearby.length > 0
      ? nearby.slice(0, 4).map(
          (i) => `${i.area}: ${i.category} (Severity ${i.severity}/10, ${i.lightingLevel} lighting)`
        )
      : ["All segments clear of active incident clusters."];

  const summary = isSaferCorridor
    ? `Passes ${checkpointsNear.length} staffed 24x7 safe-haven hubs with ${lightingScore}% LED illumination coverage (+${
        durationMin > 20 ? 4 : 4
      } min trade-off for high visibility).`
    : `Shortest path cuts through ${nearby.length} active incident zone${
        nearby.length === 1 ? "" : "s"
      } with lower after-hours pedestrian density.`;

  return {
    label,
    waypoints,
    distanceKm,
    durationMin,
    safetyScore,
    lightingScore,
    crowdScore,
    checkpointCount: checkpointsNear.length,
    nearbyIncidents: nearby.length,
    riskAlerts,
    summary,
  };
}

export function computeRouteComparison(
  scenarioIdOrOrigin: string,
  destinationArg: string | undefined,
  incidents: PhysicalIncident[]
): RouteComparison {
  const matched =
    ROUTE_DEFINITIONS.find((r) => r.id === scenarioIdOrOrigin) ||
    ROUTE_DEFINITIONS.find(
      (r) =>
        r.origin.toLowerCase() === scenarioIdOrOrigin.toLowerCase() &&
        (!destinationArg || r.destination.toLowerCase() === destinationArg.toLowerCase())
    ) ||
    ROUTE_DEFINITIONS[0];

  const fastest = evaluatePath(
    "Fastest Route",
    matched.fastestWaypoints,
    matched.fastestBaseDistance,
    matched.fastestBaseDuration,
    incidents,
    false
  );
  const safer = evaluatePath(
    "NirbhayaNet Safer Route",
    matched.saferWaypoints,
    matched.saferBaseDistance,
    matched.saferBaseDuration,
    incidents,
    true
  );

  return {
    origin: matched.origin,
    destination: matched.destination,
    scenarioId: matched.id,
    fastest,
    safer,
  };
}
