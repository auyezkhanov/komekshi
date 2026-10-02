import { sql } from "drizzle-orm";
import {
  boolean,
  customType,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  phone: text("phone").notNull().unique(),
  city: text("city"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  token: text("token").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const otps = pgTable("otps", {
  phone: text("phone").primaryKey(),
  code: text("code").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  resendAvailableAt: timestamp("resend_available_at", { withTimezone: true }).notNull(),
  attempts: integer("attempts").notNull().default(0),
  blocked: boolean("blocked").notNull().default(false),
  // Epoch-ms send timestamps within the rate-limit window — small array,
  // a plain jsonb column is simpler here than a separate table.
  sendTimestamps: jsonb("send_timestamps").notNull().default([]).$type<number[]>(),
});

// No separate "role" column — any user can hold a MasterProfile and also
// create Bookings as a client, mirroring naimi.kz. See PLAN.md 3.4.
export const masterProfiles = pgTable(
  "master_profiles",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    categoryId: text("category_id").notNull(),
    name: text("name").notNull(),
    city: text("city").notNull(),
    priceFrom: integer("price_from").notNull(),
    priceTo: integer("price_to").notNull(),
    bio: text("bio").notNull(),
    ratingSum: integer("rating_sum").notNull().default(0),
    ratingCount: integer("rating_count").notNull().default(0),
    // Showcase profiles seeded by scripts/seed-demo.mjs: labelled in the UI
    // and not bookable, so a visitor never waits on a master who isn't real.
    isDemo: boolean("is_demo").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("master_profiles_category_idx").on(table.categoryId)]
);

// An open task ("заявка для всех"): the client describes the job once and
// masters of that category in that city respond with a price. Each response
// is a booking in status "offered"; choosing one turns it into an accepted
// booking and the rest into "rejected". The client's phone is shown to a
// master only once their booking leaves "offered" — no calls from everyone.
export const TASK_STATUSES = ["open", "assigned", "cancelled"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const tasks = pgTable(
  "tasks",
  {
    id: text("id").primaryKey(),
    clientId: text("client_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    categoryId: text("category_id").notNull(),
    city: text("city").notNull(),
    description: text("description").notNull(),
    // Optional "готов заплатить до" — a hint for masters, not a contract.
    budget: integer("budget"),
    status: text("status").notNull().default("open").$type<TaskStatus>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("tasks_feed_idx").on(table.categoryId, table.city, table.status),
    index("tasks_client_idx").on(table.clientId),
  ]
);

export const BOOKING_STATUSES = [
  "offered",
  "pending",
  "accepted",
  "declined",
  "rejected",
  "completed",
  "cancelled",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const bookings = pgTable(
  "bookings",
  {
    id: text("id").primaryKey(),
    clientId: text("client_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    masterId: text("master_id")
      .notNull()
      .references(() => masterProfiles.userId, { onDelete: "cascade" }),
    status: text("status").notNull().default("pending").$type<BookingStatus>(),
    // What the client needs done, written when requesting the service.
    note: text("note"),
    // Set when this booking is a master's response to an open task.
    taskId: text("task_id").references(() => tasks.id, { onDelete: "cascade" }),
    // The master's quoted price in that response.
    price: integer("price"),
    // Chat read markers — unread = messages from the other side after these.
    clientReadAt: timestamp("client_read_at", { withTimezone: true }),
    masterReadAt: timestamp("master_read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("bookings_master_idx").on(table.masterId),
    index("bookings_client_idx").on(table.clientId),
    // One response per master per task.
    uniqueIndex("bookings_task_master_idx").on(table.taskId, table.masterId).where(sql`${table.taskId} is not null`),
  ]
);

// Chat between the two sides of a booking (direct request or task response).
export const messages = pgTable(
  "messages",
  {
    id: text("id").primaryKey(),
    bookingId: text("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    senderId: text("sender_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("messages_booking_idx").on(table.bookingId, table.createdAt)]
);

export const reviews = pgTable(
  "reviews",
  {
    id: text("id").primaryKey(),
    // One review per booking — also what submitReview() checks before insert.
    bookingId: text("booking_id")
      .notNull()
      .unique()
      .references(() => bookings.id, { onDelete: "cascade" }),
    masterId: text("master_id")
      .notNull()
      .references(() => masterProfiles.userId, { onDelete: "cascade" }),
    clientId: text("client_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(),
    comment: text("comment").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("reviews_master_idx").on(table.masterId)]
);

export const PHOTO_KINDS = ["avatar", "work"] as const;
export type PhotoKind = (typeof PHOTO_KINDS)[number];

// Images live in Postgres rather than an object store: zero new services on
// a zero budget, works in CI's throwaway database with no secrets, and
// cascades away with the master. Photos are resized client-side (~100 KB)
// and served from /photos/[id] with immutable caching, so moving to Vercel
// Blob later only changes that route. See PLAN.md ADR-004.
export const masterPhotos = pgTable(
  "master_photos",
  {
    id: text("id").primaryKey(),
    masterId: text("master_id")
      .notNull()
      .references(() => masterProfiles.userId, { onDelete: "cascade" }),
    kind: text("kind").notNull().$type<PhotoKind>(),
    contentType: text("content_type").notNull(),
    data: bytea("data").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("master_photos_master_idx").on(table.masterId),
    uniqueIndex("master_photos_one_avatar_idx").on(table.masterId).where(sql`${table.kind} = 'avatar'`),
  ]
);
