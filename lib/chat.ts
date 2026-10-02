import { randomUUID } from "crypto";
import { and, asc, eq } from "drizzle-orm";
import { db } from "./db/client";
import { bookings, masterPhotos, masterProfiles, messages, tasks, users, type BookingStatus } from "./db/schema";
import type { Message } from "./types";

// Chat stays open while the job is live; afterwards the history is read-only.
const CHAT_OPEN_STATUSES: BookingStatus[] = ["offered", "pending", "accepted"];

export function canSendInStatus(status: BookingStatus) {
  return CHAT_OPEN_STATUSES.includes(status);
}

export interface ChatView {
  bookingId: string;
  status: BookingStatus;
  role: "client" | "master";
  taskId: string | null;
  taskOpen: boolean;
  price: number | null;
  note: string | null;
  masterId: string;
  masterName: string;
  masterAvatarId: string | null;
  // Only for the master, and only once the client has chosen them — an
  // offer alone never reveals the client's number.
  clientPhone: string | null;
  messages: Message[];
}

// Returns null both for a missing booking and for a viewer who isn't one of
// its two sides — the page renders a 404 either way, so a guessed id leaks
// nothing. Opening the chat marks the other side's messages as read.
export async function openChat(bookingId: string, viewerId: string): Promise<ChatView | null> {
  const [row] = await db
    .select({
      booking: bookings,
      masterName: masterProfiles.name,
      masterAvatarId: masterPhotos.id,
      clientPhone: users.phone,
      taskStatus: tasks.status,
    })
    .from(bookings)
    .innerJoin(masterProfiles, eq(masterProfiles.userId, bookings.masterId))
    .innerJoin(users, eq(users.id, bookings.clientId))
    .leftJoin(masterPhotos, and(eq(masterPhotos.masterId, bookings.masterId), eq(masterPhotos.kind, "avatar")))
    .leftJoin(tasks, eq(tasks.id, bookings.taskId))
    .where(eq(bookings.id, bookingId))
    .limit(1);
  if (!row) return null;
  const b = row.booking;
  const role = viewerId === b.clientId ? "client" : viewerId === b.masterId ? "master" : null;
  if (!role) return null;

  const [history] = await Promise.all([
    db.select().from(messages).where(eq(messages.bookingId, bookingId)).orderBy(asc(messages.createdAt)),
    db
      .update(bookings)
      .set(role === "client" ? { clientReadAt: new Date() } : { masterReadAt: new Date() })
      .where(eq(bookings.id, bookingId)),
  ]);

  const phoneVisible = role === "master" && b.status !== "offered" && b.status !== "rejected";
  return {
    bookingId: b.id,
    status: b.status,
    role,
    taskId: b.taskId,
    taskOpen: row.taskStatus === "open",
    price: b.price,
    note: b.note,
    masterId: b.masterId,
    masterName: row.masterName,
    masterAvatarId: row.masterAvatarId,
    clientPhone: phoneVisible ? row.clientPhone : null,
    messages: history,
  };
}

export type SendMessageError = "not_found" | "closed";

export async function sendMessage(
  bookingId: string,
  senderId: string,
  body: string
): Promise<{ ok: true } | { ok: false; reason: SendMessageError }> {
  const [b] = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
  if (!b || (senderId !== b.clientId && senderId !== b.masterId)) return { ok: false, reason: "not_found" };
  if (!canSendInStatus(b.status)) return { ok: false, reason: "closed" };

  const now = new Date();
  await db.insert(messages).values({ id: randomUUID(), bookingId, senderId, body, createdAt: now });
  // The sender has obviously seen everything up to their own message.
  await db
    .update(bookings)
    .set(senderId === b.clientId ? { clientReadAt: now } : { masterReadAt: now })
    .where(eq(bookings.id, bookingId));
  return { ok: true };
}
