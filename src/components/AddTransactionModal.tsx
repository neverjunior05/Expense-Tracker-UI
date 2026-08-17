import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { Category, TxType } from "../types";
import { CATEGORIES } from "../lib/categories";

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (tx: { amount: number; type: TxType; category: Category; date: string; note?: string }) => void;
}

const todayISO = () => new Date().toISOString().slice(0, 10);

/**
 * Add transaction modal.
 * - On desktop: centered modal.
 * - On mobile: bottom sheet (slides up from the bottom).
 * - Type toggle uses an animated indicator pill.
 */
export function AddTransactionModal({ open, onClose, onAdd }: Props) {
  const [type, setType] = useState<TxType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category>("Food");
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // Reset when reopening
  useEffect(() => {
    if (open) {
      setAmount("");
      setNote("");
      setError(null);
      setDate(todayISO());
      setType("expense");
      setCategory("Food");
    }
  }, [open]);

  if (!open) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (!Number.isFinite(num) || num <= 0) {
      setError("Enter a valid amount greater than 0");
      return;
    }
    if (!date) {
      setError("Pick a date");
      return;
    }
    onAdd({
      amount: num,
      type,
      category: type === "income" ? "Salary" : category,
      date,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center md:items-center modal-backdrop fade-up"
      onClick={onClose}
    >
      {/* Bottom sheet on mobile, modal on desktop */}
      <div
        className="
          card w-full max-w-md p-6
          rounded-t-2xl md:rounded-2xl
          slide-up md:fade-up
        "
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle for mobile visual cue */}
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--color-border-strong)] md:hidden" />

        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Add Transaction</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-muted)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {/* Type toggle */}
          <div className="toggle mx-auto w-fit">
            <span
              className={`indicator ${type === "expense" ? "expense" : "income"}`}
              style={{
                left: type === "expense" ? "calc(50% + 2px)" : "4px",
                width: "calc(50% - 4px)",
              }}
            />
            <button
              type="button"
              className={type === "income" ? "active-income" : ""}
              onClick={() => setType("income")}
            >
              Income
            </button>
            <button
              type="button"
              className={type === "expense" ? "active-expense" : ""}
              onClick={() => setType("expense")}
            >
              Expense
            </button>
          </div>

          {/* Amount */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--color-text-muted)]">
              Amount
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]">₹</span>
              <input
                autoFocus
                type="number"
                step="0.01"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="input pl-7 font-display text-lg font-semibold tabular-nums"
              />
            </div>
          </div>

          {/* Category — only when expense */}
          {type === "expense" && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--color-text-muted)]">
                Category
              </label>
              <div className="grid grid-cols-4 gap-2">
                {CATEGORIES.filter((c) => c.label !== "Salary").map((c) => {
                  const active = c.label === category;
                  return (
                    <button
                      type="button"
                      key={c.label}
                      onClick={() => setCategory(c.label)}
                      className={`
                        flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs transition
                        ${active
                          ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                          : "border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-border-strong)]"}
                      `}
                    >
                      <span className="text-lg">{c.icon}</span>
                      <span className="truncate w-full text-center">{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Date + Note in a row on desktop */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--color-text-muted)]">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--color-text-muted)]">
                Note <span className="opacity-60">(optional)</span>
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Coffee with Alex"
                className="input"
                maxLength={60}
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-[var(--color-expense-soft)] px-3 py-2 text-xs font-medium text-[var(--color-expense)]">
              {error}
            </p>
          )}

          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn btn-ghost flex-1">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary flex-1">
              Add {type === "income" ? "Income" : "Expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
