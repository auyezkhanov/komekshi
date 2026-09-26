import Link from "next/link";
import { IconMapPin, IconStarFilled } from "@tabler/icons-react";
import { formatKzt, plural } from "@/lib/format";
import { getCityById } from "@/lib/cities";
import { getCategoryById } from "@/lib/categories";
import type { MasterWithRating } from "@/lib/masters";
import Avatar from "./Avatar";
import { Badge, Card } from "./ui";

export default function MasterCard({ master, showCategory = false }: { master: MasterWithRating; showCategory?: boolean }) {
  const city = getCityById(master.city);
  const category = showCategory ? getCategoryById(master.categoryId) : undefined;

  return (
    <Link
      href={`/masters/${master.userId}`}
      className="group block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
    >
      <Card className="flex h-full flex-col p-5 transition-all group-hover:-translate-y-0.5 group-hover:border-brand-200 group-hover:shadow-md">
        <div className="flex items-start gap-3.5">
          <Avatar name={master.name} photoId={master.avatarId} size="md" />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2">
              <span className="truncate font-display text-lg font-bold text-ink-900 group-hover:text-brand-700">
                {master.name}
              </span>
              {master.isDemo && (
                <span className="shrink-0 rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-ink-600">
                  Демо
                </span>
              )}
            </p>
            {master.rating ? (
              <p className="mt-0.5 flex items-center gap-1 text-sm text-ink-700">
                <IconStarFilled size={14} className="text-warn-500" aria-hidden />
                <span className="font-semibold">{master.rating.toFixed(1)}</span>
                <span className="text-ink-500">
                  · {master.ratingCount} {plural(master.ratingCount, ["отзыв", "отзыва", "отзывов"])}
                </span>
              </p>
            ) : (
              <p className="mt-0.5 text-sm text-ink-500">Новый мастер</p>
            )}
          </div>
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-ink-600">{master.bio}</p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
          <div className="flex flex-wrap gap-1.5">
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
          </div>
          <p className="text-sm font-semibold text-ink-900">от {formatKzt(master.priceFrom)}</p>
        </div>
      </Card>
    </Link>
  );
}
