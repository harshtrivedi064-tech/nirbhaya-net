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
    id: "kanpur-stalker-commute",
    title: "Kanpur Stalker DM + Rawatpur / Kakadeo Alert",
    subtitle:
      "Instagram DM naming Kakadeo Coaching Lane & Rawatpur Crossing overlaps with unlit crossing & harassment cluster",
    digitalPlatform: "Instagram DM",
    digitalMessage:
      "I saw you leave Kakadeo Coaching Lane at 8:45 pm again. Stop ignoring my DMs or I will wait right outside Rawatpur Crossing tomorrow night.",
    digitalSeverity: 92,
    digitalCategories: ["Stalking", "Coercion", "Harassment"],
    keyCue: "Kakadeo Coaching Lane • Rawatpur Crossing • 8:45 PM",
    targetKeywords: ["Kakadeo", "Rawatpur", "Kanpur"],
    commuteWindow: "20:15 – 21:45 IST",
  },
  {
    id: "lucknow-doxxing-hazratganj",
    title: "Lucknow Hinglish Doxxing + Hussainganj Alert",
    subtitle:
      "WhatsApp intimidation mentioning Hazratganj & Hussainganj overlaps with Lucknow dark-zone reports",
    digitalPlatform: "WhatsApp",
    digitalMessage:
      "Agar block kiya toh teri photos viral kar dunga aur ghar ke bahar Hazratganj Crossing pe milunga aaj raat.",
    digitalSeverity: 87,
    digitalCategories: ["Doxxing", "Coercion", "Stalking"],
    keyCue: "Hazratganj / Hussainganj • Tonight • Viral Exposure Threat",
    targetKeywords: ["Hussainganj", "Aminabad", "Polytechnic"],
    commuteWindow: "20:00 – 22:00 IST",
  },
  {
    id: "mumbai-shift-andheri",
    title: "Mumbai Shift Coercion + MIDC / Bandra Skywalk",
    subtitle:
      "Telegram threat targeting Andheri East MIDC & Bandra exit overlaps with late-night Mumbai corridor alerts",
    digitalPlatform: "Telegram",
    digitalMessage:
      "Leaving Andheri East MIDC Lane alone after 9 PM? Better answer before you reach Bandra East Skywalk.",
    digitalSeverity: 85,
    digitalCategories: ["Coercion", "Stalking"],
    keyCue: "Andheri East MIDC • Bandra East Skywalk • After 9 PM",
    targetKeywords: ["Andheri East", "Bandra East", "Kurla"],
    commuteWindow: "21:00 – 22:45 IST",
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
        inc.city.toLowerCase().includes(kw.toLowerCase()) ||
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
        ? input.customLocations?.join(", ") || "Commute Landmark Cue"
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
      label: `${primaryPhys.area} (${primaryPhys.city.toUpperCase()})`,
      domain: "physical",
      sublabel: `${primaryPhys.category} • Sev ${primaryPhys.severity}/10`,
      score: primaryPhys.severity * 10,
      x: 770,
      y: 110,
    },
    {
      id: "phys_2",
      label: `${secondaryPhys.area} (${secondaryPhys.city.toUpperCase()})`,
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
  )} signals (${digitalSeverity}/100) referencing landmarks in ${primaryPhys.city.toUpperCase()} that directly intersect ${
    effectivePhysical.length
  } active physical safety reports around ${effectivePhysical
    .map((p) => p.area)
    .join(" and ")}. Treating these together reveals a ${riskTier.toUpperCase()} cross-space convergence before tonight's commute window.`;

  const contextualRecommendations: CorrelationResult["contextualRecommendations"] = [
    {
      title: `Bypass ${primaryPhys.area}`,
      description: `${primaryPhys.safetyTip} Nearest Safe-Haven: ${primaryPhys.nearestSafeHaven}.`,
      domain: "Route",
      urgency: "Immediate",
    },
    {
      title: "Pre-Alert Trusted Safety Circle",
      description: `Send automated departure & live corridor check-in to Mother (Meera Sharma) & Colleague (Riya Nair) prior to ${preset.commuteWindow}.`,
      domain: "Circle",
      urgency: "Immediate",
    },
    {
      title: "Lock Cryptographic Evidence Snapshot",
      description: `Preserve the ${digitalPlatform} message + SHA-256 hash in Evidence Vault (ready for 1930 Cyber Crime / 1090 / 103 helpline).`,
      domain: "Evidence",
      urgency: "Immediate",
    },
    {
      title: "Shift Transit Window / Peer Overlap",
      description: `Depart 15 minutes earlier with peer transit overlap or wait inside ${primaryPhys.nearestSafeHaven} until verified transport arrives.`,
      domain: "Timing",
      urgency: "Preventive",
    },
  ];

  const patternTimeline: PatternTimelineEvent[] = [
    {
      time: "18:15",
      domain: "Physical",
      title: `${primaryPhys.area} Flagged (${primaryPhys.city.toUpperCase()})`,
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
