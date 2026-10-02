"use client";

import Link from "next/link";
import { useState } from "react";
import { IconChevronRight, IconSearch } from "@tabler/icons-react";
import { CATEGORIES } from "@/lib/categories";
import { formatKzt, plural } from "@/lib/format";
import { Card, Input } from "./ui";

export default function CategoryBrowser({ counts = {} }: { counts?: Record<string, number> }) {
  const [query, setQuery] = useState("");
  const filtered = CATEGORIES.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div>
      <div className="relative max-w-md">
        <IconSearch
          size={20}
          stroke={1.75}
          aria-hidden
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-500"
        />
        <Input
          placeholder="Например, уборка квартиры"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Поиск услуги"
          className="pl-11"
        />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((c) => {
          const n = counts[c.id] ?? 0;
          return (
            <Link
              key={c.id}
              href={`/masters?category=${c.id}`}
              className="group block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              <Card className="flex h-full flex-col p-4 transition-all group-hover:-translate-y-0.5 group-hover:border-brand-200 group-hover:shadow-md">
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                    <c.icon size={24} stroke={1.75} />
                  </div>
                  <IconChevronRight
                    size={18}
                    stroke={2}
                    aria-hidden
                    className="text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600"
                  />
                </div>
                <p className="mt-3 text-sm font-semibold text-ink-900">{c.name}</p>
                <p className="mt-1 text-xs text-ink-500">от {formatKzt(c.priceFrom)}</p>
                <p className={`mt-auto pt-2 text-xs font-medium ${n > 0 ? "text-brand-700" : "text-ink-500"}`}>
                  {n > 0 ? `${n} ${plural(n, ["мастер", "мастера", "мастеров"])}` : "Скоро появятся мастера"}
                </p>
              </Card>
            </Link>
          );
        })}
        {filtered.length === 0 && (
          <p className="col-span-full py-6 text-center text-sm text-ink-500">Такой услуги пока нет в списке</p>
        )}
      </div>
    </div>
  );
}
