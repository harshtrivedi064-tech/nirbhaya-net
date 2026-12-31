import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { Pool } from "pg";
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
  var __nirbhayaPgPool: Pool | undefined;
  var __nirbhayaPgReadyPromise: Promise<boolean> | undefined;
  var __nirbhayaPgLastError: string | undefined;
}

function sanitizeDbError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.replace(/postgres(?:ql)?:\/\/[^\s]+/gi, "[REDACTED_URL]").slice(0, 180);
}

function normalizeConnectionString(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let cleaned = raw.trim().replace(/^["']|["']$/g, "");
  const schemeIdx = cleaned.indexOf("://");
  const lastAt = cleaned.lastIndexOf("@");
  if (schemeIdx !== -1 && lastAt > schemeIdx + 3) {
    const scheme = cleaned.slice(0, schemeIdx + 3);
    const auth = cleaned.slice(schemeIdx + 3, lastAt);
    const rest = cleaned.slice(lastAt + 1);
    const colonIdx = auth.indexOf(":");
    if (colonIdx !== -1) {
      const user = auth.slice(0, colonIdx);
      const pass = auth.slice(colonIdx + 1);
      let decodedPass = pass;
      try {
        decodedPass = decodeURIComponent(pass);
      } catch {
        decodedPass = pass;
      }
      cleaned = `${scheme}${user}:${encodeURIComponent(decodedPass)}@${rest}`;
    }
  }
  return cleaned;
}

function getConnectionString(): string | undefined {
  return normalizeConnectionString(
    process.env.DATABASE_URL ||
      process.env.POSTGRES_URL ||
      process.env.SUPABASE_DB_URL ||
      undefined
  );
}

function getSafeDbHost(connStr: string | undefined): string | null {
  if (!connStr) return null;
  try {
    const u = new URL(connStr);
    return u.hostname || null;
  } catch {
    const atIdx = connStr.lastIndexOf("@");
    if (atIdx !== -1) {
      return connStr.slice(atIdx + 1).split(/[/:]/)[0] || null;
    }
    return "invalid-url-format";
  }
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

function getLocalStore(): StoreState {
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
  persistLocalStore(seeded);
  return seeded;
}

function persistLocalStore(store: StoreState) {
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

async function getPgPool(): Promise<Pool | null> {
  const connStr = getConnectionString();
  if (!connStr) return null;

  if (!globalThis.__nirbhayaPgPool) {
    globalThis.__nirbhayaPgPool = new Pool({
      connectionString: connStr,
      max: 5,
      idleTimeoutMillis: 20000,
      connectionTimeoutMillis: 8000,
      ssl: { rejectUnauthorized: false },
    });
  }

  const pool = globalThis.__nirbhayaPgPool;

  if (!globalThis.__nirbhayaPgReadyPromise) {
    globalThis.__nirbhayaPgReadyPromise = (async () => {
      try {
        await pool.query(`
          CREATE TABLE IF NOT EXISTS nirbhaya_users (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'Protected Member',
            two_factor_enabled BOOLEAN NOT NULL DEFAULT true,
            trusted_pin_set BOOLEAN NOT NULL DEFAULT false,
            trusted_pin_hash TEXT,
            created_at TIMESTAMPTZ NOT NULL
          );

          CREATE TABLE IF NOT EXISTS nirbhaya_incidents (
            id TEXT PRIMARY KEY,
            city TEXT NOT NULL,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            severity INTEGER NOT NULL,
            area TEXT NOT NULL,
            lat DOUBLE PRECISION NOT NULL,
            lng DOUBLE PRECISION NOT NULL,
            x DOUBLE PRECISION NOT NULL,
            y DOUBLE PRECISION NOT NULL,
            description TEXT NOT NULL,
            lighting_level TEXT NOT NULL,
            crowd_density TEXT NOT NULL,
            nearest_safe_haven TEXT NOT NULL,
            safety_tip TEXT NOT NULL,
            verified_count INTEGER NOT NULL DEFAULT 1,
            reported_by TEXT NOT NULL,
            is_simulated BOOLEAN NOT NULL DEFAULT true,
            created_at TIMESTAMPTZ NOT NULL
          );

          CREATE TABLE IF NOT EXISTS nirbhaya_evidence_vault (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            title TEXT NOT NULL,
            source_platform TEXT NOT NULL,
            message_excerpt TEXT NOT NULL,
            severity_score INTEGER NOT NULL,
            categories_json TEXT NOT NULL,
            sha256_hash TEXT NOT NULL,
            reasoning TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Preserved',
            created_at TIMESTAMPTZ NOT NULL
          );

          CREATE TABLE IF NOT EXISTS nirbhaya_emergency_contacts (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            name TEXT NOT NULL,
            relationship TEXT NOT NULL,
            phone TEXT NOT NULL,
            email TEXT NOT NULL,
            notify_mode TEXT NOT NULL DEFAULT 'both',
            verified BOOLEAN NOT NULL DEFAULT true,
            created_at TIMESTAMPTZ NOT NULL
          );

          CREATE TABLE IF NOT EXISTS nirbhaya_recent_scans (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            message_preview TEXT NOT NULL,
            severity_score INTEGER NOT NULL,
            risk_level TEXT NOT NULL,
            categories_json TEXT NOT NULL,
            analyzed_by TEXT NOT NULL,
            created_at TIMESTAMPTZ NOT NULL
          );

          CREATE TABLE IF NOT EXISTS nirbhaya_saved_routes (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            origin TEXT NOT NULL,
            destination TEXT NOT NULL,
            safety_score INTEGER NOT NULL,
            duration_min INTEGER NOT NULL,
            created_at TIMESTAMPTZ NOT NULL
          );
        `);

        const seed = createSeededState();

        const userCountRes = await pool.query("SELECT COUNT(*)::int AS c FROM nirbhaya_users");
        if ((userCountRes.rows[0]?.c ?? 0) === 0) {
          for (const u of seed.users) {
            await pool.query(
              `INSERT INTO nirbhaya_users (id, name, email, password_hash, role, two_factor_enabled, trusted_pin_set, trusted_pin_hash, created_at)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) ON CONFLICT (id) DO NOTHING`,
              [
                u.id,
                u.name,
                u.email,
                u.passwordHash,
                u.role,
                u.twoFactorEnabled,
                u.trustedPinSet,
                u.trustedPinHash,
                u.createdAt,
              ]
            );
          }
        }

        const incCountRes = await pool.query("SELECT COUNT(*)::int AS c FROM nirbhaya_incidents");
        if ((incCountRes.rows[0]?.c ?? 0) === 0) {
          for (const inc of seed.incidents) {
            await pool.query(
              `INSERT INTO nirbhaya_incidents (id, city, title, category, severity, area, lat, lng, x, y, description, lighting_level, crowd_density, nearest_safe_haven, safety_tip, verified_count, reported_by, is_simulated, created_at)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19) ON CONFLICT (id) DO NOTHING`,
              [
                inc.id,
                inc.city,
                inc.title,
                inc.category,
                inc.severity,
                inc.area,
                inc.lat,
                inc.lng,
                inc.x,
                inc.y,
                inc.description,
                inc.lightingLevel,
                inc.crowdDensity,
                inc.nearestSafeHaven,
                inc.safetyTip,
                inc.verifiedCount,
                inc.reportedBy,
                inc.isSimulated,
                inc.createdAt,
              ]
            );
          }
        }

        const vaultCountRes = await pool.query(
          "SELECT COUNT(*)::int AS c FROM nirbhaya_evidence_vault"
        );
        if ((vaultCountRes.rows[0]?.c ?? 0) === 0) {
          for (const v of seed.vaultItems) {
            await pool.query(
              `INSERT INTO nirbhaya_evidence_vault (id, user_id, title, source_platform, message_excerpt, severity_score, categories_json, sha256_hash, reasoning, status, created_at)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (id) DO NOTHING`,
              [
                v.id,
                v.userId,
                v.title,
                v.sourcePlatform,
                v.messageExcerpt,
                v.severityScore,
                JSON.stringify(v.categories),
                v.sha256Hash,
                v.reasoning,
                v.status,
                v.createdAt,
              ]
            );
          }
        }

        const cntCountRes = await pool.query(
          "SELECT COUNT(*)::int AS c FROM nirbhaya_emergency_contacts"
        );
        if ((cntCountRes.rows[0]?.c ?? 0) === 0) {
          for (const c of seed.contacts) {
            await pool.query(
              `INSERT INTO nirbhaya_emergency_contacts (id, user_id, name, relationship, phone, email, notify_mode, verified, created_at)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
              [
                c.id,
                c.userId,
                c.name,
                c.relationship,
                c.phone,
                c.email,
                c.notifyMode,
                c.verified,
                c.createdAt,
              ]
            );
          }
        }

        const scnCountRes = await pool.query("SELECT COUNT(*)::int AS c FROM nirbhaya_recent_scans");
        if ((scnCountRes.rows[0]?.c ?? 0) === 0) {
          for (const s of seed.recentScans) {
            await pool.query(
              `INSERT INTO nirbhaya_recent_scans (id, user_id, message_preview, severity_score, risk_level, categories_json, analyzed_by, created_at)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING`,
              [
                s.id,
                s.userId,
                s.messagePreview,
                s.severityScore,
                s.riskLevel,
                JSON.stringify(s.categories),
                s.analyzedBy,
                s.createdAt,
              ]
            );
          }
        }

        const rtCountRes = await pool.query("SELECT COUNT(*)::int AS c FROM nirbhaya_saved_routes");
        if ((rtCountRes.rows[0]?.c ?? 0) === 0) {
          for (const r of seed.savedRoutes) {
            await pool.query(
              `INSERT INTO nirbhaya_saved_routes (id, user_id, origin, destination, safety_score, duration_min, created_at)
               VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (id) DO NOTHING`,
              [r.id, r.userId, r.origin, r.destination, r.safetyScore, r.durationMin, r.createdAt]
            );
          }
        }

        return true;
      } catch (err) {
        const cleanErr = sanitizeDbError(err);
        globalThis.__nirbhayaPgLastError = cleanErr;
        console.error("Supabase Postgres initialization failed, using local fallback:", cleanErr);
        return false;
      }
    })();
  }

  const ready = await globalThis.__nirbhayaPgReadyPromise;
  if (!ready) {
    globalThis.__nirbhayaPgReadyPromise = undefined;
    return null;
  }
  globalThis.__nirbhayaPgLastError = undefined;
  return pool;
}

export async function getStorageBackendStatus(): Promise<"supabase-postgres" | "local-fallback"> {
  const pool = await getPgPool();
  return pool ? "supabase-postgres" : "local-fallback";
}

export function getDbDiagnostic(): {
  dbConfigured: boolean;
  dbHost: string | null;
  dbError: string | null;
} {
  const connStr = getConnectionString();
  return {
    dbConfigured: Boolean(connStr),
    dbHost: getSafeDbHost(connStr),
    dbError: globalThis.__nirbhayaPgLastError || null,
  };
}

function mapIncidentRow(r: Record<string, unknown>): PhysicalIncident {
  return {
    id: String(r.id),
    city: String(r.city) as CityId,
    title: String(r.title),
    category: String(r.category) as IncidentCategory,
    severity: Number(r.severity),
    area: String(r.area),
    lat: Number(r.lat),
    lng: Number(r.lng),
    x: Number(r.x),
    y: Number(r.y),
    description: String(r.description),
    lightingLevel: String(r.lighting_level) as PhysicalIncident["lightingLevel"],
    crowdDensity: String(r.crowd_density) as PhysicalIncident["crowdDensity"],
    nearestSafeHaven: String(r.nearest_safe_haven),
    safetyTip: String(r.safety_tip),
    verifiedCount: Number(r.verified_count),
    reportedBy: String(r.reported_by),
    isSimulated: Boolean(r.is_simulated),
    createdAt: new Date(String(r.created_at)).toISOString(),
  };
}

export async function listIncidents(city?: CityId): Promise<PhysicalIncident[]> {
  const pool = await getPgPool();
  if (pool) {
    const res = city
      ? await pool.query(
          "SELECT * FROM nirbhaya_incidents WHERE city = $1 ORDER BY created_at DESC",
          [city]
        )
      : await pool.query("SELECT * FROM nirbhaya_incidents ORDER BY created_at DESC");
    return res.rows.map((r) => mapIncidentRow(r as Record<string, unknown>));
  }

  const store = getLocalStore();
  const filtered = city ? store.incidents.filter((i) => i.city === city) : store.incidents;
  return [...filtered].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createIncident(input: {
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
}): Promise<PhysicalIncident> {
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
      input.safetyTip || "Reroute along well-lit primary avenue and notify pre-alert contacts.",
    verifiedCount: 1,
    reportedBy: input.reportedBy?.trim() || "Member Live Report",
    isSimulated: false,
    createdAt: new Date().toISOString(),
  };

  const pool = await getPgPool();
  if (pool) {
    await pool.query(
      `INSERT INTO nirbhaya_incidents (id, city, title, category, severity, area, lat, lng, x, y, description, lighting_level, crowd_density, nearest_safe_haven, safety_tip, verified_count, reported_by, is_simulated, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)`,
      [
        incident.id,
        incident.city,
        incident.title,
        incident.category,
        incident.severity,
        incident.area,
        incident.lat,
        incident.lng,
        incident.x,
        incident.y,
        incident.description,
        incident.lightingLevel,
        incident.crowdDensity,
        incident.nearestSafeHaven,
        incident.safetyTip,
        incident.verifiedCount,
        incident.reportedBy,
        incident.isSimulated,
        incident.createdAt,
      ]
    );
    return incident;
  }

  const store = getLocalStore();
  store.incidents.unshift(incident);
  persistLocalStore(store);
  return incident;
}

export async function listVaultItems(userId: string): Promise<EvidenceVaultItem[]> {
  const pool = await getPgPool();
  if (pool) {
    const res = await pool.query(
      "SELECT * FROM nirbhaya_evidence_vault WHERE user_id = $1 ORDER BY created_at DESC",
      [userId]
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      title: String(r.title),
      sourcePlatform: String(r.source_platform),
      messageExcerpt: String(r.message_excerpt),
      severityScore: Number(r.severity_score),
      categories: JSON.parse(String(r.categories_json)) as ThreatCategory[],
      sha256Hash: String(r.sha256_hash),
      reasoning: String(r.reasoning),
      status: String(r.status) as EvidenceVaultItem["status"],
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }

  const store = getLocalStore();
  return store.vaultItems
    .filter((v) => v.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function addVaultItem(input: {
  userId: string;
  title: string;
  sourcePlatform: string;
  messageExcerpt: string;
  severityScore: number;
  categories: ThreatCategory[];
  sha256Hash?: string;
  reasoning: string;
  status?: "Preserved" | "Escalated" | "Verified";
}): Promise<EvidenceVaultItem> {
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

  const pool = await getPgPool();
  if (pool) {
    await pool.query(
      `INSERT INTO nirbhaya_evidence_vault (id, user_id, title, source_platform, message_excerpt, severity_score, categories_json, sha256_hash, reasoning, status, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        item.id,
        item.userId,
        item.title,
        item.sourcePlatform,
        item.messageExcerpt,
        item.severityScore,
        JSON.stringify(item.categories),
        item.sha256Hash,
        item.reasoning,
        item.status,
        item.createdAt,
      ]
    );
    return item;
  }

  const store = getLocalStore();
  store.vaultItems.unshift(item);
  persistLocalStore(store);
  return item;
}

export async function deleteVaultItem(id: string, userId: string): Promise<boolean> {
  const pool = await getPgPool();
  if (pool) {
    const res = await pool.query(
      "DELETE FROM nirbhaya_evidence_vault WHERE id = $1 AND user_id = $2",
      [id, userId]
    );
    return (res.rowCount ?? 0) > 0;
  }

  const store = getLocalStore();
  const before = store.vaultItems.length;
  store.vaultItems = store.vaultItems.filter((v) => !(v.id === id && v.userId === userId));
  if (store.vaultItems.length !== before) {
    persistLocalStore(store);
    return true;
  }
  return false;
}

export async function listContacts(userId: string): Promise<EmergencyContact[]> {
  const pool = await getPgPool();
  if (pool) {
    const res = await pool.query(
      "SELECT * FROM nirbhaya_emergency_contacts WHERE user_id = $1 ORDER BY created_at DESC",
      [userId]
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      name: String(r.name),
      relationship: String(r.relationship),
      phone: String(r.phone),
      email: String(r.email),
      notifyMode: String(r.notify_mode) as EmergencyContact["notifyMode"],
      verified: Boolean(r.verified),
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }

  const store = getLocalStore();
  return store.contacts
    .filter((c) => c.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function upsertContact(input: {
  id?: string;
  userId: string;
  name: string;
  relationship: string;
  phone: string;
  email: string;
  notifyMode: "pre_alert" | "escalation_only" | "both";
}): Promise<EmergencyContact> {
  const createdAt = new Date().toISOString();
  const pool = await getPgPool();

  if (pool) {
    if (input.id) {
      await pool.query(
        `UPDATE nirbhaya_emergency_contacts
         SET name = $1, relationship = $2, phone = $3, email = $4, notify_mode = $5
         WHERE id = $6 AND user_id = $7`,
        [
          input.name,
          input.relationship,
          input.phone,
          input.email,
          input.notifyMode,
          input.id,
          input.userId,
        ]
      );
      return {
        id: input.id,
        userId: input.userId,
        name: input.name,
        relationship: input.relationship,
        phone: input.phone,
        email: input.email,
        notifyMode: input.notifyMode,
        verified: true,
        createdAt,
      };
    }

    const id = `cnt_${crypto.randomUUID().slice(0, 8)}`;
    await pool.query(
      `INSERT INTO nirbhaya_emergency_contacts (id, user_id, name, relationship, phone, email, notify_mode, verified, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        id,
        input.userId,
        input.name,
        input.relationship,
        input.phone,
        input.email,
        input.notifyMode,
        true,
        createdAt,
      ]
    );
    return {
      id,
      userId: input.userId,
      name: input.name,
      relationship: input.relationship,
      phone: input.phone,
      email: input.email,
      notifyMode: input.notifyMode,
      verified: true,
      createdAt,
    };
  }

  const store = getLocalStore();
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
      persistLocalStore(store);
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
  persistLocalStore(store);
  return contact;
}

export async function deleteContact(id: string, userId: string): Promise<boolean> {
  const pool = await getPgPool();
  if (pool) {
    const res = await pool.query(
      "DELETE FROM nirbhaya_emergency_contacts WHERE id = $1 AND user_id = $2",
      [id, userId]
    );
    return (res.rowCount ?? 0) > 0;
  }

  const store = getLocalStore();
  const before = store.contacts.length;
  store.contacts = store.contacts.filter((c) => !(c.id === id && c.userId === userId));
  if (store.contacts.length !== before) {
    persistLocalStore(store);
    return true;
  }
  return false;
}

export async function recordRecentScan(input: {
  userId: string;
  messagePreview: string;
  severityScore: number;
  riskLevel: RiskLevel;
  categories: ThreatCategory[];
  analyzedBy: string;
}): Promise<void> {
  const id = `scn_${crypto.randomUUID().slice(0, 8)}`;
  const preview = input.messagePreview.slice(0, 140);
  const createdAt = new Date().toISOString();

  const pool = await getPgPool();
  if (pool) {
    await pool.query(
      `INSERT INTO nirbhaya_recent_scans (id, user_id, message_preview, severity_score, risk_level, categories_json, analyzed_by, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        id,
        input.userId,
        preview,
        input.severityScore,
        input.riskLevel,
        JSON.stringify(input.categories),
        input.analyzedBy,
        createdAt,
      ]
    );
    return;
  }

  const store = getLocalStore();
  store.recentScans.unshift({
    id,
    userId: input.userId,
    messagePreview: preview,
    severityScore: input.severityScore,
    riskLevel: input.riskLevel,
    categories: input.categories,
    analyzedBy: input.analyzedBy,
    createdAt,
  });
  store.recentScans = store.recentScans.slice(0, 30);
  persistLocalStore(store);
}

export async function listRecentScans(userId: string): Promise<RecentScanSummary[]> {
  const pool = await getPgPool();
  if (pool) {
    const res = await pool.query(
      "SELECT * FROM nirbhaya_recent_scans WHERE user_id = $1 ORDER BY created_at DESC LIMIT 8",
      [userId]
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      messagePreview: String(r.message_preview),
      severityScore: Number(r.severity_score),
      riskLevel: String(r.risk_level) as RiskLevel,
      categories: JSON.parse(String(r.categories_json)) as ThreatCategory[],
      analyzedBy: String(r.analyzed_by),
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }

  const store = getLocalStore();
  return store.recentScans
    .filter((s) => s.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 8);
}

export async function listSavedRoutes(userId: string): Promise<SavedRouteSummary[]> {
  const pool = await getPgPool();
  if (pool) {
    const res = await pool.query(
      "SELECT * FROM nirbhaya_saved_routes WHERE user_id = $1 ORDER BY created_at DESC LIMIT 6",
      [userId]
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      origin: String(r.origin),
      destination: String(r.destination),
      safetyScore: Number(r.safety_score),
      durationMin: Number(r.duration_min),
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }

  const store = getLocalStore();
  return store.savedRoutes
    .filter((r) => r.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);
}

export async function saveUserRoute(input: {
  userId: string;
  origin: string;
  destination: string;
  safetyScore: number;
  durationMin: number;
}): Promise<SavedRouteSummary> {
  const route: SavedRouteSummary = {
    id: `rt_${crypto.randomUUID().slice(0, 8)}`,
    userId: input.userId,
    origin: input.origin,
    destination: input.destination,
    safetyScore: input.safetyScore,
    durationMin: input.durationMin,
    createdAt: new Date().toISOString(),
  };

  const pool = await getPgPool();
  if (pool) {
    await pool.query(
      `INSERT INTO nirbhaya_saved_routes (id, user_id, origin, destination, safety_score, duration_min, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        route.id,
        route.userId,
        route.origin,
        route.destination,
        route.safetyScore,
        route.durationMin,
        route.createdAt,
      ]
    );
    return route;
  }

  const store = getLocalStore();
  store.savedRoutes.unshift(route);
  persistLocalStore(store);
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

function mapPgUserRow(r: Record<string, unknown>): UserProfile {
  return {
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    role: String(r.role),
    twoFactorEnabled: Boolean(r.two_factor_enabled),
    trustedPinSet: Boolean(r.trusted_pin_set),
    createdAt: new Date(String(r.created_at)).toISOString(),
  };
}

export async function getUserById(userId: string): Promise<UserProfile | null> {
  const pool = await getPgPool();
  if (pool) {
    const res = await pool.query("SELECT * FROM nirbhaya_users WHERE id = $1 LIMIT 1", [userId]);
    if (res.rows.length === 0) return null;
    return mapPgUserRow(res.rows[0] as Record<string, unknown>);
  }

  const store = getLocalStore();
  const found = store.users.find((u) => u.id === userId);
  return found ? toPublicUser(found) : null;
}

export async function findUserByEmail(email: string): Promise<UserProfile | null> {
  const norm = email.trim().toLowerCase();
  const pool = await getPgPool();
  if (pool) {
    const res = await pool.query(
      "SELECT * FROM nirbhaya_users WHERE LOWER(email) = LOWER($1) LIMIT 1",
      [norm]
    );
    if (res.rows.length === 0) return null;
    return mapPgUserRow(res.rows[0] as Record<string, unknown>);
  }

  const store = getLocalStore();
  const found = store.users.find((u) => u.email.toLowerCase() === norm);
  return found ? toPublicUser(found) : null;
}

export async function createUserAccount(input: {
  name: string;
  email: string;
  password: string;
  twoFactorEnabled?: boolean;
  trustedPin?: string;
}): Promise<UserProfile> {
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

  const pool = await getPgPool();
  if (pool) {
    await pool.query(
      `INSERT INTO nirbhaya_users (id, name, email, password_hash, role, two_factor_enabled, trusted_pin_set, trusted_pin_hash, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        newUser.id,
        newUser.name,
        newUser.email,
        newUser.passwordHash,
        newUser.role,
        newUser.twoFactorEnabled,
        newUser.trustedPinSet,
        newUser.trustedPinHash,
        newUser.createdAt,
      ]
    );
    return toPublicUser(newUser);
  }

  const store = getLocalStore();
  store.users.push(newUser);
  persistLocalStore(store);
  return toPublicUser(newUser);
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<UserProfile | null> {
  const norm = email.trim().toLowerCase();
  const pool = await getPgPool();
  if (pool) {
    const res = await pool.query(
      "SELECT * FROM nirbhaya_users WHERE LOWER(email) = LOWER($1) LIMIT 1",
      [norm]
    );
    if (res.rows.length === 0) return null;
    const row = res.rows[0] as Record<string, unknown>;
    if (!verifyPasswordSync(password, String(row.password_hash))) return null;
    return mapPgUserRow(row);
  }

  const store = getLocalStore();
  const found = store.users.find((u) => u.email.toLowerCase() === norm);
  if (!found) return null;
  if (!verifyPasswordSync(password, found.passwordHash)) return null;
  return toPublicUser(found);
}

export async function updateUserSecurity(input: {
  userId: string;
  twoFactorEnabled: boolean;
  trustedPin?: string | null;
}): Promise<UserProfile | null> {
  const pool = await getPgPool();
  if (pool) {
    if (input.trustedPin) {
      await pool.query(
        `UPDATE nirbhaya_users
         SET two_factor_enabled = $1, trusted_pin_hash = $2, trusted_pin_set = true
         WHERE id = $3`,
        [input.twoFactorEnabled, hashSecretSync(input.trustedPin), input.userId]
      );
    } else {
      await pool.query(
        "UPDATE nirbhaya_users SET two_factor_enabled = $1 WHERE id = $2",
        [input.twoFactorEnabled, input.userId]
      );
    }
    return getUserById(input.userId);
  }

  const store = getLocalStore();
  const found = store.users.find((u) => u.id === input.userId);
  if (!found) return null;
  found.twoFactorEnabled = input.twoFactorEnabled;
  if (input.trustedPin) {
    found.trustedPinHash = hashSecretSync(input.trustedPin);
    found.trustedPinSet = true;
  }
  persistLocalStore(store);
  return toPublicUser(found);
}
