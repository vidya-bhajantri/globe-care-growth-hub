import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Circle, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/app/PageHeader";
import { DemoNotice } from "@/components/app/DemoNotice";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => pageMeta("Settings", "Account, AI safeguards and roadmap."),
  component: SettingsPage,
});

const implemented = ["Patient enquiry capture with validation", "Lead status pipeline with search & filters", "AI summaries, follow-ups, next steps & multilingual drafts", "AI platform chat assistant", "Quotation comparison (add / remove / expiry flags)", "Travel coordination with visa checklist", "AI Marketing Studio with saved campaigns", "Live analytics with interactive charts", "Agency Intelligence: missed, stale & incomplete leads + AI growth tips"];
const planned = ["Team roles & multi-agency workspaces", "WhatsApp / email sending integrations", "Automated follow-up scheduling", "Hospital partner portal for live quotations", "Campaign ad-platform metrics sync", "CRM import / export"];

function SettingsPage() {
  const { userEmail } = Route.useRouteContext();
  return (
    <div className="animate-fade-up max-w-4xl">
      <PageHeader title="Settings" description="Account, responsible AI safeguards and product roadmap." />
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5 shadow-card">
          <h2 className="font-semibold">Account</h2>
          <p className="mt-2 text-sm text-muted-foreground">Signed in as</p><p className="font-medium">{userEmail}</p>
        </div>
        <div className="rounded-2xl border bg-card p-5 shadow-card">
          <h2 className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-4 text-primary" />AI safeguards (always on)</h2>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            <li>• No diagnosis, treatment or surgery recommendations</li>
            <li>• No lead scoring on medical urgency</li>
            <li>• No visa or legal guarantees</li>
            <li>• AI keys stay on the server; outputs are drafts</li>
          </ul>
        </div>
        <div className="rounded-2xl border bg-card p-5 shadow-card">
          <h2 className="font-semibold">Implemented</h2>
          <ul className="mt-3 space-y-2 text-sm">{implemented.map((i) => <li key={i} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />{i}</li>)}</ul>
        </div>
        <div className="rounded-2xl border bg-card p-5 shadow-card">
          <h2 className="font-semibold">Planned</h2>
          <ul className="mt-3 space-y-2 text-sm">{planned.map((i) => <li key={i} className="flex gap-2"><Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />{i}</li>)}</ul>
        </div>
      </div>
      <DemoNotice className="mt-6" />
    </div>
  );
}
