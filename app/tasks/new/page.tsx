import { redirect } from "next/navigation";
import TaskForm from "@/components/TaskForm";
import { AppPage, BackLink, PageHeader } from "@/components/Page";
import { getCategoryById } from "@/lib/categories";
import { requireUser } from "@/lib/session";

export default async function NewTaskPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const user = await requireUser();
  // Tasks go to masters of the client's city — pick one first.
  if (!user.city) redirect("/onboarding/city");
  const { category } = await searchParams;
  const preset = category && getCategoryById(category) ? category : undefined;

  return (
    <AppPage>
      <BackLink href={preset ? `/masters?category=${preset}` : "/home"}>Назад</BackLink>
      <PageHeader
        eyebrow="Заявка для всех мастеров"
        title="Опишите задачу"
        description="Мастера вашего города увидят заявку и предложат свою цену. Вы сравните отклики, спросите детали в чате и выберете одного."
      />
      <TaskForm defaultCategory={preset} />
    </AppPage>
  );
}
