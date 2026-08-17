import { useEffect, useState, useCallback } from "react";
import type { Settings, Transaction } from "../types";

/* ============================================================
   localStorage sync
   ------------------------------------------------------------
   Two keys live in localStorage:
     • "ledgerly:transactions" — array of Transaction objects
     • "ledgerly:settings"     — { theme, currency }
   We read on mount, and write back via useEffect whenever state
   changes. Reading throws on bad JSON so we wrap in try/catch.
   ============================================================ */

const TX_KEY = "ledgerly:transactions";
const SETTINGS_KEY = "ledgerly:settings";

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota or private mode — silently ignore */
  }
}

/* ---- Seed data so the dashboard isn't empty on first load ---- */
function seedTransactions(): Transaction[] {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const day = (n: number) =>
    new Date(y, m, Math.max(1, now.getDate() - n)).toISOString().slice(0, 10);

  // Generate 6 months of varied data so the trend chart looks real
  const tx: Transaction[] = [];
  const samples: Array<Omit<Transaction, "id" | "createdAt" | "date"> & { daysAgo: number }> = [
    { type: "income",  amount: 85000, category: "Salary",        note: "Monthly salary",      daysAgo: 5 },
    { type: "expense", amount:  1250, category: "Food",          note: "Groceries",           daysAgo: 1 },
    { type: "expense", amount:   480, category: "Food",          note: "Lunch with team",     daysAgo: 2 },
    { type: "expense", amount:  2400, category: "Bills",         note: "Electricity bill",    daysAgo: 6 },
    { type: "expense", amount:   350, category: "Transport",     note: "Uber to airport",     daysAgo: 3 },
    { type: "expense", amount:  1899, category: "Shopping",      note: "New headphones",      daysAgo: 8 },
    { type: "expense", amount:   699, category: "Entertainment", note: "Movie night",         daysAgo: 12 },
    { type: "income",  amount:  5000, category: "Other",         note: "Freelance project",   daysAgo: 15 },
    { type: "expense", amount:  1500, category: "Food",          note: "Dinner outing",       daysAgo: 20 },
    { type: "expense", amount:  3300, category: "Shopping",      note: "Winter jacket",       daysAgo: 35 },
    { type: "expense", amount:   220, category: "Transport",     note: "Metro pass",          daysAgo: 40 },
    { type: "income",  amount: 85000, category: "Salary",        note: "Monthly salary",      daysAgo: 35 },
    { type: "expense", amount:  2100, category: "Bills",         note: "Internet",            daysAgo: 45 },
    { type: "expense", amount:   890, category: "Entertainment", note: "Concert tickets",     daysAgo: 55 },
    { type: "expense", amount:  4400, category: "Shopping",      note: "Birthday gift",       daysAgo: 65 },
    { type: "income",  amount: 82000, category: "Salary",        note: "Monthly salary",      daysAgo: 65 },
    { type: "expense", amount:  3200, category: "Food",          note: "Weekly groceries",    daysAgo: 70 },
    { type: "expense", amount:  1200, category: "Bills",         note: "Phone bill",          daysAgo: 80 },
    { type: "income",  amount: 80000, category: "Salary",        note: "Monthly salary",      daysAgo: 95 },
    { type: "expense", amount:  2800, category: "Transport",     note: "Train tickets",       daysAgo: 100 },
    { type: "expense", amount:  1500, category: "Entertainment", note: "Streaming subs",      daysAgo: 110 },
    { type: "expense", amount:  5400, category: "Shopping",      note: "Shoes",               daysAgo: 125 },
    { type: "income",  amount: 78000, category: "Salary",        note: "Monthly salary",      daysAgo: 125 },
    { type: "expense", amount:  2900, category: "Food",          note: "Groceries",           daysAgo: 140 },
    { type: "expense", amount:  1800, category: "Other",         note: "Pharmacy",            daysAgo: 150 },
    { type: "expense", amount:  4600, category: "Bills",         note: "Rent share",          daysAgo: 160 },
  ];

  samples.forEach((s, i) => {
    tx.push({
      id: `seed-${i}`,
      amount: s.amount,
      type: s.type,
      category: s.category,
      note: s.note,
      date: day(s.daysAgo),
      createdAt: Date.now() - s.daysAgo * 86_400_000 - i,
    });
  });
  return tx;
}

/* ---- Hooks ---- */
export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const stored = readJSON<Transaction[] | null>(TX_KEY, null);
    if (stored && Array.isArray(stored) && stored.length > 0) return stored;
    const seeded = seedTransactions();
    writeJSON(TX_KEY, seeded);
    return seeded;
  });

  // Persist on change
  useEffect(() => {
    writeJSON(TX_KEY, transactions);
  }, [transactions]);

  const addTransaction = useCallback((t: Omit<Transaction, "id" | "createdAt">) => {
    setTransactions((prev) => [
      { ...t, id: crypto.randomUUID(), createdAt: Date.now() },
      ...prev,
    ]);
  }, []);

  const removeTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { transactions, addTransaction, removeTransaction };
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() =>
    readJSON<Settings>(SETTINGS_KEY, { theme: "light", currency: "INR" })
  );

  useEffect(() => {
    writeJSON(SETTINGS_KEY, settings);
    // Apply theme to <html>
    const root = document.documentElement;
    if (settings.theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
  }, [settings]);

  const toggleTheme = useCallback(() => {
    setSettings((s) => ({ ...s, theme: s.theme === "dark" ? "light" : "dark" }));
  }, []);

  return { settings, setSettings, toggleTheme };
}
