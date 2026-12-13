// Pure business-intelligence logic. Never uses medical urgency or clinical data.
export interface LeadLike {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  country: string;
  category: string;
  message: string | null;
  status: string;
  source: string;
  created_at: string;
  last_contacted_at: string | null;
}

export const STALE_DAYS = 7;
export const NO_FOLLOWUP_DAYS = 2;
const DAY = 86_400_000;

export function daysSince(iso: string, now: Date): number {
  return Math.floor((now.getTime() - new Date(iso).getTime()) / DAY);
}

export function isNoFollowUp(l: LeadLike, now: Date): boolean {
  return l.status === "New" && !l.last_contacted_at && daysSince(l.created_at, now) >= NO_FOLLOWUP_DAYS;
}
export function isStale(l: LeadLike, now: Date): boolean {
  return l.status === "Contacted" && !!l.last_contacted_at && daysSince(l.last_contacted_at, now) > STALE_DAYS;
}
export function missingFields(l: LeadLike): string[] {
  const m: string[] = [];
  if (!l.phone) m.push("phone");
  if (!l.message) m.push("enquiry details");
  return m;
}

export function computeStats(leads: LeadLike[], now: Date) {
  const total = leads.length;
  const count = (s: string) => leads.filter((l) => l.status === s).length;
  const converted = count("Converted");
  const pendingFollowUps = leads.filter((l) => (l.status === "New" && !l.last_contacted_at) || isStale(l, now)).length;
  const months: { label: string; key: string; count: number; converted: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ label: d.toLocaleString("en", { month: "short" }), key: `${d.getFullYear()}-${d.getMonth()}`, count: 0, converted: 0 });
  }
  const group = (k: (l: LeadLike) => string) => {
    const r: Record<string, number> = {};
    for (const l of leads) r[k(l)] = (r[k(l)] ?? 0) + 1;
    return Object.entries(r).sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value }));
  };
  for (const l of leads) {
    const d = new Date(l.created_at);
    const m = months.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (m) {
      m.count++;
      if (l.status === "Converted") m.converted++;
    }
  }
  return {
    total,
    new: count("New"),
    contacted: count("Contacted"),
    converted,
    conversionRate: total ? Math.round((converted / total) * 1000) / 10 : 0,
    pendingFollowUps,
    monthly: months.map(({ label, count: c, converted: cv }) => ({ label, count: c, converted: cv })),
    byCategory: group((l) => l.category),
    bySource: group((l) => l.source),
    byCountry: group((l) => l.country).slice(0, 8),
  };
}

export function agencyIntelligence(leads: LeadLike[], now: Date) {
  return {
    noFollowUp: leads.filter((l) => isNoFollowUp(l, now)),
    stale: leads.filter((l) => isStale(l, now)),
    incomplete: leads.filter((l) => l.status !== "Converted" && missingFields(l).length > 0).map((l) => ({ ...l, missing: missingFields(l) })),
  };
}
