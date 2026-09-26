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

  // The review row and the denormalized rating move together or not at all.
  // ON CONFLICT on the unique booking_id makes a double-submit (two tabs, a
  // double click) a clean "already reviewed" instead of an unhandled error.
  const inserted = await db.transaction(async (tx) => {
    const rows = await tx
      .insert(reviews)
      .values({ id: randomUUID(), bookingId, masterId: booking.masterId, clientId, rating, comment })
      .onConflictDoNothing({ target: reviews.bookingId })
      .returning({ id: reviews.id });
    if (rows.length === 0) return false;

    // Single SQL expression, not read-then-write — safe under concurrent
    // reviews for the same master.
    await tx
      .update(masterProfiles)
      .set({
        ratingSum: sql`${masterProfiles.ratingSum} + ${rating}`,
        ratingCount: sql`${masterProfiles.ratingCount} + 1`,
      })
      .where(eq(masterProfiles.userId, booking.masterId));
    return true;
  });

  return inserted ? { ok: true } : { ok: false, reason: "already_reviewed" };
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
