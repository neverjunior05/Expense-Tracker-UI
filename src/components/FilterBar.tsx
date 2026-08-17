import { Search, X } from "lucide-react";
import type { Filters } from "../lib/aggregate";
import { ALL_CATEGORIES } from "../lib/aggregate";
import type { Category, TxType } from "../types";

interface Props {
  filters: Filters;
  onChange: (f: Filters) => void;
  resultCount: number;
}

export function FilterBar({ filters, onChange, resultCount }: Props) {
  const hasActive =
    filters.category !== "All" ||
    filters.type !== "all" ||
    filters.from !== null ||
    filters.to !== null ||
    filters.search !== "";

  return (
    <div className="card p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-subtle)]" />
          <input
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search by note or category…"
            className="input pl-9"
          />
        </div>

        {/* Type pill group */}
        <div className="flex gap-1.5 rounded-xl bg-[var(--color-surface-muted)] p-1">
          {(["all", "income", "expense"] as const).map((t) => (
            <button
              key={t}
              onClick={() => onChange({ ...filters, type: t as TxType | "all" })}
              className={`
                rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition
                ${filters.type === t
                  ? "bg-[var(--color-surface)] text-[var(--color-text)] shadow-sm"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"}
              `}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Category select */}
        <select
          value={filters.category}
          onChange={(e) => onChange({ ...filters, category: e.target.value as Category | "All" })}
          className="input md:max-w-[160px]"
        >
          {ALL_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c === "All" ? "All categories" : c}
            </option>
          ))}
        </select>

        {/* Date range */}
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={filters.from ?? ""}
            onChange={(e) => onChange({ ...filters, from: e.target.value || null })}
            className="input md:max-w-[150px]"
            aria-label="From date"
          />
          <span className="text-xs text-[var(--color-text-subtle)]">→</span>
          <input
            type="date"
            value={filters.to ?? ""}
            onChange={(e) => onChange({ ...filters, to: e.target.value || null })}
            className="input md:max-w-[150px]"
            aria-label="To date"
          />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-[var(--color-text-muted)]">
        <span>
          Showing <strong className="text-[var(--color-text)] tabular-nums">{resultCount}</strong>{" "}
          transaction{resultCount === 1 ? "" : "s"}
        </span>
        {hasActive && (
          <button
            onClick={() =>
              onChange({ category: "All", from: null, to: null, search: "", type: "all" })
            }
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 transition hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]"
          >
            <X className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
