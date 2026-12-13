import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { Save, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/app/PageHeader";
import { AiOutput } from "@/components/app/AiOutput";
import { aiMarketing } from "@/lib/ai.functions";
import { saveCampaign } from "@/lib/data.functions";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/_authenticated/marketing")({
  head: () => pageMeta("AI Marketing Studio", "Generate captions, emails, campaigns and calendars."),
  component: Marketing,
});

const TYPES = ["Social media captions", "Promotional content", "Campaign ideas", "Email marketing draft", "Follow-up campaign messages", "Marketing calendar"] as const;
type ContentType = (typeof TYPES)[number];
const PLATFORMS = ["Instagram", "Facebook", "LinkedIn", "Google Ads", "Email", "WhatsApp", "TikTok"];
const OBJECTIVES = ["Awareness", "Lead generation", "Website traffic", "Re-engagement", "Trust building"];
const TONES = ["Professional", "Warm & caring", "Reassuring", "Friendly", "Premium"];
const sel = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

function Marketing() {
  const [type, setType] = useState<ContentType>("Social media captions");
  const [form, setForm] = useState({ platform: "Instagram", objective: "Lead generation", tone: "Warm & caring" });
  const gen = useMutation({ mutationFn: useServerFn(aiMarketing) });
  const qc = useQueryClient();
  const save = useMutation({ mutationFn: useServerFn(saveCampaign), onSuccess: () => { toast.success("Saved to campaigns"); void qc.invalidateQueries({ queryKey: ["campaigns"] }); } });
  const text = gen.data && "text" in gen.data ? gen.data.text : undefined;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const audience = String(f.get("audience") ?? "").trim();
    if (audience.length < 2) { toast.error("Describe your target audience"); return; }
    gen.mutate({ data: { type, ...form, audience, details: String(f.get("details") ?? "").trim() } });
  }

  return (
    <div className="animate-fade-up">
      <PageHeader title="AI Marketing Studio" description="Generate on-brand marketing drafts. Avoid medical claims; review everything before publishing." />
      <div className="mb-5 flex flex-wrap gap-2">
        {TYPES.map((t) => <button key={t} onClick={() => setType(t)} className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${t === type ? "bg-navy text-navy-foreground" : "border bg-card hover:bg-muted"}`}>{t}</button>)}
      </div>
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-card p-5 shadow-card">
          {([["platform", "Platform", PLATFORMS], ["objective", "Campaign objective", OBJECTIVES], ["tone", "Content tone", TONES]] as const).map(([k, l, opts]) => (
            <div key={k} className="space-y-1.5"><Label htmlFor={k}>{l}</Label>
              <select id={k} className={sel} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}>{opts.map((o) => <option key={o}>{o}</option>)}</select>
            </div>
          ))}
          <div className="space-y-1.5"><Label htmlFor="audience">Target audience</Label><Input id="audience" name="audience" defaultValue="Families in the Gulf region exploring dental care abroad" maxLength={200} /></div>
          <div className="space-y-1.5"><Label htmlFor="details">Extra details (optional)</Label><Textarea id="details" name="details" rows={3} maxLength={1000} placeholder="Seasonal offer, partner city, unique services…" /></div>
          <Button type="submit" className="w-full" disabled={gen.isPending}><Wand2 className="size-4" />Generate {type.toLowerCase()}</Button>
        </form>
        <div className="space-y-3">
          <AiOutput loading={gen.isPending} text={text} error={gen.data && "error" in gen.data ? gen.data.error : gen.isError ? "Request failed. Please try again." : undefined} placeholder="Your marketing draft will appear here." />
          {text && <Button variant="outline" disabled={save.isPending || save.isSuccess} onClick={() => save.mutate({ data: { name: `${type} · ${form.platform}`, platform: form.platform, objective: form.objective, content: text } })}><Save className="size-4" />{save.isSuccess ? "Saved" : "Save as campaign"}</Button>}
        </div>
      </div>
    </div>
  );
}
