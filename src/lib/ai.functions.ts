import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { runAI } from "./ai.server";
import { computeStats } from "./insights";

const leadText = (l: { name: string; country: string; category: string; contact_method: string; preferred_language: string | null; message: string | null; status: string }) =>
  `Name: ${l.name}\nCountry: ${l.country}\nEnquiry category: ${l.category}\nPreferred contact: ${l.contact_method}\nLanguage: ${l.preferred_language ?? "English"}\nStatus: ${l.status}\nMessage: ${l.message ?? "(none provided)"}`;

const TASKS = {
  summary: "Summarize this patient enquiry for agency staff in 3-5 bullet points covering what the person is asking for administratively (no clinical interpretation), and list any missing information the agency should collect.",
  followup: "Write a personalised, friendly follow-up message draft to this person via their preferred contact method. Offer to coordinate a consultation with a hospital and travel support. Do not give medical opinions.",
  nextsteps: "Suggest 4-6 concrete ADMINISTRATIVE next steps for the agency (e.g. request documents, share fictional quotation options, schedule a call, start visa checklist). No clinical steps.",
} as const;

export const aiForLead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), task: z.enum(["summary", "followup", "nextsteps", "translate"]), language: z.string().max(40).optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: lead, error } = await context.supabase.from("enquiries").select("*").eq("id", data.id).single();
    if (error) return { error: "Enquiry not found." };
    const task =
      data.task === "translate"
        ? `Write a short, warm follow-up message draft to this person, written entirely in ${data.language ?? lead.preferred_language ?? "English"}. After it, add an English translation under the heading "English reference".`
        : TASKS[data.task];
    return runAI(task, leadText(lead));
  });

export const aiChat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) })).min(1).max(30) }).parse(d))
  .handler(async ({ data }) => {
    const convo = data.messages.map((m) => `${m.role === "user" ? "Staff" : "Assistant"}: ${m.content}`).join("\n\n");
    return runAI(
      "Answer the staff member's latest question. You can explain how the MediGlobe AI platform works (lead management, AI assistant, quotation comparison, travel coordination, marketing studio, analytics, agency intelligence) and help with communication or admin tasks.",
      convo,
    );
  });

export const aiMarketing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      type: z.enum(["Social media captions", "Promotional content", "Campaign ideas", "Email marketing draft", "Follow-up campaign messages", "Marketing calendar"]),
      platform: z.string().max(40),
      audience: z.string().trim().min(2).max(200),
      objective: z.string().max(80),
      tone: z.string().max(40),
      details: z.string().max(1000).optional(),
    }).parse(d),
  )
  .handler(async ({ data }) =>
    runAI(
      `Create ${data.type} for a medical tourism agency's marketing. Do not make medical claims, guarantee outcomes, or quote real prices. Include a short compliance reminder at the end.${data.type === "Marketing calendar" ? " Present a 4-week calendar as a Markdown table." : ""}`,
      `Platform: ${data.platform}\nTarget audience: ${data.audience}\nObjective: ${data.objective}\nTone: ${data.tone}\nExtra details: ${data.details || "none"}`,
    ),
  );

export const aiGrowth = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("enquiries").select("*");
    if (error) return { error: "Could not load enquiries." };
    const s = computeStats(data, new Date());
    const { data: camps } = await context.supabase.from("campaigns").select("name,platform,reach,clicks,enquiries_generated");
    return runAI(
      "Based ONLY on these aggregate business statistics, give 5 specific business growth suggestions for the agency (marketing channels, follow-up process, markets to target, conversion improvements). Never reference individual patients or medical factors.",
      JSON.stringify({ ...s, campaigns: camps ?? [] }),
    );
  });
