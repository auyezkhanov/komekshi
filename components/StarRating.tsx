"use client";

import { useState } from "react";
import { IconStarFilled } from "@tabler/icons-react";

const STARS = [1, 2, 3, 4, 5];

export function StarRating({ name, defaultValue = 0 }: { name: string; defaultValue?: number }) {
  const [value, setValue] = useState(defaultValue);
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
      <input type="hidden" name={name} value={value} />
      {STARS.map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`Оценка ${n} из 5`}
          aria-pressed={value === n}
          onMouseEnter={() => setHover(n)}
          onFocus={() => setHover(n)}
          onClick={() => setValue(n)}
          className="rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          <IconStarFilled size={28} className={shown >= n ? "text-warn-500" : "text-ink-200"} />
        </button>
      ))}
    </div>
  );
}

export function StarDisplay({ rating }: { rating: number }) {
  const rounded = Math.round(rating);
  return (
    <div aria-label={`Оценка ${rating} из 5`} className="flex items-center gap-0.5">
      {STARS.map((n) => (
        <IconStarFilled key={n} size={16} aria-hidden className={n <= rounded ? "text-warn-500" : "text-ink-200"} />
      ))}
    </div>
  );
}
