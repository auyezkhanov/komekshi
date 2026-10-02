"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { refresh, revalidatePath } from "next/cache";
import { isValidPhone, normalizePhone } from "./phone";
import { requestOtp, verifyOtp, type VerifyFailureReason } from "./otp";
import {
  createSession,
  destroySession,
  findOrCreateUser,
  getCurrentUser,
  requireUser,
  setUserCity,
} from "./session";
import { getCityById } from "./cities";
import { getCategoryById } from "./categories";
import { CITY_COOKIE, GUEST_COOKIE, PERSISTENT_COOKIE_OPTS } from "./cookies";
import { getMasterProfile, saveMasterProfile } from "./masters";
import { createBooking, updateBookingStatus } from "./bookings";
import { submitReview, type SubmitReviewError } from "./reviews";
import { BOOKING_STATUSES, type BookingStatus } from "./db/schema";
import { BIO_MAX, BOOKING_NOTE_MAX, COMMENT_MAX, MAX_PRICE, MESSAGE_MAX, NAME_MAX, OFFER_PITCH_MAX } from "./constants";
import { cancelTask, chooseOffer, createTask, MAX_OPEN_TASKS, respondToTask, type RespondError } from "./tasks";
import { sendMessage } from "./chat";
import { deletePhoto, MAX_WORK_PHOTOS, savePhoto, type SavePhotoError } from "./photos";
import { PHOTO_KINDS, type PhotoKind } from "./db/schema";

// Form-supplied revalidation targets are client-controlled — only accept the
// pages that actually render booking lists.
const REVALIDATE_PATHS = ["/master/dashboard", "/bookings"] as const;
function safePath(raw: FormDataEntryValue | null, fallback: (typeof REVALIDATE_PATHS)[number]) {
  const value = String(raw ?? "");
  return (REVALIDATE_PATHS as readonly string[]).includes(value) ? value : fallback;
}

export type AuthErrorKind =
  | "invalid_phone"
  | "rate_limited"
  | "send_failed"
  | VerifyFailureReason;

export interface AuthState {
  screen: "phone" | "code";
  phone: string;
  error?: string;
  errorKind?: AuthErrorKind;
  devCode?: string;
  codeExpiresAt?: number;
  resendAvailableAt?: number;
}

const VERIFY_ERROR_MESSAGES: Record<VerifyFailureReason, string> = {
  invalid_code: "Неверный код. Попробуйте ещё раз",
  expired: "Срок действия кода истёк",
  too_many_attempts: "Слишком много неверных попыток. Получите новый код",
};

const RATE_LIMIT_MESSAGE = "Слишком много запросов. Попробуйте позже";

function redirectAfterAuth(city: string | null): never {
  redirect(city ? "/home" : "/onboarding/city");
}

export async function authAction(prev: AuthState, formData: FormData): Promise<AuthState> {
  const intent = formData.get("intent");

  // First send: from the phone screen. A failure here keeps the user on
  // the phone screen — they haven't seen a code screen yet.
  if (intent === "request") {
    const rawPhone = String(formData.get("phone") ?? "");
    const phone = normalizePhone(rawPhone);
    if (!isValidPhone(phone)) {
      return {
        screen: "phone",
        phone: rawPhone,
        error: "Введите номер в формате +7 7XX XXX XX XX",
        errorKind: "invalid_phone",
      };
    }

    try {
      const result = await requestOtp(phone);
      if (!result.ok) {
        return {
          screen: "phone",
          phone,
          error: RATE_LIMIT_MESSAGE,
          errorKind: "rate_limited",
        };
      }
      return {
        screen: "code",
        phone,
        devCode: result.code,
        codeExpiresAt: result.expiresAt,
        resendAvailableAt: result.resendAvailableAt,
      };
    } catch {
      return {
        screen: "phone",
        phone,
        error: "Не удалось отправить код. Попробуйте ещё раз",
        errorKind: "send_failed",
      };
    }
  }

  // Resend: user is already on the code screen and stays there either way —
  // a rate limit here just extends the same countdown with an explanation.
  // On failure the previous send's code/expiry are untouched server-side
  // (requestOtp only rotates the code on success), so we keep showing them
  // rather than dropping the demo banner while that code is still valid.
  if (intent === "resend") {
    const phone = String(formData.get("phone") ?? "");
    try {
      const result = await requestOtp(phone);
      if (!result.ok) {
        return {
          ...prev,
          screen: "code",
          phone,
          error: RATE_LIMIT_MESSAGE,
          errorKind: "rate_limited",
          resendAvailableAt: result.retryAt,
        };
      }
      return {
        screen: "code",
        phone,
        devCode: result.code,
        codeExpiresAt: result.expiresAt,
        resendAvailableAt: result.resendAvailableAt,
      };
    } catch {
      return {
        ...prev,
        screen: "code",
        phone,
        error: "Не удалось отправить код. Попробуйте ещё раз",
        errorKind: "send_failed",
      };
    }
  }

  if (intent === "back") {
    return { screen: "phone", phone: prev.phone };
  }

  if (intent === "verify") {
    const phone = String(formData.get("phone") ?? "");
    const code = String(formData.get("code") ?? "").trim();
    const result = await verifyOtp(phone, code);
    if (!result.ok) {
      return {
        ...prev,
        screen: "code",
        phone,
        error: VERIFY_ERROR_MESSAGES[result.reason],
        errorKind: result.reason,
      };
    }

    const user = await findOrCreateUser(phone);
    await createSession(user.id);

    // A guest who already picked a city and then logs in for real shouldn't
    // be asked again — carry the guest-cookie city over to the new account,
    // and clear the now-redundant guest markers.
    const store = await cookies();
    let city = user.city;
    if (!city) {
      const guestCity = store.get(CITY_COOKIE)?.value;
      if (guestCity && getCityById(guestCity)) {
        await setUserCity(user.id, guestCity);
        city = guestCity;
      }
    }
    store.delete(GUEST_COOKIE);
    store.delete(CITY_COOKIE);

    redirectAfterAuth(city);
  }

  return prev;
}

export async function continueAsGuestAction(): Promise<void> {
  const store = await cookies();
  store.set(GUEST_COOKIE, "1", PERSISTENT_COOKIE_OPTS);
  const city = store.get(CITY_COOKIE)?.value;
  redirect(city ? "/home" : "/onboarding/city");
}

export async function selectCityAction(formData: FormData): Promise<void> {
  const cityId = String(formData.get("city") ?? "");
  if (!getCityById(cityId)) redirect("/onboarding/city");

  const user = await getCurrentUser();
  if (user) {
    await setUserCity(user.id, cityId);
  } else {
    const store = await cookies();
    store.set(CITY_COOKIE, cityId, PERSISTENT_COOKIE_OPTS);
  }
  redirect("/home");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}

export async function exitGuestAction(): Promise<void> {
  const store = await cookies();
  store.delete(GUEST_COOKIE);
  redirect("/");
}

export interface MasterOnboardingState {
  error?: string;
}

export async function saveMasterProfileAction(
  _prev: MasterOnboardingState,
  formData: FormData
): Promise<MasterOnboardingState> {
  const user = await requireUser();

  const categoryId = String(formData.get("categoryId") ?? "");
  const city = String(formData.get("city") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const priceFrom = Number(formData.get("priceFrom"));
  const priceTo = Number(formData.get("priceTo"));
  const bio = String(formData.get("bio") ?? "").trim();

  if (!getCategoryById(categoryId)) return { error: "Выберите категорию услуги" };
  if (!getCityById(city)) return { error: "Выберите город" };
  if (!name) return { error: "Укажите имя" };
  if (name.length > NAME_MAX) return { error: `Имя слишком длинное (до ${NAME_MAX} символов)` };
  const validPrice = (p: number) => Number.isInteger(p) && p > 0 && p <= MAX_PRICE;
  if (!validPrice(priceFrom) || !validPrice(priceTo)) {
    return { error: `Укажите цены целым числом от 1 до ${MAX_PRICE.toLocaleString("ru-RU")} ₸` };
  }
  if (priceFrom > priceTo) return { error: "Цена «от» не может быть больше цены «до»" };
  if (bio.length < 10) return { error: "Опишите свои услуги подробнее (минимум 10 символов)" };
  if (bio.length > BIO_MAX) return { error: `Описание слишком длинное (до ${BIO_MAX} символов)` };

  await saveMasterProfile(user.id, { categoryId, city, name, priceFrom, priceTo, bio });
  redirect("/master/dashboard");
}

// Shared by master (accept/decline/complete) and client (cancel) booking
// actions — updateBookingStatus() itself checks the actor owns the booking
// before applying the transition, so a tampered bookingId can only target a
// booking the caller has no rights over, never bypass ownership.
export async function updateBookingStatusAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const bookingId = String(formData.get("bookingId") ?? "");
  const nextStatus = String(formData.get("nextStatus") ?? "") as BookingStatus;
  const path = safePath(formData.get("path"), "/master/dashboard");
  if (!BOOKING_STATUSES.includes(nextStatus)) return;

  await updateBookingStatus(bookingId, user.id, nextStatus);
  revalidatePath(path);
}

export async function createBookingAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const masterId = String(formData.get("masterId") ?? "");
  const note = String(formData.get("note") ?? "").trim().slice(0, BOOKING_NOTE_MAX);

  const profile = await getMasterProfile(masterId);
  if (!profile || profile.userId === user.id) redirect("/home");
  // Showcase profiles aren't real people — nobody would ever answer.
  if (profile.isDemo) redirect(`/masters/${masterId}`);

  await createBooking(user.id, masterId, note || null);
  redirect("/bookings");
}

export interface ReviewFormState {
  error?: string;
}

const REVIEW_ERROR_MESSAGES: Record<SubmitReviewError, string> = {
  not_found: "Заявка не найдена",
  forbidden: "Это не ваша заявка",
  not_completed: "Отзыв можно оставить только после выполнения заявки",
  already_reviewed: "Вы уже оставили отзыв по этой заявке",
};

export async function submitReviewAction(
  _prev: ReviewFormState,
  formData: FormData
): Promise<ReviewFormState> {
  const user = await requireUser();
  const bookingId = String(formData.get("bookingId") ?? "");
  const rating = Number(formData.get("rating"));
  const comment = String(formData.get("comment") ?? "").trim();
  const path = safePath(formData.get("path"), "/bookings");

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: "Выберите оценку от 1 до 5 звёзд" };
  }
  if (comment.length < 5) {
    return { error: "Напишите пару слов об услуге (минимум 5 символов)" };
  }
  if (comment.length > COMMENT_MAX) {
    return { error: `Отзыв слишком длинный (до ${COMMENT_MAX} символов)` };
  }

  const result = await submitReview(bookingId, user.id, rating, comment);
  if (!result.ok) return { error: REVIEW_ERROR_MESSAGES[result.reason] };

  revalidatePath(path);
  return {};
}

export interface PhotoUploadState {
  error?: string;
  // Bumped on every successful upload so the client can reset its picker.
  uploadedAt?: number;
}

const PHOTO_ERROR_MESSAGES: Record<SavePhotoError, string> = {
  too_large: "Фото слишком большое — попробуйте другое",
  not_an_image: "Загрузите фото в формате JPG, PNG или WebP",
  too_many: `Можно добавить до ${MAX_WORK_PHOTOS} фото работ`,
};

export async function uploadPhotoAction(
  _prev: PhotoUploadState,
  formData: FormData
): Promise<PhotoUploadState> {
  const user = await requireUser();
  const profile = await getMasterProfile(user.id);
  if (!profile) return { error: "Сначала заполните анкету мастера" };

  const kind = String(formData.get("kind") ?? "") as PhotoKind;
  if (!PHOTO_KINDS.includes(kind)) return { error: "Неизвестный тип фото" };
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return { error: "Выберите фото" };

  const result = await savePhoto(user.id, kind, Buffer.from(await file.arrayBuffer()));
  if (!result.ok) return { error: PHOTO_ERROR_MESSAGES[result.reason] };

  revalidatePath("/master/dashboard");
  revalidatePath(`/masters/${user.id}`);
  return { uploadedAt: Date.now() };
}

export async function deletePhotoAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  await deletePhoto(String(formData.get("photoId") ?? ""), user.id);
  revalidatePath("/master/dashboard");
  revalidatePath(`/masters/${user.id}`);
}

// ── Open tasks ("заявка для всех") ─────────────────────────────────────

export interface TaskFormState {
  error?: string;
}

export async function createTaskAction(_prev: TaskFormState, formData: FormData): Promise<TaskFormState> {
  const user = await requireUser();
  const categoryId = String(formData.get("categoryId") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const budgetRaw = String(formData.get("budget") ?? "").replace(/\s/g, "");
  const budget = budgetRaw ? Number(budgetRaw) : null;

  if (!getCategoryById(categoryId)) return { error: "Выберите категорию услуги" };
  if (!user.city) return { error: "Сначала выберите город" };
  if (description.length < 10) return { error: "Опишите задачу подробнее (минимум 10 символов)" };
  if (description.length > BOOKING_NOTE_MAX) return { error: `Описание слишком длинное (до ${BOOKING_NOTE_MAX} символов)` };
  if (budget !== null && !(Number.isInteger(budget) && budget > 0 && budget <= MAX_PRICE)) {
    return { error: "Бюджет — целое число в тенге, или оставьте поле пустым" };
  }

  const result = await createTask(user.id, { categoryId, city: user.city, description, budget });
  if (!result.ok) return { error: `Можно держать открытыми до ${MAX_OPEN_TASKS} заявок — закройте одну из старых` };
  redirect(`/tasks/${result.id}`);
}

const RESPOND_ERROR_MESSAGES: Record<RespondError, string> = {
  not_found: "Заявка не найдена",
  not_open: "Клиент уже выбрал мастера или закрыл заявку",
  not_eligible: "Откликаться могут мастера этой категории из того же города",
  already_responded: "Вы уже откликнулись на эту заявку",
};

export async function respondToTaskAction(_prev: TaskFormState, formData: FormData): Promise<TaskFormState> {
  const user = await requireUser();
  const taskId = String(formData.get("taskId") ?? "");
  const price = Number(String(formData.get("price") ?? "").replace(/\s/g, ""));
  const pitch = String(formData.get("pitch") ?? "").trim();

  if (!(Number.isInteger(price) && price > 0 && price <= MAX_PRICE)) return { error: "Укажите цену целым числом в тенге" };
  if (pitch.length < 5) return { error: "Напишите клиенту пару слов: как и когда сделаете" };
  if (pitch.length > OFFER_PITCH_MAX) return { error: `Сообщение слишком длинное (до ${OFFER_PITCH_MAX} символов)` };

  const result = await respondToTask(taskId, user.id, price, pitch);
  if (!result.ok) return { error: RESPOND_ERROR_MESSAGES[result.reason] };
  revalidatePath("/master/dashboard");
  redirect(`/chat/${result.bookingId}`);
}

export async function chooseOfferAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const result = await chooseOffer(String(formData.get("bookingId") ?? ""), user.id);
  if (!result.ok) return;
  redirect("/bookings");
}

export async function cancelTaskAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  await cancelTask(String(formData.get("taskId") ?? ""), user.id);
  redirect("/bookings");
}

// ── Chat ───────────────────────────────────────────────────────────────

export interface ChatFormState {
  error?: string;
  // Bumped on every successful send so the client can clear the input.
  sentAt?: number;
}

export async function sendMessageAction(_prev: ChatFormState, formData: FormData): Promise<ChatFormState> {
  const user = await requireUser();
  const bookingId = String(formData.get("bookingId") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return {};
  if (body.length > MESSAGE_MAX) return { error: `Сообщение слишком длинное (до ${MESSAGE_MAX} символов)` };

  const result = await sendMessage(bookingId, user.id, body);
  if (!result.ok) {
    return { error: result.reason === "closed" ? "Заявка закрыта — чат доступен только для чтения" : "Чат не найден" };
  }
  refresh();
  return { sentAt: Date.now() };
}
