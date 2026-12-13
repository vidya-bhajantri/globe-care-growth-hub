# MediGlobe AI — AI-Powered Medical Tourism Business Growth Platform

> Hackathon prototype. All patient, hospital and price data is fictional. AI outputs are drafts that require human review. No diagnosis, treatment, visa or legal advice.

## Problem
Medical tourism agencies juggle international enquiries across WhatsApp, email and forms, lose leads to slow follow-ups, compare hospital quotations by hand, and run marketing without data.

## Solution (implemented)
| Module | Route | What works |
| --- | --- | --- |
| Landing | `/` | Product overview |
| Patient enquiry | `/enquire` | Validated form → stored in database |
| Agency login / demo access | `/auth` | Email + password sign-up / sign-in |
| Dashboard + Agency Intelligence | `/dashboard` | Live KPIs, trend chart, missed / stale / incomplete leads, AI growth suggestions |
| Lead management | `/leads` | Search, status & category filters (in URL), persistent status changes |
| AI Enquiry Assistant | `/assistant` | Summary, follow-up, next steps, multilingual drafts, platform chat |
| Quotation comparison | `/quotations` | Side-by-side table, lowest-cost flag, expiry flags, add/remove, cost chart |
| Travel coordination | `/travel` | Consultation, accommodation, airport pickup, travel status, visa checklist |
| AI Marketing Studio | `/marketing` | Captions, promos, ideas, emails, follow-ups, 4-week calendar; save as campaign |
| Business analytics | `/analytics` | Conversion, follow-ups, trends, categories, sources, countries, campaign performance |
| Settings | `/settings` | Account, AI safeguards, implemented vs planned |

## Architecture
<<<<<<< HEAD
The original brief asked for HTML + Express + JSON files + Gemini. This build uses the equivalent, production-ready stack Lovable runs:
=======
The original brief asked for HTML + Express + JSON files + Gemini. This build uses the equivalent, production-ready stack runs:
>>>>>>> origin/main
- **Frontend:** React 19 + TanStack Router, Tailwind CSS, Lucide icons, Chart.js (`react-chartjs-2`).
- **Backend:** TanStack Start server functions (`src/lib/*.functions.ts`) — the "API endpoints".
- **Database:** Lovable Cloud (Postgres) with row-level security: anyone can submit an enquiry; only signed-in agency staff can read or change data.
- **AI:** Lovable AI Gateway (`@lovable.dev/ai-gateway`), called only from the server; the key never reaches the browser.

## API (server functions)
| Function | Auth | Purpose |
| --- | --- | --- |
| `createEnquiry` | public | Create enquiry (zod-validated) |
| `listEnquiries` | staff | Fetch enquiries |
| `updateEnquiry` | staff | Update status / notes (sets last-contacted) |
| `listQuotations` / `addQuotation` / `deleteQuotation` | staff | Quotations |
| `listTravel` / `addTravel` / `updateTravel` | staff | Travel cases |
| `listCampaigns` / `saveCampaign` | staff | Campaigns |
| `aiForLead` | staff | `summary`, `followup`, `nextsteps`, `translate` |
| `aiChat` | staff | Platform Q&A chat |
| `aiMarketing` | staff | Marketing content generation |
| `aiGrowth` | staff | Growth suggestions from aggregate stats |

Dashboard and analytics statistics are computed by `src/lib/insights.ts` from stored data.

## Run & test
```bash
bun install
bun run dev        # http://localhost:8080
bunx vitest run    # business-logic tests (conversion rate, stale / missed / incomplete leads)
```
Demo flow: submit an enquiry at `/enquire` → create an account at `/auth` → see it on the dashboard → change its status on `/leads` → generate a follow-up on `/assistant`.

## Roadmap (planned, not implemented)
Team roles and multi-agency workspaces · WhatsApp / email sending · scheduled automated follow-ups · hospital partner portal · ad-platform metrics sync · CRM import/export.
