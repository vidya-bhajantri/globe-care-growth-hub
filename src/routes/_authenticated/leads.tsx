import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { Search, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/app/PageHeader";
import { StatusBadge } from "@/components/app/StatusBadge";
import { enquiriesQuery } from "@/lib/queries";
import { updateEnquiry } from "@/lib/data.functions";
import { CATEGORIES, STATUSES, type LeadStatus } from "@/lib/schemas";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/_authenticated/leads")({
  validateSearch: z.object({ q: z.string().optional(), status: z.string().optional(), category: z.string().optional() }),
  head: () => pageMeta("Leads", "Search, filter and update patient enquiries."),
  component: Leads,
});

const sel = "h-10 rounded-md border border-input bg-background px-3 text-sm";

function Leads() {
  const { data } = useSuspenseQuery(enquiriesQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const qc = useQueryClient();
  const update = useServerFn(updateEnquiry);
  const m = useMutation({
    mutationFn: update,
    onSuccess: () => { toast.success("Lead updated"); void qc.invalidateQueries({ queryKey: ["enquiries"] }); },
    onError: () => toast.error("Could not update lead"),
  });
  const q = (search.q ?? "").toLowerCase();
  const rows = data.filter((l) =>
    (!q || `${l.name} ${l.email} ${l.country}`.toLowerCase().includes(q)) &&
    (!search.status || l.status === search.status) &&
    (!search.category || l.category === search.category));

  return (
    <div className="animate-fade-up">
      <PageHeader title="Lead management" description={`${rows.length} of ${data.length} enquiries`} />
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search name, email, country…" value={search.q ?? ""} onChange={(e) => navigate({ to: ".", search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })} />
        </div>
        <select aria-label="Filter by status" className={sel} value={search.status ?? ""} onChange={(e) => navigate({ to: ".", search: (p) => ({ ...p, status: e.target.value || undefined }) })}>
          <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Filter by category" className={sel} value={search.category ?? ""} onChange={(e) => navigate({ to: ".", search: (p) => ({ ...p, category: e.target.value || undefined }) })}>
          <option value="">All categories</option>{CATEGORIES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="overflow-x-auto rounded-2xl border bg-card shadow-card">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr><th className="px-4 py-3">Patient</th><th className="px-4 py-3">Country</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Contact</th><th className="px-4 py-3">Received</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Update</th><th className="px-4 py-3" /></tr>
          </thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.id} className="border-t transition-colors hover:bg-muted/30">
                <td className="px-4 py-3"><div className="font-medium">{l.name}</div><div className="text-xs text-muted-foreground">{l.email}</div></td>
                <td className="px-4 py-3">{l.country}</td>
                <td className="px-4 py-3">{l.category}</td>
                <td className="px-4 py-3">{l.contact_method}</td>
                <td className="px-4 py-3 text-muted-foreground">{new Date(l.created_at).toLocaleDateString()}</td>
                <td className="px-4 py-3"><StatusBadge status={l.status} /></td>
                <td className="px-4 py-3">
                  <select aria-label={`Status for ${l.name}`} className="h-8 rounded-md border border-input bg-background px-2 text-xs" value={l.status} disabled={m.isPending}
                    onChange={(e) => m.mutate({ data: { id: l.id, status: e.target.value as LeadStatus } })}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3"><Link to="/assistant" search={{ lead: l.id }} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"><Sparkles className="size-3" />AI</Link></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">No enquiries match these filters.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
