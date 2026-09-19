import { updateBookingStatusAction } from "@/lib/actions";
import { formatPhoneForDisplay } from "@/lib/phone";
import type { BookingStatus } from "@/lib/db/schema";
import { BOOKING_STATUS_LABEL, BOOKING_STATUS_TONE } from "@/lib/bookingStatus";
import { Badge, Button } from "./ui";

function ActionForm({ bookingId, nextStatus, label, variant }: { bookingId: string; nextStatus: BookingStatus; label: string; variant?: "primary" | "ghost" | "danger" }) {
  return (
    <form action={updateBookingStatusAction}>
      <input type="hidden" name="bookingId" value={bookingId} />
      <input type="hidden" name="nextStatus" value={nextStatus} />
      <input type="hidden" name="path" value="/master/dashboard" />
      <Button type="submit" variant={variant} className="px-4 py-2 text-sm">
        {label}
      </Button>
    </form>
  );
}

export default function BookingCard({
  id,
  status,
  clientPhone,
  createdAt,
}: {
  id: string;
  status: BookingStatus;
  clientPhone: string;
  createdAt: Date;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-ink-100 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <p className="font-semibold text-ink-900">{formatPhoneForDisplay(clientPhone)}</p>
          <Badge tone={BOOKING_STATUS_TONE[status]}>{BOOKING_STATUS_LABEL[status]}</Badge>
        </div>
        <p className="mt-1 text-xs text-ink-400">
          {createdAt.toLocaleDateString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
        </p>
      </div>

      {status === "pending" && (
        <div className="flex gap-2">
          <ActionForm bookingId={id} nextStatus="declined" label="Отклонить" variant="danger" />
          <ActionForm bookingId={id} nextStatus="accepted" label="Принять" />
        </div>
      )}
      {status === "accepted" && (
        <div className="flex gap-2">
          <ActionForm bookingId={id} nextStatus="completed" label="Отметить выполненной" />
        </div>
      )}
    </div>
  );
}
