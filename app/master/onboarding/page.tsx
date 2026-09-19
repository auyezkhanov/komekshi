import { redirect } from "next/navigation";
import AppHeader from "@/components/AppHeader";
import MasterOnboardingForm from "@/components/MasterOnboardingForm";
import { getCurrentUser } from "@/lib/session";
import { getMasterProfile } from "@/lib/masters";

export default async function MasterOnboardingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");
  const existing = await getMasterProfile(user.id);
  if (existing) redirect("/master/dashboard");

  return (
    <div className="min-h-screen bg-paper" style={{ minHeight: "100svh" }}>
      <AppHeader />
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Для мастеров</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink-900 sm:text-4xl">
          Начните принимать заказы
        </h1>
        <p className="mt-3 max-w-xl text-base text-ink-500">
          Заполните анкету один раз — она станет вашим публичным профилем для клиентов.
        </p>
        <MasterOnboardingForm defaultCity={user.city ?? undefined} />
      </main>
    </div>
  );
}
