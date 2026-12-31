import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type {
  CityId,
  EmergencyContact,
  EvidenceVaultItem,
  IncidentCategory,
  PhysicalIncident,
  RecentScanSummary,
  RiskLevel,
  SavedRouteSummary,
  ThreatCategory,
  UserProfile,
} from "./types";

export const DEMO_USER_ID = "usr_demo_ananya";
export const DEMO_USER_EMAIL = "ananya.sharma@nirbhayanet.demo";

interface StoredUser extends UserProfile {
  passwordHash: string;
  trustedPinHash: string | null;
}

interface StoreState {
  users: StoredUser[];
  incidents: PhysicalIncident[];
  vaultItems: EvidenceVaultItem[];
  contacts: EmergencyContact[];
  recentScans: RecentScanSummary[];
  savedRoutes: SavedRouteSummary[];
}

declare global {
  var __nirbhayaStore: StoreState | undefined;
}

function getStoragePath(): string {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join("/tmp", "nirbhayanet-store-v2.json");
  }
  return path.join(process.cwd(), "data", "nirbhayanet-store-v2.json");
}

function hashSecretSync(secret: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(secret, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPasswordSync(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function createSeededState(): StoreState {
  const now = "2026-12-31T14:00:00.000Z";

  const users: StoredUser[] = [
    {
      id: DEMO_USER_ID,
      name: "Ananya Sharma",
      email: DEMO_USER_EMAIL,
      passwordHash: hashSecretSync("SafeSpace#2026"),
      role: "Commuter & Product Designer",
      twoFactorEnabled: true,
      trustedPinSet: true,
      trustedPinHash: hashSecretSync("4829"),
      createdAt: now,
    },
  ];

  const incidents: PhysicalIncident[] = [
    // KANPUR
    {
      id: "inc_knp_01",
      city: "kanpur",
      title: "Unlit Stretch Near Rawatpur Railway Crossing",
      category: "Poor Lighting",
      severity: 8,
      area: "Rawatpur Crossing",
      lat: 26.4832,
      lng: 80.3015,
      x: 320,
      y: 250,
      description:
        "Streetlights along the railway approach remain dim after 19:30; narrow pedestrian sidewalk beside parked autos.",
      lightingLevel: "Dark",
      crowdDensity: "Low",
      nearestSafeHaven: "Hallet Hospital 24x7 ER (550m)",
      safetyTip: "Prefer Moti Jheel Metro / Swaroop Nagar avenue instead of Rawatpur level cut after dusk.",
      verifiedCount: 16,
      reportedBy: "Kanpur Student Mesh",
      isSimulated: true,
      createdAt: "2026-12-31T13:15:00.000Z",
    },
    {
      id: "inc_knp_02",
      city: "kanpur",
      title: "Evening Harassment Cluster Near Kakadeo Coaching Lane",
      category: "Harassment Report",
      severity: 8,
      area: "Kakadeo Coaching Lane",
      lat: 26.4765,
      lng: 80.2945,
      x: 280,
      y: 290,
      description:
        "Multiple student commuters flagged motorbike catcalling near the side feeder lane after 20:00 coaching dispersal.",
      lightingLevel: "Dim",
      crowdDensity: "Moderate",
      nearestSafeHaven: "Moti Jheel Metro Pink Booth (1.7 km)",
      safetyTip: "Wait inside illuminated main road coaching foyer until peer group or verified cab arrives.",
      verifiedCount: 21,
      reportedBy: "Kakadeo SafeWatch",
      isSimulated: true,
      createdAt: "2026-12-31T13:40:00.000Z",
    },
    {
      id: "inc_knp_03",
      city: "kanpur",
      title: "Isolated Industrial Feeder Road at Fazalganj",
      category: "Isolated Stretch",
      severity: 9,
      area: "Fazalganj Feeder",
      lat: 26.4508,
      lng: 80.3112,
      x: 370,
      y: 420,
      description:
        "Warehouse shutters close by 19:45 leaving a 900m dark corridor with sparse footfall and minimal CCTV.",
      lightingLevel: "Dark",
      crowdDensity: "Low",
      nearestSafeHaven: "Kanpur Central GRP Desk (4.1 km)",
      safetyTip: "Avoid solo two-wheeler/walking transit after 20:00; stay on GT Road or Mall Road.",
      verifiedCount: 12,
      reportedBy: "Night Shift Commuter",
      isSimulated: true,
      createdAt: "2026-12-31T12:20:00.000Z",
    },
    {
      id: "inc_knp_04",
      city: "kanpur",
      title: "Loitering & Blind Corner at Jareeb Chowki Underpass",
      category: "Suspicious Loitering",
      severity: 7,
      area: "Jareeb Chowki Underpass",
      lat: 26.459,
      lng: 80.326,
      x: 450,
      y: 360,
      description:
        "Unregulated auto stand blocks footpath visibility near the underpass exit during late evening hours.",
      lightingLevel: "Dim",
      crowdDensity: "Moderate",
      nearestSafeHaven: "Z Square Civil Lines Guarded Zone (2.8 km)",
      safetyTip: "Route north via Swaroop Nagar Police Outpost for continuous street lighting.",
      verifiedCount: 9,
      reportedBy: "Civic Commuter Feed",
      isSimulated: true,
      createdAt: "2026-12-31T11:45:00.000Z",
    },
    {
      id: "inc_knp_05",
      city: "kanpur",
      title: "Unlit Service Exit Near Kalyanpur GT Road",
      category: "Unsafe Transit Exit",
      severity: 7,
      area: "Kalyanpur Service Exit",
      lat: 26.5015,
      lng: 80.258,
      x: 180,
      y: 160,
      description:
        "Construction barricades cast deep shadows along the north service lane outside the main metro pillars.",
      lightingLevel: "Dim",
      crowdDensity: "Low",
      nearestSafeHaven: "IIT Kanpur Main Gate Security Hub (2.4 km)",
      safetyTip: "Board cabs directly under lit Metro concourse gates rather than service lane.",
      verifiedCount: 11,
      reportedBy: "Campus Commuter Guild",
      isSimulated: true,
      createdAt: "2026-12-31T10:30:00.000Z",
    },

    // LUCKNOW
    {
      id: "inc_lko_01",
      city: "lucknow",
      title: "Dim Feeder Turnoff Near Hussainganj Crossing",
      category: "Poor Lighting",
      severity: 8,
      area: "Hussainganj Feeder",
      lat: 26.8398,
      lng: 80.9315,
      x: 340,
      y: 320,
      description:
        "Side lane connecting Charbagh toward Haider Canal loses overhead lighting past 20:30.",
      lightingLevel: "Dark",
      crowdDensity: "Low",
      nearestSafeHaven: "Hazratganj Metro & Police Hub (1.8 km)",
      safetyTip: "Remain on Vidhan Sabha Marg metro spine toward Hazratganj.",
      verifiedCount: 14,
      reportedBy: "Lucknow Metro Commuter",
      isSimulated: true,
      createdAt: "2026-12-31T13:10:00.000Z",
    },
    {
      id: "inc_lko_02",
      city: "lucknow",
      title: "Polytechnic Flyover Underpass Dark Zone",
      category: "Poor Lighting",
      severity: 9,
      area: "Polytechnic Flyover",
      lat: 26.8712,
      lng: 80.9965,
      x: 780,
      y: 210,
      description:
        "High-speed merge under the flyover with non-functional pedestrian lights and sparse police visibility.",
      lightingLevel: "Dark",
      crowdDensity: "Low",
      nearestSafeHaven: "Bhootnath Metro Safe Corridor (1.1 km)",
      safetyTip: "Use Bhootnath Metro crossing or 1090 Chauraha corridor after 20:00.",
      verifiedCount: 19,
      reportedBy: "Gomti Nagar Watch",
      isSimulated: true,
      createdAt: "2026-12-31T12:50:00.000Z",
    },
    {
      id: "inc_lko_03",
      city: "lucknow",
      title: "Aminabad Inner Market Rear Alley Post-Closing",
      category: "Isolated Stretch",
      severity: 7,
      area: "Aminabad Rear Alley",
      lat: 26.8442,
      lng: 80.9248,
      x: 290,
      y: 270,
      description:
        "Once retail stalls close around 21:00, inner lanes empty rapidly with multiple blind turns.",
      lightingLevel: "Dim",
      crowdDensity: "Low",
      nearestSafeHaven: "Charbagh Metro Help Desk (1.6 km)",
      safetyTip: "Exit via main Kaiserbagh / Vidhan Sabha boulevard before 21:00.",
      verifiedCount: 8,
      reportedBy: "Local Resident",
      isSimulated: true,
      createdAt: "2026-12-31T11:15:00.000Z",
    },
    {
      id: "inc_lko_04",
      city: "lucknow",
      title: "Loitering Cluster at Aishbagh Level Crossing",
      category: "Suspicious Loitering",
      severity: 8,
      area: "Aishbagh Crossing",
      lat: 26.8365,
      lng: 80.9058,
      x: 210,
      y: 350,
      description:
        "Traffic wait times at the crossing create unmonitored crowd pockets along unlit approach roads.",
      lightingLevel: "Dim",
      crowdDensity: "Moderate",
      nearestSafeHaven: "Alambagh Security Post (2.5 km)",
      safetyTip: "Avoid crossing stretch after dark; take Charbagh elevated corridor.",
      verifiedCount: 13,
      reportedBy: "Women SafeTravel LKO",
      isSimulated: true,
      createdAt: "2026-12-31T10:20:00.000Z",
    },
    {
      id: "inc_lko_05",
      city: "lucknow",
      title: "Intimidation Reports on Munshipulia Outer Service Lane",
      category: "Harassment Report",
      severity: 7,
      area: "Munshipulia Service Rd",
      lat: 26.885,
      lng: 80.9912,
      x: 740,
      y: 130,
      description:
        "Two reports of persistent tailing on scooters near the unlit service stretch north of metro terminus.",
      lightingLevel: "Dim",
      crowdDensity: "Low",
      nearestSafeHaven: "Bhootnath Metro Station (1.2 km)",
      safetyTip: "Stay on main Faizabad Road carriageway; dial 1090 for instant Pink Patrol check.",
      verifiedCount: 10,
      reportedBy: "Verified Commuter",
      isSimulated: true,
      createdAt: "2026-12-31T09:40:00.000Z",
    },

    // MUMBAI
    {
      id: "inc_mum_01",
      city: "mumbai",
      title: "Sion-Dharavi Flyover Underpass Dark Zone",
      category: "Poor Lighting",
      severity: 9,
      area: "Sion-Dharavi Underpass",
      lat: 19.0432,
      lng: 72.8615,
      x: 490,
      y: 330,
      description:
        "Poorly lit pedestrian walkway underneath the arterial ramp; low visibility during late evening hours.",
      lightingLevel: "Dark",
      crowdDensity: "Low",
      nearestSafeHaven: "Dadar TT Nirbhaya Squad Booth (3.4 km)",
      safetyTip: "Use Bandra West Linking arterial or Main Western Express corridor.",
      verifiedCount: 24,
      reportedBy: "Mumbai Transit Mesh",
      isSimulated: true,
      createdAt: "2026-12-31T13:30:00.000Z",
    },
    {
      id: "inc_mum_02",
      city: "mumbai",
      title: "Andheri East MIDC Rear Service Lane Harassment",
      category: "Harassment Report",
      severity: 8,
      area: "Andheri East MIDC Lane",
      lat: 19.1145,
      lng: 72.8712,
      x: 640,
      y: 160,
      description:
        "Office shift workers flagged repeated verbal harassment & tailing along rear industrial lane after 21:00.",
      lightingLevel: "Dim",
      crowdDensity: "Low",
      nearestSafeHaven: "Andheri West Metro Safe Hub (2.6 km)",
      safetyTip: "Use JVLR main arterial or take verified corporate shuttle from lit main gate.",
      verifiedCount: 17,
      reportedBy: "MIDC Shift Safety Group",
      isSimulated: true,
      createdAt: "2026-12-31T12:55:00.000Z",
    },
    {
      id: "inc_mum_03",
      city: "mumbai",
      title: "Kurla West Foot-Overbridge Dim Transit Exit",
      category: "Unsafe Transit Exit",
      severity: 8,
      area: "Kurla West FOB Exit",
      lat: 19.0658,
      lng: 72.8794,
      x: 670,
      y: 280,
      description:
        "Narrow east-west feeder exit with broken overhead bulbs and touts crowding the stairwell.",
      lightingLevel: "Dim",
      crowdDensity: "Moderate",
      nearestSafeHaven: "Bandra West Safe Hub (4.7 km)",
      safetyTip: "Use main ticket-hall concourse exit toward staffed police chowki.",
      verifiedCount: 15,
      reportedBy: "Harbour Line Commuter",
      isSimulated: true,
      createdAt: "2026-12-31T11:30:00.000Z",
    },
    {
      id: "inc_mum_04",
      city: "mumbai",
      title: "Lower Parel Mill Compound Isolated Stretch",
      category: "Isolated Stretch",
      severity: 7,
      area: "Lower Parel Compound",
      lat: 18.9977,
      lng: 72.8295,
      x: 340,
      y: 470,
      description:
        "Outer perimeter lane behind closed commercial blocks drops sharply in foot traffic after 21:30.",
      lightingLevel: "Dim",
      crowdDensity: "Low",
      nearestSafeHaven: "Dadar TT GRP Desk (2.6 km)",
      safetyTip: "Walk along Senapati Bapat Marg main road with 24x7 security gates.",
      verifiedCount: 11,
      reportedBy: "Tech District SafeWatch",
      isSimulated: true,
      createdAt: "2026-12-31T10:45:00.000Z",
    },
    {
      id: "inc_mum_05",
      city: "mumbai",
      title: "Bandra East Skywalk Late-Night Loitering",
      category: "Suspicious Loitering",
      severity: 7,
      area: "Bandra East Skywalk",
      lat: 19.058,
      lng: 72.8495,
      x: 430,
      y: 295,
      description:
        "Blind corners on the elevated skywalk ramps after 22:00; intermittent CCTV blind spots.",
      lightingLevel: "Dim",
      crowdDensity: "Low",
      nearestSafeHaven: "Lilavati Hospital 24x7 Gate (2.3 km)",
      safetyTip: "Take ground-level Bandra West Linking Rd shuttle or pre-alert trusted circle.",
      verifiedCount: 14,
      reportedBy: "Western Line Commuter",
      isSimulated: true,
      createdAt: "2026-12-31T09:50:00.000Z",
    },
  ];

  const vaultRaw: Array<Omit<EvidenceVaultItem, "sha256Hash" | "userId">> = [
    {
      id: "ev_01",
      title: "Kakadeo / Moti Jheel Commute Stalking Threat",
      sourcePlatform: "Instagram DM",
      messageExcerpt:
        "I saw you leave Kakadeo Coaching Lane at 8:45 pm again. Stop ignoring my DMs or I will wait right outside Rawatpur Crossing tomorrow.",
      severityScore: 92,
      categories: ["Stalking", "Coercion", "Harassment"],
      reasoning:
        "Explicit real-world location tracking ('Kakadeo Coaching Lane', 'Rawatpur Crossing'), temporal surveillance ('8:45 pm'), and coercive ultimatum.",
      status: "Verified",
      createdAt: "2026-12-31T13:52:00.000Z",
    },
    {
      id: "ev_02",
      title: "Clone Account Impersonation Blackmail",
      sourcePlatform: "Telegram",
      messageExcerpt:
        "Created @ananya.sharma_official with your photos and deepfake clips. Reply before 10 PM or I send this link to your office HR and family.",
      severityScore: 89,
      categories: ["Impersonation", "Coercion", "Doxxing"],
      reasoning:
        "Combines identity cloning threat, non-consensual synthetic media claim, strict deadline coercion, and workplace/family exposure threat.",
      status: "Escalated",
      createdAt: "2026-12-30T21:10:00.000Z",
    },
    {
      id: "ev_03",
      title: "Hostel Gate Doxxing Warning",
      sourcePlatform: "WhatsApp",
      messageExcerpt:
        "Pretty sure your flat number near Hazratganj Crossing is already circulating in the group chat. Better watch your back.",
      severityScore: 83,
      categories: ["Doxxing", "Harassment", "Stalking"],
      reasoning:
        "Signals unauthorized distribution of residential location and direct physical intimidation ('watch your back').",
      status: "Preserved",
      createdAt: "2026-12-29T17:34:00.000Z",
    },
  ];

  const vaultItems: EvidenceVaultItem[] = vaultRaw.map((item) => ({
    ...item,
    userId: DEMO_USER_ID,
    sha256Hash: crypto
      .createHash("sha256")
      .update(`${item.sourcePlatform}|${item.messageExcerpt}|${item.createdAt}`)
      .digest("hex"),
  }));

  const contacts: EmergencyContact[] = [
    {
      id: "cnt_01",
      userId: DEMO_USER_ID,
      name: "Meera Sharma",
      relationship: "Mother",
      phone: "+91 98110 44219",
      email: "meera.sharma@example.org",
      notifyMode: "both",
      verified: true,
      createdAt: now,
    },
    {
      id: "cnt_02",
      userId: DEMO_USER_ID,
      name: "Riya Nair",
      relationship: "Office Colleague",
      phone: "+91 98204 71832",
      email: "riya.nair@techcorridor.example",
      notifyMode: "pre_alert",
      verified: true,
      createdAt: now,
    },
    {
      id: "cnt_03",
      userId: DEMO_USER_ID,
      name: "Kavita Rao",
      relationship: "Safety Circle Lead",
      phone: "+91 99103 65011",
      email: "kavita.rao@safecampus.example",
      notifyMode: "escalation_only",
      verified: true,
      createdAt: now,
    },
  ];

  const recentScans: RecentScanSummary[] = [
    {
      id: "scn_01",
      userId: DEMO_USER_ID,
      messagePreview: "I saw you leave Kakadeo Coaching Lane at 8:45 pm again. Stop ignoring...",
      severityScore: 92,
      riskLevel: "Critical",
      categories: ["Stalking", "Coercion"],
      analyzedBy: "heuristic-engine",
      createdAt: "2026-12-31T13:52:00.000Z",
    },
    {
      id: "scn_02",
      userId: DEMO_USER_ID,
      messagePreview: "Created @ananya.sharma_official with your photos and deepfake clips...",
      severityScore: 89,
      riskLevel: "High",
      categories: ["Impersonation", "Doxxing"],
      analyzedBy: "heuristic-engine",
      createdAt: "2026-12-30T21:10:00.000Z",
    },
    {
      id: "scn_03",
      userId: DEMO_USER_ID,
      messagePreview: "Hey Ananya, sharing the slide deck ahead of tomorrow's 10 AM design sync!",
      severityScore: 4,
      riskLevel: "Low",
      categories: ["Safe"],
      analyzedBy: "heuristic-engine",
      createdAt: "2026-12-30T11:25:00.000Z",
    },
  ];

  const savedRoutes: SavedRouteSummary[] = [
    {
      id: "rt_01",
      userId: DEMO_USER_ID,
      origin: "IIT Kanpur Main Gate",
      destination: "Kanpur Central Junction",
      safetyScore: 93,
      durationMin: 33,
      createdAt: "2026-12-31T12:00:00.000Z",
    },
    {
      id: "rt_02",
      userId: DEMO_USER_ID,
      origin: "Dadar TT Hub",
      destination: "Andheri West Metro",
      safetyScore: 91,
      durationMin: 36,
      createdAt: "2026-12-30T19:15:00.000Z",
    },
  ];

  return {
    users,
    incidents,
    vaultItems,
    contacts,
    recentScans,
    savedRoutes,
  };
}

function getStore(): StoreState {
  if (globalThis.__nirbhayaStore) {
    return globalThis.__nirbhayaStore;
  }

  const filePath = getStoragePath();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf8");
      const parsed = JSON.parse(raw) as StoreState;
      if (parsed && Array.isArray(parsed.incidents) && Array.isArray(parsed.users)) {
        globalThis.__nirbhayaStore = parsed;
        return parsed;
      }
    }
  } catch {
    // Fallback cleanly to seeded state in memory
  }

  const seeded = createSeededState();
  globalThis.__nirbhayaStore = seeded;
  persistStore(seeded);
  return seeded;
}

function persistStore(store: StoreState) {
  try {
    const filePath = getStoragePath();
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(store, null, 2), "utf8");
  } catch {
    // Read-only fallback
  }
}

export function listIncidents(city?: CityId): PhysicalIncident[] {
  const store = getStore();
  const filtered = city ? store.incidents.filter((i) => i.city === city) : store.incidents;
  return [...filtered].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function createIncident(input: {
  city: CityId;
  title: string;
  category: IncidentCategory;
  severity: number;
  area: string;
  lat: number;
  lng: number;
  description: string;
  lightingLevel: "Well-Lit" | "Dim" | "Dark";
  crowdDensity: "High" | "Moderate" | "Low";
  nearestSafeHaven?: string;
  safetyTip?: string;
  reportedBy?: string;
}): PhysicalIncident {
  const store = getStore();
  const incident: PhysicalIncident = {
    id: `inc_${crypto.randomUUID().slice(0, 8)}`,
    city: input.city,
    title: input.title,
    category: input.category,
    severity: Math.max(1, Math.min(10, Math.round(input.severity))),
    area: input.area,
    lat: input.lat,
    lng: input.lng,
    x: 450,
    y: 260,
    description: input.description,
    lightingLevel: input.lightingLevel,
    crowdDensity: input.crowdDensity,
    nearestSafeHaven: input.nearestSafeHaven || "Nearest 24x7 Police / Metro Desk",
    safetyTip:
      input.safetyTip ||
      "Reroute along well-lit primary avenue and notify pre-alert contacts.",
    verifiedCount: 1,
    reportedBy: input.reportedBy?.trim() || "Member Live Report",
    isSimulated: false,
    createdAt: new Date().toISOString(),
  };

  store.incidents.unshift(incident);
  persistStore(store);
  return incident;
}

export function listVaultItems(userId: string): EvidenceVaultItem[] {
  const store = getStore();
  return store.vaultItems
    .filter((v) => v.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function addVaultItem(input: {
  userId: string;
  title: string;
  sourcePlatform: string;
  messageExcerpt: string;
  severityScore: number;
  categories: ThreatCategory[];
  sha256Hash?: string;
  reasoning: string;
  status?: "Preserved" | "Escalated" | "Verified";
}): EvidenceVaultItem {
  const store = getStore();
  const createdAt = new Date().toISOString();
  const item: EvidenceVaultItem = {
    id: `ev_${crypto.randomUUID().slice(0, 8)}`,
    userId: input.userId,
    title: input.title,
    sourcePlatform: input.sourcePlatform,
    messageExcerpt: input.messageExcerpt,
    severityScore: input.severityScore,
    categories: input.categories,
    sha256Hash:
      input.sha256Hash ||
      crypto
        .createHash("sha256")
        .update(`${input.sourcePlatform}|${input.messageExcerpt}|${createdAt}`)
        .digest("hex"),
    reasoning: input.reasoning,
    status: input.status || "Preserved",
    createdAt,
  };

  store.vaultItems.unshift(item);
  persistStore(store);
  return item;
}

export function deleteVaultItem(id: string, userId: string): boolean {
  const store = getStore();
  const before = store.vaultItems.length;
  store.vaultItems = store.vaultItems.filter((v) => !(v.id === id && v.userId === userId));
  if (store.vaultItems.length !== before) {
    persistStore(store);
    return true;
  }
  return false;
}

export function listContacts(userId: string): EmergencyContact[] {
  const store = getStore();
  return store.contacts
    .filter((c) => c.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function upsertContact(input: {
  id?: string;
  userId: string;
  name: string;
  relationship: string;
  phone: string;
  email: string;
  notifyMode: "pre_alert" | "escalation_only" | "both";
}): EmergencyContact {
  const store = getStore();
  const createdAt = new Date().toISOString();

  if (input.id) {
    const idx = store.contacts.findIndex(
      (c) => c.id === input.id && c.userId === input.userId
    );
    if (idx !== -1) {
      store.contacts[idx] = {
        ...store.contacts[idx],
        name: input.name,
        relationship: input.relationship,
        phone: input.phone,
        email: input.email,
        notifyMode: input.notifyMode,
      };
      persistStore(store);
      return store.contacts[idx];
    }
  }

  const contact: EmergencyContact = {
    id: `cnt_${crypto.randomUUID().slice(0, 8)}`,
    userId: input.userId,
    name: input.name,
    relationship: input.relationship,
    phone: input.phone,
    email: input.email,
    notifyMode: input.notifyMode,
    verified: true,
    createdAt,
  };
  store.contacts.unshift(contact);
  persistStore(store);
  return contact;
}

export function deleteContact(id: string, userId: string): boolean {
  const store = getStore();
  const before = store.contacts.length;
  store.contacts = store.contacts.filter((c) => !(c.id === id && c.userId === userId));
  if (store.contacts.length !== before) {
    persistStore(store);
    return true;
  }
  return false;
}

export function recordRecentScan(input: {
  userId: string;
  messagePreview: string;
  severityScore: number;
  riskLevel: RiskLevel;
  categories: ThreatCategory[];
  analyzedBy: string;
}) {
  const store = getStore();
  store.recentScans.unshift({
    id: `scn_${crypto.randomUUID().slice(0, 8)}`,
    userId: input.userId,
    messagePreview: input.messagePreview.slice(0, 140),
    severityScore: input.severityScore,
    riskLevel: input.riskLevel,
    categories: input.categories,
    analyzedBy: input.analyzedBy,
    createdAt: new Date().toISOString(),
  });
  store.recentScans = store.recentScans.slice(0, 30);
  persistStore(store);
}

export function listRecentScans(userId: string): RecentScanSummary[] {
  const store = getStore();
  return store.recentScans
    .filter((s) => s.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 8);
}

export function listSavedRoutes(userId: string): SavedRouteSummary[] {
  const store = getStore();
  return store.savedRoutes
    .filter((r) => r.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);
}

export function saveUserRoute(input: {
  userId: string;
  origin: string;
  destination: string;
  safetyScore: number;
  durationMin: number;
}): SavedRouteSummary {
  const store = getStore();
  const route: SavedRouteSummary = {
    id: `rt_${crypto.randomUUID().slice(0, 8)}`,
    userId: input.userId,
    origin: input.origin,
    destination: input.destination,
    safetyScore: input.safetyScore,
    durationMin: input.durationMin,
    createdAt: new Date().toISOString(),
  };
  store.savedRoutes.unshift(route);
  persistStore(store);
  return route;
}

function toPublicUser(u: StoredUser): UserProfile {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    twoFactorEnabled: u.twoFactorEnabled,
    trustedPinSet: u.trustedPinSet,
    createdAt: u.createdAt,
  };
}

export function getUserById(userId: string): UserProfile | null {
  const store = getStore();
  const found = store.users.find((u) => u.id === userId);
  return found ? toPublicUser(found) : null;
}

export function findUserByEmail(email: string): UserProfile | null {
  const store = getStore();
  const norm = email.trim().toLowerCase();
  const found = store.users.find((u) => u.email.toLowerCase() === norm);
  return found ? toPublicUser(found) : null;
}

export function createUserAccount(input: {
  name: string;
  email: string;
  password: string;
  twoFactorEnabled?: boolean;
  trustedPin?: string;
}): UserProfile {
  const store = getStore();
  const createdAt = new Date().toISOString();
  const newUser: StoredUser = {
    id: `usr_${crypto.randomUUID().slice(0, 8)}`,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    passwordHash: hashSecretSync(input.password),
    role: "Protected Member",
    twoFactorEnabled: Boolean(input.twoFactorEnabled),
    trustedPinSet: Boolean(input.trustedPin),
    trustedPinHash: input.trustedPin ? hashSecretSync(input.trustedPin) : null,
    createdAt,
  };
  store.users.push(newUser);
  persistStore(store);
  return toPublicUser(newUser);
}

export function authenticateUser(email: string, password: string): UserProfile | null {
  const store = getStore();
  const norm = email.trim().toLowerCase();
  const found = store.users.find((u) => u.email.toLowerCase() === norm);
  if (!found) return null;
  if (!verifyPasswordSync(password, found.passwordHash)) return null;
  return toPublicUser(found);
}

export function updateUserSecurity(input: {
  userId: string;
  twoFactorEnabled: boolean;
  trustedPin?: string | null;
}): UserProfile | null {
  const store = getStore();
  const found = store.users.find((u) => u.id === input.userId);
  if (!found) return null;
  found.twoFactorEnabled = input.twoFactorEnabled;
  if (input.trustedPin) {
    found.trustedPinHash = hashSecretSync(input.trustedPin);
    found.trustedPinSet = true;
  }
  persistStore(store);
  return toPublicUser(found);
}
