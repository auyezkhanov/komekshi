import type { BookingStatus } from "./db/schema";

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  offered: "Отклик отправлен",
  pending: "Ждёт ответа",
  accepted: "Принята",
  declined: "Отклонена",
  rejected: "Выбран другой мастер",
  completed: "Выполнена",
  cancelled: "Отменена",
};

export const BOOKING_STATUS_TONE: Record<BookingStatus, "brand" | "warn" | "ink" | "danger"> = {
  offered: "warn",
  pending: "warn",
  accepted: "brand",
  declined: "danger",
  rejected: "ink",
  completed: "ink",
  cancelled: "danger",
};
