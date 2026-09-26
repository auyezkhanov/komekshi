import { randomInt } from "crypto";
import { eq, sql } from "drizzle-orm";
import { db } from "./db/client";
import { otps } from "./db/schema";
import { CODE_LENGTH } from "./constants";

const CODE_TTL_MS = 5 * 60 * 1000; // код действителен 5 минут
const RESEND_COOLDOWN_MS = 60 * 1000; // повторная отправка раз в 60 секунд
const MAX_ATTEMPTS = 5; // неверных попыток ввода кода до блокировки
const MAX_SENDS_PER_WINDOW = 3; // отправок кода
const SEND_WINDOW_MS = 10 * 60 * 1000; // за 10 минут — иначе троттлинг

export type VerifyFailureReason = "invalid_code" | "expired" | "too_many_attempts";

interface SendSuccess {
  ok: true;
  code: string;
  expiresAt: number;
  resendAvailableAt: number;
}

interface SendFailure {
  ok: false;
  reason: "rate_limited";
  retryAt: number;
}

function generateCode(): string {
  return randomInt(0, 10 ** CODE_LENGTH)
    .toString()
    .padStart(CODE_LENGTH, "0");
}

// Demo mode: the code is handed back to the caller to display on-screen
// instead of being sent over SMS. Swap for a real KZ SMS gateway before
// launch — the send_failed UI path already exists for when that call throws.
export async function requestOtp(phone: string): Promise<SendSuccess | SendFailure> {
  const now = Date.now();
  const [existing] = await db.select().from(otps).where(eq(otps.phone, phone)).limit(1);
  const recentSends = (existing?.sendTimestamps ?? []).filter((t) => now - t < SEND_WINDOW_MS);

  if (recentSends.length >= MAX_SENDS_PER_WINDOW) {
    return { ok: false, reason: "rate_limited", retryAt: recentSends[0] + SEND_WINDOW_MS };
  }

  const code = generateCode();
  const expiresAt = now + CODE_TTL_MS;
  const resendAvailableAt = now + RESEND_COOLDOWN_MS;
  const sendTimestamps = [...recentSends, now];

  await db
    .insert(otps)
    .values({
      phone,
      code,
      expiresAt: new Date(expiresAt),
      resendAvailableAt: new Date(resendAvailableAt),
      attempts: 0,
      blocked: false,
      sendTimestamps,
    })
    .onConflictDoUpdate({
      target: otps.phone,
      set: {
        code,
        createdAt: new Date(now),
        expiresAt: new Date(expiresAt),
        resendAvailableAt: new Date(resendAvailableAt),
        attempts: 0,
        blocked: false,
        sendTimestamps,
      },
    });

  console.log(`[OTP][DEV] ${phone} -> ${code}`);
  return { ok: true, code, expiresAt, resendAvailableAt };
}

export async function verifyOtp(
  phone: string,
  code: string
): Promise<{ ok: true } | { ok: false; reason: VerifyFailureReason }> {
  const [record] = await db.select().from(otps).where(eq(otps.phone, phone)).limit(1);
  if (!record) return { ok: false, reason: "expired" };
  if (record.blocked) return { ok: false, reason: "too_many_attempts" };
  if (Date.now() > record.expiresAt.getTime()) return { ok: false, reason: "expired" };

  if (record.code !== code) {
    // Increment in SQL, not `record.attempts + 1` in JS: parallel guesses
    // would otherwise all read the same count and slip past MAX_ATTEMPTS.
    const [updated] = await db
      .update(otps)
      .set({
        attempts: sql`${otps.attempts} + 1`,
        blocked: sql`${otps.attempts} + 1 >= ${MAX_ATTEMPTS}`,
      })
      .where(eq(otps.phone, phone))
      .returning({ blocked: otps.blocked });
    return { ok: false, reason: updated?.blocked ? "too_many_attempts" : "invalid_code" };
  }

  await db.delete(otps).where(eq(otps.phone, phone));
  return { ok: true };
}
