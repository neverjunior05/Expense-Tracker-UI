import { Moon, Sun, Plus, Wallet } from "lucide-react";
import { useSettings } from "../lib/storage";

interface Props {
  onAdd: () => void;
}

export function Header({ onAdd }: Props) {
  const { settings, toggleTheme } = useSettings();
  const isDark = settings.theme === "dark";

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[color-mix(in_oklab,var(--color-bg)_85%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-6 md:py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-accent)] text-white shadow-sm">
            <Wallet className="h-4.5 w-4.5" strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold leading-none tracking-tight text-[var(--color-text)]">
              Ledgerly
            </h1>
            <p className="mt-0.5 hidden text-[11px] text-[var(--color-text-muted)] sm:block">
              Your money, beautifully tracked
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] transition hover:text-[var(--color-text)]"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button onClick={onAdd} className="btn btn-primary">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Transaction</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </div>
    </header>
  );
}
