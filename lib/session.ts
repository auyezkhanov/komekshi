import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "./db/client";
import { sessions, users } from "./db/schema";
import type { User } from "./types";

const COOKIE_NAME = "komekshi_session";
const SESSION_TTL_S = 60 * 60 * 24 * 30;

export async function createSession(userId: string): Promise<void> {
  const token = randomUUID();
  await db.insert(sessions).values({ token, userId });
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: SESSION_TTL_S,
    path: "/",
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.token, token));
  }
  store.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const rows = await db
    .select({ user: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(eq(sessions.token, token))
    .limit(1);

  return rows[0]?.user ?? null;
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return user;
}

export async function findOrCreateUser(phone: string): Promise<User> {
  const existing = await db.select().from(users).where(eq(users.phone, phone)).limit(1);
  if (existing[0]) return existing[0];

  const inserted = await db
    .insert(users)
    .values({ id: randomUUID(), phone })
    .onConflictDoNothing({ target: users.phone })
    .returning();

  // Lost the insert race to a concurrent request — read back the row it created.
  if (inserted[0]) return inserted[0];
  const [user] = await db.select().from(users).where(eq(users.phone, phone)).limit(1);
  return user;
}

export async function setUserCity(userId: string, city: string): Promise<void> {
  await db.update(users).set({ city }).where(eq(users.id, userId));
}
