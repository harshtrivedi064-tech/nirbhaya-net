import { NextRequest, NextResponse } from "next/server";
import { createIncident, listIncidents } from "@/lib/db";
import { CITIES, SAFETY_CHECKPOINTS } from "@/lib/safety-data";
import type { CityId, IncidentCategory } from "@/lib/types";

const VALID_CATEGORIES: IncidentCategory[] = [
  "Poor Lighting",
  "Harassment Report",
  "Isolated Stretch",
  "Suspicious Loitering",
  "Unsafe Transit Exit",
];

function parseCity(val: string | null): CityId {
  if (val === "lucknow" || val === "mumbai" || val === "kanpur") return val;
  return "kanpur";
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const cityParam = searchParams.get("city");
    const city = cityParam ? parseCity(cityParam) : undefined;

    const incidents = await listIncidents(city);
    const checkpoints = city
      ? SAFETY_CHECKPOINTS.filter((c) => c.city === city)
      : SAFETY_CHECKPOINTS;

    return NextResponse.json({
      city: city || "all",
      cityInfo: city ? CITIES[city] : CITIES,
      incidents,
      checkpoints,
      simulatedNotice:
        "Live OpenStreetMap / Carto street view with simulated safety baselines + live reports submitted during this session.",
    });
  } catch (err) {
    console.error("GET /api/incidents error:", err);
    return NextResponse.json({ error: "Failed to load incidents." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const city = parseCity(body.city ? String(body.city) : "kanpur");
    const title = String(body.title || "").trim();
    const category = String(body.category || "Poor Lighting") as IncidentCategory;
    const severity = Number(body.severity ?? 7);
    const area = String(body.area || CITIES[city].name).trim();
    const defaultCenter = CITIES[city].center;
    const lat = Number(body.lat ?? defaultCenter[0]);
    const lng = Number(body.lng ?? defaultCenter[1]);
    const description = String(body.description || "").trim();
    const lightingLevel = (
      ["Well-Lit", "Dim", "Dark"].includes(String(body.lightingLevel))
        ? body.lightingLevel
        : "Dim"
    ) as "Well-Lit" | "Dim" | "Dark";
    const crowdDensity = (
      ["High", "Moderate", "Low"].includes(String(body.crowdDensity))
        ? body.crowdDensity
        : "Low"
    ) as "High" | "Moderate" | "Low";

    if (!title || !description) {
      return NextResponse.json(
        { error: "Title and description are required to submit a report." },
        { status: 400 }
      );
    }

    const safeCategory = VALID_CATEGORIES.includes(category) ? category : "Poor Lighting";

    const incident = await createIncident({
      city,
      title,
      category: safeCategory,
      severity: Number.isFinite(severity) ? severity : 7,
      area,
      lat: Number.isFinite(lat) ? lat : defaultCenter[0],
      lng: Number.isFinite(lng) ? lng : defaultCenter[1],
      description,
      lightingLevel,
      crowdDensity,
      reportedBy: body.reportedBy ? String(body.reportedBy) : undefined,
    });

    return NextResponse.json({ incident }, { status: 201 });
  } catch (err) {
    console.error("POST /api/incidents error:", err);
    return NextResponse.json({ error: "Failed to save incident report." }, { status: 500 });
  }
}
