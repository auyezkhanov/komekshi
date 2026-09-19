import type { BookingStatus } from "./db/schema";

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Ждёт ответа",
  accepted: "Принята",
  declined: "Отклонена",
  completed: "Выполнена",
  cancelled: "Отменена",
};

export const BOOKING_STATUS_TONE: Record<BookingStatus, "brand" | "warn" | "ink" | "danger"> = {
  pending: "warn",
  accepted: "brand",
  declined: "danger",
  completed: "ink",
  cancelled: "danger",
};
