import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import ReactMarkdown from "react-markdown";
import { Languages, ListChecks, Loader2, MailPlus, Send, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/app/PageHeader";
import { AiOutput } from "@/components/app/AiOutput";
import { StatusBadge } from "@/components/app/StatusBadge";
import { enquiriesQuery } from "@/lib/queries";
import { aiChat, aiForLead } from "@/lib/ai.functions";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/_authenticated/assistant")({
  validateSearch: z.object({ lead: z.string().optional() }),
  head: () => pageMeta("AI Enquiry Assistant", "AI summaries, follow-ups and multilingual drafts."),
  component: Assistant,
});

const LANGS = ["English", "Arabic", "French", "Russian", "Spanish", "Portuguese", "Swahili", "Bengali", "Hindi", "Japanese"];

function Assistant() {
  const { data } = useSuspenseQuery(enquiriesQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const leadId = search.lead ?? data[0]?.id ?? "";
  const lead = data.find((l) => l.id === leadId);
  const [lang, setLang] = useState("Arabic");
  const run = useServerFn(aiForLead);
  const m = useMutation({ mutationFn: run });

  const actions = [
    { task: "summary", label: "Summarize", icon: FileText },
    { task: "followup", label: "Follow-up draft", icon: MailPlus },
    { task: "nextsteps", label: "Next steps", icon: ListChecks },
  ] as const;

  return (
    <div className="animate-fade-up">
      <PageHeader title="AI Enquiry Assistant" description="Administrative and communication support only — no diagnosis or treatment advice." />
      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <section className="rounded-2xl border bg-card p-5 shadow-card">
          <label htmlFor="lead" className="text-sm font-semibold">Select enquiry</label>
          <select id="lead" className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={leadId}
            onChange={(e) => { m.reset(); navigate({ to: ".", search: { lead: e.target.value } }); }}>
            {data.map((l) => <option key={l.id} value={l.id}>{l.name} · {l.country} · {l.category}</option>)}
          </select>
          {lead && (
            <div className="mt-4 rounded-xl bg-muted/40 p-4 text-sm">
              <div className="flex items-center justify-between gap-2"><span className="font-semibold">{lead.name}</span><StatusBadge status={lead.status} /></div>
              <p className="mt-1 text-xs text-muted-foreground">{lead.email} · prefers {lead.contact_method} · {lead.preferred_language}</p>
              <p className="mt-2">{lead.message ?? <em className="text-muted-foreground">No message provided</em>}</p>
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            {actions.map((a) => (
              <Button key={a.task} variant="secondary" disabled={!lead || m.isPending} onClick={() => m.mutate({ data: { id: leadId, task: a.task } })}><a.icon className="size-4" />{a.label}</Button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select aria-label="Draft language" className="h-9 rounded-md border border-input bg-background px-2 text-sm" value={lang} onChange={(e) => setLang(e.target.value)}>
              {LANGS.map((l) => <option key={l}>{l}</option>)}
            </select>
            <Button variant="secondary" disabled={!lead || m.isPending} onClick={() => m.mutate({ data: { id: leadId, task: "translate", language: lang } })}><Languages className="size-4" />Multilingual draft</Button>
          </div>
          <div className="mt-5">
            <AiOutput loading={m.isPending} text={m.data && "text" in m.data ? m.data.text : undefined} error={m.data && "error" in m.data ? m.data.error : m.isError ? "Request failed. Please try again." : undefined} placeholder="Choose an action to generate a draft." />
          </div>
        </section>
        <Chat />
      </div>
    </div>
  );
}

function Chat() {
  const chat = useServerFn(aiChat);
  const [msgs, setMsgs] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [input, setInput] = useState("");
  const m = useMutation({ mutationFn: chat });
  function send(e: FormEvent) {
    e.preventDefault();
    const t = input.trim().slice(0, 4000);
    if (!t || m.isPending) return;
    const next = [...msgs, { role: "user" as const, content: t }];
    setMsgs(next); setInput("");
    m.mutate({ data: { messages: next.slice(-20) } }, {
      onSuccess: (r) => setMsgs((p) => [...p, { role: "assistant", content: "text" in r ? r.text : `⚠️ ${r.error}` }]),
      onError: () => setMsgs((p) => [...p, { role: "assistant", content: "⚠️ Request failed. Please try again." }]),
    });
  }
  return (
    <section className="flex min-h-[520px] flex-col rounded-2xl border bg-card shadow-card">
      <div className="border-b p-4"><h2 className="font-semibold">Ask the assistant</h2><p className="text-xs text-muted-foreground">Questions about the platform, communication or admin workflows.</p></div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {msgs.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {["How does Agency Intelligence work?", "Write a polite reminder for a patient who hasn't sent their passport copy", "What should be on a visa document checklist?"].map((s) => (
              <button key={s} onClick={() => setInput(s)} className="rounded-full border px-3 py-1.5 text-left text-xs hover:bg-muted">{s}</button>
            ))}
          </div>
        )}
        {msgs.map((x, i) => (
          <div key={i} className={x.role === "user" ? "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2 text-sm text-primary-foreground" : "max-w-[90%] rounded-2xl rounded-bl-sm bg-muted px-4 py-2 text-sm"}>
            {x.role === "assistant" ? <div className="prose-ai"><ReactMarkdown>{x.content}</ReactMarkdown></div> : x.content}
          </div>
        ))}
        {m.isPending && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Thinking…</div>}
      </div>
      <form onSubmit={send} className="flex gap-2 border-t p-3">
        <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask a question…" maxLength={4000} />
        <Button type="submit" size="icon" aria-label="Send" disabled={m.isPending}><Send className="size-4" /></Button>
      </form>
    </section>
  );
}
