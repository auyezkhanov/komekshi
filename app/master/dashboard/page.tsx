import { redirect } from "next/navigation";
import { IconStarFilled } from "@tabler/icons-react";
import AppHeader from "@/components/AppHeader";
import BookingCard from "@/components/BookingCard";
import { Badge, LinkButton } from "@/components/ui";
import { getCurrentUser } from "@/lib/session";
import { getMasterProfile } from "@/lib/masters";
import { listBookingsForMaster } from "@/lib/bookings";
import { getCategoryById } from "@/lib/categories";
import { formatKzt } from "@/lib/format";

export default async function MasterDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const profile = await getMasterProfile(user.id);
  if (!profile) redirect("/master/onboarding");

  const bookings = await listBookingsForMaster(user.id);
  const category = getCategoryById(profile.categoryId);
  const pending = bookings.filter((b) => b.status === "pending");
  const active = bookings.filter((b) => b.status === "accepted");
  const past = bookings.filter((b) => b.status === "completed" || b.status === "declined" || b.status === "cancelled");

  return (
    <div className="min-h-screen bg-paper" style={{ minHeight: "100svh" }}>
      <AppHeader />
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Кабинет мастера</p>
            <h1 className="mt-2 font-display text-3xl font-bold text-ink-900 sm:text-4xl">{profile.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {category && (
                <Badge>
                  <category.icon size={14} stroke={2} />
                  {category.name}
                </Badge>
              )}
              <Badge tone="ink">{formatKzt(profile.priceFrom)} – {formatKzt(profile.priceTo)}</Badge>
              {profile.ratingCount > 0 && (
                <Badge tone="warn">
                  <IconStarFilled size={13} />
                  {(profile.ratingSum / profile.ratingCount).toFixed(1)} ({profile.ratingCount})
                </Badge>
              )}
            </div>
          </div>
          <LinkButton href="/home" variant="ghost" className="px-4 py-2 text-sm">
            На главную
          </LinkButton>
        </div>

        <section className="mt-10">
          <h2 className="font-display text-xl font-bold text-ink-900">
            Новые заявки {pending.length > 0 && <span className="text-brand-600">({pending.length})</span>}
          </h2>
          <div className="mt-4 flex flex-col gap-3">
            {pending.length === 0 && <p className="text-sm text-ink-400">Пока нет новых заявок.</p>}
            {pending.map((b) => (
              <BookingCard key={b.id} id={b.id} status={b.status} clientPhone={b.clientPhone} createdAt={b.createdAt} />
            ))}
          </div>
        </section>

        {active.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-xl font-bold text-ink-900">В работе</h2>
            <div className="mt-4 flex flex-col gap-3">
              {active.map((b) => (
                <BookingCard key={b.id} id={b.id} status={b.status} clientPhone={b.clientPhone} createdAt={b.createdAt} />
              ))}
            </div>
          </section>
        )}

        {past.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-xl font-bold text-ink-900">История</h2>
            <div className="mt-4 flex flex-col gap-3">
              {past.map((b) => (
                <BookingCard key={b.id} id={b.id} status={b.status} clientPhone={b.clientPhone} createdAt={b.createdAt} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
