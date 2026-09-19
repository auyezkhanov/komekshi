import Link from "next/link";
import { updateBookingStatusAction } from "@/lib/actions";
import { getCategoryById } from "@/lib/categories";
import type { BookingStatus } from "@/lib/db/schema";
import { BOOKING_STATUS_LABEL, BOOKING_STATUS_TONE } from "@/lib/bookingStatus";
import { Badge, Button } from "./ui";
import ReviewForm from "./ReviewForm";

export default function ClientBookingCard({
  id,
  status,
  masterId,
  masterName,
  categoryId,
  createdAt,
  hasReview,
}: {
  id: string;
  status: BookingStatus;
  masterId: string;
  masterName: string;
  categoryId: string;
  createdAt: Date;
  hasReview: boolean;
}) {
  const category = getCategoryById(categoryId);

  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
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
          <p className="mt-1 text-xs text-ink-400">
            {createdAt.toLocaleDateString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>

        {status === "pending" && (
          <form action={updateBookingStatusAction}>
            <input type="hidden" name="bookingId" value={id} />
            <input type="hidden" name="nextStatus" value="cancelled" />
            <input type="hidden" name="path" value="/bookings" />
            <Button type="submit" variant="danger" className="px-4 py-2 text-sm">
              Отменить
            </Button>
          </form>
        )}
      </div>

      {status === "completed" && !hasReview && <ReviewForm bookingId={id} path="/bookings" />}
    </div>
  );
}
