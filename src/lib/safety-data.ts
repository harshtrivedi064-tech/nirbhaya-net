import type {
  CityId,
  PhysicalIncident,
  RouteComparison,
  RouteVariant,
  RouteWaypoint,
  SafetyCheckpoint,
} from "./types";

export interface CityConfig {
  id: CityId;
  name: string;
  state: string;
  center: [number, number];
  zoom: number;
  tagline: string;
  emergencyDesk: string;
}

export const CITIES: Record<CityId, CityConfig> = {
  kanpur: {
    id: "kanpur",
    name: "Kanpur",
    state: "Uttar Pradesh",
    center: [26.4725, 80.312],
    zoom: 13,
    tagline: "IIT Campus, Kakadeo, Swaroop Nagar, Civil Lines & Kanpur Central Corridor",
    emergencyDesk: "UP 112 • Women Power Line 1090 • Kanpur Pink Booths",
  },
  lucknow: {
    id: "lucknow",
    name: "Lucknow",
    state: "Uttar Pradesh",
    center: [26.8515, 80.9462],
    zoom: 13,
    tagline: "Charbagh Metro, Hazratganj, 1090 Chauraha, Gomti Nagar & Indira Nagar",
    emergencyDesk: "1090 Women Power Line HQ • UP 112 • Lucknow Metro Desk",
  },
  mumbai: {
    id: "mumbai",
    name: "Mumbai",
    state: "Maharashtra",
    center: [19.055, 72.855],
    zoom: 12,
    tagline: "Dadar TT, Bandra, Kurla, Lower Parel, Andheri Metro & Powai Corridor",
    emergencyDesk: "Mumbai Police 103 Women Helpline • 112 • Railway GRP 1512",
  },
};

export const SAFETY_CHECKPOINTS: SafetyCheckpoint[] = [
  // KANPUR
  {
    id: "chk_knp_1",
    city: "kanpur",
    name: "IIT Kanpur Main Gate Security Hub",
    type: "hub24x7",
    area: "Kalyanpur / IIT Gate",
    lat: 26.5123,
    lng: 80.2329,
    status: "24x7 Guarded Access • CCTV Active",
    helpline: "112 / Campus Quick Response",
  },
  {
    id: "chk_knp_2",
    city: "kanpur",
    name: "Moti Jheel Metro Pink Booth",
    type: "metro",
    area: "Moti Jheel / Swaroop Nagar",
    lat: 26.4754,
    lng: 80.3129,
    status: "Staffed Women's Help Desk • Bright LED",
    helpline: "1090 / Metro Control",
  },
  {
    id: "chk_knp_3",
    city: "kanpur",
    name: "Swaroop Nagar Police Outpost",
    type: "police",
    area: "Swaroop Nagar",
    lat: 26.4812,
    lng: 80.3185,
    status: "Patrol Unit Stationed 24x7",
    helpline: "112 / 1090",
  },
  {
    id: "chk_knp_4",
    city: "kanpur",
    name: "Hallet (LLR) Hospital 24x7 ER",
    type: "hospital",
    area: "Swaroop Nagar West",
    lat: 26.4806,
    lng: 80.3056,
    status: "24x7 Trauma & Guarded Campus",
    helpline: "108 / 112",
  },
  {
    id: "chk_knp_5",
    city: "kanpur",
    name: "Z Square Civil Lines Safe-Haven Plaza",
    type: "hub24x7",
    area: "Civil Lines",
    lat: 26.473,
    lng: 80.3526,
    status: "High Footfall • Guarded Entry Till Late",
    helpline: "112",
  },
  {
    id: "chk_knp_6",
    city: "kanpur",
    name: "Kanpur Central GRP Women's Desk",
    type: "metro",
    area: "Kanpur Central",
    lat: 26.4543,
    lng: 80.351,
    status: "24x7 Railway Police & Women Cell",
    helpline: "1512 / 182",
  },

  // LUCKNOW
  {
    id: "chk_lko_1",
    city: "lucknow",
    name: "Hazratganj Metro & Police Help Hub",
    type: "metro",
    area: "Hazratganj",
    lat: 26.8505,
    lng: 80.9457,
    status: "Staffed 24x7 • High Illumination",
    helpline: "1090 / 112",
  },
  {
    id: "chk_lko_2",
    city: "lucknow",
    name: "1090 Women Power Line Chauraha",
    type: "police",
    area: "Gomti Nagar Entry",
    lat: 26.8565,
    lng: 80.9768,
    status: "Women Power Line HQ • Pink Patrol",
    helpline: "1090",
  },
  {
    id: "chk_lko_3",
    city: "lucknow",
    name: "Charbagh Metro & GRP Help Desk",
    type: "metro",
    area: "Charbagh",
    lat: 26.8317,
    lng: 80.9195,
    status: "24x7 Transit Police Desk",
    helpline: "1512 / 112",
  },
  {
    id: "chk_lko_4",
    city: "lucknow",
    name: "KGMU Trauma Center 24x7 Hub",
    type: "hospital",
    area: "Chowk / Medical College",
    lat: 26.8692,
    lng: 80.9163,
    status: "24x7 Guarded Emergency Wing",
    helpline: "108 / 112",
  },
  {
    id: "chk_lko_5",
    city: "lucknow",
    name: "Bhootnath Metro Safe Corridor",
    type: "metro",
    area: "Indira Nagar",
    lat: 26.8758,
    lng: 80.9862,
    status: "CCTV Active • Commercial Activity",
    helpline: "1090",
  },
  {
    id: "chk_lko_6",
    city: "lucknow",
    name: "Alambagh Bus Terminal Security Post",
    type: "hub24x7",
    area: "Alambagh",
    lat: 26.8141,
    lng: 80.9001,
    status: "24x7 Terminal Patrol & CCTV",
    helpline: "112",
  },

  // MUMBAI
  {
    id: "chk_mum_1",
    city: "mumbai",
    name: "Dadar TT GRP & Nirbhaya Squad Booth",
    type: "police",
    area: "Dadar",
    lat: 19.0178,
    lng: 72.8432,
    status: "Nirbhaya Squad Base • 24x7 Crowded",
    helpline: "103 / 1512",
  },
  {
    id: "chk_mum_2",
    city: "mumbai",
    name: "Bandra West Linking Safe-Haven Zone",
    type: "hub24x7",
    area: "Bandra West",
    lat: 19.0596,
    lng: 72.8355,
    status: "24x7 Commercial Patrol • Well-Lit",
    helpline: "103 / 112",
  },
  {
    id: "chk_mum_3",
    city: "mumbai",
    name: "Lilavati Hospital 24x7 Emergency Gate",
    type: "hospital",
    area: "Bandra Reclamation",
    lat: 19.0509,
    lng: 72.8286,
    status: "24x7 Security & Medical Support",
    helpline: "108 / 103",
  },
  {
    id: "chk_mum_4",
    city: "mumbai",
    name: "Andheri West Metro Safe Hub",
    type: "metro",
    area: "Andheri West",
    lat: 19.1197,
    lng: 72.8464,
    status: "Metro Security + Active Footfall",
    helpline: "103 / 112",
  },
  {
    id: "chk_mum_5",
    city: "mumbai",
    name: "Powai Hiranandani 24x7 Security Plaza",
    type: "hub24x7",
    area: "Powai",
    lat: 19.1176,
    lng: 72.906,
    status: "Guarded Boulevard • Bright LED",
    helpline: "103",
  },
  {
    id: "chk_mum_6",
    city: "mumbai",
    name: "CSMT Heritage Women's Safety Desk",
    type: "metro",
    area: "Fort / CSMT",
    lat: 18.9398,
    lng: 72.8355,
    status: "24x7 Railway Police & CCTV",
    helpline: "1512 / 103",
  },
];

export interface RouteScenarioPreset {
  id: string;
  city: CityId;
  label: string;
  origin: string;
  destination: string;
  subtitle: string;
}

export const ROUTE_PRESETS: RouteScenarioPreset[] = [
  // KANPUR
  {
    id: "knp-iit-central",
    city: "kanpur",
    label: "IIT Kanpur → Kanpur Central",
    origin: "IIT Kanpur Main Gate",
    destination: "Kanpur Central Junction",
    subtitle: "Routes via Moti Jheel Metro & Swaroop Nagar Pink Booth; avoids Rawatpur Crossing",
  },
  {
    id: "knp-kakadeo-zsquare",
    city: "kanpur",
    label: "Kakadeo → Civil Lines",
    origin: "Kakadeo Coaching Hub",
    destination: "Z Square Mall Civil Lines",
    subtitle: "Evening student commute via Swaroop Nagar Outpost instead of Jareeb Chowki",
  },
  // LUCKNOW
  {
    id: "lko-charbagh-gomti",
    city: "lucknow",
    label: "Charbagh → Gomti Nagar 1090",
    origin: "Charbagh Metro Hub",
    destination: "1090 Chauraha Gomti Nagar",
    subtitle: "Follows illuminated Hazratganj Metro spine; avoids Hussainganj feeder lane",
  },
  {
    id: "lko-alambagh-indiranagar",
    city: "lucknow",
    label: "Alambagh → Indira Nagar",
    origin: "Alambagh Terminal",
    destination: "Bhootnath Metro Indira Nagar",
    subtitle: "Stays on Metro-patrolled boulevard; bypasses Aishbagh & Polytechnic underpass",
  },
  // MUMBAI
  {
    id: "mum-dadar-andheri",
    city: "mumbai",
    label: "Dadar TT → Andheri Metro",
    origin: "Dadar TT Hub",
    destination: "Andheri West Metro",
    subtitle: "Uses Bandra West Linking arterial; avoids Sion-Dharavi & Bandra East dark skywalk",
  },
  {
    id: "mum-bandra-powai",
    city: "mumbai",
    label: "Bandra West → Powai Plaza",
    origin: "Bandra West Hub",
    destination: "Powai Hiranandani Plaza",
    subtitle: "Routes via JVLR guarded boulevard; bypasses Kurla exit & MIDC rear service lane",
  },
];

export const CITY_AREAS: Record<CityId, Array<{ name: string; lat: number; lng: number }>> = {
  kanpur: [
    { name: "Rawatpur Crossing", lat: 26.4832, lng: 80.3015 },
    { name: "Kakadeo Coaching Lane", lat: 26.4765, lng: 80.2945 },
    { name: "Swaroop Nagar", lat: 26.4812, lng: 80.3185 },
    { name: "Moti Jheel Metro", lat: 26.4754, lng: 80.3129 },
    { name: "Fazalganj Feeder", lat: 26.4508, lng: 80.3112 },
    { name: "Jareeb Chowki Underpass", lat: 26.459, lng: 80.326 },
    { name: "Civil Lines / Z Square", lat: 26.473, lng: 80.3526 },
    { name: "Kanpur Central", lat: 26.4543, lng: 80.351 },
    { name: "IIT Kanpur Gate", lat: 26.5123, lng: 80.2329 },
  ],
  lucknow: [
    { name: "Charbagh Metro Hub", lat: 26.8317, lng: 80.9195 },
    { name: "Hussainganj Feeder", lat: 26.8398, lng: 80.9315 },
    { name: "Hazratganj Crossing", lat: 26.8505, lng: 80.9457 },
    { name: "Aminabad Rear Alley", lat: 26.8442, lng: 80.9248 },
    { name: "1090 Chauraha Gomti Nagar", lat: 26.8565, lng: 80.9768 },
    { name: "Polytechnic Flyover", lat: 26.8712, lng: 80.9965 },
    { name: "Aishbagh Crossing", lat: 26.8365, lng: 80.9058 },
    { name: "Indira Nagar Bhootnath", lat: 26.8758, lng: 80.9862 },
  ],
  mumbai: [
    { name: "Dadar TT Station", lat: 19.0178, lng: 72.8432 },
    { name: "Lower Parel Compound", lat: 18.9977, lng: 72.8295 },
    { name: "Sion-Dharavi Underpass", lat: 19.0432, lng: 72.8615 },
    { name: "Bandra East Skywalk", lat: 19.058, lng: 72.8495 },
    { name: "Bandra West Linking Rd", lat: 19.0596, lng: 72.8355 },
    { name: "Kurla West FOB Exit", lat: 19.0658, lng: 72.8794 },
    { name: "Andheri East MIDC Lane", lat: 19.1145, lng: 72.8712 },
    { name: "Andheri West Metro", lat: 19.1197, lng: 72.8464 },
    { name: "Powai Hiranandani", lat: 19.1176, lng: 72.906 },
  ],
};

interface RouteDefinition {
  id: string;
  city: CityId;
  origin: string;
  destination: string;
  fastestWaypoints: RouteWaypoint[];
  saferWaypoints: RouteWaypoint[];
  fastestBaseDistance: number;
  fastestBaseDuration: number;
  saferBaseDistance: number;
  saferBaseDuration: number;
  saferTurnByTurn: string[];
  fastestTurnByTurn: string[];
}

const ROUTE_DEFINITIONS: RouteDefinition[] = [
  {
    id: "knp-iit-central",
    city: "kanpur",
    origin: "IIT Kanpur Main Gate",
    destination: "Kanpur Central Junction",
    fastestWaypoints: [
      { lat: 26.5123, lng: 80.2329, name: "IIT Kanpur Gate" },
      { lat: 26.5015, lng: 80.258, name: "Kalyanpur Service Exit" },
      { lat: 26.4832, lng: 80.3015, name: "Rawatpur Crossing" },
      { lat: 26.459, lng: 80.326, name: "Jareeb Chowki Underpass" },
      { lat: 26.4543, lng: 80.351, name: "Kanpur Central" },
    ],
    saferWaypoints: [
      { lat: 26.5123, lng: 80.2329, name: "IIT Kanpur Gate" },
      { lat: 26.494, lng: 80.281, name: "GT Road Metro Corridor" },
      { lat: 26.4806, lng: 80.3056, name: "Hallet 24x7 Hospital" },
      { lat: 26.4754, lng: 80.3129, name: "Moti Jheel Pink Booth" },
      { lat: 26.4812, lng: 80.3185, name: "Swaroop Nagar Outpost" },
      { lat: 26.473, lng: 80.3526, name: "Z Square Civil Lines" },
      { lat: 26.4543, lng: 80.351, name: "Kanpur Central GRP Desk" },
    ],
    fastestBaseDistance: 12.6,
    fastestBaseDuration: 28,
    saferBaseDistance: 14.1,
    saferBaseDuration: 33,
    saferTurnByTurn: [
      "Depart IIT Kanpur Main Gate along illuminated GT Road Metro corridor.",
      "Pass Hallet Hospital 24x7 campus & enter Moti Jheel Metro Pink Booth zone.",
      "Continue via Swaroop Nagar Police Outpost & Mall Road to Civil Lines.",
      "Arrive at Kanpur Central Junction North Gate (24x7 GRP Women's Desk).",
    ],
    fastestTurnByTurn: [
      "Take Kalyanpur outer service lane toward Rawatpur Crossing.",
      "Cross unlit Rawatpur railway level stretch & Jareeb Chowki underpass.",
      "Merge onto Fazalganj approach into Kanpur Central.",
    ],
  },
  {
    id: "knp-kakadeo-zsquare",
    city: "kanpur",
    origin: "Kakadeo Coaching Hub",
    destination: "Z Square Mall Civil Lines",
    fastestWaypoints: [
      { lat: 26.4765, lng: 80.2945, name: "Kakadeo Hub" },
      { lat: 26.469, lng: 80.312, name: "Gumti Narrow Cut" },
      { lat: 26.459, lng: 80.326, name: "Jareeb Chowki" },
      { lat: 26.473, lng: 80.3526, name: "Z Square Mall" },
    ],
    saferWaypoints: [
      { lat: 26.4765, lng: 80.2945, name: "Kakadeo Hub" },
      { lat: 26.4806, lng: 80.3056, name: "Hallet 24x7 Campus" },
      { lat: 26.4754, lng: 80.3129, name: "Moti Jheel Metro" },
      { lat: 26.4812, lng: 80.3185, name: "Swaroop Nagar Police" },
      { lat: 26.473, lng: 80.3526, name: "Z Square Mall" },
    ],
    fastestBaseDistance: 6.4,
    fastestBaseDuration: 17,
    saferBaseDistance: 7.2,
    saferBaseDuration: 20,
    saferTurnByTurn: [
      "Exit Kakadeo toward Hallet Hospital main avenue (avoiding dark inner lanes).",
      "Cross Moti Jheel Metro Plaza & Swaroop Nagar Police Outpost.",
      "Continue along Mall Road to Z Square Guarded Entrance.",
    ],
    fastestTurnByTurn: [
      "Cut through Gumti internal lane toward Jareeb Chowki.",
      "Pass low-visibility underpass segment to Civil Lines.",
    ],
  },
  {
    id: "lko-charbagh-gomti",
    city: "lucknow",
    origin: "Charbagh Metro Hub",
    destination: "1090 Chauraha Gomti Nagar",
    fastestWaypoints: [
      { lat: 26.8317, lng: 80.9195, name: "Charbagh" },
      { lat: 26.8398, lng: 80.9315, name: "Hussainganj Feeder" },
      { lat: 26.8442, lng: 80.955, name: "Canal Road Shortcut" },
      { lat: 26.8565, lng: 80.9768, name: "1090 Chauraha" },
    ],
    saferWaypoints: [
      { lat: 26.8317, lng: 80.9195, name: "Charbagh Metro Desk" },
      { lat: 26.8448, lng: 80.9382, name: "Vidhan Sabha Marg" },
      { lat: 26.8505, lng: 80.9457, name: "Hazratganj Metro Hub" },
      { lat: 26.8548, lng: 80.9615, name: "Sikandar Bagh" },
      { lat: 26.8565, lng: 80.9768, name: "1090 Women Power HQ" },
    ],
    fastestBaseDistance: 7.1,
    fastestBaseDuration: 18,
    saferBaseDistance: 7.9,
    saferBaseDuration: 21,
    saferTurnByTurn: [
      "Board/follow Charbagh Metro Corridor along bright Vidhan Sabha Marg.",
      "Pass Hazratganj Metro & Women Police Booth.",
      "Head straight down Lohia Path to 1090 Women Power Line Chauraha.",
    ],
    fastestTurnByTurn: [
      "Enter Hussainganj unlit feeder turnoff toward Haider Canal.",
      "Take low-footfall canal stretch to Gomti Nagar edge.",
    ],
  },
  {
    id: "lko-alambagh-indiranagar",
    city: "lucknow",
    origin: "Alambagh Terminal",
    destination: "Bhootnath Metro Indira Nagar",
    fastestWaypoints: [
      { lat: 26.8141, lng: 80.9001, name: "Alambagh" },
      { lat: 26.8365, lng: 80.9058, name: "Aishbagh Crossing" },
      { lat: 26.852, lng: 80.955, name: "Riverbank Stretch" },
      { lat: 26.8712, lng: 80.9965, name: "Polytechnic Dark Zone" },
      { lat: 26.8758, lng: 80.9862, name: "Bhootnath Metro" },
    ],
    saferWaypoints: [
      { lat: 26.8141, lng: 80.9001, name: "Alambagh Security" },
      { lat: 26.8317, lng: 80.9195, name: "Charbagh Metro" },
      { lat: 26.8505, lng: 80.9457, name: "Hazratganj Hub" },
      { lat: 26.8565, lng: 80.9768, name: "1090 Chauraha" },
      { lat: 26.8758, lng: 80.9862, name: "Bhootnath Metro" },
    ],
    fastestBaseDistance: 13.4,
    fastestBaseDuration: 29,
    saferBaseDistance: 14.8,
    saferBaseDuration: 33,
    saferTurnByTurn: [
      "Follow Alambagh–Charbagh Metro arterial with continuous LED street lighting.",
      "Pass Hazratganj & 1090 Women Power Line Chauraha patrol post.",
      "Turn north onto Faizabad Road Metro stretch to Bhootnath Station.",
    ],
    fastestTurnByTurn: [
      "Cut across Aishbagh level crossing & isolated riverbank road.",
      "Loop under Polytechnic Flyover dark zone to Indira Nagar.",
    ],
  },
  {
    id: "mum-dadar-andheri",
    city: "mumbai",
    origin: "Dadar TT Hub",
    destination: "Andheri West Metro",
    fastestWaypoints: [
      { lat: 19.0178, lng: 72.8432, name: "Dadar TT" },
      { lat: 19.0432, lng: 72.8615, name: "Sion-Dharavi Underpass" },
      { lat: 19.058, lng: 72.8495, name: "Bandra East Skywalk" },
      { lat: 19.1145, lng: 72.8712, name: "Andheri East MIDC" },
      { lat: 19.1197, lng: 72.8464, name: "Andheri West Metro" },
    ],
    saferWaypoints: [
      { lat: 19.0178, lng: 72.8432, name: "Dadar GRP Desk" },
      { lat: 19.0509, lng: 72.8286, name: "Lilavati 24x7 Hub" },
      { lat: 19.0596, lng: 72.8355, name: "Bandra West Linking Rd" },
      { lat: 19.092, lng: 72.832, name: "Juhu Patrol Strip" },
      { lat: 19.1197, lng: 72.8464, name: "Andheri West Metro" },
    ],
    fastestBaseDistance: 14.5,
    fastestBaseDuration: 32,
    saferBaseDistance: 15.9,
    saferBaseDuration: 36,
    saferTurnByTurn: [
      "Depart Dadar TT Nirbhaya Squad zone via Bandra-Worli Sea Link / Mahim Causeway.",
      "Pass Lilavati Hospital 24x7 gate onto well-lit Bandra Linking Road.",
      "Continue up Juhu Tara Road patrol strip to Andheri West Metro Station.",
    ],
    fastestTurnByTurn: [
      "Route via Sion-Dharavi underpass & Bandra East skywalk corridor.",
      "Cut past Andheri East rear MIDC lane into Andheri.",
    ],
  },
  {
    id: "mum-bandra-powai",
    city: "mumbai",
    origin: "Bandra West Hub",
    destination: "Powai Hiranandani Plaza",
    fastestWaypoints: [
      { lat: 19.0596, lng: 72.8355, name: "Bandra West" },
      { lat: 19.058, lng: 72.8495, name: "Bandra East Skywalk" },
      { lat: 19.0658, lng: 72.8794, name: "Kurla West FOB" },
      { lat: 19.1145, lng: 72.8712, name: "MIDC Rear Lane" },
      { lat: 19.1176, lng: 72.906, name: "Powai Hiranandani" },
    ],
    saferWaypoints: [
      { lat: 19.0596, lng: 72.8355, name: "Bandra West Safe Hub" },
      { lat: 19.086, lng: 72.841, name: "Santacruz WEH" },
      { lat: 19.1197, lng: 72.8464, name: "Andheri Metro Hub" },
      { lat: 19.126, lng: 72.885, name: "JVLR Illuminated Corridor" },
      { lat: 19.1176, lng: 72.906, name: "Powai 24x7 Plaza" },
    ],
    fastestBaseDistance: 12.1,
    fastestBaseDuration: 27,
    saferBaseDistance: 14.2,
    saferBaseDuration: 32,
    saferTurnByTurn: [
      "Travel north along bright Western Express Highway past Santacruz.",
      "Pass Andheri Metro Hub onto patrolled JVLR Boulevard.",
      "Enter Powai Hiranandani 24x7 Security Plaza.",
    ],
    fastestTurnByTurn: [
      "Cross Bandra East Skywalk & Kurla West foot-overbridge bottleneck.",
      "Take MIDC rear service road up to Powai.",
    ],
  },
];

function haversineMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function minDistanceMetersToPath(
  pt: { lat: number; lng: number },
  waypoints: RouteWaypoint[]
): number {
  let min = Infinity;
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    // Sample 8 points along segment for accurate meter distance
    for (let s = 0; s <= 8; s++) {
      const t = s / 8;
      const sample = {
        lat: a.lat + (b.lat - a.lat) * t,
        lng: a.lng + (b.lng - a.lng) * t,
      };
      const d = haversineMeters(pt, sample);
      if (d < min) min = d;
    }
  }
  return min;
}

function evaluatePath(
  label: string,
  waypoints: RouteWaypoint[],
  distanceKm: number,
  durationMin: number,
  cityIncidents: PhysicalIncident[],
  cityCheckpoints: SafetyCheckpoint[],
  turnByTurn: string[],
  isSaferCorridor: boolean
): RouteVariant {
  const nearby = cityIncidents.filter((inc) => minDistanceMetersToPath(inc, waypoints) <= 1350);
  const checkpointsNear = cityCheckpoints.filter(
    (chk) => minDistanceMetersToPath(chk, waypoints) <= 1150
  );

  const severityPenalty = nearby.reduce((acc, inc) => acc + inc.severity * 2.9, 0);
  const checkpointBonus = checkpointsNear.length * 3.5;

  const baseScore = isSaferCorridor ? 91 : 64;
  const safetyScore = Math.max(
    19,
    Math.min(97, Math.round(baseScore - severityPenalty * (isSaferCorridor ? 0.35 : 1) + checkpointBonus))
  );
  const lightingScore = isSaferCorridor
    ? Math.max(78, 95 - nearby.filter((i) => i.lightingLevel === "Dark").length * 8)
    : Math.max(28, 60 - nearby.filter((i) => i.lightingLevel === "Dark").length * 11);
  const crowdScore = isSaferCorridor
    ? Math.min(95, 79 + checkpointsNear.length * 3)
    : Math.max(30, 56 - nearby.filter((i) => i.crowdDensity === "Low").length * 8);

  const riskAlerts =
    nearby.length > 0
      ? nearby.slice(0, 4).map(
          (i) => `${i.area}: ${i.category} (Sev ${i.severity}/10, ${i.lightingLevel})`
        )
      : ["All route segments clear of active high-risk clusters."];

  const summary = isSaferCorridor
    ? `Passes ${checkpointsNear.length} staffed 24x7 safe-haven hubs with ${lightingScore}% LED illumination coverage.`
    : `Shortest path intersects ${nearby.length} active incident zone${
        nearby.length === 1 ? "" : "s"
      } with lower after-hours visibility.`;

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
    turnByTurn,
    summary,
  };
}

export function computeRouteComparison(
  city: CityId,
  scenarioIdOrOrigin: string,
  destinationArg: string | undefined,
  allIncidents: PhysicalIncident[]
): RouteComparison {
  const cityRoutes = ROUTE_DEFINITIONS.filter((r) => r.city === city);
  const matched =
    cityRoutes.find((r) => r.id === scenarioIdOrOrigin) ||
    cityRoutes.find(
      (r) =>
        r.origin.toLowerCase() === scenarioIdOrOrigin.toLowerCase() &&
        (!destinationArg || r.destination.toLowerCase() === destinationArg.toLowerCase())
    ) ||
    cityRoutes[0] ||
    ROUTE_DEFINITIONS[0];

  const cityIncidents = allIncidents.filter((i) => i.city === matched.city);
  const cityCheckpoints = SAFETY_CHECKPOINTS.filter((c) => c.city === matched.city);

  const fastest = evaluatePath(
    "Fastest Route",
    matched.fastestWaypoints,
    matched.fastestBaseDistance,
    matched.fastestBaseDuration,
    cityIncidents,
    cityCheckpoints,
    matched.fastestTurnByTurn,
    false
  );
  const safer = evaluatePath(
    "NirbhayaNet Safer Route",
    matched.saferWaypoints,
    matched.saferBaseDistance,
    matched.saferBaseDuration,
    cityIncidents,
    cityCheckpoints,
    matched.saferTurnByTurn,
    true
  );

  return {
    city: matched.city,
    origin: matched.origin,
    destination: matched.destination,
    scenarioId: matched.id,
    fastest,
    safer,
  };
}
