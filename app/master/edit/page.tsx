import { redirect } from "next/navigation";
import MasterOnboardingForm from "@/components/MasterOnboardingForm";
import { AppPage, BackLink, PageHeader } from "@/components/Page";
import { requireUser } from "@/lib/session";
import { getMasterProfile } from "@/lib/masters";

export default async function MasterEditPage() {
  const user = await requireUser();
  const profile = await getMasterProfile(user.id);
  if (!profile) redirect("/master/onboarding");

  return (
    <AppPage>
      <BackLink href="/master/dashboard">Кабинет мастера</BackLink>
      <PageHeader title="Редактировать анкету" description="Изменения сразу появятся в вашем публичном профиле." />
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
    </AppPage>
  );
}
