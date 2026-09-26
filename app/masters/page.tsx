import Link from "next/link";
import { redirect } from "next/navigation";
import { IconArrowLeft, IconMapPin, IconUserSearch } from "@tabler/icons-react";
import AppHeader from "@/components/AppHeader";
import MasterCard from "@/components/MasterCard";
import MasterFilters from "@/components/MasterFilters";
import { getCategoryById } from "@/lib/categories";
import { getCityById } from "@/lib/cities";
import { listMastersByCategory } from "@/lib/masters";
import { getViewerCity } from "@/lib/session";
import { plural } from "@/lib/format";

export default async function MastersCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; maxPrice?: string; minRating?: string }>;
}) {
  const { category: categoryId, maxPrice, minRating } = await searchParams;
  const category = categoryId ? getCategoryById(categoryId) : undefined;
  if (!categoryId || !category) redirect("/home");

  const maxPriceNum = maxPrice ? Number(maxPrice) : undefined;
  const minRatingNum = minRating ? Number(minRating) : undefined;
  const hasFilters = Boolean(maxPriceNum || minRatingNum);
  const cityId = await getViewerCity();
  const city = cityId ? getCityById(cityId) : undefined;

  const masters = await listMastersByCategory(categoryId, {
    city: city?.id,
    maxPrice: Number.isFinite(maxPriceNum) ? maxPriceNum : undefined,
    minRating: Number.isFinite(minRatingNum) ? minRatingNum : undefined,
  });

  return (
    <div className="min-h-screen bg-paper" style={{ minHeight: "100svh" }}>
      <AppHeader />
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <Link href="/home" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-brand-700">
          <IconArrowLeft size={16} stroke={2} />
          Все категории
        </Link>

        <div className="mt-4 flex items-center gap-3.5">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
            <category.icon size={30} stroke={1.75} />
          </span>
          <div>
            <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">{category.name}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-ink-500">
              {masters.length > 0
                ? `${masters.length} ${plural(masters.length, ["мастер", "мастера", "мастеров"])}`
                : "Мастеров не найдено"}
              {city && (
                <>
                  <span aria-hidden>·</span>
                  <span className="inline-flex items-center gap-1">
                    <IconMapPin size={14} stroke={2} />
                    {city.name}
                  </span>
                  <Link href="/onboarding/city?change=1" className="font-medium text-brand-700 hover:text-brand-800">
                    сменить
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>

        <MasterFilters categoryId={categoryId} maxPrice={maxPrice} minRating={minRating} />

        {masters.length > 0 ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {masters.map((m) => (
              <MasterCard key={m.userId} master={m} />
            ))}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-ink-200 bg-white px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ink-100 text-ink-500">
              <IconUserSearch size={28} stroke={1.75} />
            </span>
            {hasFilters ? (
              <>
                <p className="mt-4 font-semibold text-ink-900">Под эти фильтры мастеров не нашлось</p>
                <Link
                  href={`/masters?category=${categoryId}`}
                  className="mt-2 text-sm font-medium text-brand-700 hover:text-brand-800"
                >
                  сбросить фильтры
                </Link>
              </>
            ) : (
              <>
                <p className="mt-4 font-semibold text-ink-900">
                  {city ? `В городе ${city.name} пока нет мастеров этой категории` : "В этой категории пока нет мастеров"}
                </p>
                <p className="mt-1 max-w-sm text-sm text-ink-500">
                  Загляните позже или посмотрите другие категории — мастера подключаются каждый день.
                </p>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
