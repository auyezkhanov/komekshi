import { IconClipboardList } from "@tabler/icons-react";
import AppHeader from "@/components/AppHeader";
import ClientBookingCard from "@/components/ClientBookingCard";
import { LinkButton, SectionTitle } from "@/components/ui";
import { requireUser } from "@/lib/session";
import { listBookingsForClient } from "@/lib/bookings";

export default async function BookingsPage() {
  const user = await requireUser();
  const bookings = await listBookingsForClient(user.id);
  // Completed-but-unreviewed stays up top: it's still waiting on the client.
  const active = bookings.filter((b) => b.status === "pending" || b.status === "accepted" || (b.status === "completed" && !b.hasReview));
  const past = bookings.filter((b) => !active.includes(b));

  return (
    <div className="min-h-screen bg-paper" style={{ minHeight: "100svh" }}>
      <AppHeader />
      <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Кабинет клиента</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink-900 sm:text-4xl">Мои заявки</h1>

        {bookings.length === 0 ? (
          <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-ink-200 bg-white px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-700">
              <IconClipboardList size={28} stroke={1.75} />
            </span>
            <p className="mt-4 font-semibold text-ink-900">Заявок пока нет</p>
            <p className="mt-1 max-w-sm text-sm text-ink-500">
              Выберите услугу, найдите мастера по отзывам и отправьте заявку — она появится здесь.
            </p>
            <LinkButton href="/home" className="mt-5 px-5 py-2.5 text-sm">
              Найти мастера
            </LinkButton>
          </div>
        ) : (
          <>
            {active.length > 0 && (
              <section className="mt-8">
                <SectionTitle count={active.length}>Активные</SectionTitle>
                <div className="mt-4 flex flex-col gap-3">
                  {active.map((b) => (
                    <ClientBookingCard key={b.id} {...b} />
                  ))}
                </div>
              </section>
            )}
            {past.length > 0 && (
              <section className="mt-10">
                <SectionTitle>История</SectionTitle>
                <div className="mt-4 flex flex-col gap-3">
                  {past.map((b) => (
                    <ClientBookingCard key={b.id} {...b} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
