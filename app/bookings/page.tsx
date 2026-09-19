import Link from "next/link";
import { redirect } from "next/navigation";
import AppHeader from "@/components/AppHeader";
import ClientBookingCard from "@/components/ClientBookingCard";
import { getCurrentUser } from "@/lib/session";
import { listBookingsForClient } from "@/lib/bookings";

export default async function BookingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const bookings = await listBookingsForClient(user.id);

  return (
    <div className="min-h-screen bg-paper" style={{ minHeight: "100svh" }}>
      <AppHeader />
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Кабинет клиента</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink-900 sm:text-4xl">Мои заявки</h1>

        <div className="mt-8 flex flex-col gap-3">
          {bookings.length === 0 && (
            <p className="text-sm text-ink-400">
              Заявок пока нет — выберите категорию на{" "}
              <Link href="/home" className="font-medium text-brand-700 hover:text-brand-800">
                главной
              </Link>{" "}
              и найдите мастера.
            </p>
          )}
          {bookings.map((b) => (
            <ClientBookingCard key={b.id} {...b} />
          ))}
        </div>
      </main>
    </div>
  );
}
