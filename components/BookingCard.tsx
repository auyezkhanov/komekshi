import Link from "next/link";
import { IconLock, IconPhone } from "@tabler/icons-react";
import { updateBookingStatusAction } from "@/lib/actions";
import { formatPhoneForDisplay } from "@/lib/phone";
import { formatDateTime, formatKzt } from "@/lib/format";
import type { BookingStatus } from "@/lib/db/schema";
import { BOOKING_STATUS_LABEL, BOOKING_STATUS_TONE } from "@/lib/bookingStatus";
import ChatLink from "./ChatLink";
import { Badge, Button } from "./ui";

function ActionForm({
  bookingId,
  nextStatus,
  label,
  variant,
}: {
  bookingId: string;
  nextStatus: BookingStatus;
  label: string;
  variant?: "primary" | "ghost" | "danger";
}) {
  return (
    <form action={updateBookingStatusAction}>
      <input type="hidden" name="bookingId" value={bookingId} />
      <input type="hidden" name="nextStatus" value={nextStatus} />
      <input type="hidden" name="path" value="/master/dashboard" />
      <Button type="submit" variant={variant} size="sm">
        {label}
      </Button>
    </form>
  );
}

export default function BookingCard({
  id,
  status,
  clientPhone,
  note,
  createdAt,
  taskId,
  price,
  unread,
}: {
  id: string;
  status: BookingStatus;
  clientPhone: string;
  note: string | null;
  createdAt: Date;
  taskId: string | null;
  price: number | null;
  unread: number;
}) {
  const live = status === "pending" || status === "accepted";
  // A response to an open task: the client hasn't chosen this master (yet),
  // so their number stays hidden.
  const phoneHidden = status === "offered" || status === "rejected";
  const chatOpen = live || status === "offered";

  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {phoneHidden ? (
              <p className="inline-flex items-center gap-1.5 font-semibold text-ink-900">
                <IconLock size={16} stroke={2} className="text-ink-400" />
                Клиент
              </p>
            ) : live ? (
              // The whole point is to arrange the job directly — make calling one tap.
              <a
                href={`tel:${clientPhone}`}
                className="inline-flex items-center gap-1.5 font-semibold text-ink-900 hover:text-brand-700"
              >
                <IconPhone size={16} stroke={2} className="text-brand-600" />
                {formatPhoneForDisplay(clientPhone)}
              </a>
            ) : (
              <p className="font-semibold text-ink-900">{formatPhoneForDisplay(clientPhone)}</p>
            )}
            <Badge tone={BOOKING_STATUS_TONE[status]}>{BOOKING_STATUS_LABEL[status]}</Badge>
            {price && <span className="text-sm font-semibold text-ink-800">{formatKzt(price)}</span>}
          </div>
          <p className="mt-1 text-xs text-ink-500">
            {formatDateTime(createdAt)}
            {taskId && (
              <>
                {" · "}
                <Link href={`/tasks/${taskId}`} className="font-medium text-brand-700 hover:text-brand-800">
                  заявка для всех
                </Link>
              </>
            )}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          {(chatOpen || unread > 0) && <ChatLink bookingId={id} unread={unread} />}
          {status === "pending" && (
            <>
              <ActionForm bookingId={id} nextStatus="declined" label="Отклонить" variant="danger" />
              <ActionForm bookingId={id} nextStatus="accepted" label="Принять" />
            </>
          )}
          {status === "accepted" && <ActionForm bookingId={id} nextStatus="completed" label="Отметить выполненной" />}
        </div>
      </div>

      {note && (
        <p className="mt-3 whitespace-pre-line rounded-xl bg-ink-50 px-4 py-3 text-sm text-ink-700">
          <span className="font-semibold text-ink-800">Задача: </span>
          {note}
        </p>
      )}
    </div>
  );
}
