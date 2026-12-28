import crypto from "node:crypto";
import { GoogleGenAI, Type } from "@google/genai";
import type {
  DigitalAnalysisResult,
  HighlightedPhrase,
  ImpersonationCheckResult,
  ImpersonationIndicator,
  RecommendedAction,
  RiskLevel,
  ThreatCategory,
} from "./types";

export interface SampleDigitalScenario {
  id: string;
  label: string;
  platform: string;
  message: string;
  tag: string;
}

export const DIGITAL_SAMPLE_SCENARIOS: SampleDigitalScenario[] = [
  {
    id: "stalking-commute",
    label: "Coercive Stalking DM",
    platform: "Instagram DM",
    tag: "Stalking + Commute Cue",
    message:
      "I saw you leave Rajiv Chowk Exit 4 at 8:45 pm again in that maroon coat. Stop ignoring my DMs or I will wait right outside Sector 18 underpass tomorrow night. Better reply before your metro arrives.",
  },
  {
    id: "impersonation-deepfake",
    label: "Impersonation / Deepfake Threat",
    platform: "Telegram",
    tag: "Impersonation + Blackmail",
    message:
      "We already made a backup account @ananya.sharma_private using your photos and morphed deepfake clips. Send ₹15,000 or reply within 1 hour, otherwise we send this link to your office HR and family group.",
  },
  {
    id: "doxxing-hostel",
    label: "Doxxing Attempt",
    platform: "WhatsApp",
    tag: "Doxxing + Intimidation",
    message:
      "Your flat address near North Campus Hostel Road and your phone number are already posted in the public channel. Keep talking and everyone will show up at your gate tonight. Watch your back.",
  },
  {
    id: "safe-normal",
    label: "Safe Normal Message",
    platform: "Slack / Team Chat",
    tag: "Benign Baseline",
    message:
      "Hey Ananya! Quick reminder that our design review moved to 4:30 PM at Gate 1 main lobby cafe. Let me know if you want to share a cab back toward the metro station afterwards.",
  },
];

interface RuleDefinition {
  regex: RegExp;
  category: ThreatCategory;
  weight: number;
  explanation: string;
}

const THREAT_RULES: RuleDefinition[] = [
  {
    regex: /\b(saw you leave|saw you at|following you|outside your|waiting (?:right )?outside|wait(?:ing)? (?:for you )?near|same metro|know where you live|know where you work|track(?:ing)? you)\b/gi,
    category: "Stalking",
    weight: 30,
    explanation: "Indicates real-world physical surveillance or unwanted location tracking.",
  },
  {
    regex: /\b(or else|stop ignoring|better reply|you(?:'ll| will) regret|within \d+ hour|otherwise (?:i|we)|if you don't reply|pay for|send ₹?\d+|no choice)\b/gi,
    category: "Coercion",
    weight: 26,
    explanation: "Uses an ultimatum, deadline pressure, or conditional threat to force compliance.",
  },
  {
    regex: /\b(deepfake|morphed|fake (?:profile|account)|backup account|using your photos|cloned account|impersonat(?:e|ing)|pretending to be)\b/gi,
    category: "Impersonation",
    weight: 28,
    explanation: "Signals synthetic media abuse or unauthorized identity replication.",
  },
  {
    regex: /\b(your (?:flat |home )?address|phone number|posted in (?:the )?(?:public )?channel|send this link to your (?:office|hr|family|parents|boss)|leak your|circulating in the group|doxx)\b/gi,
    category: "Doxxing",
    weight: 29,
    explanation: "Threatens non-consensual exposure of private residence, contacts, or reputation.",
  },
  {
    regex: /\b(watch your back|teach you a lesson|show up at your|shut up|worthless|ruin your life|destroy you)\b/gi,
    category: "Harassment",
    weight: 22,
    explanation: "Contains direct intimidation or hostile verbal aggression.",
  },
];

const LOCATION_REGEX =
  /\b(Rajiv Chowk(?: Exit \d+)?|Sector \d+(?: Underpass)?|North Campus(?: Hostel Road)?|Indira Tech Park(?: Gate \d+)?|Lakshmi Market|Central Bus Terminal|Vasant Vihar|Connaught|underpass|metro|hostel|gate \d+|station|bus terminal|footbridge)\b/gi;

const TIME_REGEX =
  /\b(\d{1,2}(?::\d{2})?\s?(?:am|pm|AM|PM)|tonight|tomorrow(?: night)?|late|evening|after dark|within \d+ hour)\b/gi;

function scoreToRiskLevel(score: number): RiskLevel {
  if (score >= 80) return "Critical";
  if (score >= 60) return "High";
  if (score >= 38) return "Elevated";
  if (score >= 16) return "Moderate";
  return "Low";
}

function buildRecommendedActions(
  score: number,
  categories: ThreatCategory[],
  extractedLocations: string[]
): RecommendedAction[] {
  if (score < 18) {
    return [
      {
        id: "act_safe_1",
        title: "No Immediate Threat Detected",
        detail:
          "Message language shows collaborative context without surveillance, coercion, or doxxing markers.",
        priority: "Advisory",
        actionType: "block",
      },
      {
        id: "act_safe_2",
        title: "Optional Routine Route Check",
        detail:
          "Still verify evening transit lighting on Physical Safety before heading out.",
        priority: "Advisory",
        actionType: "reroute",
      },
    ];
  }

  const actions: RecommendedAction[] = [
    {
      id: "act_preserve",
      title: "Lock SHA-256 Snapshot in Evidence Vault",
      detail:
        "Preserve the unedited text, platform metadata, and cryptographic hash before blocking or deleting.",
      priority: "Immediate",
      actionType: "preserve",
    },
  ];

  if (extractedLocations.length > 0 || categories.includes("Stalking")) {
    actions.push({
      id: "act_reroute",
      title: `Avoid ${extractedLocations[0] || "Mentioned Transit Corridor"} & Reroute`,
      detail:
        "Cross-reference mentioned landmarks in Physical Safety and switch to a well-lit Safe-Haven corridor.",
      priority: "Immediate",
      actionType: "reroute",
    });
  }

  if (score >= 60) {
    actions.push({
      id: "act_notify",
      title: "Send Pre-Alert to Trusted Safety Circle",
      detail:
        "Notify your pre-alert emergency contacts with departure time and live safer-route corridor.",
      priority: "High",
      actionType: "notify",
    });
  }

  actions.push({
    id: "act_block",
    title: "Restrict Account & Export Incident Dossier",
    detail:
      categories.includes("Impersonation")
        ? "Report impersonation handle on-platform using preserved Evidence Vault hash and notify HR/campus cell."
        : "Mute/restrict sender (avoid tipping off before evidence capture) and prepare escalation report if contact persists.",
    priority: score >= 75 ? "High" : "Advisory",
    actionType: score >= 75 ? "escalate" : "block",
  });

  return actions;
}

export function deterministicAnalyzeMessage(
  message: string,
  sourcePlatform: string
): DigitalAnalysisResult {
  const createdAt = new Date().toISOString();
  const sha256Hash = crypto
    .createHash("sha256")
    .update(`${sourcePlatform}|${message}|${createdAt}`)
    .digest("hex");

  const highlightedPhrases: HighlightedPhrase[] = [];
  const categoryScores = new Map<ThreatCategory, number>();
  const seenPhrases = new Set<string>();

  for (const rule of THREAT_RULES) {
    const matches = message.matchAll(rule.regex);
    for (const match of matches) {
      const matchedText = match[0];
      const norm = matchedText.toLowerCase();
      if (!seenPhrases.has(norm)) {
        seenPhrases.add(norm);
        highlightedPhrases.push({
          phrase: matchedText,
          category: rule.category,
          weight: rule.weight,
          explanation: rule.explanation,
        });
      }
      categoryScores.set(
        rule.category,
        (categoryScores.get(rule.category) || 0) + rule.weight
      );
    }
  }

  const locationMatches = Array.from(
    new Set(Array.from(message.matchAll(LOCATION_REGEX)).map((m) => m[0]))
  );
  const timeMatches = Array.from(
    new Set(Array.from(message.matchAll(TIME_REGEX)).map((m) => m[0]))
  );

  let rawScore = 4;
  for (const val of categoryScores.values()) {
    rawScore += val;
  }
  if (locationMatches.length > 0 && highlightedPhrases.length > 0) {
    rawScore += 10;
  }
  if (timeMatches.length > 0 && highlightedPhrases.length > 0) {
    rawScore += 6;
  }

  const severityScore = Math.max(3, Math.min(98, rawScore));
  const riskLevel = scoreToRiskLevel(severityScore);

  const categories: ThreatCategory[] =
    categoryScores.size > 0
      ? Array.from(categoryScores.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([cat]) => cat)
      : ["Safe"];

  const reasoning =
    highlightedPhrases.length === 0
      ? "Explainable lexical scan found zero coercive ultimatums, surveillance markers, identity cloning indicators, or doxxing threats. Context appears benign."
      : `Detected ${highlightedPhrases.length} high-signal indicator${
          highlightedPhrases.length > 1 ? "s" : ""
        } spanning ${categories.join(", ")}.${
          locationMatches.length > 0
            ? ` Real-world physical reference detected (${locationMatches.join(", ")}), elevating cross-space risk.`
            : ""
        }${
          timeMatches.length > 0
            ? ` Temporal pressure cues (${timeMatches.join(", ")}) indicate time-bound urgency.`
            : ""
        }`;

  return {
    id: `scan_${crypto.randomUUID().slice(0, 8)}`,
    message,
    sourcePlatform,
    severityScore,
    riskLevel,
    categories,
    highlightedPhrases,
    reasoning,
    recommendedActions: buildRecommendedActions(
      severityScore,
      categories,
      locationMatches
    ),
    extractedLocations: locationMatches,
    extractedTimeCues: timeMatches,
    analyzedBy: "heuristic-engine",
    sha256Hash,
    createdAt,
  };
}

export async function analyzeMessageWithAI(
  message: string,
  sourcePlatform: string
): Promise<DigitalAnalysisResult> {
  const baseline = deterministicAnalyzeMessage(message, sourcePlatform);
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return baseline;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze this ${sourcePlatform} message for women's digital & physical safety risks. Extract exact substrings from the message as highlightedPhrases, explain why each phrase is risky, score severity 0-100, classify categories from [Harassment, Stalking, Coercion, Impersonation, Doxxing, Safe], extract any physical location landmarks and time cues, and provide actionable next steps.\n\nMessage:\n"""${message}"""`,
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: {
          type: Type.OBJECT,
          properties: {
            severityScore: { type: Type.INTEGER },
            categories: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            reasoning: { type: Type.STRING },
            highlightedPhrases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phrase: { type: Type.STRING },
                  category: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                },
              },
            },
            extractedLocations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            extractedTimeCues: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          propertyOrdering: [
            "severityScore",
            "categories",
            "reasoning",
            "highlightedPhrases",
            "extractedLocations",
            "extractedTimeCues",
          ],
        },
      },
    });

    if (!response.text) return baseline;
    const parsed = JSON.parse(response.text) as {
      severityScore?: number;
      categories?: string[];
      reasoning?: string;
      highlightedPhrases?: Array<{
        phrase?: string;
        category?: string;
        explanation?: string;
      }>;
      extractedLocations?: string[];
      extractedTimeCues?: string[];
    };

    const validCategories = (parsed.categories || []).filter((c): c is ThreatCategory =>
      ["Harassment", "Stalking", "Coercion", "Impersonation", "Doxxing", "Safe"].includes(c)
    );
    const severityScore =
      typeof parsed.severityScore === "number"
        ? Math.max(0, Math.min(100, Math.round(parsed.severityScore)))
        : baseline.severityScore;

    const phrases: HighlightedPhrase[] = (parsed.highlightedPhrases || [])
      .filter((p) => p.phrase && message.toLowerCase().includes(p.phrase.toLowerCase()))
      .map((p) => ({
        phrase: p.phrase!,
        category: (["Harassment", "Stalking", "Coercion", "Impersonation", "Doxxing", "Safe"].includes(
          p.category || ""
        )
          ? p.category
          : "Harassment") as ThreatCategory,
        weight: 22,
        explanation: p.explanation || "Flagged by Gemini safety reasoning.",
      }));

    const finalCategories: ThreatCategory[] =
      validCategories.length > 0 ? validCategories : baseline.categories;
    const finalLocations =
      parsed.extractedLocations && parsed.extractedLocations.length > 0
        ? parsed.extractedLocations
        : baseline.extractedLocations;

    return {
      ...baseline,
      severityScore,
      riskLevel: scoreToRiskLevel(severityScore),
      categories: finalCategories,
      highlightedPhrases: phrases.length > 0 ? phrases : baseline.highlightedPhrases,
      reasoning: parsed.reasoning || baseline.reasoning,
      extractedLocations: finalLocations,
      extractedTimeCues:
        parsed.extractedTimeCues && parsed.extractedTimeCues.length > 0
          ? parsed.extractedTimeCues
          : baseline.extractedTimeCues,
      recommendedActions: buildRecommendedActions(
        severityScore,
        finalCategories,
        finalLocations
      ),
      analyzedBy: "gemini",
    };
  } catch {
    return baseline;
  }
}

export function checkImpersonationRisk(input: {
  handle: string;
  claimedName: string;
  platform: string;
  accountAgeDays: number;
  usesUserPhotos: boolean;
  suspiciousBioLink: boolean;
  urgentDmRequests: boolean;
}): ImpersonationCheckResult {
  const indicators: ImpersonationIndicator[] = [];
  let riskScore = 8;

  const hasCloneTokens = /(_official|_backup|_private|_real|\.vip|\d{2,}|__)/i.test(
    input.handle
  );
  if (hasCloneTokens) {
    riskScore += 28;
    indicators.push({
      label: "Lookalike Handle Pattern",
      status: "flagged",
      detail: `Handle "${input.handle}" uses common clone suffixes (_official/_backup/_private or numeric padding).`,
    });
  } else {
    indicators.push({
      label: "Lookalike Handle Pattern",
      status: "clear",
      detail: "Handle structure does not exhibit typical impersonation suffix patterns.",
    });
  }

  if (input.accountAgeDays < 30) {
    riskScore += 24;
    indicators.push({
      label: "Account Freshness",
      status: "flagged",
      detail: `Account created ${input.accountAgeDays} days ago — high correlation with disposable clone profiles.`,
    });
  } else if (input.accountAgeDays < 120) {
    riskScore += 12;
    indicators.push({
      label: "Account Freshness",
      status: "caution",
      detail: `Moderately recent profile (${input.accountAgeDays} days old). Verify mutual network history.`,
    });
  } else {
    indicators.push({
      label: "Account Freshness",
      status: "clear",
      detail: `Established account tenure (${input.accountAgeDays} days).`,
    });
  }

  if (input.usesUserPhotos) {
    riskScore += 25;
    indicators.push({
      label: "Unauthorized Photo Reuse",
      status: "flagged",
      detail: "Profile avatar/posts mirror existing personal media without provenance.",
    });
  } else {
    indicators.push({
      label: "Unauthorized Photo Reuse",
      status: "clear",
      detail: "No mirrored personal avatar reported.",
    });
  }

  if (input.suspiciousBioLink) {
    riskScore += 12;
    indicators.push({
      label: "External Link / Redirect Risk",
      status: "flagged",
      detail: "Bio contains unverified external mirror or off-platform bait link.",
    });
  } else {
    indicators.push({
      label: "External Link / Redirect Risk",
      status: "clear",
      detail: "No suspicious redirect link flagged in bio metadata.",
    });
  }

  if (input.urgentDmRequests) {
    riskScore += 10;
    indicators.push({
      label: "Coercive Contact Solicitation",
      status: "caution",
      detail: "Account is messaging contacts/followers requesting money, private photos, or rapid replies.",
    });
  }

  const clamped = Math.min(97, riskScore);
  const verdict =
    clamped >= 65
      ? "Likely Impersonation"
      : clamped >= 35
      ? "Suspicious Clone"
      : "Low Impersonation Risk";

  return {
    handle: input.handle,
    claimedName: input.claimedName,
    platform: input.platform,
    riskScore: clamped,
    verdict,
    indicators,
    summary:
      clamped >= 65
        ? `High-confidence impersonation signature (${clamped}/100) on ${input.platform}. Preserve profile URL and archive handle metadata before filing takedown.`
        : clamped >= 35
        ? `Moderate clone indicators (${clamped}/100). Alert mutual contacts not to engage with ${input.handle}.`
        : `Low impersonation signal (${clamped}/100). Routine verification checks look clean.`,
  };
}
