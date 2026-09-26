import { randomUUID } from "crypto";
import { and, asc, count, eq } from "drizzle-orm";
import { db } from "./db/client";
import { masterPhotos, type PhotoKind } from "./db/schema";

export const MAX_WORK_PHOTOS = 6;
// Photos are downscaled in the browser before upload (~100 KB); this is the
// server-side ceiling for anything that skipped that step.
export const MAX_PHOTO_BYTES = 1_500_000;

export type SavePhotoError = "too_large" | "not_an_image" | "too_many";

// Trust the bytes, not the client-supplied MIME type.
export function sniffImageType(data: Buffer): "image/jpeg" | "image/png" | "image/webp" | null {
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "image/jpeg";
  if (data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return "image/png";
  }
  if (data.length >= 12 && data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP") {
    return "image/webp";
  }
  return null;
}

export async function savePhoto(
  masterId: string,
  kind: PhotoKind,
  data: Buffer
): Promise<{ ok: true; id: string } | { ok: false; reason: SavePhotoError }> {
  if (data.length > MAX_PHOTO_BYTES) return { ok: false, reason: "too_large" };
  const contentType = sniffImageType(data);
  if (!contentType) return { ok: false, reason: "not_an_image" };

  const id = randomUUID();
  if (kind === "avatar") {
    // Replace, don't accumulate: one avatar per master (also a unique index).
    await db.transaction(async (tx) => {
      await tx.delete(masterPhotos).where(and(eq(masterPhotos.masterId, masterId), eq(masterPhotos.kind, "avatar")));
      await tx.insert(masterPhotos).values({ id, masterId, kind, contentType, data });
    });
    return { ok: true, id };
  }

  const [{ n }] = await db
    .select({ n: count() })
    .from(masterPhotos)
    .where(and(eq(masterPhotos.masterId, masterId), eq(masterPhotos.kind, "work")));
  if (n >= MAX_WORK_PHOTOS) return { ok: false, reason: "too_many" };

  await db.insert(masterPhotos).values({ id, masterId, kind, contentType, data });
  return { ok: true, id };
}

// Scoped by owner in the WHERE clause itself, so a guessed photo id belonging
// to someone else simply matches nothing.
export async function deletePhoto(photoId: string, masterId: string): Promise<boolean> {
  const deleted = await db
    .delete(masterPhotos)
    .where(and(eq(masterPhotos.id, photoId), eq(masterPhotos.masterId, masterId)))
    .returning({ id: masterPhotos.id });
  return deleted.length > 0;
}

export async function getPhoto(id: string): Promise<{ contentType: string; data: Buffer } | null> {
  const [photo] = await db
    .select({ contentType: masterPhotos.contentType, data: masterPhotos.data })
    .from(masterPhotos)
    .where(eq(masterPhotos.id, id))
    .limit(1);
  return photo ?? null;
}

// Ids only — never pull the image bytes into page queries.
export async function listPhotoIds(masterId: string): Promise<{ avatarId: string | null; workIds: string[] }> {
  const rows = await db
    .select({ id: masterPhotos.id, kind: masterPhotos.kind })
    .from(masterPhotos)
    .where(eq(masterPhotos.masterId, masterId))
    .orderBy(asc(masterPhotos.createdAt));
  return {
    avatarId: rows.find((r) => r.kind === "avatar")?.id ?? null,
    workIds: rows.filter((r) => r.kind === "work").map((r) => r.id),
  };
}

