import Link from "next/link";
import { IconChevronRight, IconStarFilled } from "@tabler/icons-react";
import { formatKzt, plural } from "@/lib/format";
import { getCategoryById } from "@/lib/categories";
import type { MasterWithRating } from "@/lib/masters";
import Avatar from "./Avatar";
import { Card } from "./ui";

// Fixed vertical structure so cards in a grid line up row by row:
//   identity (avatar · name · rating) → 2-line bio (height reserved even when
//   shorter) → footer pinned to the bottom, always a single line.
// City isn't shown: every list a card appears in is already filtered to the
// viewer's city, and the page heading says which.
export default function MasterCard({ master, showCategory = false }: { master: MasterWithRating; showCategory?: boolean }) {
  const category = showCategory ? getCategoryById(master.categoryId) : undefined;

  return (
    <Link
      href={`/masters/${master.userId}`}
      className="group block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
    >
      <Card className="flex h-full flex-col p-5 transition-all group-hover:-translate-y-0.5 group-hover:border-brand-200 group-hover:shadow-md">
        <div className="flex items-center gap-4">
          <Avatar name={master.name} photoId={master.avatarId} size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate font-display text-lg font-bold leading-6 text-ink-900 group-hover:text-brand-700">
                {master.name}
              </p>
              {master.isDemo && (
                <span className="shrink-0 rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-semibold uppercase leading-4 tracking-wide text-ink-600">
                  Демо
                </span>
              )}
            </div>
            {master.rating ? (
              <p className="mt-1 flex items-center gap-1 text-sm leading-5 text-ink-700">
                <IconStarFilled size={14} className="text-warn-500" aria-hidden />
                <span className="font-semibold">{master.rating.toFixed(1)}</span>
                <span className="text-ink-500">
                  · {master.ratingCount} {plural(master.ratingCount, ["отзыв", "отзыва", "отзывов"])}
                </span>
              </p>
            ) : (
              <p className="mt-1 text-sm leading-5 text-ink-500">Новый мастер · пока без отзывов</p>
            )}
          </div>
        </div>

        <p className="mb-4 mt-4 line-clamp-2 min-h-10 text-sm leading-5 text-ink-600">{master.bio}</p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink-100 pt-4">
          <p className="whitespace-nowrap text-base font-semibold text-ink-900">от {formatKzt(master.priceFrom)}</p>
          {category ? (
            <span className="inline-flex min-w-0 items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
              <category.icon size={14} stroke={2} className="shrink-0" />
              <span className="truncate">{category.name}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-0.5 text-sm font-semibold text-brand-700">
              Профиль
              <IconChevronRight size={16} stroke={2} className="transition-transform group-hover:translate-x-0.5" />
            </span>
          )}
        </div>
      </Card>
    </Link>
  );
}
