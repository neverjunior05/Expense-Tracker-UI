import { Doughnut } from "react-chartjs-2";
import type { ChartOptions } from "chart.js";
import type { CategorySlice } from "../lib/aggregate";
import { formatCurrency } from "../utils/cn";
import { useSettings } from "../lib/storage";

interface Props {
  data: CategorySlice[];
}

/**
 * Donut chart for category breakdown.
 * - Hover shows a single-slice tooltip with currency.
 * - Center label is rendered as a Chart.js plugin (text).
 */
export function CategoryDonut({ data }: Props) {
  const { settings } = useSettings();
  const total = data.reduce((s, d) => s + d.value, 0);

  const chartData = {
    labels: data.map((d) => d.label),
    datasets: [
      {
        data: data.map((d) => d.value),
        backgroundColor: data.map((d) => d.color),
        borderColor: "transparent",
        borderWidth: 0,
        hoverOffset: 8,
        spacing: 2,
      },
    ],
  };

  const options: ChartOptions<"doughnut"> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "68%",
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "rgba(15, 23, 42, 0.92)",
        titleFont: { family: "Inter", weight: 600, size: 12 },
        bodyFont: { family: "Inter", size: 12 },
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => {
            const v = ctx.parsed as number;
            const pct = total > 0 ? ((v / total) * 100).toFixed(1) : "0";
            return ` ${formatCurrency(v, settings.currency)} (${pct}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="relative h-full w-full">
      <Doughnut data={chartData} options={options} />
      {/* Center label overlay */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-[11px] uppercase tracking-wider text-[var(--color-text-subtle)]">Spent</p>
        <p className="font-display text-2xl font-bold text-[var(--color-text)] tabular-nums">
          {formatCurrency(total, settings.currency)}
        </p>
        <p className="text-xs text-[var(--color-text-muted)]">this period</p>
      </div>
    </div>
  );
}
