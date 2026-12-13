import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Check, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/app/PageHeader";
import { BarChart } from "@/components/app/Charts";
import { quotationsQuery } from "@/lib/queries";
import { addQuotation, deleteQuotation } from "@/lib/data.functions";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/_authenticated/quotations")({
  validateSearch: z.object({ category: z.string().optional() }),
  head: () => pageMeta("Quotations", "Compare sample hospital quotations."),
  component: Quotations,
});

function Quotations() {
  const { data } = useSuspenseQuery(quotationsQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const cats = [...new Set(data.map((q) => q.category))];
  const cat = search.category ?? cats[0] ?? "";
  const rows = data.filter((q) => q.category === cat);
  const today = new Date().toISOString().slice(0, 10);
  const services = [...new Set(rows.flatMap((r) => r.included_services))];
  const qc = useQueryClient();
  const del = useMutation({ mutationFn: useServerFn(deleteQuotation), onSuccess: () => { toast.success("Quotation removed"); void qc.invalidateQueries({ queryKey: ["quotations"] }); } });
  const [open, setOpen] = useState(false);

  return (
    <div className="animate-fade-up">
      <PageHeader title="Hospital quotation comparison" description="Fictional demonstration quotations — not verified prices." actions={<Button onClick={() => setOpen(!open)}><Plus className="size-4" />Add quotation</Button>} />
      <div className="mb-4 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-xs">⚠️ Sample data for demonstration only. Hospital names and costs are invented and must not be shared with patients as real offers.</div>
      {open && <AddForm category={cat} onDone={() => setOpen(false)} />}
      <div className="mb-5 flex flex-wrap gap-2">
        {cats.map((c) => (
          <button key={c} onClick={() => navigate({ to: ".", search: { category: c } })} className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${c === cat ? "bg-primary text-primary-foreground" : "border bg-card hover:bg-muted"}`}>{c}</button>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="overflow-x-auto rounded-2xl border bg-card shadow-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase text-muted-foreground">
              <tr><th className="px-4 py-3">Feature</th>{rows.map((r) => <th key={r.id} className="px-4 py-3 normal-case"><div className="font-semibold text-foreground">{r.hospital_name}</div><div className="font-normal">{r.city}, {r.country}</div></th>)}</tr>
            </thead>
            <tbody>
              <tr className="border-t"><td className="px-4 py-3 font-medium">Estimated cost</td>{rows.map((r) => {
                const min = Math.min(...rows.map((x) => x.estimated_cost_usd));
                return <td key={r.id} className="px-4 py-3"><span className="font-display text-lg font-bold">${r.estimated_cost_usd.toLocaleString()}</span>{r.estimated_cost_usd === min && rows.length > 1 && <span className="ml-2 rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-bold text-success">LOWEST</span>}</td>;
              })}</tr>
              <tr className="border-t"><td className="px-4 py-3 font-medium">Stay (days)</td>{rows.map((r) => <td key={r.id} className="px-4 py-3">{r.stay_days}</td>)}</tr>
              {services.map((s) => (
                <tr key={s} className="border-t"><td className="px-4 py-3 text-muted-foreground">{s}</td>{rows.map((r) => <td key={r.id} className="px-4 py-3">{r.included_services.includes(s) ? <Check className="size-4 text-success" /> : <span className="text-muted-foreground">—</span>}</td>)}</tr>
              ))}
              <tr className="border-t"><td className="px-4 py-3 font-medium">Valid until</td>{rows.map((r) => <td key={r.id} className="px-4 py-3">{r.valid_until < today ? <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">Expired {r.valid_until}</span> : <span className="text-sm">{r.valid_until}</span>}</td>)}</tr>
              <tr className="border-t"><td className="px-4 py-3 font-medium">Verification</td>{rows.map((r) => <td key={r.id} className="px-4 py-3 text-xs text-muted-foreground">Not verified · demo</td>)}</tr>
              <tr className="border-t"><td className="px-4 py-3" />{rows.map((r) => <td key={r.id} className="px-4 py-3"><Button size="sm" variant="ghost" onClick={() => del.mutate({ data: { id: r.id } })}><Trash2 className="size-4" />Remove</Button></td>)}</tr>
            </tbody>
          </table>
        </div>
        <div className="rounded-2xl border bg-card p-5 shadow-card">
          <h2 className="font-semibold">Cost comparison (USD)</h2>
          <div className="mt-4 h-72"><BarChart horizontal labels={rows.map((r) => r.hospital_name.replace("Demo ", ""))} datasets={[{ label: "Estimated cost", data: rows.map((r) => r.estimated_cost_usd) }]} /></div>
        </div>
      </div>
    </div>
  );
}

function AddForm({ category, onDone }: { category: string; onDone: () => void }) {
  const qc = useQueryClient();
  const m = useMutation({ mutationFn: useServerFn(addQuotation), onSuccess: () => { toast.success("Quotation added"); void qc.invalidateQueries({ queryKey: ["quotations"] }); onDone(); }, onError: () => toast.error("Please check the fields and try again") });
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const g = (k: string) => String(f.get(k) ?? "").trim();
    m.mutate({ data: {
      hospital_name: g("hospital_name"), city: g("city"), country: g("country"), category: g("category"),
      estimated_cost_usd: Number(g("cost")) || 0, stay_days: Number(g("stay")) || 0, valid_until: g("valid_until"),
      included_services: g("services").split(",").map((s) => s.trim()).filter(Boolean),
    } });
  }
  return (
    <form onSubmit={submit} className="mb-6 grid gap-3 rounded-2xl border bg-card p-5 shadow-card sm:grid-cols-2 lg:grid-cols-4">
      <Input name="hospital_name" placeholder="Hospital name" required maxLength={120} />
      <Input name="city" placeholder="City" required maxLength={60} />
      <Input name="country" placeholder="Country" required maxLength={60} />
      <Input name="category" placeholder="Category" defaultValue={category} required maxLength={60} />
      <Input name="cost" type="number" min={0} placeholder="Estimated cost USD" required />
      <Input name="stay" type="number" min={0} placeholder="Stay days" required />
      <Input name="valid_until" type="date" required aria-label="Valid until" />
      <Input name="services" placeholder="Services (comma separated)" />
      <div className="sm:col-span-2 lg:col-span-4"><Button type="submit" disabled={m.isPending}>Save quotation</Button></div>
    </form>
  );
}
