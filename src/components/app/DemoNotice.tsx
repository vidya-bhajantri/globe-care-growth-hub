import { Info } from "lucide-react";
export function DemoNotice({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-xs text-foreground ${className}`}>
      <Info className="mt-0.5 size-4 shrink-0 text-warning" />
      <span>
        <strong>Demo prototype.</strong> All patient, hospital and price data is fictional. Do not submit real medical records. AI outputs are drafts that need human review and never constitute medical, legal or visa advice.
      </span>
    </div>
  );
}
