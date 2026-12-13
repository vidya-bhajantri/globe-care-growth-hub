export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <img src="/favicon.svg" alt="" className="size-8" />
      <span className={`font-display text-lg font-extrabold tracking-tight ${light ? "text-navy-foreground" : "text-foreground"}`}>
        MediGlobe <span className="text-primary">AI</span>
      </span>
    </span>
  );
}
