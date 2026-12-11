import Link from "next/link";
import { productCategories } from "@/lib/site";

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

const CONTROL =
  "w-full rounded-xl border border-ink/60 bg-cream px-3 py-2 text-sm focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/30";

export function ShopFilters({
  category,
  sort,
  q,
}: {
  category?: string;
  sort: string;
  q?: string;
}) {
  const filtered = Boolean(category || q);

  return (
    <form action="/shop" method="get" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.2fr_auto_auto] lg:items-end">
      <div className="space-y-1.5">
        <label htmlFor="filter-category" className="text-sm font-medium">
          Category
        </label>
        <select
          id="filter-category"
          name="category"
          defaultValue={category ?? ""}
          className={CONTROL}
        >
          <option value="">Everything</option>
          {productCategories.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="filter-sort" className="text-sm font-medium">
          Sort
        </label>
        <select
          id="filter-sort"
          name="sort"
          defaultValue={sort}
          className={CONTROL}
        >
          {SORTS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="filter-search" className="text-sm font-medium">
          Search
        </label>
        <input
          id="filter-search"
          name="q"
          type="search"
          defaultValue={q ?? ""}
          placeholder="Pumpkin, blanket, pattern…"
          className={CONTROL}
        />
      </div>

      <button
        type="submit"
        className="rounded-pill bg-ink px-5 py-2.5 text-sm font-semibold text-cream"
      >
        Apply
      </button>

      {filtered ? (
        <Link
          href="/shop"
          className="rounded-pill border border-ink/20 px-5 py-2.5 text-center text-sm font-medium hover:bg-ink/5"
        >
          Clear
        </Link>
      ) : null}
    </form>
  );
}
