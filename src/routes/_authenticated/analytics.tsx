import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PageHeader, StatCard } from "@/components/app/PageHeader";
import { BarChart, DonutChart, TrendChart } from "@/components/app/Charts";
import { campaignsQuery, enquiriesQuery } from "@/lib/queries";
import { computeStats } from "@/lib/insights";
import { pageMeta } from "@/lib/meta";
import { Clock, MousePointerClick, Percent, Target } from "lucide-react";

export const Route = createFileRoute("/_authenticated/analytics")({
  head: () => pageMeta("Business Analytics", "Enquiry trends, conversion and campaign performance."),
  component: Analytics,
});

function Card({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border bg-card p-5 shadow-card ${className}`}><h2 className="font-semibold">{title}</h2><div className="mt-4 h-64">{children}</div></div>;
}

function Analytics() {
  const { data } = useSuspenseQuery(enquiriesQuery);
  const { data: camps } = useSuspenseQuery(campaignsQuery);
  const s = computeStats(data, new Date());
  const reach = camps.reduce((a, c) => a + c.reach, 0);
  const clicks = camps.reduce((a, c) => a + c.clicks, 0);
  const tracked = camps.filter((c) => c.reach > 0);
  return (
    <div className="animate-fade-up">
      <PageHeader title="Business analytics" description="Calculated live from stored demonstration data." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Conversion rate" value={`${s.conversionRate}%`} hint={`${s.converted} of ${s.total} enquiries`} icon={<Percent className="size-4" />} />
        <StatCard label="Pending follow-ups" value={s.pendingFollowUps} icon={<Clock className="size-4" />} />
        <StatCard label="Campaign reach" value={reach.toLocaleString()} icon={<Target className="size-4" />} />
        <StatCard label="Avg. click-through" value={`${reach ? ((clicks / reach) * 100).toFixed(1) : 0}%`} icon={<MousePointerClick className="size-4" />} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Monthly enquiries vs conversions"><TrendChart labels={s.monthly.map((m) => m.label)} a={s.monthly.map((m) => m.count)} b={s.monthly.map((m) => m.converted)} /></Card>
        <Card title="Lead status breakdown"><DonutChart labels={["New", "Contacted", "Converted"]} data={[s.new, s.contacted, s.converted]} /></Card>
        <Card title="Enquiries by category"><BarChart labels={s.byCategory.map((x) => x.name)} datasets={[{ label: "Enquiries", data: s.byCategory.map((x) => x.value) }]} /></Card>
        <Card title="Lead sources"><DonutChart labels={s.bySource.map((x) => x.name)} data={s.bySource.map((x) => x.value)} /></Card>
        <Card title="Marketing campaign performance" className="lg:col-span-2"><BarChart labels={tracked.map((c) => c.name)} datasets={[{ label: "Clicks", data: tracked.map((c) => c.clicks) }, { label: "Enquiries generated", data: tracked.map((c) => c.enquiries_generated * 20) }]} /></Card>
        <Card title="Top source countries" className="lg:col-span-2"><BarChart horizontal labels={s.byCountry.map((x) => x.name)} datasets={[{ label: "Enquiries", data: s.byCountry.map((x) => x.value) }]} /></Card>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Campaign chart: enquiries generated are scaled ×20 for visibility. Campaign metrics are fictional demo values; AI-generated campaigns saved from the studio start at zero.</p>
    </div>
  );
}
