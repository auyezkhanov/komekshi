import Link from "next/link";
import { IconChevronRight, IconClipboardList, IconPlus } from "@tabler/icons-react";
import ClientBookingCard from "@/components/ClientBookingCard";
import { AppPage, EmptyState, PageHeader, Section } from "@/components/Page";
import { Badge, LinkButton } from "@/components/ui";
import { requireUser } from "@/lib/session";
import { listBookingsForClient } from "@/lib/bookings";
import { getCategoryById } from "@/lib/categories";
import { formatDateTime, formatKzt, plural } from "@/lib/format";
import { listOpenTasksForClient } from "@/lib/tasks";

export default async function BookingsPage() {
  const user = await requireUser();
  const [bookings, tasks] = await Promise.all([listBookingsForClient(user.id), listOpenTasksForClient(user.id)]);
  // Completed-but-unreviewed stays up top: it's still waiting on the client.
  const active = bookings.filter(
    (b) => b.status === "pending" || b.status === "accepted" || (b.status === "completed" && !b.hasReview)
  );
  const past = bookings.filter((b) => !active.includes(b));
  const empty = bookings.length === 0 && tasks.length === 0;

  return (
    <AppPage>
      {/* Same cabinet column width as the master dashboard. */}
      <div className="max-w-4xl">
        <PageHeader
          eyebrow="Кабинет клиента"
          title="Мои заявки"
          actions={
            !empty && (
              <LinkButton href="/tasks/new" size="sm">
                <IconPlus size={16} stroke={2} />
                Новая заявка
              </LinkButton>
            )
          }
        />
        {empty ? (
          <Section first>
            <EmptyState
              icon={<IconClipboardList size={28} stroke={1.75} />}
              title="Заявок пока нет"
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <LinkButton href="/tasks/new" size="sm">
                    Описать задачу
                  </LinkButton>
                  <LinkButton href="/home" variant="ghost" size="sm">
                    Найти мастера
                  </LinkButton>
                </div>
              }
            >
              Опишите задачу — мастера сами предложат цену. Или выберите мастера по отзывам и напишите ему напрямую.
            </EmptyState>
          </Section>
        ) : (
          <>
            {tasks.length > 0 && (
              <Section first title="Ждут откликов" count={tasks.length}>
                <ul className="flex flex-col gap-3">
                  {tasks.map((t) => {
                    const category = getCategoryById(t.categoryId);
                    return (
                      <li key={t.id}>
                        <Link
                          href={`/tasks/${t.id}`}
                          className="group flex items-center gap-4 rounded-2xl border border-ink-100 bg-white p-5 transition-colors hover:border-brand-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              {category && (
                                <Badge tone="ink">
                                  <category.icon size={14} stroke={2} />
                                  {category.name}
                                </Badge>
                              )}
                              <Badge tone={t.offerCount > 0 ? "brand" : "warn"}>
                                {t.offerCount > 0
                                  ? `${t.offerCount} ${plural(t.offerCount, ["отклик", "отклика", "откликов"])}`
                                  : "Ждём откликов"}
                              </Badge>
                            </div>
                            <p className="mt-2 line-clamp-2 text-sm text-ink-700">{t.description}</p>
                            <p className="mt-1.5 text-xs text-ink-500">
                              {formatDateTime(t.createdAt)}
                              {t.budget ? ` · до ${formatKzt(t.budget)}` : ""}
                            </p>
                          </div>
                          <IconChevronRight
                            size={20}
                            stroke={2}
                            className="shrink-0 text-ink-300 group-hover:text-brand-600"
                            aria-hidden
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </Section>
            )}
            {active.length > 0 && (
              <Section first={tasks.length === 0} title="Активные" count={active.length}>
                <div className="flex flex-col gap-3">
                  {active.map((b) => (
                    <ClientBookingCard key={b.id} {...b} />
                  ))}
                </div>
              </Section>
            )}
            {past.length > 0 && (
              <Section first={tasks.length === 0 && active.length === 0} title="История">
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
