import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Bot, Building2, Megaphone, Plane, Radar, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/app/Logo";
import { DemoNotice } from "@/components/app/DemoNotice";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MediGlobe AI — Growth platform for medical tourism agencies" },
      { name: "description", content: "Manage international patient enquiries, automate follow-ups, generate marketing and track performance with AI." },
      { property: "og:title", content: "MediGlobe AI — Growth platform for medical tourism agencies" },
      { property: "og:description", content: "AI-powered lead management, marketing automation and analytics for medical tourism agencies." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const features = [
  { icon: Users, title: "Smart Lead Management", text: "Capture every international enquiry, track New → Contacted → Converted, search and filter instantly." },
  { icon: Bot, title: "AI Enquiry Assistant", text: "Summaries, personalised follow-ups, next steps and multilingual drafts — always human-reviewed." },
  { icon: Building2, title: "Quotation Comparison", text: "Compare partner hospital quotations side by side: costs, inclusions and validity." },
  { icon: Plane, title: "Travel Coordination", text: "Visa document checklists, accommodation, airport pickup and travel status in one board." },
  { icon: Megaphone, title: "AI Marketing Studio", text: "Captions, emails, campaign ideas and 4-week calendars tailored to platform, audience and tone." },
  { icon: Radar, title: "Agency Intelligence", text: "Spots missed follow-ups, stale leads and incomplete records, then suggests growth moves." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <section className="bg-hero text-navy-foreground">
        <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Logo light />
          <nav className="flex items-center gap-2">
            <Link to="/enquire" className="hidden rounded-md px-3 py-2 text-sm font-medium text-navy-foreground/80 hover:text-navy-foreground sm:inline">Patient enquiry</Link>
            <Button asChild size="sm"><Link to="/auth">Agency login</Link></Button>
          </nav>
        </header>
        <div className="mx-auto max-w-6xl px-6 pb-24 pt-14 md:pt-20">
          <span className="inline-flex rounded-full border border-navy-foreground/20 bg-navy-foreground/5 px-3 py-1 text-xs font-medium">AI-Powered Business Growth & Marketing Automation</span>
          <h1 className="mt-5 max-w-3xl font-display text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
            Turn international patient enquiries into <span className="text-sidebar-primary">booked journeys.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base text-navy-foreground/75 md:text-lg">
            Medical tourism agencies lose leads to slow follow-ups, scattered quotations and manual marketing. MediGlobe AI centralises enquiries, automates communication drafts and shows exactly where growth is coming from.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/auth">Open agency dashboard <ArrowRight className="size-4" /></Link></Button>
            <Button asChild size="lg" variant="outline" className="border-navy-foreground/30 bg-transparent text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground"><Link to="/enquire">Submit a demo enquiry</Link></Button>
          </div>
          <div className="mt-14 grid max-w-3xl grid-cols-3 gap-6 text-sm">
            {[["6", "integrated modules"], ["< 10s", "AI follow-up drafts"], ["100%", "human-reviewed AI"]].map(([v, l]) => (
              <div key={l}><div className="font-display text-3xl font-bold">{v}</div><div className="text-navy-foreground/65">{l}</div></div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="font-display text-3xl font-bold tracking-tight">Everything an agency needs to grow</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">Not a hospital directory — an operating system for the agency's business.</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border bg-card p-6 shadow-card transition-transform hover:-translate-y-1">
              <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground"><f.icon className="size-5" /></span>
              <h3 className="mt-4 font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="grid gap-6 rounded-3xl border bg-card p-8 shadow-card md:grid-cols-2">
          <div>
            <BarChart3 className="size-6 text-primary" />
            <h3 className="mt-3 font-display text-xl font-bold">Responsible AI by design</h3>
            <p className="mt-2 text-sm text-muted-foreground">The AI never diagnoses, recommends treatment, or scores leads on medical urgency. It only helps with communication, coordination and marketing — and every output is a draft for staff review.</p>
          </div>
          <DemoNotice className="self-center" />
        </div>
      </section>
      <footer className="border-t py-8 text-center text-xs text-muted-foreground">© 2026 MediGlobe AI · Hackathon prototype · Fictional demonstration data</footer>
    </div>
  );
}
