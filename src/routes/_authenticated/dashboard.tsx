import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, CheckCircle2, Clock, FileWarning, Inbox, Percent, PhoneCall, Sparkles, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, StatCard } from "@/components/app/PageHeader";
import { StatusBadge } from "@/components/app/StatusBadge";
import { AiOutput } from "@/components/app/AiOutput";
import { TrendChart } from "@/components/app/Charts";
import { enquiriesQuery } from "@/lib/queries";
import { agencyIntelligence, computeStats, daysSince } from "@/lib/insights";
import { aiGrowth } from "@/lib/ai.functions";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => pageMeta("Dashboard", "Agency overview and Agency Intelligence."),
  component: Dashboard,
});

function Dashboard() {
  const { data } = useSuspenseQuery(enquiriesQuery);
  const now = new Date();
  const s = computeStats(data, now);
  const intel = agencyIntelligence(data, now);
  const growth = useServerFn(aiGrowth);
  const g = useMutation({ mutationFn: () => growth() });

  return (
    <div className="animate-fade-up">
      <PageHeader title="Dashboard" description="Live overview of your agency's enquiry pipeline." actions={<Button asChild><Link to="/leads">Manage leads</Link></Button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total enquiries" value={s.total} icon={<Inbox className="size-4" />} />
        <StatCard label="New" value={s.new} icon={<UserPlus className="size-4" />} />
        <StatCard label="Contacted" value={s.contacted} icon={<PhoneCall className="size-4" />} />
        <StatCard label="Converted" value={s.converted} hint={`${s.conversionRate}% conversion rate`} icon={<CheckCircle2 className="size-4" />} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border bg-card p-5 shadow-card lg:col-span-2">
          <h2 className="font-semibold">Monthly enquiry trend</h2>
          <div className="mt-4 h-64"><TrendChart labels={s.monthly.map((m) => m.label)} a={s.monthly.map((m) => m.count)} b={s.monthly.map((m) => m.converted)} /></div>
        </div>
        <div className="grid gap-4">
          <StatCard label="Conversion rate" value={`${s.conversionRate}%`} icon={<Percent className="size-4" />} />
          <StatCard label="Pending follow-ups" value={s.pendingFollowUps} hint="New without contact or stale > 7 days" icon={<Clock className="size-4" />} />
        </div>
      </div>

      <section className="mt-8 rounded-2xl border bg-card p-5 shadow-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Sparkles className="size-5 text-primary" /> Agency Intelligence</h2>
            <p className="text-sm text-muted-foreground">Operational signals only — never medical urgency or clinical suitability.</p>
          </div>
          <Button onClick={() => g.mutate()} disabled={g.isPending}>Generate growth suggestions</Button>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          <IntelList title="No follow-up yet" icon={<AlertTriangle className="size-4 text-destructive" />} items={intel.noFollowUp.map((l) => ({ id: l.id, name: l.name, meta: `Received ${daysSince(l.created_at, now)}d ago`, status: l.status }))} />
          <IntelList title="Stale leads (> 7 days)" icon={<Clock className="size-4 text-warning" />} items={intel.stale.map((l) => ({ id: l.id, name: l.name, meta: `Last contact ${daysSince(l.last_contacted_at ?? l.created_at, now)}d ago`, status: l.status }))} />
          <IntelList title="Incomplete information" icon={<FileWarning className="size-4 text-primary" />} items={intel.incomplete.map((l) => ({ id: l.id, name: l.name, meta: `Missing ${l.missing.join(", ")}`, status: l.status }))} />
        </div>
        <div className="mt-5">
          <AiOutput loading={g.isPending} text={g.data && "text" in g.data ? g.data.text : undefined} error={g.data && "error" in g.data ? g.data.error : g.isError ? "Request failed." : undefined} placeholder="Click “Generate growth suggestions” for AI insights based on aggregate statistics." />
        </div>
      </section>
    </div>
  );
}

function IntelList({ title, icon, items }: { title: string; icon: React.ReactNode; items: { id: string; name: string; meta: string; status: string }[] }) {
  return (
    <div className="rounded-xl border bg-muted/30 p-4">
      <div className="flex items-center justify-between"><h3 className="flex items-center gap-2 text-sm font-semibold">{icon}{title}</h3><span className="text-xs font-bold">{items.length}</span></div>
      <ul className="mt-3 space-y-2">
        {items.length === 0 && <li className="text-xs text-muted-foreground">All clear 🎉</li>}
        {items.slice(0, 5).map((i) => (
          <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg bg-card px-3 py-2">
            <div className="min-w-0"><div className="truncate text-sm font-medium">{i.name}</div><div className="truncate text-xs text-muted-foreground">{i.meta}</div></div>
            <Link to="/assistant" search={{ lead: i.id }} className="text-xs font-semibold text-primary hover:underline">Draft</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
