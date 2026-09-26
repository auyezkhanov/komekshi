import Link from "next/link";
import { notFound } from "next/navigation";
import {
  IconArrowLeft,
  IconCalendar,
  IconInfoCircle,
  IconMapPin,
  IconMessageCircle,
  IconStarFilled,
} from "@tabler/icons-react";
import AppHeader from "@/components/AppHeader";
import Avatar from "@/components/Avatar";
import WorkGallery from "@/components/WorkGallery";
import { Badge, Button, Card, Label, LinkButton, Textarea } from "@/components/ui";
import { StarDisplay } from "@/components/StarRating";
import { createBookingAction } from "@/lib/actions";
import { getCurrentUser } from "@/lib/session";
import { getMasterProfile } from "@/lib/masters";
import { listPhotoIds } from "@/lib/photos";
import { getReviewsForMaster } from "@/lib/reviews";
import { getCategoryById } from "@/lib/categories";
import { getCityById } from "@/lib/cities";
import { BOOKING_NOTE_MAX } from "@/lib/constants";
import { formatDate, formatKzt, plural } from "@/lib/format";
import { maskPhoneForDisplay } from "@/lib/phone";

export default async function MasterProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getMasterProfile(id);
  if (!profile) notFound();

  const [user, reviews, photos] = await Promise.all([
    getCurrentUser(),
    getReviewsForMaster(profile.userId),
    listPhotoIds(profile.userId),
  ]);
  const category = getCategoryById(profile.categoryId);
  const city = getCityById(profile.city);
  const isSelf = user?.id === profile.userId;
  const rating = profile.ratingCount > 0 ? profile.ratingSum / profile.ratingCount : null;

  return (
    <div className="min-h-screen bg-paper" style={{ minHeight: "100svh" }}>
      <AppHeader />
      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
        {category && (
          <Link
            href={`/masters?category=${category.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-brand-700"
          >
            <IconArrowLeft size={16} stroke={2} />
            {category.name}
          </Link>
        )}

        {profile.isDemo && (
          <div className="mt-4 flex gap-3 rounded-2xl border border-warn-500/40 bg-warn-500/10 p-4 text-sm text-ink-800">
            <IconInfoCircle size={20} stroke={1.75} className="mt-0.5 shrink-0 text-warn-700" />
            <p>
              <span className="font-semibold">Демо-анкета.</span> Это пример того, как выглядит профиль мастера на
              Komekshi: мастер, фото и отзывы вымышлены, заявку отправить нельзя.
            </p>
          </div>
        )}

        <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
          {/* On phones this wrapper dissolves (display: contents) so the request card can
              sit right after the intro instead of below every photo and review. */}
          <div className="contents lg:flex lg:flex-col lg:gap-6">
            <Card className="order-1 p-6 sm:p-8 lg:order-none">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <Avatar name={profile.name} photoId={photos.avatarId} size="xl" />
                <div className="min-w-0">
                  <h1 className="font-display text-2xl font-bold text-ink-900 sm:text-3xl">{profile.name}</h1>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {category && (
                      <Badge>
                        <category.icon size={14} stroke={2} />
                        {category.name}
                      </Badge>
                    )}
                    {city && (
                      <Badge tone="ink">
                        <IconMapPin size={14} stroke={2} />
                        {city.name}
                      </Badge>
                    )}
                    {rating ? (
                      <Badge tone="warn">
                        <IconStarFilled size={13} className="text-warn-500" />
                        {rating.toFixed(1)} · {profile.ratingCount}{" "}
                        {plural(profile.ratingCount, ["отзыв", "отзыва", "отзывов"])}
                      </Badge>
                    ) : (
                      <Badge tone="warn">Пока нет отзывов</Badge>
                    )}
                  </div>
                  <p className="mt-3 flex items-center gap-1.5 text-sm text-ink-500">
                    <IconCalendar size={16} stroke={1.75} />
                    На Komekshi с {formatDate(profile.createdAt)}
                  </p>
                </div>
              </div>

              <h2 className="mt-8 font-display text-lg font-bold text-ink-900">О себе</h2>
              <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-ink-700">{profile.bio}</p>
            </Card>

            {photos.workIds.length > 0 && (
              <section className="order-3 lg:order-none">
                <h2 className="font-display text-xl font-bold text-ink-900">Фото работ</h2>
                <div className="mt-4">
                  <WorkGallery photoIds={photos.workIds} masterName={profile.name} />
                </div>
              </section>
            )}

            <section className="order-4 lg:order-none">
              <h2 className="font-display text-xl font-bold text-ink-900">
                Отзывы {reviews.length > 0 && <span className="text-ink-500">({reviews.length})</span>}
              </h2>
              <div className="mt-4 flex flex-col gap-3">
                {reviews.length === 0 && (
                  <div className="flex items-center gap-3 rounded-2xl border border-dashed border-ink-200 bg-white p-5 text-sm text-ink-500">
                    <IconMessageCircle size={22} stroke={1.75} className="shrink-0" />
                    Отзывов ещё нет — они появятся после первых выполненных заказов.
                  </div>
                )}
                {reviews.map((r) => (
                  <Card key={r.id} className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StarDisplay rating={r.rating} />
                      <span className="text-xs text-ink-500">{formatDate(r.createdAt)}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-ink-700">{r.comment}</p>
                    <p className="mt-2 text-xs text-ink-500">
                      {profile.isDemo ? "Пример отзыва" : `Клиент ${maskPhoneForDisplay(r.clientPhone)}`}
                    </p>
                  </Card>
                ))}
              </div>
            </section>
          </div>

          {/* Price + request — sticky on desktop so it stays in reach while reading reviews. */}
          <Card className="order-2 p-6 lg:sticky lg:top-24 lg:order-none">
            <p className="text-sm text-ink-500">Стоимость услуг</p>
            <p className="mt-1 font-display text-2xl font-bold text-ink-900">
              {formatKzt(profile.priceFrom)} – {formatKzt(profile.priceTo)}
            </p>
            <p className="mt-1 text-xs text-ink-500">Точную цену мастер назовёт после уточнения задачи.</p>

            <div className="mt-6 border-t border-ink-100 pt-6">
              {profile.isDemo ? (
                <p className="text-sm text-ink-500">
                  Это демо-анкета — заявки к ней не принимаются. Настоящих мастеров этой категории ищите в каталоге.
                </p>
              ) : isSelf ? (
                <div className="flex flex-col gap-3">
                  <p className="text-sm text-ink-500">Это ваш собственный профиль мастера.</p>
                  <LinkButton href="/master/dashboard" variant="ghost" className="w-full py-2.5 text-sm">
                    Открыть кабинет
                  </LinkButton>
                </div>
              ) : user ? (
                <form action={createBookingAction}>
                  <input type="hidden" name="masterId" value={profile.userId} />
                  <Label htmlFor="note">Опишите задачу</Label>
                  <Textarea
                    id="note"
                    name="note"
                    rows={3}
                    maxLength={BOOKING_NOTE_MAX}
                    placeholder="Например: поменять смеситель на кухне, желательно в субботу"
                  />
                  <p className="mt-1 text-xs text-ink-500">Необязательно, но так мастер быстрее ответит.</p>
                  <Button type="submit" className="mt-4 w-full">
                    Запросить услугу
                  </Button>
                </form>
              ) : (
                <div>
                  <LinkButton href="/auth" className="w-full">
                    Войти, чтобы запросить услугу
                  </LinkButton>
                  <p className="mt-2 text-xs text-ink-500">
                    Мы не проводим оплату через платформу — только связываем вас с мастером.
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
