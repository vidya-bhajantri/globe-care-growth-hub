import { z } from "zod";

export const CATEGORIES = ["Orthopedics", "Cardiology", "Dental Care", "Fertility", "Oncology", "Neurology", "Cosmetic Surgery", "General Health Check", "Other"] as const;
export const CONTACT_METHODS = ["Email", "Phone", "WhatsApp"] as const;
export const STATUSES = ["New", "Contacted", "Converted"] as const;
export type LeadStatus = (typeof STATUSES)[number];

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  country: z.string().trim().min(2, "Enter your country").max(60),
  category: z.enum(CATEGORIES),
  contact_method: z.enum(CONTACT_METHODS),
  preferred_language: z.string().trim().max(40).optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;
