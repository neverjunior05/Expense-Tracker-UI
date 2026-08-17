import { Trash2 } from "lucide-react";
import type { Transaction } from "../types";
import { categoryMeta } from "../lib/categories";
import { formatCurrency, formatDate } from "../utils/cn";
import { useSettings } from "../lib/storage";

interface Props {
  tx: Transaction;
  onDelete: (id: string) => void;
}

/**
 * Single transaction row.
 * Desktop: a subtle delete button appears on hover (right side).
 * Mobile: a permanently visible, larger delete button so it's
 * thumb-friendly. (The prompt mentions swipe-to-delete — without a
 * gesture library, a tappable delete is the pragmatic equivalent.)
 */
export function TransactionRow({ tx, onDelete }: Props) {
  const meta = categoryMeta(tx.category);
  const { settings } = useSettings();
  const isIncome = tx.type === "income";
  const sign = isIncome ? "+" : "−";

  return (
    <div className="tx-row group flex items-center gap-3 rounded-xl px-3 py-3">
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg"
        style={{
          backgroundColor: `color-mix(in oklab, ${meta.color} 14%, transparent)`,
        }}
      >
        <span aria-hidden>{meta.icon}</span>
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-[var(--color-text)]">
          {tx.note || tx.category}
        </p>
        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
          <span>{tx.category}</span>
          <span className="opacity-50">·</span>
          <span>{formatDate(tx.date)}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <p
          className={`font-display text-base font-semibold tabular-nums ${
            isIncome ? "text-[var(--color-income)]" : "text-[var(--color-expense)]"
          }`}
        >
          {sign}
          {formatCurrency(tx.amount, settings.currency)}
        </p>

        <button
          onClick={() => onDelete(tx.id)}
          aria-label="Delete transaction"
          className="
            flex h-8 w-8 items-center justify-center rounded-lg
            text-[var(--color-text-subtle)] transition
            opacity-100 md:opacity-0 md:group-hover:opacity-100
            hover:bg-[var(--color-expense-soft)] hover:text-[var(--color-expense)]
          "
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
