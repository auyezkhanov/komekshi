import { randomUUID } from "crypto";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "./db/client";
import { bookings, masterProfiles, reviews, users, type BookingStatus } from "./db/schema";

const ACTIVE_STATUSES: BookingStatus[] = ["pending", "accepted"];

export type BookingActionError = "not_found" | "forbidden" | "invalid_transition";

export interface BookingWithClient {
  id: string;
  status: BookingStatus;
  createdAt: Date;
  updatedAt: Date;
  clientId: string;
  clientPhone: string;
}

// One active (pending/accepted) booking per client→master pair — repeated
// taps on "Запросить услугу" surface the existing request instead of
// spamming the master with duplicates.
export async function createBooking(clientId: string, masterId: string): Promise<{ id: string }> {
  const [existing] = await db
    .select({ id: bookings.id })
    .from(bookings)
    .where(and(eq(bookings.clientId, clientId), eq(bookings.masterId, masterId), inArray(bookings.status, ACTIVE_STATUSES)))
    .limit(1);
  if (existing) return existing;

  const id = randomUUID();
  await db.insert(bookings).values({ id, clientId, masterId, status: "pending" });
  return { id };
}

export async function listBookingsForMaster(masterId: string): Promise<BookingWithClient[]> {
  const rows = await db
    .select({
      id: bookings.id,
      status: bookings.status,
      createdAt: bookings.createdAt,
      updatedAt: bookings.updatedAt,
      clientId: bookings.clientId,
      clientPhone: users.phone,
    })
    .from(bookings)
    .innerJoin(users, eq(users.id, bookings.clientId))
    .where(eq(bookings.masterId, masterId))
    .orderBy(desc(bookings.createdAt));
  return rows;
}

export interface BookingWithMaster {
  id: string;
  status: BookingStatus;
  createdAt: Date;
  updatedAt: Date;
  masterId: string;
  masterName: string;
  categoryId: string;
  hasReview: boolean;
}

export async function listBookingsForClient(clientId: string): Promise<BookingWithMaster[]> {
  const rows = await db
    .select({
      id: bookings.id,
      status: bookings.status,
      createdAt: bookings.createdAt,
      updatedAt: bookings.updatedAt,
      masterId: bookings.masterId,
      masterName: masterProfiles.name,
      categoryId: masterProfiles.categoryId,
      reviewId: reviews.id,
    })
    .from(bookings)
    .innerJoin(masterProfiles, eq(masterProfiles.userId, bookings.masterId))
    .leftJoin(reviews, eq(reviews.bookingId, bookings.id))
    .where(eq(bookings.clientId, clientId))
    .orderBy(desc(bookings.createdAt));
  return rows.map(({ reviewId, ...rest }) => ({ ...rest, hasReview: reviewId != null }));
}

// Master: pending -> accepted | declined, accepted -> completed.
// Client: pending -> cancelled (can't back out once a master has accepted).
export async function updateBookingStatus(
  bookingId: string,
  actorUserId: string,
  nextStatus: BookingStatus
): Promise<{ ok: true } | { ok: false; reason: BookingActionError }> {
  const [booking] = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
  if (!booking) return { ok: false, reason: "not_found" };

  const isMaster = actorUserId === booking.masterId;
  const isClient = actorUserId === booking.clientId;
  if (!isMaster && !isClient) return { ok: false, reason: "forbidden" };

  const allowed =
    (isMaster && booking.status === "pending" && (nextStatus === "accepted" || nextStatus === "declined")) ||
    (isMaster && booking.status === "accepted" && nextStatus === "completed") ||
    (isClient && booking.status === "pending" && nextStatus === "cancelled");
  if (!allowed) return { ok: false, reason: "invalid_transition" };

  await db.update(bookings).set({ status: nextStatus, updatedAt: new Date() }).where(eq(bookings.id, bookingId));
  return { ok: true };
}
