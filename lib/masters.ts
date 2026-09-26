import { and, count, desc, eq, getTableColumns, gt, lte, type SQL } from "drizzle-orm";
import { db } from "./db/client";
import { masterPhotos, masterProfiles } from "./db/schema";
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
  avatarId: string | null;
}

export interface MasterFilters {
  // The viewer's city — a client in Astana shouldn't be offered Almaty masters.
  // Undefined means "no city chosen yet": show everyone.
  city?: string;
  // Masters whose starting price fits this budget.
  maxPrice?: number;
  // Rating is denormalized (ratingSum/ratingCount), so it's filtered in JS
  // below rather than in SQL — fine at the catalog sizes this app deals with.
  minRating?: number;
}

// Ranking uses a Bayesian average: a plain mean would put one lucky 5.0
// above thirty reviews at 4.8. Each master starts with PRIOR_WEIGHT
// imaginary reviews at PRIOR_MEAN, which real reviews gradually outweigh.
// (The rating shown on screen stays the plain mean.)
const PRIOR_MEAN = 4;
const PRIOR_WEIGHT = 3;
function rankScore(m: MasterProfile): number {
  if (m.ratingCount === 0) return -1; // unrated sink below everyone rated
  return (m.ratingSum + PRIOR_MEAN * PRIOR_WEIGHT) / (m.ratingCount + PRIOR_WEIGHT);
}

function withRatings(rows: (MasterProfile & { avatarId: string | null })[]): MasterWithRating[] {
  return rows
    .map((m) => ({ ...m, rating: m.ratingCount > 0 ? m.ratingSum / m.ratingCount : null }))
    .sort((a, b) => rankScore(b) - rankScore(a));
}

// Avatar id only — the image bytes are served separately from /photos/[id].
function selectMastersWithAvatar(where: SQL | undefined) {
  return db
    .select({ ...getTableColumns(masterProfiles), avatarId: masterPhotos.id })
    .from(masterProfiles)
    .leftJoin(masterPhotos, and(eq(masterPhotos.masterId, masterProfiles.userId), eq(masterPhotos.kind, "avatar")))
    .where(where)
    .orderBy(desc(masterProfiles.createdAt));
}

// Best-rated first (see rankScore); ties, including everyone unrated, newest first.
export async function listMastersByCategory(
  categoryId: string,
  filters: MasterFilters = {}
): Promise<MasterWithRating[]> {
  const conditions = [eq(masterProfiles.categoryId, categoryId)];
  if (filters.city) conditions.push(eq(masterProfiles.city, filters.city));
  if (filters.maxPrice !== undefined) conditions.push(lte(masterProfiles.priceFrom, filters.maxPrice));

  const masters = withRatings(await selectMastersWithAvatar(and(...conditions)));
  if (filters.minRating === undefined) return masters;
  return masters.filter((m) => (m.rating ?? 0) >= filters.minRating!);
}

// Home page showcase: masters in the viewer's city who already have reviews.
export async function listTopMasters(city: string | undefined, limit = 6): Promise<MasterWithRating[]> {
  const conditions = [gt(masterProfiles.ratingCount, 0)];
  if (city) conditions.push(eq(masterProfiles.city, city));
  return withRatings(await selectMastersWithAvatar(and(...conditions))).slice(0, limit);
}

export async function countMastersByCategory(city: string | undefined): Promise<Record<string, number>> {
  const rows = await db
    .select({ categoryId: masterProfiles.categoryId, n: count() })
    .from(masterProfiles)
    .where(city ? eq(masterProfiles.city, city) : undefined)
    .groupBy(masterProfiles.categoryId);
  return Object.fromEntries(rows.map((r) => [r.categoryId, r.n]));
}
