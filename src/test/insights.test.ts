import { describe, it, expect } from "vitest";
import { computeStats, agencyIntelligence, type LeadLike } from "@/lib/insights";

const now = new Date("2026-12-13T12:00:00Z");
const ago = (d: number) => new Date(now.getTime() - d * 86_400_000).toISOString();
const base: LeadLike = { id: "1", name: "A", email: "a@x.com", phone: "1", country: "X", category: "Dental Care", message: "hi", status: "New", source: "Website", created_at: ago(1), last_contacted_at: null };

describe("insights", () => {
  it("computes conversion rate from converted / total", () => {
    const s = computeStats([{ ...base, status: "Converted" }, base, { ...base, status: "Contacted", last_contacted_at: ago(1) }, base], now);
    expect(s.total).toBe(4);
    expect(s.conversionRate).toBe(25);
  });
  it("flags contacted leads not contacted for more than 7 days as stale", () => {
    const i = agencyIntelligence([{ ...base, status: "Contacted", last_contacted_at: ago(8) }, { ...base, id: "2", status: "Contacted", last_contacted_at: ago(3) }], now);
    expect(i.stale.map((l) => l.id)).toEqual(["1"]);
  });
  it("flags new leads with no follow-up after 2 days", () => {
    const i = agencyIntelligence([{ ...base, created_at: ago(3) }, { ...base, id: "2", created_at: ago(0) }], now);
    expect(i.noFollowUp.map((l) => l.id)).toEqual(["1"]);
  });
  it("flags missing phone or message as incomplete", () => {
    const i = agencyIntelligence([{ ...base, phone: null, message: null }], now);
    expect(i.incomplete[0]?.missing).toEqual(["phone", "enquiry details"]);
  });
});
