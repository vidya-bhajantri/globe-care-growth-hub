import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { BedDouble, CalendarDays, Car, Plus, Stethoscope } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/app/PageHeader";
import { travelQuery } from "@/lib/queries";
import { addTravel, updateTravel } from "@/lib/data.functions";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/_authenticated/travel")({
  head: () => pageMeta("Travel Coordination", "Visa checklists, accommodation, pickup and travel status."),
  component: Travel,
});

const DOCS: Record<string, string> = { passport: "Valid passport", invitation_letter: "Hospital invitation letter", photos: "Passport photos", bank_statement: "Bank statement", travel_insurance: "Travel insurance" };
const OPTS = {
  consultation_status: ["Pending", "Scheduled", "Confirmed", "Completed"],
  accommodation: ["Not booked", "Shortlisted", "Booked", "Checked out"],
  airport_pickup: ["Not arranged", "Scheduled", "Completed"],
  travel_status: ["Planning", "Documents in progress", "Travelling", "In destination", "Returned home"],
} as const;
const ICONS = { consultation_status: Stethoscope, accommodation: BedDouble, airport_pickup: Car, travel_status: CalendarDays };
const LABELS = { consultation_status: "Consultation coordination", accommodation: "Accommodation", airport_pickup: "Airport pickup", travel_status: "Travel status" };

function Travel() {
  const { data } = useSuspenseQuery(travelQuery);
  const qc = useQueryClient();
  const m = useMutation({ mutationFn: useServerFn(updateTravel), onSuccess: () => void qc.invalidateQueries({ queryKey: ["travel"] }), onError: () => toast.error("Update failed") });
  const add = useMutation({ mutationFn: useServerFn(addTravel), onSuccess: () => { toast.success("Travel case added"); setOpen(false); void qc.invalidateQueries({ queryKey: ["travel"] }); } });
  const [open, setOpen] = useState(false);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const date = String(f.get("arrival_date") ?? "");
    add.mutate({ data: { patient_name: String(f.get("patient_name") ?? "").trim(), destination: String(f.get("destination") ?? "").trim(), ...(date ? { arrival_date: date } : {}) } });
  }
  return (
    <div className="animate-fade-up">
      <PageHeader title="Travel coordination" description="Logistics tracking only. Visa outcomes are decided by authorities — this is not legal or medical advice." actions={<Button onClick={() => setOpen(!open)}><Plus className="size-4" />New travel case</Button>} />
      {open && (
        <form onSubmit={submit} className="mb-6 grid gap-3 rounded-2xl border bg-card p-5 shadow-card sm:grid-cols-4">
          <Input name="patient_name" placeholder="Patient name" required maxLength={100} />
          <Input name="destination" placeholder="Destination city, country" required maxLength={100} />
          <Input name="arrival_date" type="date" aria-label="Arrival date" />
          <Button type="submit" disabled={add.isPending}>Add case</Button>
        </form>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        {data.map((c) => {
          const checklist = c.visa_checklist;
          const done = Object.values(checklist).filter(Boolean).length;
          const total = Object.keys(DOCS).length;
          return (
            <div key={c.id} className="rounded-2xl border bg-card p-5 shadow-card">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                <div className="min-w-0"><h3 className="truncate font-semibold">{c.patient_name}</h3><p className="text-xs text-muted-foreground">{c.destination}{c.arrival_date ? ` · arrives ${c.arrival_date}` : ""}</p></div>
                <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">{c.travel_status}</span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {(Object.keys(OPTS) as (keyof typeof OPTS)[]).map((k) => {
                  const Icon = ICONS[k];
                  return (
                    <label key={k} className="text-xs">
                      <span className="mb-1 flex items-center gap-1.5 font-medium text-muted-foreground"><Icon className="size-3.5" />{LABELS[k]}</span>
                      <select className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm" value={c[k]} onChange={(e) => m.mutate({ data: { id: c.id, [k]: e.target.value } })}>
                        {OPTS[k].map((o) => <option key={o}>{o}</option>)}
                      </select>
                    </label>
                  );
                })}
              </div>
              <div className="mt-4">
                <div className="mb-1.5 flex justify-between text-xs font-medium"><span>Visa document checklist</span><span>{done}/{total}</span></div>
                <Progress value={(done / total) * 100} />
                <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
                  {Object.entries(DOCS).map(([k, label]) => (
                    <label key={k} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" className="size-4 accent-primary" checked={!!checklist[k]} onChange={(e) => m.mutate({ data: { id: c.id, visa_checklist: { ...checklist, [k]: e.target.checked } } })} />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
