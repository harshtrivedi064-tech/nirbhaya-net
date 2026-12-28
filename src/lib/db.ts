import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type {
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
    return path.join("/tmp", "nirbhayanet-store.json");
  }
  return path.join(process.cwd(), "data", "nirbhayanet-store.json");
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
  const now = "2026-12-28T18:00:00.000Z";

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
      id: "inc_01",
      title: "Outage Along Sector 18 Pedestrian Underpass",
      category: "Poor Lighting",
      severity: 8,
      area: "Sector 18 Underpass",
      x: 345,
      y: 268,
      description:
        "Four consecutive sodium lamps non-functional after 19:30; narrow blind corner near west stair exit.",
      lightingLevel: "Dark",
      crowdDensity: "Low",
      verifiedCount: 14,
      reportedBy: "Community Mesh #412",
      isSimulated: true,
      createdAt: "2026-12-28T18:15:00.000Z",
    },
    {
      id: "inc_02",
      title: "Persistent Following Near Rajiv Chowk Exit 4",
      category: "Harassment Report",
      severity: 9,
      area: "Rajiv Chowk Metro Hub",
      x: 215,
      y: 195,
      description:
        "Two commuters reported an individual tailing passengers exiting the unlit north feeder lane between 20:30 and 22:00.",
      lightingLevel: "Dim",
      crowdDensity: "Low",
      verifiedCount: 9,
      reportedBy: "Verified Commuter",
      isSimulated: true,
      createdAt: "2026-12-28T19:40:00.000Z",
    },
    {
      id: "inc_03",
      title: "Unmonitored Industrial Shortcut Behind Tech Park",
      category: "Isolated Stretch",
      severity: 7,
      area: "Indira Tech Park Gate 3",
      x: 695,
      y: 210,
      description:
        "Gate 3 rear service alley drops below 3 pedestrians per 10 mins after 20:00; zero CCTV coverage.",
      lightingLevel: "Dim",
      crowdDensity: "Low",
      verifiedCount: 11,
      reportedBy: "Night Shift Safety Guild",
      isSimulated: true,
      createdAt: "2026-12-28T17:20:00.000Z",
    },
    {
      id: "inc_04",
      title: "Loitering Cluster Near Central Bus Terminal East",
      category: "Suspicious Loitering",
      severity: 7,
      area: "Central Bus Terminal East",
      x: 540,
      y: 410,
      description:
        "Unlicensed cab touts blocking sidewalk beside the east bay after 21:00; poor visibility around parked buses.",
      lightingLevel: "Dim",
      crowdDensity: "Moderate",
      verifiedCount: 7,
      reportedBy: "Transit Patrol Note",
      isSimulated: true,
      createdAt: "2026-12-28T20:05:00.000Z",
    },
    {
      id: "inc_05",
      title: "Broken Streetlight Strip at Vasant Footbridge",
      category: "Poor Lighting",
      severity: 6,
      area: "Vasant Vihar Footbridge",
      x: 780,
      y: 445,
      description:
        "Overpass stairwell lights flickering; high glare from highway below obscures approaching silhouettes.",
      lightingLevel: "Dark",
      crowdDensity: "Low",
      verifiedCount: 6,
      reportedBy: "Local Resident",
      isSimulated: true,
      createdAt: "2026-12-28T16:10:00.000Z",
    },
    {
      id: "inc_06",
      title: "Catcalling & Intimidation Outside North Hostel Lane",
      category: "Harassment Report",
      severity: 8,
      area: "North Campus Hostel Road",
      x: 425,
      y: 120,
      description:
        "Repeated motorbike harassment reports near the construction hoarding opposite the east library gate.",
      lightingLevel: "Dim",
      crowdDensity: "Moderate",
      verifiedCount: 18,
      reportedBy: "Campus SafeWatch",
      isSimulated: true,
      createdAt: "2026-12-28T20:45:00.000Z",
    },
    {
      id: "inc_07",
      title: "Unlit Feeder Turnoff at Lakshmi Market",
      category: "Unsafe Transit Exit",
      severity: 5,
      area: "Lakshmi Market Lane",
      x: 490,
      y: 295,
      description:
        "Shutters close by 20:30, leaving a 220m stretch with sparse lighting before the main avenue.",
      lightingLevel: "Dim",
      crowdDensity: "Moderate",
      verifiedCount: 5,
      reportedBy: "Community Mesh #108",
      isSimulated: true,
      createdAt: "2026-12-27T21:15:00.000Z",
    },
    {
      id: "inc_08",
      title: "Isolated Canal Walk Adjacent to Ring Road",
      category: "Isolated Stretch",
      severity: 9,
      area: "Connaught Outer Ring",
      x: 265,
      y: 445,
      description:
        "Zero shopfronts or safe-haven hubs along the 600m canal walkway; avoid solo transit after dusk.",
      lightingLevel: "Dark",
      crowdDensity: "Low",
      verifiedCount: 22,
      reportedBy: "Civic Audit Feed",
      isSimulated: true,
      createdAt: "2026-12-28T15:00:00.000Z",
    },
  ];

  const vaultRaw: Array<Omit<EvidenceVaultItem, "sha256Hash" | "userId">> = [
    {
      id: "ev_01",
      title: "Rajiv Chowk Commute Stalking Threat",
      sourcePlatform: "Instagram DM",
      messageExcerpt:
        "I saw you leave Rajiv Chowk Exit 4 at 8:45 pm again. Stop ignoring my DMs or I will wait right outside Sector 18 underpass tomorrow.",
      severityScore: 91,
      categories: ["Stalking", "Coercion", "Harassment"],
      reasoning:
        "Explicit real-world location tracking ('Rajiv Chowk Exit 4', 'Sector 18 underpass'), temporal surveillance ('8:45 pm'), and coercive ultimatum.",
      status: "Verified",
      createdAt: "2026-12-28T19:52:00.000Z",
    },
    {
      id: "ev_02",
      title: "Clone Account Impersonation Blackmail",
      sourcePlatform: "Telegram",
      messageExcerpt:
        "Created @ananya.sharma_official with your photos and deepfake clips. Reply before 10 PM or I send this link to your office HR and family.",
      severityScore: 88,
      categories: ["Impersonation", "Coercion", "Doxxing"],
      reasoning:
        "Combines identity cloning threat, non-consensual synthetic media claim, strict deadline coercion, and workplace/family exposure threat.",
      status: "Escalated",
      createdAt: "2026-12-27T21:10:00.000Z",
    },
    {
      id: "ev_03",
      title: "Hostel Gate Doxxing Warning",
      sourcePlatform: "WhatsApp",
      messageExcerpt:
        "Pretty sure your flat number near North Campus Hostel Road is already circulating in the group chat. Better watch your back.",
      severityScore: 82,
      categories: ["Doxxing", "Harassment", "Stalking"],
      reasoning:
        "Signals unauthorized distribution of residential location and direct physical intimidation ('watch your back').",
      status: "Preserved",
      createdAt: "2026-12-26T17:34:00.000Z",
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
      messagePreview: "I saw you leave Rajiv Chowk Exit 4 at 8:45 pm again. Stop ignoring my DMs...",
      severityScore: 91,
      riskLevel: "Critical",
      categories: ["Stalking", "Coercion"],
      analyzedBy: "heuristic-engine",
      createdAt: "2026-12-28T19:52:00.000Z",
    },
    {
      id: "scn_02",
      userId: DEMO_USER_ID,
      messagePreview: "Created @ananya.sharma_official with your photos and deepfake clips...",
      severityScore: 88,
      riskLevel: "High",
      categories: ["Impersonation", "Doxxing"],
      analyzedBy: "heuristic-engine",
      createdAt: "2026-12-27T21:10:00.000Z",
    },
    {
      id: "scn_03",
      userId: DEMO_USER_ID,
      messagePreview: "Hey Ananya, sharing the slide deck ahead of tomorrow's 10 AM design sync!",
      severityScore: 4,
      riskLevel: "Low",
      categories: ["Safe"],
      analyzedBy: "heuristic-engine",
      createdAt: "2026-12-27T11:25:00.000Z",
    },
  ];

  const savedRoutes: SavedRouteSummary[] = [
    {
      id: "rt_01",
      userId: DEMO_USER_ID,
      origin: "Rajiv Chowk Metro Hub",
      destination: "Indira Tech Park Gate 1",
      safetyScore: 92,
      durationMin: 24,
      createdAt: "2026-12-28T18:00:00.000Z",
    },
    {
      id: "rt_02",
      userId: DEMO_USER_ID,
      origin: "North Campus Hostel Road",
      destination: "Vasant Medical Hub 24x7",
      safetyScore: 89,
      durationMin: 19,
      createdAt: "2026-12-27T19:15:00.000Z",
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
    // In strictly read-only serverless environments, in-memory store continues working seamlessly
  }
}

export function listIncidents(): PhysicalIncident[] {
  const store = getStore();
  return [...store.incidents].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function createIncident(input: {
  title: string;
  category: IncidentCategory;
  severity: number;
  area: string;
  x: number;
  y: number;
  description: string;
  lightingLevel: "Well-Lit" | "Dim" | "Dark";
  crowdDensity: "High" | "Moderate" | "Low";
  reportedBy?: string;
}): PhysicalIncident {
  const store = getStore();
  const incident: PhysicalIncident = {
    id: `inc_${crypto.randomUUID().slice(0, 8)}`,
    title: input.title,
    category: input.category,
    severity: Math.max(1, Math.min(10, Math.round(input.severity))),
    area: input.area,
    x: input.x,
    y: input.y,
    description: input.description,
    lightingLevel: input.lightingLevel,
    crowdDensity: input.crowdDensity,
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
