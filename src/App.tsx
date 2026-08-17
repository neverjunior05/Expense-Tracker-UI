import { useMemo, useState } from "react";
import "./lib/chartSetup"; // registers Chart.js components once
import { Header } from "./components/Header";
import { SummaryCards } from "./components/SummaryCards";
import { FilterBar } from "./components/FilterBar";
import { TransactionRow } from "./components/TransactionRow";
import { AddTransactionModal } from "./components/AddTransactionModal";
import { CategoryDonut } from "./components/CategoryDonut";
import { CategoryLegend } from "./components/CategoryLegend";
import { MonthlyTrend } from "./components/MonthlyTrend";
import {
  applyFilters,
  categoryBreakdown,
  computeTotals,
  monthlyTrend,
  type Filters,
} from "./lib/aggregate";
import { useSettings, useTransactions } from "./lib/storage";
import { Inbox } from "lucide-react";

export default function App() {
  const { settings } = useSettings();
  const { transactions, addTransaction, removeTransaction } = useTransactions();
  const [modalOpen, setModalOpen] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    category: "All",
    from: null,
    to: null,
    search: "",
    type: "all",
  });

  /* ============================================================
     Derived data — memoized so charts/cards don't recompute on
     every render. Recomputes only when transactions or filters
     change. The aggregation logic lives in src/lib/aggregate.ts.
     ============================================================ */
  const totals = useMemo(() => computeTotals(transactions), [transactions]);
  // Donut is about expenses overall, so we don't tie it to the type filter
  const fullBreakdown = useMemo(() => categoryBreakdown(transactions), [transactions]);
  const trend = useMemo(() => monthlyTrend(transactions, 6), [transactions]);
  const filtered = useMemo(
    () => applyFilters(transactions, filters),
    [transactions, filters]
  );

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <Header onAdd={() => setModalOpen(true)} />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 md:px-6 md:py-8">
        {/* Summary cards — CSS Grid, reflows on mobile */}
        <SummaryCards totals={totals} />

        {/* Charts row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="card p-5 lg:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold">Income vs Expenses</h2>
                <p className="text-xs text-[var(--color-text-muted)]">Last 6 months</p>
              </div>
              <div className="flex items-center gap-3 text-xs text-[var(--color-text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: "#10b981" }} />
                  Income
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: "#f87171" }} />
                  Expense
                </span>
              </div>
            </div>
            <div className="h-64 md:h-72">
              <MonthlyTrend data={trend} />
            </div>
          </div>

          <div className="card p-5 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold">Where it goes</h2>
                <p className="text-xs text-[var(--color-text-muted)]">Expense breakdown</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-[180px_1fr] sm:items-center">
              <div className="mx-auto h-44 w-44 sm:h-44 sm:w-44">
                <CategoryDonut data={fullBreakdown} />
              </div>
              <CategoryLegend slices={fullBreakdown.slice(0, 5)} />
            </div>
          </div>
        </div>

        {/* Filter bar */}
        <FilterBar
          filters={filters}
          onChange={setFilters}
          resultCount={filtered.length}
        />

        {/* Transaction list — Flexbox column of rows */}
        <div className="card p-3 md:p-4">
          <div className="mb-2 flex items-center justify-between px-2 pt-1">
            <h2 className="font-display text-lg font-semibold">Recent Transactions</h2>
            <span className="chip">{filtered.length}</span>
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-surface-muted)] text-[var(--color-text-subtle)]">
                <Inbox className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-[var(--color-text)]">No transactions found</p>
              <p className="text-xs text-[var(--color-text-muted)]">
                Try adjusting your filters or add a new one.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--color-border)]">
              {filtered.map((tx) => (
                <TransactionRow key={tx.id} tx={tx} onDelete={removeTransaction} />
              ))}
            </div>
          )}
        </div>

        <footer className="pb-6 pt-2 text-center text-[11px] text-[var(--color-text-subtle)]">
          Data is stored locally in your browser. {settings.theme === "dark" ? "🌙" : "☀️"}
        </footer>
      </main>

      <AddTransactionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onAdd={addTransaction}
      />
    </div>
  );
}
