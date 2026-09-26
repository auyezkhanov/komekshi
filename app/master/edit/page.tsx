import Link from "next/link";
import { redirect } from "next/navigation";
import { IconArrowLeft } from "@tabler/icons-react";
import AppHeader from "@/components/AppHeader";
import MasterOnboardingForm from "@/components/MasterOnboardingForm";
import { requireUser } from "@/lib/session";
import { getMasterProfile } from "@/lib/masters";

export default async function MasterEditPage() {
  const user = await requireUser();
  const profile = await getMasterProfile(user.id);
  if (!profile) redirect("/master/onboarding");

  return (
    <div className="min-h-screen bg-paper" style={{ minHeight: "100svh" }}>
      <AppHeader />
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <Link
          href="/master/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-brand-700"
        >
          <IconArrowLeft size={16} stroke={2} />
          Кабинет мастера
        </Link>
        <h1 className="mt-3 font-display text-3xl font-bold text-ink-900 sm:text-4xl">Редактировать анкету</h1>
        <p className="mt-3 max-w-xl text-base text-ink-500">Изменения сразу появятся в вашем публичном профиле.</p>
        <MasterOnboardingForm
          initial={{
            name: profile.name,
            categoryId: profile.categoryId,
            city: profile.city,
            priceFrom: profile.priceFrom,
            priceTo: profile.priceTo,
            bio: profile.bio,
          }}
          submitLabel="Сохранить изменения"
        />
      </main>
    </div>
  );
}
