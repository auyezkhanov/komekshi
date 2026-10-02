import Link from "next/link";
import { redirect } from "next/navigation";
import { IconMapPin, IconSpeakerphone, IconUserSearch } from "@tabler/icons-react";
import MasterCard from "@/components/MasterCard";
import MasterFilters from "@/components/MasterFilters";
import { AppPage, BackLink, EmptyState, PageHeader, Section } from "@/components/Page";
import { LinkButton } from "@/components/ui";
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
    <AppPage>
      <BackLink href="/home">Все категории</BackLink>
      <PageHeader
        leading={
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
            <category.icon size={30} stroke={1.75} />
          </span>
        }
        title={category.name}
        description={
          <p className="flex flex-wrap items-center gap-x-2 text-sm">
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
        }
        actions={
          <LinkButton href={`/tasks/new?category=${categoryId}`} variant="ghost" size="sm">
            <IconSpeakerphone size={16} stroke={2} />
            Заявка для всех мастеров
          </LinkButton>
        }
      />

      <Section first>
        <MasterFilters categoryId={categoryId} maxPrice={maxPrice} minRating={minRating} />

        <div className="mt-6">
          {masters.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {masters.map((m) => (
                <MasterCard key={m.userId} master={m} />
              ))}
            </div>
          ) : hasFilters ? (
            <EmptyState
              icon={<IconUserSearch size={28} stroke={1.75} />}
              title="Под эти фильтры мастеров не нашлось"
              action={
                <Link
                  href={`/masters?category=${categoryId}`}
                  className="text-sm font-medium text-brand-700 hover:text-brand-800"
                >
                  сбросить фильтры
                </Link>
              }
            />
          ) : (
            <EmptyState
              icon={<IconUserSearch size={28} stroke={1.75} />}
              title={city ? `В городе ${city.name} пока нет мастеров этой категории` : "В этой категории пока нет мастеров"}
              action={
                <LinkButton href={`/tasks/new?category=${categoryId}`} size="sm">
                  Описать задачу
                </LinkButton>
              }
            >
              Опишите задачу — мастера, которые подключатся, увидят её и предложат цену.
            </EmptyState>
          )}
        </div>
      </Section>
    </AppPage>
  );
}
