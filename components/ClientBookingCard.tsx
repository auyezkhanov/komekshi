import Link from "next/link";
import { updateBookingStatusAction } from "@/lib/actions";
import { getCategoryById } from "@/lib/categories";
import type { BookingStatus } from "@/lib/db/schema";
import { BOOKING_STATUS_LABEL, BOOKING_STATUS_TONE } from "@/lib/bookingStatus";
import { formatDateTime } from "@/lib/format";
import Avatar from "./Avatar";
import { Badge, Button } from "./ui";
import ReviewForm from "./ReviewForm";

// What happens next, from the client's side — the status badge alone doesn't
// say whether they're supposed to wait, call, or do anything at all.
const NEXT_STEP: Record<BookingStatus, string> = {
  pending: "Мастер получил заявку — как только он её примет, он свяжется с вами по телефону.",
  accepted: "Мастер принял заявку и свяжется с вами, чтобы договориться о деталях.",
  completed: "Работа выполнена.",
  declined: "Мастер не смог взять заказ — попробуйте другого мастера из этой категории.",
  cancelled: "Вы отменили эту заявку.",
};

export default function ClientBookingCard({
  id,
  status,
  masterId,
  masterName,
  masterAvatarId,
  categoryId,
  note,
  createdAt,
  hasReview,
}: {
  id: string;
  status: BookingStatus;
  masterId: string;
  masterName: string;
  masterAvatarId: string | null;
  categoryId: string;
  note: string | null;
  createdAt: Date;
  hasReview: boolean;
}) {
  const category = getCategoryById(categoryId);

  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-3.5">
          <Link href={`/masters/${masterId}`} tabIndex={-1} aria-hidden>
            <Avatar name={masterName} photoId={masterAvatarId} size="sm" />
          </Link>
          <div className="min-w-0">
            <Link href={`/masters/${masterId}`} className="font-semibold text-ink-900 hover:text-brand-700">
              {masterName}
            </Link>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {category && (
                <Badge tone="ink">
                  <category.icon size={14} stroke={2} />
                  {category.name}
                </Badge>
              )}
              <Badge tone={BOOKING_STATUS_TONE[status]}>{BOOKING_STATUS_LABEL[status]}</Badge>
            </div>
            <p className="mt-1.5 text-xs text-ink-500">{formatDateTime(createdAt)}</p>
          </div>
        </div>

        {status === "pending" && (
          <form action={updateBookingStatusAction} className="shrink-0">
            <input type="hidden" name="bookingId" value={id} />
            <input type="hidden" name="nextStatus" value="cancelled" />
            <input type="hidden" name="path" value="/bookings" />
            <Button type="submit" variant="danger" className="px-4 py-2 text-sm">
              Отменить
            </Button>
          </form>
        )}
      </div>

      {note && (
        <p className="mt-3 whitespace-pre-line rounded-xl bg-ink-50 px-4 py-3 text-sm text-ink-700">
          <span className="font-semibold text-ink-800">Ваша задача: </span>
          {note}
        </p>
      )}
      {!(status === "completed" && !hasReview) && <p className="mt-3 text-sm text-ink-600">{NEXT_STEP[status]}</p>}

      {status === "completed" && !hasReview && <ReviewForm bookingId={id} path="/bookings" />}
    </div>
  );
}
