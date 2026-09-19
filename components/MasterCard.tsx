import Link from "next/link";
import { IconMapPin, IconStarFilled } from "@tabler/icons-react";
import { formatKzt } from "@/lib/format";
import { getCityById } from "@/lib/cities";
import type { MasterWithRating } from "@/lib/masters";
import { Badge, Card } from "./ui";

export default function MasterCard({ master }: { master: MasterWithRating }) {
  const city = getCityById(master.city);

  return (
    <Link href={`/masters/${master.userId}`} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 rounded-2xl">
      <Card className="p-5 transition-shadow hover:shadow-md">
        <p className="font-display text-lg font-bold text-ink-900">{master.name}</p>
        <p className="mt-1 text-sm text-ink-500">
          {formatKzt(master.priceFrom)} – {formatKzt(master.priceTo)}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {city && (
            <Badge tone="ink">
              <IconMapPin size={14} stroke={2} />
              {city.name}
            </Badge>
          )}
          <Badge tone="warn">
            {master.rating && <IconStarFilled size={13} />}
            {master.rating ? `${master.rating.toFixed(1)} (${master.ratingCount})` : "Нет отзывов"}
          </Badge>
        </div>
        <p className="mt-3 line-clamp-2 text-sm text-ink-500">{master.bio}</p>
      </Card>
    </Link>
  );
}
