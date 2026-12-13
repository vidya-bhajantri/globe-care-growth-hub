import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler } from "chart.js";
import { Bar, Line, Doughnut } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler);

function cssVar(name: string) {
  if (typeof window === "undefined") return "#2bb5a8";
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#2bb5a8";
}
export const palette = () => ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5"].map(cssVar);
const opts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { boxWidth: 10, usePointStyle: true } } } } as const;

export function TrendChart({ labels, a, b }: { labels: string[]; a: number[]; b: number[] }) {
  const [c1, c2] = palette();
  return (
    <Line
      options={{ ...opts, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }}
      data={{ labels, datasets: [
        { label: "Enquiries", data: a, borderColor: c1, backgroundColor: `color-mix(in oklab, ${c1} 18%, transparent)`, fill: true, tension: 0.35 },
        { label: "Converted", data: b, borderColor: c2, backgroundColor: c2, tension: 0.35 },
      ] }}
    />
  );
}
export function BarChart({ labels, datasets, horizontal = false }: { labels: string[]; datasets: { label: string; data: number[] }[]; horizontal?: boolean }) {
  const p = palette();
  return (
    <Bar
      options={{ ...opts, indexAxis: horizontal ? "y" : "x", scales: { x: { beginAtZero: true }, y: { beginAtZero: true } } }}
      data={{ labels, datasets: datasets.map((d, i) => ({ ...d, backgroundColor: p[i % p.length], borderRadius: 6 })) }}
    />
  );
}
export function DonutChart({ labels, data }: { labels: string[]; data: number[] }) {
  return <Doughnut options={{ ...opts, cutout: "65%" }} data={{ labels, datasets: [{ data, backgroundColor: palette(), borderWidth: 0 }] }} />;
}
