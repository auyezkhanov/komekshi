import { boolean, index, integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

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
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("master_profiles_category_idx").on(table.categoryId)]
);

export const BOOKING_STATUSES = ["pending", "accepted", "declined", "completed", "cancelled"] as const;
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
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("bookings_master_idx").on(table.masterId), index("bookings_client_idx").on(table.clientId)]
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
