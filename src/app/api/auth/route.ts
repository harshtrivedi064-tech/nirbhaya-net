import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  getAuthenticatedUser,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import {
  authenticateUser,
  createUserAccount,
  DEMO_USER_ID,
  findUserByEmail,
  getUserById,
  updateUserSecurity,
} from "@/lib/db";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    return NextResponse.json({ user });
  } catch (err) {
    console.error("GET /api/auth error:", err);
    return NextResponse.json({ user: null });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const action = String(body.action || "login");

    if (action === "logout") {
      const res = NextResponse.json({ ok: true, user: null });
      res.cookies.delete(SESSION_COOKIE_NAME);
      return res;
    }

    if (action === "demo") {
      const demoUser = await getUserById(DEMO_USER_ID);
      if (!demoUser) {
        return NextResponse.json({ error: "Demo account unavailable." }, { status: 500 });
      }
      const token = createSessionToken(demoUser);
      const res = NextResponse.json({ user: demoUser });
      res.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60,
      });
      return res;
    }

    if (action === "register") {
      const name = String(body.name || "").trim();
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const twoFactorEnabled = Boolean(body.twoFactorEnabled ?? true);
      const trustedPin = body.trustedPin ? String(body.trustedPin).trim() : undefined;

      if (!name || !email || password.length < 6) {
        return NextResponse.json(
          { error: "Name, valid email, and password (6+ characters) are required." },
          { status: 400 }
        );
      }

      if (await findUserByEmail(email)) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }

      const user = await createUserAccount({
        name,
        email,
        password,
        twoFactorEnabled,
        trustedPin,
      });
      const token = createSessionToken(user);
      const res = NextResponse.json({ user }, { status: 201 });
      res.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60,
      });
      return res;
    }

    if (action === "updateSecurity") {
      const current = await getAuthenticatedUser();
      const targetUserId = current?.id || DEMO_USER_ID;
      const twoFactorEnabled = Boolean(body.twoFactorEnabled);
      const trustedPin = body.trustedPin ? String(body.trustedPin).trim() : null;

      const updated = await updateUserSecurity({
        userId: targetUserId,
        twoFactorEnabled,
        trustedPin,
      });
      if (!updated) {
        return NextResponse.json({ error: "User not found." }, { status: 404 });
      }
      const token = createSessionToken(updated);
      const res = NextResponse.json({ user: updated });
      res.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60,
      });
      return res;
    }

    // Default: login
    const email = String(body.email || "").trim();
    const password = String(body.password || "");
    const user = await authenticateUser(email, password);
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password. Try the 1-Click Demo Account!" },
        { status: 401 }
      );
    }

    const token = createSessionToken(user);
    const res = NextResponse.json({ user });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  } catch (err) {
    console.error("POST /api/auth error:", err);
    return NextResponse.json({ error: "Authentication error." }, { status: 500 });
  }
}
