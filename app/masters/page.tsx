import Link from "next/link";
import { redirect } from "next/navigation";
import { IconArrowLeft } from "@tabler/icons-react";
import AppHeader from "@/components/AppHeader";
import MasterCard from "@/components/MasterCard";
import MasterFilters from "@/components/MasterFilters";
import { getCategoryById } from "@/lib/categories";
import { listMastersByCategory } from "@/lib/masters";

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

  const masters = await listMastersByCategory(categoryId, {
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
        <h1 className="mt-3 flex items-center gap-2.5 font-display text-3xl font-bold text-ink-900 sm:text-4xl">
          <category.icon size={30} stroke={1.75} className="text-brand-600" />
          {category.name}
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          {masters.length > 0 ? `Мастеров найдено: ${masters.length}` : "Мастеров не найдено"}
        </p>

        <MasterFilters categoryId={categoryId} maxPrice={maxPrice} minRating={minRating} />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {masters.map((m) => (
            <MasterCard key={m.userId} master={m} />
          ))}
          {masters.length === 0 && (
            <p className="col-span-full py-10 text-center text-sm text-ink-400">
              {hasFilters ? (
                <>
                  Под эти фильтры мастеров не нашлось —{" "}
                  <Link href={`/masters?category=${categoryId}`} className="font-medium text-brand-700 hover:text-brand-800">
                    сбросить фильтры
                  </Link>
                  .
                </>
              ) : (
                "В этой категории пока нет мастеров — загляните позже."
              )}
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
