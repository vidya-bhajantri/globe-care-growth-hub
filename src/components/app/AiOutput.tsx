import ReactMarkdown from "react-markdown";
import { Copy, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function AiOutput({ text, loading, error, placeholder = "AI output will appear here." }: { text?: string | undefined; loading?: boolean; error?: string | undefined; placeholder?: string }) {
  if (loading)
    return (
      <div className="flex items-center gap-2 rounded-xl border bg-muted/40 p-6 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin text-primary" /> Generating draft…
      </div>
    );
  if (error) return <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">{error}</div>;
  if (!text)
    return (
      <div className="flex items-center gap-2 rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
        <Sparkles className="size-4" /> {placeholder}
      </div>
    );
  return (
    <div className="animate-fade-up rounded-xl border bg-card p-5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[11px] font-semibold text-foreground">AI DRAFT · review before sending</span>
        <Button size="sm" variant="ghost" onClick={() => { void navigator.clipboard.writeText(text); toast.success("Copied to clipboard"); }}>
          <Copy className="size-4" /> Copy
        </Button>
      </div>
      <div className="prose-ai text-sm"><ReactMarkdown>{text}</ReactMarkdown></div>
    </div>
  );
}
