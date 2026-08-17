import type { Category } from "../types";

/**
 * Category metadata — emoji icon + accent color.
 * Using emoji keeps the bundle tiny and renders crisply on all platforms.
 * Colors are tuned to be distinct in both light & dark themes.
 */
export interface CategoryMeta {
  label: Category;
  icon: string;
  color: string; // hex (works in conic-gradient + Chart.js)
}

export const CATEGORIES: CategoryMeta[] = [
  { label: "Food",           icon: "🍔", color: "#f59e0b" },
  { label: "Transport",      icon: "🚗", color: "#6366f1" },
  { label: "Shopping",       icon: "🛍️", color: "#ec4899" },
  { label: "Bills",          icon: "💡", color: "#0ea5e9" },
  { label: "Entertainment",  icon: "🎬", color: "#8b5cf6" },
  { label: "Salary",         icon: "💼", color: "#10b981" },
  { label: "Other",          icon: "✨", color: "#64748b" },
];

export const categoryMeta = (c: Category): CategoryMeta =>
  CATEGORIES.find((x) => x.label === c) ?? CATEGORIES[CATEGORIES.length - 1];
