import Link from "next/link";
import { notFound } from "next/navigation";
import { IconCalendar, IconMapPin, IconMessageCircle, IconStarFilled, IconUsers } from "@tabler/icons-react";
import Avatar from "@/components/Avatar";
import ChatLink from "@/components/ChatLink";
import OfferForm from "@/components/OfferForm";
import { AppPage, BackLink, EmptyState, PageHeader, Section } from "@/components/Page";
import { Badge, Button, Card, LinkButton } from "@/components/ui";
import { cancelTaskAction, chooseOfferAction } from "@/lib/actions";
import { BOOKING_STATUS_LABEL, BOOKING_STATUS_TONE } from "@/lib/bookingStatus";
import { getCategoryById } from "@/lib/categories";
import { getCityById } from "@/lib/cities";
import type { TaskStatus } from "@/lib/db/schema";
import { formatDateTime, formatKzt, plural } from "@/lib/format";
import { getMasterProfile } from "@/lib/masters";
import { requireUser } from "@/lib/session";
import { getOwnOffer, getTask, listOffersForTask, type TaskOffer } from "@/lib/tasks";

const TASK_STATUS: Record<TaskStatus, { label: string; tone: "brand" | "warn" | "ink" }> = {
  open: { label: "Принимает отклики", tone: "brand" },
  assigned: { label: "Мастер выбран", tone: "ink" },
  cancelled: { label: "Закрыта", tone: "ink" },
};

export default async function TaskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [user, task] = await Promise.all([requireUser(), getTask(id)]);
  if (!task) notFound();
  const category = getCategoryById(task.categoryId);
  const city = getCityById(task.city);
  const isOwner = task.clientId === user.id;

  // Masters see a task only if it's in their category and city, or they
  // already responded to it. Everyone else gets the same 404 as a bad id.
  let ownOffer: Awaited<ReturnType<typeof getOwnOffer>> = null;
  let canRespond = false;
  if (!isOwner) {
    const [profile, offer] = await Promise.all([getMasterProfile(user.id), getOwnOffer(task.id, user.id)]);
    ownOffer = offer;
    const eligible =
      !!profile && !profile.isDemo && profile.categoryId === task.categoryId && profile.city === task.city;
    if (!ownOffer && !eligible) notFound();
    canRespond = eligible && !ownOffer && task.status === "open";
  }

  const offers = isOwner ? await listOffersForTask(task.id) : [];
  const status = TASK_STATUS[task.status];

  const details = (
    <Card className="p-6 sm:p-8">
      <p className="whitespace-pre-line text-ink-800">{task.description}</p>
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-ink-100 pt-5 text-sm text-ink-500">
        <span className="font-semibold text-ink-900">
          {task.budget ? `Бюджет до ${formatKzt(task.budget)}` : "Бюджет не указан"}
        </span>
        {city && (
          <span className="inline-flex items-center gap-1.5">
            <IconMapPin size={16} stroke={1.75} />
            {city.name}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">
          <IconCalendar size={16} stroke={1.75} />
          {formatDateTime(task.createdAt)}
        </span>
      </div>
    </Card>
  );

  return (
    <AppPage>
      <div className="max-w-4xl">
        <BackLink href={isOwner ? "/bookings" : "/master/dashboard"}>{isOwner ? "Мои заявки" : "Кабинет мастера"}</BackLink>
        <PageHeader
          leading={
            category && (
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <category.icon size={30} stroke={1.75} />
              </span>
            )
          }
          eyebrow={isOwner ? "Ваша заявка для всех мастеров" : "Заявка клиента"}
          title={category?.name ?? "Заявка"}
          description={
            <div className="mt-1">
              <Badge tone={status.tone}>{status.label}</Badge>
            </div>
          }
          actions={
            isOwner &&
            task.status === "open" && (
              <form action={cancelTaskAction}>
                <input type="hidden" name="taskId" value={task.id} />
                <Button type="submit" variant="danger" size="sm">
                  Закрыть заявку
                </Button>
              </form>
            )
          }
        />

        <Section first>{details}</Section>

        {isOwner ? (
          <Section title="Отклики мастеров" count={offers.length}>
            {task.status === "assigned" && (
              <p className="mb-5 rounded-2xl bg-brand-50 p-4 text-sm text-brand-800">
                Вы выбрали мастера — заявка теперь в разделе{" "}
                <Link href="/bookings" className="font-semibold underline">
                  «Мои заявки»
                </Link>
                . Мастер получил ваш номер и свяжется с вами.
              </p>
            )}
            {offers.length === 0 ? (
              <EmptyState icon={<IconUsers size={28} stroke={1.75} />} title="Ждём откликов">
                {task.status === "open"
                  ? "Заявку уже видят мастера этой категории в вашем городе. Отклики появятся здесь — обновите страницу чуть позже."
                  : "На эту заявку никто не откликнулся."}
              </EmptyState>
            ) : (
              <div className="flex flex-col gap-3">
                {offers.map((o) => (
                  <OfferCard key={o.bookingId} offer={o} taskOpen={task.status === "open"} />
                ))}
              </div>
            )}
          </Section>
        ) : (
          <Section title={ownOffer ? "Ваш отклик" : "Откликнуться"}>
            {ownOffer ? (
              <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-display text-2xl font-bold text-ink-900">
                    {ownOffer.price ? formatKzt(ownOffer.price) : "—"}
                  </p>
                  <div className="mt-2">
                    <Badge tone={BOOKING_STATUS_TONE[ownOffer.status]}>{BOOKING_STATUS_LABEL[ownOffer.status]}</Badge>
                  </div>
                </div>
                <LinkButton href={`/chat/${ownOffer.id}`} variant="ghost" size="sm">
                  <IconMessageCircle size={16} stroke={2} />
                  Открыть чат
                </LinkButton>
              </Card>
            ) : canRespond ? (
              <Card className="max-w-xl p-6 sm:p-8">
                <OfferForm taskId={task.id} />
              </Card>
            ) : (
              <p className="text-sm text-ink-500">Клиент уже выбрал мастера или закрыл заявку.</p>
            )}
          </Section>
        )}
      </div>
    </AppPage>
  );
}

function OfferCard({ offer, taskOpen }: { offer: TaskOffer; taskOpen: boolean }) {
  const rating = offer.ratingCount > 0 ? offer.ratingSum / offer.ratingCount : null;
  return (
    <Card className="p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={offer.masterName} photoId={offer.masterAvatarId} size="md" />
          <div className="min-w-0">
            <Link href={`/masters/${offer.masterId}`} className="font-semibold text-ink-900 hover:text-brand-700">
              {offer.masterName}
            </Link>
            <p className="mt-1 flex items-center gap-1 text-sm text-ink-500">
              {rating ? (
                <>
                  <IconStarFilled size={14} className="text-warn-500" aria-hidden />
                  <span className="font-semibold text-ink-800">{rating.toFixed(1)}</span>·{" "}
                  {offer.ratingCount} {plural(offer.ratingCount, ["отзыв", "отзыва", "отзывов"])}
                </>
              ) : (
                "Новый мастер · пока без отзывов"
              )}
            </p>
          </div>
        </div>
        <div className="sm:text-right">
          <p className="whitespace-nowrap font-display text-xl font-bold text-ink-900">
            {offer.price ? formatKzt(offer.price) : "—"}
          </p>
          {offer.status !== "offered" && (
            <div className="mt-1">
              <Badge tone={BOOKING_STATUS_TONE[offer.status]}>
                {offer.status === "rejected" ? "Не выбран" : "Выбран"}
              </Badge>
            </div>
          )}
        </div>
      </div>

      {offer.pitch && (
        <p className="mt-4 whitespace-pre-line rounded-xl bg-ink-50 px-4 py-3 text-sm text-ink-700">{offer.pitch}</p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <ChatLink bookingId={offer.bookingId} unread={offer.unread} />
        {taskOpen && offer.status === "offered" && (
          <form action={chooseOfferAction}>
            <input type="hidden" name="bookingId" value={offer.bookingId} />
            <Button type="submit" size="sm">
              Выбрать мастера
            </Button>
          </form>
        )}
      </div>
    </Card>
  );
}
