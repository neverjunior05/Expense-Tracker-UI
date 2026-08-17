import { Bar } from "react-chartjs-2";
import type { ChartOptions } from "chart.js";
import type { MonthPoint } from "../lib/aggregate";

interface Props {
  data: MonthPoint[];
}

/**
 * Grouped bar chart: income vs expense over the last 6 months.
 * Bars sit side-by-side and the y-axis starts at 0 with a generous
 * ceiling so the chart doesn't feel cramped.
 */
export function MonthlyTrend({ data }: Props) {
  const chartData = {
    labels: data.map((d) => d.label),
    datasets: [
      {
        label: "Income",
        data: data.map((d) => d.income),
        backgroundColor: "rgba(16, 185, 129, 0.85)",
        hoverBackgroundColor: "#10b981",
        borderRadius: 8,
        borderSkipped: false,
        barPercentage: 0.7,
        categoryPercentage: 0.7,
      },
      {
        label: "Expense",
        data: data.map((d) => d.expense),
        backgroundColor: "rgba(248, 113, 113, 0.85)",
        hoverBackgroundColor: "#f87171",
        borderRadius: 8,
        borderSkipped: false,
        barPercentage: 0.7,
        categoryPercentage: 0.7,
      },
    ],
  };

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        align: "end",
        labels: {
          boxWidth: 8,
          boxHeight: 8,
          usePointStyle: true,
          pointStyle: "circle",
          color: "#64748b",
          font: { family: "Inter", size: 11, weight: 500 },
        },
      },
      tooltip: {
        backgroundColor: "rgba(15, 23, 42, 0.92)",
        titleFont: { family: "Inter", weight: 600, size: 12 },
        bodyFont: { family: "Inter", size: 12 },
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: ₹${(ctx.parsed.y as number).toLocaleString("en-IN")}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: "#94a3b8", font: { family: "Inter", size: 11 } },
        border: { display: false },
      },
      y: {
        beginAtZero: true,
        grid: { color: "rgba(148, 163, 184, 0.18)" },
        ticks: {
          color: "#94a3b8",
          font: { family: "Inter", size: 11 },
          callback: (val) => {
            const n = Number(val);
            if (n >= 100000) return `${(n / 100000).toFixed(0)}L`;
            if (n >= 1000) return `${(n / 1000).toFixed(0)}k`;
            return n.toString();
          },
        },
        border: { display: false },
      },
    },
  };

  return <Bar data={chartData} options={options} />;
}
