import { randomUUID } from "crypto";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "./db/client";
import { bookings, masterProfiles, reviews, users } from "./db/schema";

export type SubmitReviewError = "not_found" | "forbidden" | "not_completed" | "already_reviewed";

export interface ReviewWithClient {
  id: string;
  rating: number;
  comment: string;
  createdAt: Date;
  clientPhone: string;
}

export async function submitReview(
  bookingId: string,
  clientId: string,
  rating: number,
  comment: string
): Promise<{ ok: true } | { ok: false; reason: SubmitReviewError }> {
  const [booking] = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
  if (!booking) return { ok: false, reason: "not_found" };
  if (booking.clientId !== clientId) return { ok: false, reason: "forbidden" };
  if (booking.status !== "completed") return { ok: false, reason: "not_completed" };

  const [existing] = await db.select({ id: reviews.id }).from(reviews).where(eq(reviews.bookingId, bookingId)).limit(1);
  if (existing) return { ok: false, reason: "already_reviewed" };

  await db.insert(reviews).values({
    id: randomUUID(),
    bookingId,
    masterId: booking.masterId,
    clientId,
    rating,
    comment,
  });

  // Single SQL expression, not read-then-write — safe under concurrent
  // reviews for the same master (unlike a naive `current + 1` in JS).
  await db
    .update(masterProfiles)
    .set({
      ratingSum: sql`${masterProfiles.ratingSum} + ${rating}`,
      ratingCount: sql`${masterProfiles.ratingCount} + 1`,
    })
    .where(eq(masterProfiles.userId, booking.masterId));

  return { ok: true };
}

export async function getReviewsForMaster(masterId: string): Promise<ReviewWithClient[]> {
  const rows = await db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      comment: reviews.comment,
      createdAt: reviews.createdAt,
      clientPhone: users.phone,
    })
    .from(reviews)
    .innerJoin(users, eq(users.id, reviews.clientId))
    .where(eq(reviews.masterId, masterId))
    .orderBy(desc(reviews.createdAt));
  return rows;
}
