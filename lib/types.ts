import type { InferSelectModel } from "drizzle-orm";
import type { bookings, masterProfiles, messages, reviews, tasks, users } from "./db/schema";

export type User = InferSelectModel<typeof users>;
export type MasterProfile = InferSelectModel<typeof masterProfiles>;
export type Booking = InferSelectModel<typeof bookings>;
export type Review = InferSelectModel<typeof reviews>;
export type Task = InferSelectModel<typeof tasks>;
export type Message = InferSelectModel<typeof messages>;
