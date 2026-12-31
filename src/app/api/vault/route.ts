import { NextRequest, NextResponse } from "next/server";
import { getEffectiveUserId } from "@/lib/auth";
import { addVaultItem, deleteVaultItem, listVaultItems } from "@/lib/db";
import type { ThreatCategory } from "@/lib/types";

export async function GET() {
  try {
    const { userId } = await getEffectiveUserId();
    const items = await listVaultItems(userId);
    return NextResponse.json({ items });
  } catch (err) {
    console.error("GET /api/vault error:", err);
    return NextResponse.json({ error: "Failed to load evidence vault." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await getEffectiveUserId();
    const body = (await req.json()) as Record<string, unknown>;

    const messageExcerpt = String(body.messageExcerpt || "").trim();
    const title =
      String(body.title || "").trim() ||
      `DigitalShield Capture (${String(body.sourcePlatform || "DM")})`;

    if (!messageExcerpt) {
      return NextResponse.json({ error: "Message excerpt is required." }, { status: 400 });
    }

    const categories = Array.isArray(body.categories)
      ? (body.categories.map(String) as ThreatCategory[])
      : (["Harassment"] as ThreatCategory[]);

    const item = await addVaultItem({
      userId,
      title,
      sourcePlatform: String(body.sourcePlatform || "Direct Message"),
      messageExcerpt,
      severityScore: Number(body.severityScore ?? 70),
      categories,
      sha256Hash: body.sha256Hash ? String(body.sha256Hash) : undefined,
      reasoning: String(body.reasoning || "Preserved from DigitalShield explainable scan."),
      status: (["Preserved", "Escalated", "Verified"].includes(String(body.status))
        ? body.status
        : "Preserved") as "Preserved" | "Escalated" | "Verified",
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error("POST /api/vault error:", err);
    return NextResponse.json({ error: "Failed to preserve evidence." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { userId } = await getEffectiveUserId();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Evidence ID is required." }, { status: 400 });
    }
    const deleted = await deleteVaultItem(id, userId);
    return NextResponse.json({ deleted });
  } catch (err) {
    console.error("DELETE /api/vault error:", err);
    return NextResponse.json({ error: "Failed to delete vault item." }, { status: 500 });
  }
}
