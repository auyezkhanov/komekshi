import { redirect } from "next/navigation";
import { IconEye, IconPencil, IconStarFilled, IconTrash } from "@tabler/icons-react";
import AppHeader from "@/components/AppHeader";
import Avatar from "@/components/Avatar";
import BookingCard from "@/components/BookingCard";
import PhotoUploader from "@/components/PhotoUploader";
import { Badge, Card, LinkButton, SectionTitle } from "@/components/ui";
import { deletePhotoAction } from "@/lib/actions";
import { requireUser } from "@/lib/session";
import { getMasterProfile } from "@/lib/masters";
import { listBookingsForMaster } from "@/lib/bookings";
import { listPhotoIds, MAX_WORK_PHOTOS } from "@/lib/photos";
import { photoUrl } from "@/lib/photoUrl";
import { getCategoryById } from "@/lib/categories";
import { formatKzt, plural } from "@/lib/format";

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-ink-100 bg-white px-4 py-3">
      <p className="text-xs text-ink-500">{label}</p>
      <p className="mt-0.5 font-display text-xl font-bold text-ink-900">{value}</p>
    </div>
  );
}

export default async function MasterDashboardPage() {
  const user = await requireUser();
  const profile = await getMasterProfile(user.id);
  if (!profile) redirect("/master/onboarding");

  const [bookings, photos] = await Promise.all([listBookingsForMaster(user.id), listPhotoIds(user.id)]);
  const category = getCategoryById(profile.categoryId);
  const rating = profile.ratingCount > 0 ? profile.ratingSum / profile.ratingCount : null;
  const pending = bookings.filter((b) => b.status === "pending");
  const active = bookings.filter((b) => b.status === "accepted");
  const past = bookings.filter((b) => b.status === "completed" || b.status === "declined" || b.status === "cancelled");
  const completedCount = bookings.filter((b) => b.status === "completed").length;

  return (
    <div className="min-h-screen bg-paper" style={{ minHeight: "100svh" }}>
      <AppHeader />
      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={profile.name} photoId={photos.avatarId} size="lg" />
            <div className="min-w-0">
              <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Кабинет мастера</p>
              <h1 className="mt-1 font-display text-2xl font-bold text-ink-900 sm:text-3xl">{profile.name}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-2">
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
            </div>
          </div>
          <div className="flex gap-2">
            <LinkButton href={`/masters/${user.id}`} variant="ghost" className="gap-1.5 px-4 py-2 text-sm">
              <IconEye size={16} stroke={2} />
              Как видят клиенты
            </LinkButton>
            <LinkButton href="/master/edit" variant="ghost" className="gap-1.5 px-4 py-2 text-sm">
              <IconPencil size={16} stroke={2} />
              Редактировать
            </LinkButton>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Новые заявки" value={pending.length} />
          <Stat label="В работе" value={active.length} />
          <Stat label="Выполнено" value={completedCount} />
          <div className="rounded-2xl border border-ink-100 bg-white px-4 py-3">
            <p className="text-xs text-ink-500">Рейтинг</p>
            {rating ? (
              <p className="mt-0.5 flex items-center gap-1.5 font-display text-xl font-bold text-ink-900">
                <IconStarFilled size={18} className="text-warn-500" aria-hidden />
                {rating.toFixed(1)}
                <span className="text-sm font-medium text-ink-500">
                  · {profile.ratingCount} {plural(profile.ratingCount, ["отзыв", "отзыва", "отзывов"])}
                </span>
              </p>
            ) : (
              <p className="mt-0.5 text-sm font-medium text-ink-500">Пока нет отзывов</p>
            )}
          </div>
        </div>

        <section className="mt-10">
          <SectionTitle count={pending.length}>Новые заявки</SectionTitle>
          <div className="mt-4 flex flex-col gap-3">
            {pending.length === 0 && (
              <p className="rounded-2xl border border-dashed border-ink-200 bg-white p-5 text-sm text-ink-500">
                Пока нет новых заявок. Профиль с фото и подробным описанием получает больше заявок.
              </p>
            )}
            {pending.map((b) => (
              <BookingCard key={b.id} {...b} />
            ))}
          </div>
        </section>

        {active.length > 0 && (
          <section className="mt-10">
            <SectionTitle count={active.length}>В работе</SectionTitle>
            <div className="mt-4 flex flex-col gap-3">
              {active.map((b) => (
                <BookingCard key={b.id} {...b} />
              ))}
            </div>
          </section>
        )}

        <section className="mt-10">
          <SectionTitle>Фото</SectionTitle>
          <Card className="mt-4 p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-4">
              <Avatar name={profile.name} photoId={photos.avatarId} size="lg" />
              <div>
                <p className="font-semibold text-ink-900">Фото профиля</p>
                <p className="mt-0.5 text-sm text-ink-500">Клиенты охотнее пишут мастерам с настоящим фото.</p>
                <div className="mt-3">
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
              <p className="mt-0.5 text-sm text-ink-500">Покажите результат: до и после, готовые объекты.</p>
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
        </section>

        {past.length > 0 && (
          <section className="mt-10">
            <SectionTitle>История</SectionTitle>
            <div className="mt-4 flex flex-col gap-3">
              {past.map((b) => (
                <BookingCard key={b.id} {...b} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
