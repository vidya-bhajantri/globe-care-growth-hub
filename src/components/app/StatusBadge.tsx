const styles: Record<string, string> = {
  New: "bg-primary/15 text-accent-foreground",
  Contacted: "bg-warning/20 text-foreground",
  Converted: "bg-success/15 text-success",
};
export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status] ?? "bg-muted text-muted-foreground"}`}>{status}</span>;
}
