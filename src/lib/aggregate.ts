import type { Transaction, Category, TxType } from "../types";
import { monthKey, monthLabel } from "../utils/cn";
import { CATEGORIES, categoryMeta } from "./categories";

/* ============================================================
   Aggregation helpers
   ------------------------------------------------------------
   These take a flat list of transactions and return shape-ready
   data for the dashboard cards, the donut chart, and the bar
   chart. The pattern is the same for each:
     1. Reduce over the array, accumulating into a Map/object.
     2. Convert the map into the array shape Chart.js / UI needs.
   ============================================================ */

export interface Totals {
  balance: number;
  totalIncome: number;
  totalExpense: number;
  monthIncome: number;
  monthExpense: number;
  monthNet: number;
}

export function computeTotals(txs: Transaction[]): Totals {
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  let totalIncome = 0;
  let totalExpense = 0;
  let monthIncome = 0;
  let monthExpense = 0;

  for (const t of txs) {
    if (t.type === "income") {
      totalIncome += t.amount;
      if (monthKey(t.date) === thisMonth) monthIncome += t.amount;
    } else {
      totalExpense += t.amount;
      if (monthKey(t.date) === thisMonth) monthExpense += t.amount;
    }
  }
  return {
    balance: totalIncome - totalExpense,
    totalIncome,
    totalExpense,
    monthIncome,
    monthExpense,
    monthNet: monthIncome - monthExpense,
  };
}

/* ---- Category breakdown (for donut chart) ---- */
export interface CategorySlice {
  label: Category;
  value: number;
  color: string;
  icon: string;
}

export function categoryBreakdown(txs: Transaction[]): CategorySlice[] {
  // Step 1: bucket expenses by category
  const map = new Map<Category, number>();
  for (const t of txs) {
    if (t.type !== "expense") continue;
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }
  // Step 2: convert to chart-friendly array, sorted descending
  return Array.from(map.entries())
    .map(([label, value]) => {
      const meta = categoryMeta(label);
      return { label, value, color: meta.color, icon: meta.icon };
    })
    .sort((a, b) => b.value - a.value);
}

/* ---- 6-month income vs expense trend (for bar chart) ---- */
export interface MonthPoint {
  key: string;        // "2025-03"
  label: string;      // "Mar"
  income: number;
  expense: number;
}

export function monthlyTrend(txs: Transaction[], monthsBack = 6): MonthPoint[] {
  // Build the list of month keys first so empty months render as 0
  const now = new Date();
  const keys: string[] = [];
  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }

  // Aggregate income + expense into a map keyed by month
  const map = new Map<string, { income: number; expense: number }>();
  for (const k of keys) map.set(k, { income: 0, expense: 0 });
  for (const t of txs) {
    const k = monthKey(t.date);
    if (!map.has(k)) continue; // outside our window
    const bucket = map.get(k)!;
    if (t.type === "income") bucket.income += t.amount;
    else bucket.expense += t.amount;
  }

  return keys.map((k) => {
    const b = map.get(k)!;
    return { key: k, label: monthLabel(k), ...b };
  });
}

/* ---- Filter helpers ---- */
export interface Filters {
  category: Category | "All";
  from: string | null; // ISO date
  to: string | null;
  search: string;
  type: TxType | "all";
}

export function applyFilters(txs: Transaction[], f: Filters): Transaction[] {
  const q = f.search.trim().toLowerCase();
  return txs.filter((t) => {
    if (f.category !== "All" && t.category !== f.category) return false;
    if (f.type !== "all" && t.type !== f.type) return false;
    if (f.from && t.date < f.from) return false;
    if (f.to && t.date > f.to) return false;
    if (q) {
      const hay = `${t.note ?? ""} ${t.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/* Convenience: list of all categories for filter dropdown */
export const ALL_CATEGORIES: Array<"All" | Category> = [
  "All",
  ...CATEGORIES.map((c) => c.label),
];
