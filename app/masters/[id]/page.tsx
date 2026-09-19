import Link from "next/link";
import { notFound } from "next/navigation";
import { IconArrowLeft, IconMapPin, IconStarFilled } from "@tabler/icons-react";
import AppHeader from "@/components/AppHeader";
import { Badge, Button, LinkButton } from "@/components/ui";
import { StarDisplay } from "@/components/StarRating";
import { createBookingAction } from "@/lib/actions";
import { getCurrentUser } from "@/lib/session";
import { getMasterProfile } from "@/lib/masters";
import { getReviewsForMaster } from "@/lib/reviews";
import { getCategoryById } from "@/lib/categories";
import { getCityById } from "@/lib/cities";
import { formatKzt } from "@/lib/format";
import { maskPhoneForDisplay } from "@/lib/phone";

export default async function MasterProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getMasterProfile(id);
  if (!profile) notFound();

  const user = await getCurrentUser();
  const reviews = await getReviewsForMaster(profile.userId);
  const category = getCategoryById(profile.categoryId);
  const city = getCityById(profile.city);
  const isSelf = user?.id === profile.userId;
  const rating = profile.ratingCount > 0 ? (profile.ratingSum / profile.ratingCount).toFixed(1) : null;

  return (
    <div className="min-h-screen bg-paper" style={{ minHeight: "100svh" }}>
      <AppHeader />
      <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        {category && (
          <Link href={`/masters?category=${category.id}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-brand-700">
            <IconArrowLeft size={16} stroke={2} />
            {category.name}
          </Link>
        )}

        <div className="mt-4 rounded-2xl border border-ink-100 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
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
                <Badge tone="warn">
                  {rating && <IconStarFilled size={13} />}
                  {rating ? `${rating} (${profile.ratingCount})` : "Пока нет отзывов"}
                </Badge>
              </div>
            </div>
            <p className="font-display text-xl font-bold text-ink-900">
              {formatKzt(profile.priceFrom)} – {formatKzt(profile.priceTo)}
            </p>
          </div>

          <p className="mt-6 whitespace-pre-line text-base text-ink-700">{profile.bio}</p>

          <div className="mt-8 border-t border-ink-100 pt-6">
            {isSelf ? (
              <p className="text-sm text-ink-400">Это ваш собственный профиль мастера.</p>
            ) : user ? (
              <form action={createBookingAction}>
                <input type="hidden" name="masterId" value={profile.userId} />
                <Button type="submit" className="w-full sm:w-auto">
                  Запросить услугу
                </Button>
              </form>
            ) : (
              <div>
                <LinkButton href="/auth" className="w-full sm:w-auto">
                  Войти, чтобы запросить услугу
                </LinkButton>
                <p className="mt-2 text-xs text-ink-400">Мы не проводим оплату через платформу — только связываем вас с мастером.</p>
              </div>
            )}
          </div>
        </div>

        <section className="mt-8">
          <h2 className="font-display text-xl font-bold text-ink-900">
            Отзывы {reviews.length > 0 && <span className="text-ink-400">({reviews.length})</span>}
          </h2>
          <div className="mt-4 flex flex-col gap-3">
            {reviews.length === 0 && <p className="text-sm text-ink-400">Пока нет отзывов — станьте первым.</p>}
            {reviews.map((r) => (
              <div key={r.id} className="rounded-2xl border border-ink-100 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StarDisplay rating={r.rating} />
                  <span className="text-xs text-ink-400">
                    {r.createdAt.toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}
                  </span>
                </div>
                <p className="mt-2 text-sm text-ink-700">{r.comment}</p>
                <p className="mt-2 text-xs text-ink-400">{maskPhoneForDisplay(r.clientPhone)}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
