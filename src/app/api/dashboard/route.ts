import { NextRequest, NextResponse } from "next/server";
import { getEffectiveUserId } from "@/lib/auth";
import {
  DEMO_USER_ID,
  deleteContact,
  getUserById,
  listContacts,
  listIncidents,
  listRecentScans,
  listSavedRoutes,
  listVaultItems,
  upsertContact,
} from "@/lib/db";

export async function GET() {
  try {
    const { userId, isAuthenticated, user } = await getEffectiveUserId();
    const [profile, contacts, vaultItems, recentScans, savedRoutes, incidents] =
      await Promise.all([
        user ? Promise.resolve(user) : getUserById(DEMO_USER_ID),
        listContacts(userId),
        listVaultItems(userId),
        listRecentScans(userId),
        listSavedRoutes(userId),
        listIncidents(),
      ]);

    const highestRecentThreat = recentScans.reduce(
      (max, s) => Math.max(max, s.severityScore),
      0
    );
    const postureScore = Math.max(
      42,
      Math.min(
        96,
        Math.round(
          74 +
            (contacts.length > 0 ? 10 : 0) +
            (profile?.twoFactorEnabled ? 6 : 0) +
            (savedRoutes.length > 0 ? 4 : 0) -
            (highestRecentThreat > 75 ? 14 : 0)
        )
      )
    );

    return NextResponse.json({
      isAuthenticated,
      user: profile,
      postureScore,
      contacts,
      vaultItems,
      recentScans,
      savedRoutes,
      incidents: incidents.slice(0, 6),
    });
  } catch (err) {
    console.error("GET /api/dashboard error:", err);
    return NextResponse.json({ error: "Failed to load dashboard." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await getEffectiveUserId();
    const body = (await req.json()) as Record<string, unknown>;

    const name = String(body.name || "").trim();
    const relationship = String(body.relationship || "Trusted Contact").trim();
    const phone = String(body.phone || "").trim();
    const email = String(body.email || "").trim();
    const notifyMode = (
      ["pre_alert", "escalation_only", "both"].includes(String(body.notifyMode))
        ? body.notifyMode
        : "both"
    ) as "pre_alert" | "escalation_only" | "both";

    if (!name || !phone) {
      return NextResponse.json(
        { error: "Contact name and phone number are required." },
        { status: 400 }
      );
    }

    const contact = await upsertContact({
      id: body.id ? String(body.id) : undefined,
      userId,
      name,
      relationship,
      phone,
      email: email || "contact@nirbhayanet.demo",
      notifyMode,
    });

    return NextResponse.json({ contact }, { status: 201 });
  } catch (err) {
    console.error("POST /api/dashboard error:", err);
    return NextResponse.json({ error: "Failed to save emergency contact." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { userId } = await getEffectiveUserId();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("contactId");
    if (!id) {
      return NextResponse.json({ error: "contactId is required." }, { status: 400 });
    }
    const deleted = await deleteContact(id, userId);
    return NextResponse.json({ deleted });
  } catch (err) {
    console.error("DELETE /api/dashboard error:", err);
    return NextResponse.json({ error: "Failed to remove contact." }, { status: 500 });
  }
}
