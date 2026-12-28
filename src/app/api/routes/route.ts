import { NextRequest, NextResponse } from "next/server";
import { getEffectiveUserId } from "@/lib/auth";
import { listIncidents, saveUserRoute } from "@/lib/db";
import { computeRouteComparison, ROUTE_PRESETS } from "@/lib/safety-data";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const scenarioId = searchParams.get("scenarioId") || "";
    const origin = searchParams.get("origin") || "";
    const destination = searchParams.get("destination") || "";

    const incidents = listIncidents();
    const comparison = computeRouteComparison(
      scenarioId || origin || "rajiv-to-techpark",
      destination || undefined,
      incidents
    );

    return NextResponse.json({
      comparison,
      presets: ROUTE_PRESETS,
    });
  } catch (err) {
    console.error("GET /api/routes error:", err);
    return NextResponse.json({ error: "Failed to compute routes." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const { userId } = await getEffectiveUserId();
    const saved = saveUserRoute({
      userId,
      origin: String(body.origin || "Rajiv Chowk Metro Hub"),
      destination: String(body.destination || "Indira Tech Park Gate 1"),
      safetyScore: Number(body.safetyScore ?? 90),
      durationMin: Number(body.durationMin ?? 22),
    });
    return NextResponse.json({ savedRoute: saved }, { status: 201 });
  } catch (err) {
    console.error("POST /api/routes error:", err);
    return NextResponse.json({ error: "Failed to save safer route." }, { status: 500 });
  }
}
