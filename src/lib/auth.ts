import crypto from "node:crypto";
import { cookies } from "next/headers";
import { DEMO_USER_ID, getUserById } from "./db";
import type { UserProfile } from "./types";

export const SESSION_COOKIE_NAME = "nirbhaya_session";

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || "nirbhayanet-serverless-hmac-secret-2026";
}

interface SessionPayload {
  user: UserProfile;
  exp: number;
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(user: UserProfile): string {
  const payload: SessionPayload = {
    user,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string): UserProfile | null {
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;
  const expectedSig = signPayload(payloadB64);
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed?.user?.id || typeof parsed.exp !== "number" || parsed.exp < Date.now()) {
      return null;
    }
    // Prefer latest in-store user profile if warm, otherwise return signed user claims
    return getUserById(parsed.user.id) || parsed.user;
  } catch {
    return null;
  }
}

export async function getAuthenticatedUser(): Promise<UserProfile | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getEffectiveUserId(): Promise<{
  userId: string;
  isAuthenticated: boolean;
  user: UserProfile | null;
}> {
  const user = await getAuthenticatedUser();
  if (user) {
    return { userId: user.id, isAuthenticated: true, user };
  }
  return { userId: DEMO_USER_ID, isAuthenticated: false, user: null };
}
