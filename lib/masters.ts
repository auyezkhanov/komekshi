import { and, desc, eq, lte } from "drizzle-orm";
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

export interface MasterFilters {
  // Masters whose starting price fits this budget.
  maxPrice?: number;
  // Rating is denormalized (ratingSum/ratingCount), so it's filtered in JS
  // below rather than in SQL — fine at the catalog sizes this app deals with.
  minRating?: number;
}

export async function listMastersByCategory(
  categoryId: string,
  filters: MasterFilters = {}
): Promise<MasterWithRating[]> {
  const conditions = [eq(masterProfiles.categoryId, categoryId)];
  if (filters.maxPrice !== undefined) conditions.push(lte(masterProfiles.priceFrom, filters.maxPrice));

  const rows = await db
    .select()
    .from(masterProfiles)
    .where(and(...conditions))
    .orderBy(desc(masterProfiles.createdAt));

  const withRating = rows.map((m) => ({ ...m, rating: m.ratingCount > 0 ? m.ratingSum / m.ratingCount : null }));
  if (filters.minRating === undefined) return withRating;
  return withRating.filter((m) => (m.rating ?? 0) >= filters.minRating!);
}
