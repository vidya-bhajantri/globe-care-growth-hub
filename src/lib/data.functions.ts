import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { enquirySchema, STATUSES } from "./schemas";

export const createEnquiry = createServerFn({ method: "POST" })
  .inputValidator((d) => enquirySchema.parse(d))
  .handler(async ({ data }) => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const sb = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const h = new Headers(init?.headers);
          if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
          h.set("apikey", key);
          return fetch(input, { ...init, headers: h });
        },
      },
    });
    const { error } = await sb.from("enquiries").insert({
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      country: data.country,
      category: data.category,
      contact_method: data.contact_method,
      preferred_language: data.preferred_language || "English",
      message: data.message || null,
      status: "New",
      source: "Website",
    });
    if (error) {
      console.error(error);
      return { ok: false as const, error: "We couldn't save your enquiry. Please try again." };
    }
    return { ok: true as const };
  });

export const listEnquiries = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("enquiries").select("*").order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  });

export const updateEnquiry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ id: z.string().uuid(), status: z.enum(STATUSES).optional(), notes: z.string().max(2000).optional(), markContacted: z.boolean().optional() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const patch: Database["public"]["Tables"]["enquiries"]["Update"] = { updated_at: new Date().toISOString() };
    if (data.status) patch.status = data.status;
    if (data.notes !== undefined) patch.notes = data.notes;
    if (data.markContacted || data.status === "Contacted") patch.last_contacted_at = new Date().toISOString();
    const { error } = await context.supabase.from("enquiries").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listQuotations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("quotations").select("*").order("category").order("estimated_cost_usd");
    if (error) throw new Error(error.message);
    return data;
  });

export const addQuotation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      hospital_name: z.string().trim().min(2).max(120),
      city: z.string().trim().min(1).max(60),
      country: z.string().trim().min(1).max(60),
      category: z.string().trim().min(1).max(60),
      estimated_cost_usd: z.number().int().min(0).max(10_000_000),
      included_services: z.array(z.string().trim().min(1).max(60)).max(20),
      stay_days: z.number().int().min(0).max(365),
      valid_until: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("quotations").insert({ ...data, accreditation: "Not verified", notes: "Agency-entered quotation" });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteQuotation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("quotations").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listTravel = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("travel_cases").select("*").order("arrival_date");
    if (error) throw new Error(error.message);
    return data.map((r) => ({ ...r, visa_checklist: r.visa_checklist as Record<string, boolean> }));
  });

export const updateTravel = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      id: z.string().uuid(),
      consultation_status: z.string().max(40).optional(),
      accommodation: z.string().max(40).optional(),
      airport_pickup: z.string().max(40).optional(),
      travel_status: z.string().max(40).optional(),
      visa_checklist: z.record(z.string(), z.boolean()).optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { id, ...rest } = data;
    const patch = Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined)) as Database["public"]["Tables"]["travel_cases"]["Update"];
    const { error } = await context.supabase.from("travel_cases").update(patch).eq("id", id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const addTravel = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ patient_name: z.string().trim().min(2).max(100), destination: z.string().trim().min(2).max(100), arrival_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("travel_cases").insert({ patient_name: data.patient_name, destination: data.destination, arrival_date: data.arrival_date ?? null });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listCampaigns = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("campaigns").select("*").order("created_at");
    if (error) throw new Error(error.message);
    return data;
  });

export const saveCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ name: z.string().trim().min(2).max(120), platform: z.string().max(40), objective: z.string().max(60), content: z.string().max(20000) }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("campaigns").insert(data);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
