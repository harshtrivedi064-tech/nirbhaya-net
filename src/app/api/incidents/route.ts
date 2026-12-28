import { NextRequest, NextResponse } from "next/server";
import { createIncident, listIncidents } from "@/lib/db";
import { SAFETY_CHECKPOINTS } from "@/lib/safety-data";
import type { IncidentCategory } from "@/lib/types";

const VALID_CATEGORIES: IncidentCategory[] = [
  "Poor Lighting",
  "Harassment Report",
  "Isolated Stretch",
  "Suspicious Loitering",
  "Unsafe Transit Exit",
];

export async function GET() {
  try {
    const incidents = listIncidents();
    return NextResponse.json({
      incidents,
      checkpoints: SAFETY_CHECKPOINTS,
      simulatedNotice:
        "Map combines simulated demonstration safety baselines with live reports submitted during this session.",
    });
  } catch (err) {
    console.error("GET /api/incidents error:", err);
    return NextResponse.json({ error: "Failed to load incidents." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const title = String(body.title || "").trim();
    const category = String(body.category || "Poor Lighting") as IncidentCategory;
    const severity = Number(body.severity ?? 7);
    const area = String(body.area || "Sector 18 Underpass").trim();
    const x = Number(body.x ?? 450);
    const y = Number(body.y ?? 260);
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

    const incident = createIncident({
      title,
      category: safeCategory,
      severity: Number.isFinite(severity) ? severity : 7,
      area,
      x: Math.max(40, Math.min(960, x)),
      y: Math.max(40, Math.min(580, y)),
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
