import { NextRequest, NextResponse } from "next/server";
import {
  analyzeMessageWithAI,
  checkImpersonationRisk,
  DIGITAL_SAMPLE_SCENARIOS,
} from "@/lib/analyzer";
import { getEffectiveUserId } from "@/lib/auth";
import { recordRecentScan } from "@/lib/db";

export async function GET() {
  return NextResponse.json({
    samples: DIGITAL_SAMPLE_SCENARIOS,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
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

    const message = String(body.message || "").trim();
    const sourcePlatform = String(body.sourcePlatform || "Direct Message").trim();

    if (!message || message.length < 4) {
      return NextResponse.json(
        { error: "Please enter a message (at least 4 characters) to analyze." },
        { status: 400 }
      );
    }

    const result = await analyzeMessageWithAI(message, sourcePlatform);
    const { userId } = await getEffectiveUserId();

    recordRecentScan({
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
