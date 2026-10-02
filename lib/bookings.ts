import { randomUUID } from "crypto";
import { and, desc, eq, inArray, notInArray, sql } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { db } from "./db/client";
import { bookings, masterPhotos, masterProfiles, messages, reviews, users, type BookingStatus } from "./db/schema";

const ACTIVE_STATUSES: BookingStatus[] = ["pending", "accepted"];

export type BookingActionError = "not_found" | "forbidden" | "invalid_transition";

export interface BookingWithClient {
  id: string;
  status: BookingStatus;
  note: string | null;
  createdAt: Date;
  updatedAt: Date;
  clientId: string;
  clientPhone: string;
  taskId: string | null;
  price: number | null;
  unread: number;
}

// One active (pending/accepted) booking per client→master pair — repeated
// taps on "Запросить услугу" surface the existing request instead of
// spamming the master with duplicates. A new task description on a repeat
// request is appended to that booking rather than dropped.
export async function createBooking(clientId: string, masterId: string, note: string | null = null): Promise<{ id: string }> {
  const [existing] = await db
    .select({ id: bookings.id, note: bookings.note })
    .from(bookings)
    .where(and(eq(bookings.clientId, clientId), eq(bookings.masterId, masterId), inArray(bookings.status, ACTIVE_STATUSES)))
    .limit(1);
  if (existing) {
    if (note && note !== existing.note) {
      const merged = existing.note ? `${existing.note}\n\n${note}` : note;
      await db.update(bookings).set({ note: merged, updatedAt: new Date() }).where(eq(bookings.id, existing.id));
    }
    return { id: existing.id };
  }

  const id = randomUUID();
  await db.insert(bookings).values({ id, clientId, masterId, status: "pending", note });
  return { id };
}

// Messages in a booking's chat sent by one side after the other side last opened it.
function unreadFrom(sender: AnyPgColumn, readAt: AnyPgColumn) {
  return sql<number>`(
    select count(*)::int from ${messages}
    where ${messages.bookingId} = ${bookings.id} and ${messages.senderId} = ${sender}
      and (${readAt} is null or ${messages.createdAt} > ${readAt})
  )`;
}

export async function listBookingsForMaster(masterId: string): Promise<BookingWithClient[]> {
  const rows = await db
    .select({
      id: bookings.id,
      status: bookings.status,
      note: bookings.note,
      createdAt: bookings.createdAt,
      updatedAt: bookings.updatedAt,
      clientId: bookings.clientId,
      clientPhone: users.phone,
      taskId: bookings.taskId,
      price: bookings.price,
      unread: unreadFrom(bookings.clientId, bookings.masterReadAt),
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
  masterAvatarId: string | null;
  categoryId: string;
  note: string | null;
  hasReview: boolean;
  taskId: string | null;
  price: number | null;
  unread: number;
}

export async function listBookingsForClient(clientId: string): Promise<BookingWithMaster[]> {
  const rows = await db
    .select({
      id: bookings.id,
      status: bookings.status,
      note: bookings.note,
      createdAt: bookings.createdAt,
      updatedAt: bookings.updatedAt,
      masterId: bookings.masterId,
      masterName: masterProfiles.name,
      masterAvatarId: masterPhotos.id,
      categoryId: masterProfiles.categoryId,
      reviewId: reviews.id,
      taskId: bookings.taskId,
      price: bookings.price,
      unread: unreadFrom(bookings.masterId, bookings.clientReadAt),
    })
    .from(bookings)
    .innerJoin(masterProfiles, eq(masterProfiles.userId, bookings.masterId))
    .leftJoin(masterPhotos, and(eq(masterPhotos.masterId, bookings.masterId), eq(masterPhotos.kind, "avatar")))
    .leftJoin(reviews, eq(reviews.bookingId, bookings.id))
    // Responses to the client's open tasks are shown on the task page, not here.
    .where(and(eq(bookings.clientId, clientId), notInArray(bookings.status, ["offered", "rejected"])))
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

  // Compare-and-set on the status we validated against: if the other party
  // changed it in the meantime (client cancels while master accepts), this
  // matches no row instead of silently overwriting their transition.
  const updated = await db
    .update(bookings)
    .set({ status: nextStatus, updatedAt: new Date() })
    .where(and(eq(bookings.id, bookingId), eq(bookings.status, booking.status)))
    .returning({ id: bookings.id });
  if (updated.length === 0) return { ok: false, reason: "invalid_transition" };
  return { ok: true };
}
