export type RiskLevel = "Low" | "Moderate" | "Elevated" | "High" | "Critical";

export type ThreatCategory =
  | "Harassment"
  | "Stalking"
  | "Coercion"
  | "Impersonation"
  | "Doxxing"
  | "Safe";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  twoFactorEnabled: boolean;
  trustedPinSet: boolean;
  createdAt: string;
}

export type IncidentCategory =
  | "Poor Lighting"
  | "Harassment Report"
  | "Isolated Stretch"
  | "Suspicious Loitering"
  | "Unsafe Transit Exit";

export interface PhysicalIncident {
  id: string;
  title: string;
  category: IncidentCategory;
  severity: number; // 1 to 10
  area: string;
  x: number; // 0-1000 map canvas coordinate
  y: number; // 0-620 map canvas coordinate
  description: string;
  lightingLevel: "Well-Lit" | "Dim" | "Dark";
  crowdDensity: "High" | "Moderate" | "Low";
  verifiedCount: number;
  reportedBy: string;
  isSimulated: boolean;
  createdAt: string;
}

export interface SafetyCheckpoint {
  id: string;
  name: string;
  type: "metro" | "police" | "hub24x7" | "hospital";
  area: string;
  x: number;
  y: number;
  status: string;
}

export interface RouteVariant {
  label: string;
  waypoints: Array<{ x: number; y: number; name?: string }>;
  distanceKm: number;
  durationMin: number;
  safetyScore: number;
  lightingScore: number;
  crowdScore: number;
  checkpointCount: number;
  nearbyIncidents: number;
  riskAlerts: string[];
  summary: string;
}

export interface RouteComparison {
  origin: string;
  destination: string;
  scenarioId: string;
  fastest: RouteVariant;
  safer: RouteVariant;
}

export interface HighlightedPhrase {
  phrase: string;
  category: ThreatCategory;
  weight: number;
  explanation: string;
}

export interface RecommendedAction {
  id: string;
  title: string;
  detail: string;
  priority: "Immediate" | "High" | "Advisory";
  actionType: "preserve" | "notify" | "block" | "reroute" | "escalate";
}

export interface DigitalAnalysisResult {
  id: string;
  message: string;
  sourcePlatform: string;
  severityScore: number;
  riskLevel: RiskLevel;
  categories: ThreatCategory[];
  highlightedPhrases: HighlightedPhrase[];
  reasoning: string;
  recommendedActions: RecommendedAction[];
  extractedLocations: string[];
  extractedTimeCues: string[];
  analyzedBy: "gemini" | "heuristic-engine";
  sha256Hash: string;
  createdAt: string;
}

export interface ImpersonationIndicator {
  label: string;
  status: "flagged" | "caution" | "clear";
  detail: string;
}

export interface ImpersonationCheckResult {
  handle: string;
  claimedName: string;
  platform: string;
  riskScore: number;
  verdict: "Likely Impersonation" | "Suspicious Clone" | "Low Impersonation Risk";
  indicators: ImpersonationIndicator[];
  summary: string;
}

export interface EvidenceVaultItem {
  id: string;
  userId: string;
  title: string;
  sourcePlatform: string;
  messageExcerpt: string;
  severityScore: number;
  categories: ThreatCategory[];
  sha256Hash: string;
  reasoning: string;
  status: "Preserved" | "Escalated" | "Verified";
  createdAt: string;
}

export interface EmergencyContact {
  id: string;
  userId: string;
  name: string;
  relationship: string;
  phone: string;
  email: string;
  notifyMode: "pre_alert" | "escalation_only" | "both";
  verified: boolean;
  createdAt: string;
}

export interface RecentScanSummary {
  id: string;
  userId: string;
  messagePreview: string;
  severityScore: number;
  riskLevel: RiskLevel;
  categories: ThreatCategory[];
  analyzedBy: string;
  createdAt: string;
}

export interface SavedRouteSummary {
  id: string;
  userId: string;
  origin: string;
  destination: string;
  safetyScore: number;
  durationMin: number;
  createdAt: string;
}

export interface CorrelationNode {
  id: string;
  label: string;
  domain: "digital" | "physical" | "engine" | "action";
  sublabel: string;
  score: number;
  x: number;
  y: number;
}

export interface CorrelationEdge {
  from: string;
  to: string;
  label: string;
  strength: number;
}

export interface PatternTimelineEvent {
  time: string;
  domain: "Digital" | "Physical" | "Engine";
  title: string;
  detail: string;
  severity: "low" | "medium" | "high" | "critical";
}

export interface CorrelationResult {
  scenarioId: string;
  scenarioTitle: string;
  unifiedRiskIndex: number;
  riskTier: RiskLevel;
  digitalSummary: {
    platform: string;
    severityScore: number;
    keyCue: string;
    categories: ThreatCategory[];
  };
  matchedPhysicalSignals: PhysicalIncident[];
  crossDomainInsight: string;
  nodes: CorrelationNode[];
  edges: CorrelationEdge[];
  contextualRecommendations: Array<{
    title: string;
    description: string;
    domain: "Route" | "Evidence" | "Circle" | "Timing";
    urgency: "Immediate" | "Preventive";
  }>;
  patternTimeline: PatternTimelineEvent[];
  isSimulated: boolean;
}
