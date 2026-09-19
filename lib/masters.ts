import { desc, eq } from "drizzle-orm";
import { db } from "./db/client";
import { masterProfiles } from "./db/schema";
import type { MasterProfile } from "./types";

export interface MasterProfileInput {
  categoryId: string;
  name: string;
  city: string;
  priceFrom: number;
  priceTo: number;
  bio: string;
}

export async function saveMasterProfile(userId: string, input: MasterProfileInput): Promise<void> {
  await db
    .insert(masterProfiles)
    .values({ userId, ...input })
    .onConflictDoUpdate({
      target: masterProfiles.userId,
      set: input,
    });
}

export async function getMasterProfile(userId: string): Promise<MasterProfile | null> {
  const [profile] = await db.select().from(masterProfiles).where(eq(masterProfiles.userId, userId)).limit(1);
  return profile ?? null;
}

export interface MasterWithRating extends MasterProfile {
  rating: number | null;
}

// Filters (price/rating) are a "Should", not MVP — PLAN.md 2: a catalog of a
// handful of masters per category doesn't need them yet.
export async function listMastersByCategory(categoryId: string): Promise<MasterWithRating[]> {
  const rows = await db
    .select()
    .from(masterProfiles)
    .where(eq(masterProfiles.categoryId, categoryId))
    .orderBy(desc(masterProfiles.createdAt));
  return rows.map((m) => ({ ...m, rating: m.ratingCount > 0 ? m.ratingSum / m.ratingCount : null }));
}
