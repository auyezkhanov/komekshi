import { randomUUID } from "crypto";
import { and, desc, eq, gt, inArray, ne, notExists, sql } from "drizzle-orm";
import { db } from "./db/client";
import { bookings, masterPhotos, masterProfiles, messages, tasks, type BookingStatus, type TaskStatus } from "./db/schema";
import type { Task } from "./types";

// A client can't flood every master in a category with open tasks.
export const MAX_OPEN_TASKS = 5;
// Old open tasks drop out of masters' feeds — the client has likely found
// someone elsewhere by then.
const FEED_MAX_AGE_DAYS = 14;

export type CreateTaskError = "too_many_open";

export async function createTask(
  clientId: string,
  input: { categoryId: string; city: string; description: string; budget: number | null }
): Promise<{ ok: true; id: string } | { ok: false; reason: CreateTaskError }> {
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(tasks)
    .where(and(eq(tasks.clientId, clientId), eq(tasks.status, "open")));
  if (count >= MAX_OPEN_TASKS) return { ok: false, reason: "too_many_open" };

  const id = randomUUID();
  await db.insert(tasks).values({ id, clientId, ...input, status: "open" });
  return { ok: true, id };
}

export async function getTask(taskId: string): Promise<Task | null> {
  const [task] = await db.select().from(tasks).where(eq(tasks.id, taskId)).limit(1);
  return task ?? null;
}

export interface TaskOffer {
  bookingId: string;
  status: BookingStatus;
  price: number | null;
  createdAt: Date;
  masterId: string;
  masterName: string;
  masterAvatarId: string | null;
  ratingSum: number;
  ratingCount: number;
  // The master's first chat message is their pitch — shown on the offer card.
  pitch: string | null;
  unread: number;
}

export async function listOffersForTask(taskId: string): Promise<TaskOffer[]> {
  const rows = await db
    .select({
      bookingId: bookings.id,
      status: bookings.status,
      price: bookings.price,
      createdAt: bookings.createdAt,
      masterId: bookings.masterId,
      masterName: masterProfiles.name,
      masterAvatarId: masterPhotos.id,
      ratingSum: masterProfiles.ratingSum,
      ratingCount: masterProfiles.ratingCount,
      pitch: sql<string | null>`(
        select ${messages.body} from ${messages}
        where ${messages.bookingId} = ${bookings.id} and ${messages.senderId} = ${bookings.masterId}
        order by ${messages.createdAt} asc limit 1
      )`,
      unread: sql<number>`(
        select count(*)::int from ${messages}
        where ${messages.bookingId} = ${bookings.id}
          and ${messages.senderId} = ${bookings.masterId}
          and (${bookings.clientReadAt} is null or ${messages.createdAt} > ${bookings.clientReadAt})
      )`,
    })
    .from(bookings)
    .innerJoin(masterProfiles, eq(masterProfiles.userId, bookings.masterId))
    .leftJoin(masterPhotos, and(eq(masterPhotos.masterId, bookings.masterId), eq(masterPhotos.kind, "avatar")))
    .where(eq(bookings.taskId, taskId))
    .orderBy(bookings.createdAt);
  return rows;
}

const TASK_COLUMNS = {
  id: tasks.id,
  clientId: tasks.clientId,
  categoryId: tasks.categoryId,
  city: tasks.city,
  description: tasks.description,
  budget: tasks.budget,
  status: tasks.status,
  createdAt: tasks.createdAt,
  updatedAt: tasks.updatedAt,
};

export interface ClientTask extends Task {
  offerCount: number;
}

// The client's own tasks that still need attention — assigned ones live on
// as a regular booking in "Мои заявки", so only open tasks are listed here.
export async function listOpenTasksForClient(clientId: string): Promise<ClientTask[]> {
  return db
    .select({
      ...TASK_COLUMNS,
      offerCount: sql<number>`(select count(*)::int from ${bookings} where ${bookings.taskId} = ${tasks.id})`,
    })
    .from(tasks)
    .where(and(eq(tasks.clientId, clientId), eq(tasks.status, "open")))
    .orderBy(desc(tasks.createdAt));
}


// Open tasks a master can still respond to: their category and city, not
// their own, not already answered.
export async function listTaskFeedForMaster(master: { userId: string; categoryId: string; city: string }) {
  const since = new Date(Date.now() - FEED_MAX_AGE_DAYS * 24 * 60 * 60 * 1000);
  return db
    .select({
      ...TASK_COLUMNS,
      offerCount: sql<number>`(select count(*)::int from ${bookings} where ${bookings.taskId} = ${tasks.id})`,
    })
    .from(tasks)
    .where(
      and(
        eq(tasks.status, "open"),
        eq(tasks.categoryId, master.categoryId),
        eq(tasks.city, master.city),
        ne(tasks.clientId, master.userId),
        gt(tasks.createdAt, since),
        notExists(
          db
            .select({ one: sql`1` })
            .from(bookings)
            .where(and(eq(bookings.taskId, tasks.id), eq(bookings.masterId, master.userId)))
        )
      )
    )
    .orderBy(desc(tasks.createdAt));
}

export type RespondError = "not_found" | "not_open" | "not_eligible" | "already_responded";

export async function respondToTask(
  taskId: string,
  masterId: string,
  price: number,
  pitch: string
): Promise<{ ok: true; bookingId: string } | { ok: false; reason: RespondError }> {
  const [task, [profile]] = await Promise.all([
    getTask(taskId),
    db.select().from(masterProfiles).where(eq(masterProfiles.userId, masterId)).limit(1),
  ]);
  if (!task) return { ok: false, reason: "not_found" };
  if (task.status !== "open") return { ok: false, reason: "not_open" };
  if (
    !profile ||
    profile.isDemo ||
    task.clientId === masterId ||
    profile.categoryId !== task.categoryId ||
    profile.city !== task.city
  ) {
    return { ok: false, reason: "not_eligible" };
  }

  const bookingId = randomUUID();
  const inserted = await db.transaction(async (tx) => {
    const rows = await tx
      .insert(bookings)
      .values({
        id: bookingId,
        clientId: task.clientId,
        masterId,
        taskId,
        status: "offered",
        note: task.description,
        price,
        masterReadAt: new Date(),
      })
      .onConflictDoNothing()
      .returning({ id: bookings.id });
    if (rows.length === 0) return false;
    await tx.insert(messages).values({ id: randomUUID(), bookingId, senderId: masterId, body: pitch });
    return true;
  });
  if (!inserted) return { ok: false, reason: "already_responded" };
  return { ok: true, bookingId };
}

export type ChooseOfferError = "not_found" | "forbidden" | "not_open";

// Choosing a master: the task closes, that response becomes an accepted
// booking (and only now does the master see the client's phone), every
// other response is marked as not chosen. All or nothing.
export async function chooseOffer(
  bookingId: string,
  clientId: string
): Promise<{ ok: true; taskId: string } | { ok: false; reason: ChooseOfferError }> {
  const [offer] = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
  if (!offer || !offer.taskId) return { ok: false, reason: "not_found" };
  if (offer.clientId !== clientId) return { ok: false, reason: "forbidden" };
  if (offer.status !== "offered") return { ok: false, reason: "not_open" };
  const taskId = offer.taskId;

  const ok = await db.transaction(async (tx) => {
    // Compare-and-set on the task: a double click or a second tab picking a
    // different master matches no row and changes nothing.
    const closed = await tx
      .update(tasks)
      .set({ status: "assigned", updatedAt: new Date() })
      .where(and(eq(tasks.id, taskId), eq(tasks.status, "open")))
      .returning({ id: tasks.id });
    if (closed.length === 0) return false;
    const now = new Date();
    await tx
      .update(bookings)
      .set({ status: "accepted", updatedAt: now })
      .where(and(eq(bookings.id, bookingId), eq(bookings.status, "offered")));
    await tx
      .update(bookings)
      .set({ status: "rejected", updatedAt: now })
      .where(and(eq(bookings.taskId, taskId), eq(bookings.status, "offered")));
    return true;
  });
  return ok ? { ok: true, taskId } : { ok: false, reason: "not_open" };
}

export async function cancelTask(taskId: string, clientId: string): Promise<boolean> {
  return db.transaction(async (tx) => {
    const rows = await tx
      .update(tasks)
      .set({ status: "cancelled" as TaskStatus, updatedAt: new Date() })
      .where(and(eq(tasks.id, taskId), eq(tasks.clientId, clientId), eq(tasks.status, "open")))
      .returning({ id: tasks.id });
    if (rows.length === 0) return false;
    await tx
      .update(bookings)
      .set({ status: "rejected", updatedAt: new Date() })
      .where(and(eq(bookings.taskId, taskId), inArray(bookings.status, ["offered"])));
    return true;
  });
}

// The viewer's own response to a task, if any.
export async function getOwnOffer(
  taskId: string,
  masterId: string
): Promise<{ id: string; status: BookingStatus; price: number | null } | null> {
  const [row] = await db
    .select({ id: bookings.id, status: bookings.status, price: bookings.price })
    .from(bookings)
    .where(and(eq(bookings.taskId, taskId), eq(bookings.masterId, masterId)))
    .limit(1);
  return row ?? null;
}

