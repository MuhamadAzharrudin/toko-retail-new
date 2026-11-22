import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/src/lib/prisma";
import crypto from "crypto";

const SESSION_COOKIE_NAME = "retailflow_session";
const SECRET = process.env.AUTH_SECRET || "retailflow-fallback-secret-2026";

interface SessionPayload {
  userId: string;
  businessId?: string;
  expiresAt: number;
}

// Simple signed session token using Node crypto HMAC SHA-256
export function signSession(payload: SessionPayload): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
  return `${data}.${signature}`;
}

export function verifySession(token: string): SessionPayload | null {
  try {
    const [data, signature] = token.split(".");
    if (!data || !signature) return null;
    const expectedSig = crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig))) {
      return null;
    }
    const payload: SessionPayload = JSON.parse(Buffer.from(data, "base64url").toString("utf-8"));
    if (Date.now() > payload.expiresAt) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySession(token);
}

export async function setSession(userId: string, businessId?: string) {
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  const token = signSession({ userId, businessId, expiresAt });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && process.env.AUTH_COOKIE_SECURE === "true",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session?.userId) return null;

  return prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      memberships: {
        include: {
          business: {
            include: {
              settings: true,
            },
          },
          role: true,
        },
      },
    },
  });
}

export async function requireSuperAdmin() {
  const user = await getCurrentUser();
  if (!user || !user.isSuperAdmin) {
    redirect(user ? "/dashboard" : "/login");
  }
  return user;
}

export async function getCurrentBusiness() {
  const user = await getCurrentUser();
  if (!user) return null;

  const session = await getSession();

  // If superadmin has an active businessId in session, fetch that business directly
  if (user.isSuperAdmin && session?.businessId) {
    const business = await prisma.business.findUnique({
      where: { id: session.businessId },
      include: { settings: true },
    });
    if (business) {
      return {
        user,
        business,
        membership: null,
        allBusinesses: [business],
      };
    }
  }

  if (user.memberships.length === 0) return null;
  let currentMembership = user.memberships.find((m) => m.businessId === session?.businessId);

  // Default to first business membership if no active business in session
  if (!currentMembership) {
    currentMembership = user.memberships[0];
  }

  return {
    user,
    business: currentMembership.business,
    membership: currentMembership,
    allBusinesses: user.memberships.map((m) => m.business),
  };
}
