import type {
  CorrelationEdge,
  CorrelationNode,
  CorrelationResult,
  PatternTimelineEvent,
  PhysicalIncident,
  RiskLevel,
  ThreatCategory,
} from "./types";

export interface CorrelationScenarioPreset {
  id: string;
  title: string;
  subtitle: string;
  digitalPlatform: string;
  digitalMessage: string;
  digitalSeverity: number;
  digitalCategories: ThreatCategory[];
  keyCue: string;
  targetKeywords: string[];
  commuteWindow: string;
}

export const CORRELATION_SCENARIOS: CorrelationScenarioPreset[] = [
  {
    id: "stalker-late-commute",
    title: "Escalating Online Stalker + Late Commute",
    subtitle: "Instagram DM mentioning Rajiv Chowk Exit 4 & Sector 18 overlaps with active dark-zone reports",
    digitalPlatform: "Instagram DM",
    digitalMessage:
      "I saw you leave Rajiv Chowk Exit 4 at 8:45 pm again. Stop ignoring my DMs or I will wait right outside Sector 18 underpass tomorrow night.",
    digitalSeverity: 91,
    digitalCategories: ["Stalking", "Coercion", "Harassment"],
    keyCue: "Rajiv Chowk Exit 4 • Sector 18 underpass • 8:45 PM",
    targetKeywords: ["Rajiv Chowk", "Sector 18"],
    commuteWindow: "20:30 – 22:00 IST",
  },
  {
    id: "impersonation-campus-alert",
    title: "Impersonation Blackmail + Campus Area Alert",
    subtitle: "Telegram clone threat + doxxing overlaps with verified harassment cluster at North Campus Hostel Road",
    digitalPlatform: "Telegram",
    digitalMessage:
      "Created @ananya_private with your photos. Your flat near North Campus Hostel Road is already in the group chat. Reply in 1 hour.",
    digitalSeverity: 86,
    digitalCategories: ["Impersonation", "Doxxing", "Coercion"],
    keyCue: "North Campus Hostel Road • 1-Hour Deadline • Clone Handle",
    targetKeywords: ["North Campus", "Lakshmi Market"],
    commuteWindow: "19:30 – 21:30 IST",
  },
  {
    id: "shift-change-techpark",
    title: "Coercive Shift Threat + Tech Park Rear Alley",
    subtitle: "WhatsApp intimidation targeting Gate 3 exit overlaps with isolated shortcut & bus terminal incidents",
    digitalPlatform: "WhatsApp",
    digitalMessage:
      "Leaving Indira Tech Park Gate 3 alone after 9 PM? Better answer my calls before you reach Central Bus Terminal.",
    digitalSeverity: 81,
    digitalCategories: ["Coercion", "Stalking"],
    keyCue: "Indira Tech Park Gate 3 • Central Bus Terminal • After 9 PM",
    targetKeywords: ["Indira Tech Park", "Central Bus Terminal"],
    commuteWindow: "21:00 – 22:30 IST",
  },
];

function computeTier(index: number): RiskLevel {
  if (index >= 82) return "Critical";
  if (index >= 65) return "High";
  if (index >= 45) return "Elevated";
  if (index >= 25) return "Moderate";
  return "Low";
}

export function runCrossDomainCorrelation(
  input: {
    scenarioId?: string;
    customMessage?: string;
    customPlatform?: string;
    customSeverity?: number;
    customCategories?: ThreatCategory[];
    customLocations?: string[];
  },
  incidents: PhysicalIncident[]
): CorrelationResult {
  const preset =
    CORRELATION_SCENARIOS.find((s) => s.id === input.scenarioId) || CORRELATION_SCENARIOS[0];

  const isCustom = Boolean(input.customMessage && input.customMessage.trim().length > 0);
  const digitalSeverity = isCustom ? input.customSeverity ?? 72 : preset.digitalSeverity;
  const digitalCategories: ThreatCategory[] =
    isCustom && input.customCategories && input.customCategories.length > 0
      ? input.customCategories
      : preset.digitalCategories;
  const digitalPlatform = isCustom ? input.customPlatform || "Direct Message" : preset.digitalPlatform;

  const keywords =
    isCustom && input.customLocations && input.customLocations.length > 0
      ? input.customLocations
      : preset.targetKeywords;

  const matchedPhysical = incidents.filter((inc) =>
    keywords.some(
      (kw) =>
        inc.area.toLowerCase().includes(kw.toLowerCase()) ||
        inc.description.toLowerCase().includes(kw.toLowerCase()) ||
        inc.title.toLowerCase().includes(kw.toLowerCase())
    )
  );

  const effectivePhysical =
    matchedPhysical.length > 0 ? matchedPhysical.slice(0, 3) : incidents.slice(0, 2);

  const avgPhysicalSeverity =
    effectivePhysical.reduce((sum, i) => sum + i.severity, 0) / effectivePhysical.length;

  const overlapBonus = matchedPhysical.length > 0 ? 14 : 5;
  const unifiedRiskIndex = Math.min(
    99,
    Math.round(digitalSeverity * 0.52 + avgPhysicalSeverity * 4.2 + overlapBonus)
  );
  const riskTier = computeTier(unifiedRiskIndex);

  const primaryPhys = effectivePhysical[0];
  const secondaryPhys = effectivePhysical[1] || effectivePhysical[0];

  const nodes: CorrelationNode[] = [
    {
      id: "dig_msg",
      label: `${digitalPlatform} Threat`,
      domain: "digital",
      sublabel: `${digitalCategories.slice(0, 2).join(" • ")} (${digitalSeverity}/100)`,
      score: digitalSeverity,
      x: 130,
      y: 120,
    },
    {
      id: "dig_cue",
      label: "Extracted Geo-Time Cue",
      domain: "digital",
      sublabel: isCustom
        ? (input.customLocations?.join(", ") || "Commute Landmark Cue")
        : preset.keyCue,
      score: Math.min(95, digitalSeverity + 4),
      x: 130,
      y: 280,
    },
    {
      id: "engine_core",
      label: "Unified Intelligence Engine",
      domain: "engine",
      sublabel: `Cross-Space Risk Index: ${unifiedRiskIndex}/100`,
      score: unifiedRiskIndex,
      x: 450,
      y: 200,
    },
    {
      id: "phys_1",
      label: primaryPhys.area,
      domain: "physical",
      sublabel: `${primaryPhys.category} • Sev ${primaryPhys.severity}/10`,
      score: primaryPhys.severity * 10,
      x: 770,
      y: 110,
    },
    {
      id: "phys_2",
      label: secondaryPhys.area,
      domain: "physical",
      sublabel: `${secondaryPhys.lightingLevel} Lighting • ${secondaryPhys.crowdDensity} Crowd`,
      score: secondaryPhys.severity * 10,
      x: 770,
      y: 290,
    },
    {
      id: "act_reroute",
      label: "Preventive Action Mesh",
      domain: "action",
      sublabel: "Reroute + Vault Lock + Circle Pre-Alert",
      score: 94,
      x: 450,
      y: 355,
    },
  ];

  const edges: CorrelationEdge[] = [
    { from: "dig_msg", to: "engine_core", label: "NLP Threat Vector", strength: 0.92 },
    { from: "dig_cue", to: "engine_core", label: "Landmark Match", strength: 0.88 },
    { from: "phys_1", to: "engine_core", label: "Active Cluster", strength: 0.91 },
    { from: "phys_2", to: "engine_core", label: "Lighting & Crowd Signal", strength: 0.79 },
    { from: "engine_core", to: "act_reroute", label: "Preventive Dispatch", strength: 0.96 },
  ];

  const crossDomainInsight = `DigitalShield detected ${digitalCategories.join(
    " & "
  )} signals (${digitalSeverity}/100) referencing commute landmarks that directly intersect ${
    effectivePhysical.length
  } active physical safety reports around ${effectivePhysical
    .map((p) => p.area)
    .join(" and ")}. Treating these together reveals a ${riskTier.toUpperCase()} cross-space convergence before tonight's commute window.`;

  const contextualRecommendations: CorrelationResult["contextualRecommendations"] = [
    {
      title: `Switch Away from ${primaryPhys.area}`,
      description: `Use NirbhayaNet Safer Route via staffed 24x7 checkpoints (Central Police Booth & Lakshmi 24x7 Plaza) instead of the flagged ${primaryPhys.lightingLevel.toLowerCase()} stretch.`,
      domain: "Route",
      urgency: "Immediate",
    },
    {
      title: "Pre-Alert Trusted Safety Circle",
      description: `Send automated departure & corridor check-in to Mother (Meera Sharma) & Colleague (Riya Nair) prior to ${preset.commuteWindow}.`,
      domain: "Circle",
      urgency: "Immediate",
    },
    {
      title: "Lock Cryptographic Evidence Snapshot",
      description: `Preserve the ${digitalPlatform} message + SHA-256 hash in the Evidence Vault before restricting the sender account.`,
      domain: "Evidence",
      urgency: "Immediate",
    },
    {
      title: "Shift Transit Window / Escort Overlap",
      description: `Depart 15 minutes earlier with peer transit overlap or wait inside ${
        primaryPhys.area.includes("Campus") ? "Women's Help Booth" : "Main Lobby Security"
      } until ride arrival.`,
      domain: "Timing",
      urgency: "Preventive",
    },
  ];

  const patternTimeline: PatternTimelineEvent[] = [
    {
      time: "18:15",
      domain: "Physical",
      title: `${primaryPhys.area} Flagged`,
      detail: `${primaryPhys.category}: ${primaryPhys.description}`,
      severity: primaryPhys.severity >= 8 ? "high" : "medium",
    },
    {
      time: "19:40",
      domain: "Physical",
      title: `${secondaryPhys.area} Corroborated`,
      detail: `${secondaryPhys.verifiedCount} community confirmations (${secondaryPhys.lightingLevel} lighting).`,
      severity: secondaryPhys.severity >= 8 ? "high" : "medium",
    },
    {
      time: "20:12",
      domain: "Digital",
      title: `DigitalShield Captured ${digitalPlatform} Threat`,
      detail: `Scored ${digitalSeverity}/100 (${digitalCategories.join(", ")}). Extracted landmark cue.`,
      severity: digitalSeverity >= 80 ? "critical" : "high",
    },
    {
      time: "20:13",
      domain: "Engine",
      title: `Cross-Domain Convergence Computed (${unifiedRiskIndex}/100)`,
      detail: `Linked online threat landmark to physical dark-zone cluster; generated safer route & circle pre-alert.`,
      severity: unifiedRiskIndex >= 80 ? "critical" : "high",
    },
  ];

  return {
    scenarioId: isCustom ? "custom-correlation" : preset.id,
    scenarioTitle: isCustom ? "Live Custom Threat + Commute Correlation" : preset.title,
    unifiedRiskIndex,
    riskTier,
    digitalSummary: {
      platform: digitalPlatform,
      severityScore: digitalSeverity,
      keyCue: isCustom
        ? input.customLocations?.join(" • ") || "Live Analyzed Message"
        : preset.keyCue,
      categories: digitalCategories,
    },
    matchedPhysicalSignals: effectivePhysical,
    crossDomainInsight,
    nodes,
    edges,
    contextualRecommendations,
    patternTimeline,
    isSimulated: !isCustom,
  };
}
