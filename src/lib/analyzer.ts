import crypto from "node:crypto";
import {
  GoogleGenAI,
  HarmBlockThreshold,
  HarmCategory,
  Type,
} from "@google/genai";
import { DIGITAL_SAMPLE_SCENARIOS, type SampleDigitalScenario } from "./samples";

const SAFETY_SETTINGS_OFF = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_NONE,
  },
];

const GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3-flash-preview",
  "gemini-2.5-flash",
];

let lastGeminiError: string | null = null;
let lastGeminiModelUsed: string | null = null;

export function getLastGeminiError(): string | null {
  return lastGeminiError;
}

export function getLastGeminiModel(): string | null {
  return lastGeminiModelUsed;
}

async function callGeminiJsonWithFallback(
  apiKey: string,
  contents: Parameters<GoogleGenAI["models"]["generateContent"]>[0]["contents"],
  responseJsonSchema: Record<string, unknown>
): Promise<string | null> {
  const ai = new GoogleGenAI({ apiKey });
  let errMsg: string | null = null;

  for (const model of GEMINI_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          safetySettings: SAFETY_SETTINGS_OFF,
          responseMimeType: "application/json",
          responseJsonSchema,
        },
      });
      if (response.text) {
        lastGeminiError = null;
        lastGeminiModelUsed = model;
        return response.text;
      }
    } catch (err) {
      errMsg = err instanceof Error ? err.message.slice(0, 180) : String(err).slice(0, 180);
    }
  }

  lastGeminiError = errMsg || "Gemini returned an empty response.";
  return null;
}
import type {
  DigitalAnalysisResult,
  HighlightedPhrase,
  ImpersonationCheckResult,
  ImpersonationIndicator,
  RecommendedAction,
  RiskLevel,
  ThreatCategory,
  ThreatDimensionScores,
} from "./types";

export { DIGITAL_SAMPLE_SCENARIOS, type SampleDigitalScenario };

interface RuleDefinition {
  regex: RegExp;
  category: ThreatCategory;
  weight: number;
  explanation: string;
}

const THREAT_RULES: RuleDefinition[] = [
  {
    regex:
      /\b(saw you leave|saw you at|following you|outside your|waiting (?:right )?outside|wait(?:ing)? (?:for you )?near|same metro|know where you live|know where you work|track(?:ing)? you|picha kar|ghar ke bahar|bahar milunga|peeche aa raha)\b/gi,
    category: "Stalking",
    weight: 30,
    explanation:
      "Indicates real-world physical surveillance, route tracking, or unwanted in-person interception.",
  },
  {
    regex:
      /\b(or else|stop ignoring|better reply|you(?:'ll| will) regret|within \d+ hour|otherwise (?:i|we)|if you don't reply|pay for|send ₹?\d+|no choice|agar block kiya|dekh lunga|paise bhej|varna)\b/gi,
    category: "Coercion",
    weight: 26,
    explanation:
      "Uses an ultimatum, extortion demand, or time-bound pressure to force compliance.",
  },
  {
    regex:
      /\b(deepfake|morphed|fake (?:profile|account)|backup account|using your photos|cloned account|impersonat(?:e|ing)|pretending to be|nude|edited video)\b/gi,
    category: "Impersonation",
    weight: 28,
    explanation:
      "Signals synthetic media abuse, non-consensual photo manipulation, or identity cloning.",
  },
  {
    regex:
      /\b(your (?:flat |home )?address|flat number|phone number|posted in (?:the )?(?:public )?channel|send this link to your (?:office|hr|family|parents|boss)|leak your|circulating in the group|doxx|viral kar dunga|group mein daal)\b/gi,
    category: "Doxxing",
    weight: 29,
    explanation:
      "Threatens non-consensual exposure of residential location, private media, or family/workplace contacts.",
  },
  {
    regex:
      /\b(watch your back|teach you a lesson|show up at your|shut up|worthless|ruin your life|destroy you|akeli milegi|sabak sikha)\b/gi,
    category: "Harassment",
    weight: 22,
    explanation: "Contains direct intimidation or hostile verbal aggression.",
  },
];

const LOCATION_REGEX =
  /\b(Kakadeo(?: Coaching Lane)?|Rawatpur(?: Crossing)?|Swaroop Nagar|Moti Jheel|Kanpur Central|IIT Kanpur|Hazratganj(?: Crossing)?|Charbagh|Gomti Nagar|1090 Chauraha|Alambagh|Andheri(?: West| East)?|Bandra(?: West| East)?|Dadar(?: TT)?|Kurla|Powai|Lower Parel|Rajiv Chowk(?: Exit \d+)?|Sector \d+|underpass|metro|hostel|gate \d+|station|crossing|coaching|flyover)\b/gi;

const TIME_REGEX =
  /\b(\d{1,2}(?::\d{2})?\s?(?:am|pm|AM|PM)|tonight|tomorrow(?: night)?|aaj raat|kal|late|evening|after dark|within \d+ hour)\b/gi;

function scoreToRiskLevel(score: number): RiskLevel {
  if (score >= 80) return "Critical";
  if (score >= 60) return "High";
  if (score >= 38) return "Elevated";
  if (score >= 16) return "Moderate";
  return "Low";
}

function inferToneAndIntent(
  score: number,
  categories: ThreatCategory[],
  locations: string[]
): { tone: string; intent: string } {
  if (score < 18) {
    return {
      tone: "Benign / Collaborative",
      intent: "Routine coordination or social check-in with no hostile markers.",
    };
  }
  if (categories.includes("Impersonation") && categories.includes("Coercion")) {
    return {
      tone: "Extortionate & Manipulative",
      intent: "Attempts financial or behavioral leverage using synthetic/cloned identity threats.",
    };
  }
  if (categories.includes("Stalking") && locations.length > 0) {
    return {
      tone: "Surveillance & Physical Intimidation",
      intent: `Demonstrates knowledge of physical routine (${locations[0]}) to induce fear and force contact.`,
    };
  }
  if (categories.includes("Doxxing")) {
    return {
      tone: "Reputational & Privacy Threat",
      intent: "Threatens exposure of private residence, phone number, or personal imagery.",
    };
  }
  return {
    tone: "Hostile / Coercive",
    intent: "Uses aggressive framing and pressure tactics to cross personal boundaries.",
  };
}

function buildHelplineGuidance(score: number, categories: ThreatCategory[]): string {
  if (score < 18) {
    return "No emergency escalation needed. Keep standard platform privacy controls enabled.";
  }
  if (categories.includes("Impersonation") || categories.includes("Doxxing")) {
    return "India Helplines: Dial 1930 (National Cyber Crime) or file at cybercrime.gov.in with your SHA-256 Vault export. For immediate physical threat dial 112 / 181 (Women Helpline) / 1090 (UP) / 103 (Mumbai).";
  }
  return "Immediate Safety Helplines: 112 (National Emergency), 181 (Women Helpline), 1090 (UP Women Power Line — Kanpur/Lucknow), 103 (Mumbai Police Women Helpline). Preserve evidence before blocking.";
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
          "Verify evening transit lighting on Physical Safety (Kanpur / Lucknow / Mumbai) before heading out.",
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
        "Preserve the unedited text, sender handle, timestamp, and cryptographic hash before blocking or deleting.",
      priority: "Immediate",
      actionType: "preserve",
    },
  ];

  if (extractedLocations.length > 0 || categories.includes("Stalking")) {
    actions.push({
      id: "act_reroute",
      title: `Avoid ${extractedLocations[0] || "Mentioned Transit Corridor"} & Reroute`,
      detail:
        "Switch to a staffed 24x7 Safe-Haven corridor on the live Safety Map and skip solo unlit stretches.",
      priority: "Immediate",
      actionType: "reroute",
    });
  }

  if (score >= 55) {
    actions.push({
      id: "act_notify",
      title: "Send Pre-Alert to Trusted Safety Circle",
      detail:
        "Share departure window and live corridor with pre-alert emergency contacts in your Dashboard.",
      priority: "High",
      actionType: "notify",
    });
  }

  actions.push({
    id: "act_block",
    title: categories.includes("Impersonation")
      ? "File Cyber Takedown + Export Dossier"
      : "Restrict Account & Prepare Escalation Log",
    detail: categories.includes("Impersonation")
      ? "Report clone handle on-platform + cybercrime.gov.in (1930) attaching the Evidence Vault SHA-256 report."
      : "Mute/restrict sender (to preserve incoming threat logs silently) and escalate if contact continues.",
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
    rawScore += 12;
  }
  if (timeMatches.length > 0 && highlightedPhrases.length > 0) {
    rawScore += 7;
  }

  const severityScore = Math.max(3, Math.min(98, rawScore));
  const riskLevel = scoreToRiskLevel(severityScore);

  const categories: ThreatCategory[] =
    categoryScores.size > 0
      ? Array.from(categoryScores.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([cat]) => cat)
      : ["Safe"];

  const dimensionScores: ThreatDimensionScores = {
    psychologicalPressure: Math.min(
      98,
      (categoryScores.get("Coercion") || 0) * 2 + (categoryScores.get("Harassment") || 0) + 6
    ),
    physicalStalkingRisk: Math.min(
      98,
      (categoryScores.get("Stalking") || 0) * 2 + (locationMatches.length > 0 && highlightedPhrases.length > 0 ? 22 : 4)
    ),
    privacyDoxxingRisk: Math.min(
      98,
      (categoryScores.get("Doxxing") || 0) * 2 + 5
    ),
    identityDeceptionRisk: Math.min(
      98,
      (categoryScores.get("Impersonation") || 0) * 2 + 4
    ),
  };

  const { tone, intent } = inferToneAndIntent(severityScore, categories, locationMatches);
  const confidenceScore =
    highlightedPhrases.length >= 2 ? 94 : highlightedPhrases.length === 1 ? 86 : 91;

  const reasoning =
    highlightedPhrases.length === 0
      ? "Explainable lexical + contextual scan found zero coercive ultimatums, surveillance markers, identity cloning indicators, or doxxing threats. Context appears benign."
      : `Detected ${highlightedPhrases.length} high-signal indicator${
          highlightedPhrases.length > 1 ? "s" : ""
        } spanning ${categories.join(", ")}.${
          locationMatches.length > 0
            ? ` Real-world physical landmark detected (${locationMatches.join(", ")}), elevating cross-space commute risk.`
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
    confidenceScore,
    detectedTone: tone,
    intentSummary: intent,
    riskLevel,
    categories,
    dimensionScores,
    highlightedPhrases,
    reasoning,
    recommendedActions: buildRecommendedActions(
      severityScore,
      categories,
      locationMatches
    ),
    extractedLocations: locationMatches,
    extractedTimeCues: timeMatches,
    helplineGuidance: buildHelplineGuidance(severityScore, categories),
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
    const responseText = await callGeminiJsonWithFallback(
      apiKey,
      `You are NirbhayaNet DigitalShield, an expert trauma-informed women's digital & physical safety forensics AI.
Analyze the following ${sourcePlatform} message (which may be in English, Hindi, or Hinglish).
Return exact verbatim substrings from the message in highlightedPhrases, explain why each phrase is dangerous or manipulative, compute severityScore (0-100), confidenceScore (0-100), detectedTone, intentSummary, dimensionScores (0-100 for psychologicalPressure, physicalStalkingRisk, privacyDoxxingRisk, identityDeceptionRisk), categories from [Harassment, Stalking, Coercion, Impersonation, Doxxing, Safe], physical landmarks in extractedLocations, time cues in extractedTimeCues, and concise explainable reasoning.

Message:
"""${message}"""`,
      {
        type: Type.OBJECT,
        properties: {
          severityScore: { type: Type.INTEGER },
          confidenceScore: { type: Type.INTEGER },
          detectedTone: { type: Type.STRING },
          intentSummary: { type: Type.STRING },
          categories: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          dimensionScores: {
            type: Type.OBJECT,
            properties: {
              psychologicalPressure: { type: Type.INTEGER },
              physicalStalkingRisk: { type: Type.INTEGER },
              privacyDoxxingRisk: { type: Type.INTEGER },
              identityDeceptionRisk: { type: Type.INTEGER },
            },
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
          "confidenceScore",
          "detectedTone",
          "intentSummary",
          "categories",
          "dimensionScores",
          "reasoning",
          "highlightedPhrases",
          "extractedLocations",
          "extractedTimeCues",
        ],
      }
    );

    if (!responseText) return baseline;
    const parsed = JSON.parse(responseText) as {
      severityScore?: number;
      confidenceScore?: number;
      detectedTone?: string;
      intentSummary?: string;
      categories?: string[];
      dimensionScores?: Partial<ThreatDimensionScores>;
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

    const confidenceScore =
      typeof parsed.confidenceScore === "number"
        ? Math.max(50, Math.min(99, Math.round(parsed.confidenceScore)))
        : baseline.confidenceScore;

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

    const dims: ThreatDimensionScores = {
      psychologicalPressure:
        typeof parsed.dimensionScores?.psychologicalPressure === "number"
          ? Math.max(0, Math.min(100, Math.round(parsed.dimensionScores.psychologicalPressure)))
          : baseline.dimensionScores.psychologicalPressure,
      physicalStalkingRisk:
        typeof parsed.dimensionScores?.physicalStalkingRisk === "number"
          ? Math.max(0, Math.min(100, Math.round(parsed.dimensionScores.physicalStalkingRisk)))
          : baseline.dimensionScores.physicalStalkingRisk,
      privacyDoxxingRisk:
        typeof parsed.dimensionScores?.privacyDoxxingRisk === "number"
          ? Math.max(0, Math.min(100, Math.round(parsed.dimensionScores.privacyDoxxingRisk)))
          : baseline.dimensionScores.privacyDoxxingRisk,
      identityDeceptionRisk:
        typeof parsed.dimensionScores?.identityDeceptionRisk === "number"
          ? Math.max(0, Math.min(100, Math.round(parsed.dimensionScores.identityDeceptionRisk)))
          : baseline.dimensionScores.identityDeceptionRisk,
    };

    return {
      ...baseline,
      severityScore,
      confidenceScore,
      detectedTone: parsed.detectedTone || baseline.detectedTone,
      intentSummary: parsed.intentSummary || baseline.intentSummary,
      riskLevel: scoreToRiskLevel(severityScore),
      categories: finalCategories,
      dimensionScores: dims,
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
      helplineGuidance: buildHelplineGuidance(severityScore, finalCategories),
      analyzedBy: "gemini",
    };
  } catch (err) {
    lastGeminiError = err instanceof Error ? err.message.slice(0, 180) : String(err).slice(0, 180);
    return baseline;
  }
}

export async function analyzeScreenshotWithAI(input: {
  imageBase64: string;
  mimeType: string;
  sourcePlatform: string;
  captionText?: string;
}): Promise<DigitalAnalysisResult> {
  const createdAt = new Date().toISOString();
  const cleanBase64 = input.imageBase64.replace(/^data:[^;]+;base64,/, "");
  const sha256Hash = crypto
    .createHash("sha256")
    .update(Buffer.from(cleanBase64, "base64"))
    .update(`|${input.sourcePlatform}|${createdAt}`)
    .digest("hex");

  const fallbackText =
    input.captionText?.trim() ||
    "Uploaded chat screenshot preserved with cryptographic SHA-256 fingerprint.";
  const baseline = deterministicAnalyzeMessage(fallbackText, input.sourcePlatform);
  baseline.sha256Hash = sha256Hash;
  baseline.imageAnalyzed = true;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      ...baseline,
      extractedTranscript: input.captionText?.trim() || undefined,
      reasoning: input.captionText?.trim()
        ? `${baseline.reasoning} Screenshot image hashed with SHA-256.`
        : "Screenshot preserved with forensic SHA-256 hash. Add GEMINI_API_KEY in Vercel to enable automatic OCR text extraction from chat screenshots, or paste message text alongside the image.",
    };
  }

  try {
    const responseText = await callGeminiJsonWithFallback(
      apiKey,
      [
        {
          role: "user",
          parts: [
            {
              text: `You are NirbhayaNet DigitalShield Vision Forensics AI.
Read all text visible in this ${input.sourcePlatform} chat/DM/social screenshot (English, Hindi, or Hinglish).
1. Transcribe the threatening/relevant messages verbatim into extractedTranscript.
2. Identify verbatim dangerous substrings in highlightedPhrases with explanations.
3. Score severityScore (0-100), confidenceScore (0-100), detectedTone, intentSummary, dimensionScores (psychologicalPressure, physicalStalkingRisk, privacyDoxxingRisk, identityDeceptionRisk), categories from [Harassment, Stalking, Coercion, Impersonation, Doxxing, Safe], physical locations in extractedLocations, and time cues in extractedTimeCues.
${input.captionText ? `User context note: ${input.captionText}` : ""}`,
            },
            {
              inlineData: {
                mimeType: input.mimeType || "image/png",
                data: cleanBase64,
              },
            },
          ],
        },
      ],
      {
        type: Type.OBJECT,
        properties: {
          extractedTranscript: { type: Type.STRING },
          severityScore: { type: Type.INTEGER },
          confidenceScore: { type: Type.INTEGER },
          detectedTone: { type: Type.STRING },
          intentSummary: { type: Type.STRING },
          categories: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          dimensionScores: {
            type: Type.OBJECT,
            properties: {
              psychologicalPressure: { type: Type.INTEGER },
              physicalStalkingRisk: { type: Type.INTEGER },
              privacyDoxxingRisk: { type: Type.INTEGER },
              identityDeceptionRisk: { type: Type.INTEGER },
            },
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
          "extractedTranscript",
          "severityScore",
          "confidenceScore",
          "detectedTone",
          "intentSummary",
          "categories",
          "dimensionScores",
          "reasoning",
          "highlightedPhrases",
          "extractedLocations",
          "extractedTimeCues",
        ],
      }
    );

    if (!responseText) return baseline;
    const parsed = JSON.parse(responseText) as {
      extractedTranscript?: string;
      severityScore?: number;
      confidenceScore?: number;
      detectedTone?: string;
      intentSummary?: string;
      categories?: string[];
      dimensionScores?: Partial<ThreatDimensionScores>;
      reasoning?: string;
      highlightedPhrases?: Array<{
        phrase?: string;
        category?: string;
        explanation?: string;
      }>;
      extractedLocations?: string[];
      extractedTimeCues?: string[];
    };

    const transcript = parsed.extractedTranscript?.trim() || fallbackText;
    const validCategories = (parsed.categories || []).filter((c): c is ThreatCategory =>
      ["Harassment", "Stalking", "Coercion", "Impersonation", "Doxxing", "Safe"].includes(c)
    );
    const finalCategories: ThreatCategory[] =
      validCategories.length > 0 ? validCategories : baseline.categories;
    const severityScore =
      typeof parsed.severityScore === "number"
        ? Math.max(0, Math.min(100, Math.round(parsed.severityScore)))
        : baseline.severityScore;
    const confidenceScore =
      typeof parsed.confidenceScore === "number"
        ? Math.max(55, Math.min(99, Math.round(parsed.confidenceScore)))
        : 92;

    const phrases: HighlightedPhrase[] = (parsed.highlightedPhrases || [])
      .filter((p) => p.phrase)
      .map((p) => ({
        phrase: p.phrase!,
        category: (["Harassment", "Stalking", "Coercion", "Impersonation", "Doxxing", "Safe"].includes(
          p.category || ""
        )
          ? p.category
          : "Harassment") as ThreatCategory,
        weight: 24,
        explanation: p.explanation || "Extracted visually from screenshot by Gemini Vision.",
      }));

    const finalLocations = parsed.extractedLocations || [];

    return {
      ...baseline,
      message: transcript,
      extractedTranscript: transcript,
      imageAnalyzed: true,
      severityScore,
      confidenceScore,
      detectedTone: parsed.detectedTone || baseline.detectedTone,
      intentSummary: parsed.intentSummary || baseline.intentSummary,
      riskLevel: scoreToRiskLevel(severityScore),
      categories: finalCategories,
      dimensionScores: {
        psychologicalPressure: Math.max(
          0,
          Math.min(100, Math.round(parsed.dimensionScores?.psychologicalPressure ?? severityScore))
        ),
        physicalStalkingRisk: Math.max(
          0,
          Math.min(100, Math.round(parsed.dimensionScores?.physicalStalkingRisk ?? 20))
        ),
        privacyDoxxingRisk: Math.max(
          0,
          Math.min(100, Math.round(parsed.dimensionScores?.privacyDoxxingRisk ?? 20))
        ),
        identityDeceptionRisk: Math.max(
          0,
          Math.min(100, Math.round(parsed.dimensionScores?.identityDeceptionRisk ?? 20))
        ),
      },
      highlightedPhrases: phrases.length > 0 ? phrases : baseline.highlightedPhrases,
      reasoning: parsed.reasoning || baseline.reasoning,
      extractedLocations: finalLocations,
      extractedTimeCues: parsed.extractedTimeCues || [],
      recommendedActions: buildRecommendedActions(
        severityScore,
        finalCategories,
        finalLocations
      ),
      helplineGuidance: buildHelplineGuidance(severityScore, finalCategories),
      analyzedBy: "gemini",
      sha256Hash,
    };
  } catch (err) {
    lastGeminiError = err instanceof Error ? err.message.slice(0, 180) : String(err).slice(0, 180);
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
