import { Button, Select } from "./ui";

const PRICE_OPTIONS = [
  { value: "", label: "Любая цена" },
  { value: "8000", label: "До 8 000 ₸" },
  { value: "12000", label: "До 12 000 ₸" },
  { value: "20000", label: "До 20 000 ₸" },
];

const RATING_OPTIONS = [
  { value: "", label: "Любой рейтинг" },
  { value: "4.5", label: "От 4.5" },
  { value: "4", label: "От 4" },
  { value: "3", label: "От 3" },
];

export default function MasterFilters({
  categoryId,
  maxPrice,
  minRating,
}: {
  categoryId: string;
  maxPrice?: string;
  minRating?: string;
}) {
  return (
    <form className="mt-6 flex flex-wrap items-end gap-3" method="GET">
      <input type="hidden" name="category" value={categoryId} />

      <div>
        <label htmlFor="maxPrice" className="mb-1.5 block text-xs font-medium text-ink-500">
          Цена
        </label>
        <Select id="maxPrice" name="maxPrice" defaultValue={maxPrice ?? ""}>
          {PRICE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label htmlFor="minRating" className="mb-1.5 block text-xs font-medium text-ink-500">
          Рейтинг
        </label>
        <Select id="minRating" name="minRating" defaultValue={minRating ?? ""}>
          {RATING_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </div>

      <Button type="submit" variant="ghost" className="px-4 py-2.5 text-sm">
        Показать
      </Button>
    </form>
  );
}
