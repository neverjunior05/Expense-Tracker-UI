# 💸 Ledgerly — Modern Expense Tracker

A polished, fully responsive expense tracker built with React, Vite, Tailwind, and Chart.js. All data lives in your browser's `localStorage` — no backend, no account, no nonsense.

![Light mode](docs/light.png)
![Dark mode](docs/dark.png)

> Screenshots: drop two images into `docs/` named `light.png` and `dark.png` and they'll render above.

---

## ✨ Features

- **Dashboard overview** — Total Balance, Total Income, and This-Month Expenses on color-coded cards
- **Add Transaction modal** — Amount, type (Income/Expense toggle), category, date, and optional note
  - On mobile, this slides up as a bottom sheet with a drag-handle cue
- **Recent transactions list** — Emoji category icon, note, date, and color-coded amount
  - Desktop: delete button reveals on row hover
  - Mobile: delete button is always tappable
- **Category breakdown** — Donut chart + custom legend with per-category progress bars
- **Monthly trend** — Grouped bar chart of income vs. expenses over the last 6 months
- **Filters & search** — Filter by category, date range, transaction type, and free-text search
- **Dark / Light mode toggle** — Persists across reloads
- **Responsive** — Single-column on mobile, multi-column dashboard on desktop
- **Local-first** — All state persists in `localStorage` and seeds with sample data on first load

## 🛠 Tech stack

| Layer        | Choice                                     |
| ------------ | ------------------------------------------ |
| Framework    | **React 19** + **Vite 7**                  |
| Styling      | **Tailwind CSS 4** (with custom tokens)    |
| Charts       | **Chart.js 4** via `react-chartjs-2`       |
| Icons        | **lucide-react**                           |
| State        | React hooks + `localStorage` persistence   |
| Fonts        | **Inter** (body), **Sora** (display)       |

## 🎨 Design system

### Fonts (via Google Fonts)
- **Inter** — body, UI labels, tooltips (`400 / 500 / 600 / 700`)
- **Sora** — headings, large numbers, brand mark (`500 / 600 / 700 / 800`)

### Color palette

**Light mode**

| Token             | Value     | Usage                          |
| ----------------- | --------- | ------------------------------ |
| `--color-bg`      | `#F6F7FB` | Page background (soft off-white) |
| `--color-surface` | `#FFFFFF` | Cards                          |
| `--color-border`  | `#E6E8EF` | Card / input borders           |
| `--color-text`    | `#1E293B` | Primary text (slate, not black)  |
| `--color-text-muted` | `#64748B` | Secondary text               |
| `--color-accent`  | `#0D9488` | Primary accent (deep teal)      |
| `--color-income`  | `#10B981` | Income values                  |
| `--color-expense` | `#F87171` | Expense values (warm coral)     |

**Dark mode**

| Token             | Value     |
| ----------------- | --------- |
| `--color-bg`      | `#0B1220` (deep navy, not pure black) |
| `--color-surface` | `#131C33` |
| `--color-accent`  | `#2DD4BF` (brightened for contrast)   |
| `--color-income`  | `#34D399` |
| `--color-expense` | `#FB7185` |

### Spacing & radii
- 8 px spacing scale
- 12–16 px corner radii on cards
- Soft shadow: `0 2px 12px rgba(0,0,0,0.06)` (light) / `0 2px 18px rgba(0,0,0,0.35)` (dark)
- 150–200 ms `ease` transitions on every interactive element

## 📁 Folder structure

```
src/
├── App.tsx                 # Main composition: header, cards, charts, list
├── main.tsx                # React entry point
├── index.css               # Tailwind + design tokens + global styles
├── types.ts                # Transaction, Category, Settings types
├── lib/
│   ├── storage.ts          # localStorage hooks (useTransactions, useSettings)
│   ├── aggregate.ts        # Totals, category breakdown, monthly trend, filters
│   ├── categories.ts       # Category metadata (icon + color)
│   ├── chartSetup.ts       # One-time Chart.js component registration
│   └── cn.ts               # formatCurrency, formatDate, month helpers
├── components/
│   ├── Header.tsx          # Sticky top bar with theme toggle + add button
│   ├── SummaryCards.tsx    # 3-up dashboard cards (CSS Grid)
│   ├── FilterBar.tsx       # Search + type + category + date filters
│   ├── TransactionRow.tsx  # Single transaction list item
│   ├── AddTransactionModal.tsx  # Modal (desktop) / bottom sheet (mobile)
│   ├── CategoryDonut.tsx   # Chart.js doughnut with center label
│   ├── CategoryLegend.tsx  # Custom legend with per-category bars
│   └── MonthlyTrend.tsx    # Chart.js grouped bar chart
└── utils/
    └── cn.ts               # clsx + tailwind-merge helper
```

## 🧠 Notable implementation details

### localStorage sync
Two keys live in `localStorage`:
- `ledgerly:transactions` — array of `Transaction` objects
- `ledgerly:settings` — `{ theme, currency }`

The `useTransactions` hook reads on first mount (and seeds 6 months of demo data if the array is empty), then writes back on every change via `useEffect`. Wrapped in `try/catch` to survive quota / private-mode errors.

### Chart data aggregation
All grouping logic lives in `src/lib/aggregate.ts`:
- `computeTotals()` — single-pass reduce for balance, total income, total expense, this-month income/expense
- `categoryBreakdown()` — buckets expenses into a `Map<Category, number>`, then sorts descending for the donut
- `monthlyTrend()` — pre-builds the list of 6 month keys (so empty months render as zero bars), then fills a map from transactions
- `applyFilters()` — composable filter (category + type + date range + search) that returns a filtered array

Each derived value is `useMemo`-d in `App.tsx` so the cards, donut, bars, and list never recompute when only an unrelated piece of state changes.

### Number formatting
- All currency is rendered with `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" })` for proper `₹` glyph and thousand separators (e.g. `₹12,450`)
- `tabular-nums` is applied everywhere a number is displayed so columns line up
- Bar-chart y-axis ticks collapse to `12k` / `1.2L` for legibility

## 🚀 Running locally

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
# → http://localhost:5173

# 3. Production build
npm run build
# → outputs dist/

# 4. Preview the production build
npm run preview
```

## 📸 Screenshots

Once you capture the running app, drop two PNGs into a `docs/` folder:

```
docs/
├── light.png   # Light mode screenshot
└── dark.png    # Dark mode screenshot
```

They'll be referenced from the image links at the top of this README.

## 🔮 Future improvements

- **Budget limits per category** with animated progress bars that turn coral as you approach the cap
- **CSV export** of filtered transactions
- **Multi-currency** with per-transaction currency + an exchange-rate API
- **Recurring transactions** (e.g. monthly rent) that auto-post
- **Cloud sync** — connect a small backend (Supabase / Firebase) for multi-device sync
- **Receipt photo attachments** stored as base64 in IndexedDB
- **Swipe-to-delete** gesture on mobile using `framer-motion`'s drag handlers
- **Accessibility pass** — keyboard navigation for the category grid, focus traps in the modal, ARIA live regions for total updates

---

Built with care. Numbers in the seed data are fictional.
