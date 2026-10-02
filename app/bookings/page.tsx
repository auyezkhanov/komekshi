import { IconClipboardList } from "@tabler/icons-react";
import ClientBookingCard from "@/components/ClientBookingCard";
import { AppPage, EmptyState, PageHeader, Section } from "@/components/Page";
import { LinkButton } from "@/components/ui";
import { requireUser } from "@/lib/session";
import { listBookingsForClient } from "@/lib/bookings";

export default async function BookingsPage() {
  const user = await requireUser();
  const bookings = await listBookingsForClient(user.id);
  // Completed-but-unreviewed stays up top: it's still waiting on the client.
  const active = bookings.filter(
    (b) => b.status === "pending" || b.status === "accepted" || (b.status === "completed" && !b.hasReview)
  );
  const past = bookings.filter((b) => !active.includes(b));

  return (
    <AppPage>
      {/* Same cabinet column width as the master dashboard. */}
      <div className="max-w-4xl">
        <PageHeader eyebrow="Кабинет клиента" title="Мои заявки" />
        {bookings.length === 0 ? (
          <Section first>
            <EmptyState
              icon={<IconClipboardList size={28} stroke={1.75} />}
              title="Заявок пока нет"
              action={
                <LinkButton href="/home" size="sm">
                  Найти мастера
                </LinkButton>
              }
            >
              Выберите услугу, найдите мастера по отзывам и отправьте заявку — она появится здесь.
            </EmptyState>
          </Section>
        ) : (
          <>
            {active.length > 0 && (
              <Section first title="Активные" count={active.length}>
                <div className="flex flex-col gap-3">
                  {active.map((b) => (
                    <ClientBookingCard key={b.id} {...b} />
                  ))}
                </div>
              </Section>
            )}
            {past.length > 0 && (
              <Section first={active.length === 0} title="История">
                <div className="flex flex-col gap-3">
                  {past.map((b) => (
                    <ClientBookingCard key={b.id} {...b} />
                  ))}
                </div>
              </Section>
            )}
          </>
        )}
      </div>
    </AppPage>
  );
}
