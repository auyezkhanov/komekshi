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
    // Phones: the two selects side by side, full-width button below. Wider: one
    // row. The button shares the selects' height so the row has one baseline.
    <form className="grid grid-cols-2 items-end gap-3 sm:flex" method="GET">
      <input type="hidden" name="category" value={categoryId} />

      <div>
        <label htmlFor="maxPrice" className="mb-1.5 block text-xs font-medium text-ink-500">
          Цена
        </label>
        <Select id="maxPrice" name="maxPrice" defaultValue={maxPrice ?? ""} className="w-full sm:w-48">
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
        <Select id="minRating" name="minRating" defaultValue={minRating ?? ""} className="w-full sm:w-48">
          {RATING_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </div>

      <Button type="submit" variant="ghost" className="col-span-2 sm:col-span-1">
        Показать
      </Button>
    </form>
  );
}
