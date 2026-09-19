"use client";

import Link from "next/link";
import { useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import { formatKzt } from "@/lib/format";
import { Card, Input } from "./ui";

export default function CategoryBrowser() {
  const [query, setQuery] = useState("");
  const filtered = CATEGORIES.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div>
      <Input
        placeholder="Например, уборка квартиры"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Поиск услуги"
        className="max-w-md"
      />

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((c) => (
          <Link key={c.id} href={`/masters?category=${c.id}`} className="block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
            <Card className="p-4 transition-shadow hover:shadow-md">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <c.icon size={24} stroke={1.75} />
              </div>
              <p className="mt-3 text-sm font-semibold text-ink-900">{c.name}</p>
              <p className="mt-1 text-xs text-ink-400">от {formatKzt(c.priceFrom)}</p>
            </Card>
          </Link>
        ))}
        {filtered.length === 0 && (
          <p className="col-span-full py-6 text-center text-sm text-ink-400">
            Такой услуги пока нет в списке
          </p>
        )}
      </div>
    </div>
  );
}
