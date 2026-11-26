import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { sessions, users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { ApiError } from "@/lib/api/errors";
import { randomUUID } from "crypto";

export async function getCurrentUser() {
  const token = cookies().get("session")?.value;
  if (!token) return null;
  const [session] = await db.select().from(sessions).where(eq(sessions.token, token)).limit(1);
  if (!session || session.expiresAt < new Date()) return null;
  const [user] = await db.select().from(users).where(eq(users.id, session.userId)).limit(1);
  return user ?? null;
}

export async function requireAuth(roles?: ("guest" | "owner" | "admin")[]) {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "UNAUTHORIZED", "Требуется авторизация");
  if (roles && !roles.includes(user.role)) throw new ApiError(403, "FORBIDDEN", "Недостаточно прав");
  return user;
}

export async function createSession(userId: string) {
  const token = randomUUID();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7);
  await db.insert(sessions).values({ token, userId, expiresAt });
  cookies().set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const token = cookies().get("session")?.value;
  if (token) await db.delete(sessions).where(eq(sessions.token, token));
  cookies().delete("session");
}
