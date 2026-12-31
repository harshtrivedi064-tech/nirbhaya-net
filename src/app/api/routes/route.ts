import { NextRequest, NextResponse } from "next/server";
import { getEffectiveUserId } from "@/lib/auth";
import { listIncidents, saveUserRoute } from "@/lib/db";
import { computeRouteComparison, ROUTE_PRESETS } from "@/lib/safety-data";
import type { CityId } from "@/lib/types";

function parseCity(val: string | null): CityId {
  if (val === "lucknow" || val === "mumbai" || val === "kanpur") return val;
  return "kanpur";
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const city = parseCity(searchParams.get("city"));
    const scenarioId = searchParams.get("scenarioId") || "";
    const origin = searchParams.get("origin") || "";
    const destination = searchParams.get("destination") || "";

    const incidents = await listIncidents(city);
    const comparison = computeRouteComparison(
      city,
      scenarioId || origin,
      destination || undefined,
      incidents
    );

    return NextResponse.json({
      comparison,
      presets: ROUTE_PRESETS.filter((p) => p.city === city),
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
    const saved = await saveUserRoute({
      userId,
      origin: String(body.origin || "IIT Kanpur Main Gate"),
      destination: String(body.destination || "Kanpur Central Junction"),
      safetyScore: Number(body.safetyScore ?? 90),
      durationMin: Number(body.durationMin ?? 28),
    });
    return NextResponse.json({ savedRoute: saved }, { status: 201 });
  } catch (err) {
    console.error("POST /api/routes error:", err);
    return NextResponse.json({ error: "Failed to save safer route." }, { status: 500 });
  }
}
