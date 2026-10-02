import { redirect } from "next/navigation";
import MasterOnboardingForm from "@/components/MasterOnboardingForm";
import { AppPage, PageHeader } from "@/components/Page";
import { requireUser } from "@/lib/session";
import { getMasterProfile } from "@/lib/masters";

export default async function MasterOnboardingPage() {
  const user = await requireUser();
  if (await getMasterProfile(user.id)) redirect("/master/dashboard");

  return (
    <AppPage>
      <PageHeader
        eyebrow="Для мастеров"
        title="Начните принимать заказы"
        description="Заполните анкету один раз — она станет вашим публичным профилем для клиентов."
      />
      <MasterOnboardingForm defaultCity={user.city ?? undefined} />
    </AppPage>
  );
}
