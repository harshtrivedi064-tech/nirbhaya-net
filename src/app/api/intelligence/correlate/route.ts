import { NextRequest, NextResponse } from "next/server";
import { analyzeMessageWithAI } from "@/lib/analyzer";
import { CORRELATION_SCENARIOS, runCrossDomainCorrelation } from "@/lib/correlation";
import { listIncidents } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const scenarioId = searchParams.get("scenarioId") || CORRELATION_SCENARIOS[0].id;
    const incidents = await listIncidents();
    const correlation = runCrossDomainCorrelation({ scenarioId }, incidents);
    return NextResponse.json({
      correlation,
      scenarios: CORRELATION_SCENARIOS,
    });
  } catch (err) {
    console.error("GET /api/intelligence/correlate error:", err);
    return NextResponse.json({ error: "Failed to correlate signals." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const incidents = await listIncidents();

    if (body.customMessage && String(body.customMessage).trim().length > 0) {
      const msg = String(body.customMessage).trim();
      const platform = String(body.platform || "Direct Message");
      const analysis = await analyzeMessageWithAI(msg, platform);
      const correlation = runCrossDomainCorrelation(
        {
          customMessage: msg,
          customPlatform: platform,
          customSeverity: analysis.severityScore,
          customCategories: analysis.categories,
          customLocations: analysis.extractedLocations,
        },
        incidents
      );
      return NextResponse.json({ correlation, analysis });
    }

    const scenarioId = String(body.scenarioId || CORRELATION_SCENARIOS[0].id);
    const correlation = runCrossDomainCorrelation({ scenarioId }, incidents);
    return NextResponse.json({ correlation });
  } catch (err) {
    console.error("POST /api/intelligence/correlate error:", err);
    return NextResponse.json({ error: "Failed to run correlation engine." }, { status: 500 });
  }
}
