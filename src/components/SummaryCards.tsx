import type { Totals } from "../lib/aggregate";
import { formatCurrency } from "../utils/cn";
import { useSettings } from "../lib/storage";
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight } from "lucide-react";

interface Props {
  totals: Totals;
}

/**
 * Top-of-page summary cards.
 * Uses CSS Grid (via the parent) so the cards reflow from
 * 3 columns on desktop to a single column on mobile.
 */
export function SummaryCards({ totals }: Props) {
  const { settings } = useSettings();

  const cards = [
    {
      key: "balance",
      label: "Total Balance",
      value: totals.balance,
      icon: Wallet,
      tone: "accent" as const,
      sub: "All-time",
    },
    {
      key: "income",
      label: "Total Income",
      value: totals.totalIncome,
      icon: TrendingUp,
      tone: "income" as const,
      sub: "All-time",
    },
    {
      key: "expense",
      label: "Expenses · This Month",
      value: -totals.monthExpense,
      icon: TrendingDown,
      tone: "expense" as const,
      sub: "Current month",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c) => {
        const Icon = c.icon;
        const toneClasses = {
          accent: "bg-[var(--color-accent-soft)] text-[var(--color-accent)]",
          income: "bg-[var(--color-income-soft)] text-[var(--color-income)]",
          expense: "bg-[var(--color-expense-soft)] text-[var(--color-expense)]",
        }[c.tone];

        const valueClass =
          c.tone === "expense"
            ? "text-[var(--color-expense)]"
            : c.tone === "income"
            ? "text-[var(--color-income)]"
            : "text-[var(--color-text)]";

        const sign = c.tone === "expense" ? "−" : "";

        return (
          <div key={c.key} className="card card-hover p-5 fade-up">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-muted)]">
                  {c.label}
                </p>
                <p className={`mt-2 font-display text-3xl font-bold tabular-nums ${valueClass}`}>
                  {sign}
                  {formatCurrency(Math.abs(c.value), settings.currency)}
                </p>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${toneClasses}`}>
                <Icon className="h-5 w-5" strokeWidth={2.2} />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
              {c.tone === "expense" ? (
                <ArrowDownRight className="h-3.5 w-3.5 text-[var(--color-expense)]" />
              ) : c.tone === "income" ? (
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--color-income)]" />
              ) : (
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--color-accent)]" />
              )}
              <span>{c.sub}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
