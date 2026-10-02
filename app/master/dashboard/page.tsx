import { redirect } from "next/navigation";
import Link from "next/link";
import { IconChevronRight, IconEye, IconPencil, IconStarFilled, IconTrash } from "@tabler/icons-react";
import Avatar from "@/components/Avatar";
import BookingCard from "@/components/BookingCard";
import PhotoUploader from "@/components/PhotoUploader";
import { AppPage, PageHeader, Section } from "@/components/Page";
import { Badge, Card, LinkButton } from "@/components/ui";
import { deletePhotoAction } from "@/lib/actions";
import { requireUser } from "@/lib/session";
import { getMasterProfile } from "@/lib/masters";
import { listBookingsForMaster } from "@/lib/bookings";
import { listTaskFeedForMaster } from "@/lib/tasks";
import { listPhotoIds, MAX_WORK_PHOTOS } from "@/lib/photos";
import { photoUrl } from "@/lib/photoUrl";
import { getCategoryById } from "@/lib/categories";
import { formatDateTime, formatKzt, plural } from "@/lib/format";

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-ink-100 bg-white p-4">
      <p className="text-xs text-ink-500">{label}</p>
      <div className="mt-1 font-display text-xl font-bold text-ink-900">{children}</div>
    </div>
  );
}


export default async function MasterDashboardPage() {
  const user = await requireUser();
  const profile = await getMasterProfile(user.id);
  if (!profile) redirect("/master/onboarding");

  const [bookings, photos, feed] = await Promise.all([
    listBookingsForMaster(user.id),
    listPhotoIds(user.id),
    profile.isDemo ? Promise.resolve([]) : listTaskFeedForMaster(profile),
  ]);
  const category = getCategoryById(profile.categoryId);
  const rating = profile.ratingCount > 0 ? profile.ratingSum / profile.ratingCount : null;
  const pending = bookings.filter((b) => b.status === "pending");
  const active = bookings.filter((b) => b.status === "accepted");
  const offered = bookings.filter((b) => b.status === "offered");
  const past = bookings.filter((b) => ["completed", "declined", "rejected", "cancelled"].includes(b.status));
  const completedCount = bookings.filter((b) => b.status === "completed").length;

  return (
    <AppPage>
      {/* Cabinet column: wide enough for the 4 stats, narrow enough that
          booking cards don't stretch across the whole screen. */}
      <div className="max-w-4xl">
        <PageHeader
          leading={<Avatar name={profile.name} photoId={photos.avatarId} size="lg" />}
          eyebrow="Кабинет мастера"
          title={profile.name}
          description={
            <div className="mt-1 flex flex-wrap items-center gap-2">
              {category && (
                <Badge>
                  <category.icon size={14} stroke={2} />
                  {category.name}
                </Badge>
              )}
              <Badge tone="ink">
                {formatKzt(profile.priceFrom)} – {formatKzt(profile.priceTo)}
              </Badge>
            </div>
          }
          actions={
            <>
              <LinkButton href={`/masters/${user.id}`} variant="ghost" size="sm">
                <IconEye size={16} stroke={2} />
                Как видят клиенты
              </LinkButton>
              <LinkButton href="/master/edit" variant="ghost" size="sm">
                <IconPencil size={16} stroke={2} />
                Редактировать
              </LinkButton>
            </>
          }
        />

        <Section first>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="Новые заявки">{pending.length}</Stat>
            <Stat label="В работе">{active.length}</Stat>
            <Stat label="Выполнено">{completedCount}</Stat>
            <Stat label="Рейтинг">
              {rating ? (
                <span className="flex items-center gap-1.5">
                  <IconStarFilled size={18} className="text-warn-500" aria-hidden />
                  {rating.toFixed(1)}
                  <span className="text-sm font-medium text-ink-500">
                    · {profile.ratingCount} {plural(profile.ratingCount, ["отзыв", "отзыва", "отзывов"])}
                  </span>
                </span>
              ) : (
                <span className="text-ink-300" title="Пока нет отзывов">—</span>
              )}
            </Stat>
          </div>
        </Section>

        <Section title="Новые заявки" count={pending.length}>
          <div className="flex flex-col gap-3">
            {pending.length === 0 && (
              <p className="rounded-2xl border border-dashed border-ink-200 bg-white p-5 text-sm text-ink-500">
                Пока нет новых заявок. Профиль с фото и подробным описанием получает больше заявок.
              </p>
            )}
            {pending.map((b) => (
              <BookingCard key={b.id} {...b} />
            ))}
          </div>
        </Section>

        <Section
          title="Заказы рядом"
          count={feed.length}
          description={`Заявки для всех мастеров категории в вашем городе. Откликнитесь с ценой — номер клиента откроется, если он выберет вас.`}
        >
          {feed.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-ink-200 bg-white p-5 text-sm text-ink-500">
              Новых заявок пока нет — они появятся здесь, как только клиент опубликует задачу в вашей категории.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {feed.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/tasks/${t.id}`}
                    className="group flex items-center gap-4 rounded-2xl border border-ink-100 bg-white p-5 transition-colors hover:border-brand-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-ink-800">{t.description}</p>
                      <p className="mt-2 text-xs text-ink-500">
                        {t.budget ? <span className="font-semibold text-ink-800">до {formatKzt(t.budget)}</span> : "Бюджет не указан"}
                        {" · "}
                        {formatDateTime(t.createdAt)}
                        {" · "}
                        {t.offerCount > 0 ? `${t.offerCount} ${plural(t.offerCount, ["отклик", "отклика", "откликов"])}` : "откликов ещё нет"}
                      </p>
                    </div>
                    <IconChevronRight size={20} stroke={2} className="shrink-0 text-ink-300 group-hover:text-brand-600" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>

        {offered.length > 0 && (
          <Section title="Мои отклики" count={offered.length}>
            <div className="flex flex-col gap-3">
              {offered.map((b) => (
                <BookingCard key={b.id} {...b} />
              ))}
            </div>
          </Section>
        )}

        {active.length > 0 && (
          <Section title="В работе" count={active.length}>
            <div className="flex flex-col gap-3">
              {active.map((b) => (
                <BookingCard key={b.id} {...b} />
              ))}
            </div>
          </Section>
        )}

        <Section title="Фото">
          <Card className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-5">
              <Avatar name={profile.name} photoId={photos.avatarId} size="lg" />
              <div>
                <p className="font-semibold text-ink-900">Фото профиля</p>
                <p className="mt-1 text-sm text-ink-500">Клиенты охотнее пишут мастерам с настоящим фото.</p>
                <div className="mt-4">
                  <PhotoUploader kind="avatar" label={photos.avatarId ? "Заменить фото" : "Загрузить фото"} />
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-ink-100 pt-6">
              <p className="font-semibold text-ink-900">
                Фото работ{" "}
                <span className="text-sm font-medium text-ink-500">
                  {photos.workIds.length} из {MAX_WORK_PHOTOS}
                </span>
              </p>
              <p className="mt-1 text-sm text-ink-500">Покажите результат: до и после, готовые объекты.</p>
              {photos.workIds.length > 0 && (
                <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {photos.workIds.map((id) => (
                    <li key={id} className="relative aspect-square overflow-hidden rounded-xl bg-ink-100">
                      {/* eslint-disable-next-line @next/next/no-img-element -- see Avatar.tsx */}
                      <img src={photoUrl(id)} alt="Фото работы" className="h-full w-full object-cover" loading="lazy" />
                      <form action={deletePhotoAction} className="absolute right-1.5 top-1.5">
                        <input type="hidden" name="photoId" value={id} />
                        <button
                          type="submit"
                          aria-label="Удалить фото"
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-danger-600 shadow-sm hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-danger-500"
                        >
                          <IconTrash size={16} stroke={2} />
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              )}
              {photos.workIds.length < MAX_WORK_PHOTOS && (
                <div className="mt-4">
                  <PhotoUploader kind="work" label="Добавить фото работы" />
                </div>
              )}
            </div>
          </Card>
        </Section>

        {past.length > 0 && (
          <Section title="История">
            <div className="flex flex-col gap-3">
              {past.map((b) => (
                <BookingCard key={b.id} {...b} />
              ))}
            </div>
          </Section>
        )}
      </div>
    </AppPage>
  );
}
