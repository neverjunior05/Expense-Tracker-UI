import type { CategorySlice } from "../lib/aggregate";
import { formatCurrency } from "../utils/cn";
import { useSettings } from "../lib/storage";

interface Props {
  slices: CategorySlice[];
}

/**
 * Legend below the donut chart, showing each slice's share.
 * Uses a thin progress-bar style instead of a clunky bullet list.
 */
export function CategoryLegend({ slices }: Props) {
  const { settings } = useSettings();
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (total === 0) {
    return (
      <p className="py-4 text-center text-sm text-[var(--color-text-muted)]">
        No expenses yet — add one to see the breakdown.
      </p>
    );
  }

  return (
    <ul className="space-y-2.5">
      {slices.map((s) => {
        const pct = (s.value / total) * 100;
        return (
          <li key={s.label} className="flex items-center gap-3">
            <div
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm"
              style={{ backgroundColor: `color-mix(in oklab, ${s.color} 16%, transparent)` }}
            >
              <span aria-hidden>{s.icon}</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-medium text-[var(--color-text)]">
                  {s.label}
                </span>
                <span className="font-display text-sm font-semibold tabular-nums text-[var(--color-text)]">
                  {formatCurrency(s.value, settings.currency)}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: s.color }}
                />
              </div>
              <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)] tabular-nums">
                {pct.toFixed(1)}%
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
