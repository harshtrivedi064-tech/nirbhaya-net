import { NextRequest, NextResponse } from "next/server";
import {
  analyzeMessageWithAI,
  analyzeScreenshotWithAI,
  checkImpersonationRisk,
  DIGITAL_SAMPLE_SCENARIOS,
  getLastGeminiError,
  getLastGeminiModel,
} from "@/lib/analyzer";
import { getEffectiveUserId } from "@/lib/auth";
import { getDbDiagnostic, getStorageBackendStatus, recordRecentScan } from "@/lib/db";

export async function GET() {
  const storageBackend = await getStorageBackendStatus();
  const dbDiag = getDbDiagnostic();
  return NextResponse.json({
    samples: DIGITAL_SAMPLE_SCENARIOS,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    geminiModel: getLastGeminiModel(),
    geminiError: getLastGeminiError(),
    storageBackend,
    dbConfigured: dbDiag.dbConfigured,
    dbHost: dbDiag.dbHost,
    dbError: dbDiag.dbError,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;

    if (body.mode === "impersonation") {
      const handle = String(body.handle || "").trim();
      const claimedName = String(body.claimedName || "Ananya Sharma").trim();
      const platform = String(body.platform || "Instagram").trim();
      if (!handle) {
        return NextResponse.json({ error: "Please enter a handle to inspect." }, { status: 400 });
      }
      const result = checkImpersonationRisk({
        handle,
        claimedName,
        platform,
        accountAgeDays: Number(body.accountAgeDays ?? 14),
        usesUserPhotos: Boolean(body.usesUserPhotos ?? true),
        suspiciousBioLink: Boolean(body.suspiciousBioLink ?? false),
        urgentDmRequests: Boolean(body.urgentDmRequests ?? true),
      });
      return NextResponse.json({ impersonation: result });
    }

    const sourcePlatform = String(body.sourcePlatform || "Direct Message").trim();
    const imageBase64 = body.imageBase64 ? String(body.imageBase64) : "";
    const mimeType = body.mimeType ? String(body.mimeType) : "image/png";
    const message = String(body.message || "").trim();

    if (imageBase64) {
      const result = await analyzeScreenshotWithAI({
        imageBase64,
        mimeType,
        sourcePlatform,
        captionText: message || undefined,
      });
      const { userId } = await getEffectiveUserId();
      await recordRecentScan({
        userId,
        messagePreview: `[Screenshot] ${result.message}`,
        severityScore: result.severityScore,
        riskLevel: result.riskLevel,
        categories: result.categories,
        analyzedBy: result.analyzedBy,
      });
      return NextResponse.json({ analysis: result });
    }

    if (!message || message.length < 4) {
      return NextResponse.json(
        { error: "Please enter a message or upload a chat screenshot to analyze." },
        { status: 400 }
      );
    }

    const result = await analyzeMessageWithAI(message, sourcePlatform);
    const { userId } = await getEffectiveUserId();

    await recordRecentScan({
      userId,
      messagePreview: message,
      severityScore: result.severityScore,
      riskLevel: result.riskLevel,
      categories: result.categories,
      analyzedBy: result.analyzedBy,
    });

    return NextResponse.json({ analysis: result });
  } catch (err) {
    console.error("analyze-message error:", err);
    return NextResponse.json(
      { error: "Unable to analyze message right now." },
      { status: 500 }
    );
  }
}
