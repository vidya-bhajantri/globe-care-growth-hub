import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Logo } from "@/components/app/Logo";
import { DemoNotice } from "@/components/app/DemoNotice";
import { createEnquiry } from "@/lib/data.functions";
import { CATEGORIES, CONTACT_METHODS, enquirySchema } from "@/lib/schemas";

export const Route = createFileRoute("/enquire")({
  head: () => ({
    meta: [
      { title: "Patient Enquiry — MediGlobe AI" },
      { name: "description", content: "Send an enquiry to our medical travel coordination team." },
      { property: "og:title", content: "Patient Enquiry — MediGlobe AI" },
      { property: "og:description", content: "Send an enquiry to our medical travel coordination team." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EnquirePage,
});

const sel = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

function EnquirePage() {
  const submit = useServerFn(createEnquiry);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const m = useMutation({ mutationFn: submit });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = enquirySchema.safeParse(raw);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const i of parsed.error.issues) errs[String(i.path[0])] = i.message;
      setErrors(errs);
      return;
    }
    setErrors({});
    m.mutate({ data: parsed.data }, { onSuccess: (r) => { if (r.ok) setDone(true); } });
  }

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
        <Link to="/"><Logo /></Link>
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">Back home</Link>
      </header>
      <main className="mx-auto max-w-3xl px-6 pb-16">
        <div className="rounded-3xl border bg-card p-6 shadow-card md:p-10">
          {done ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto size-12 text-success" />
              <h1 className="mt-4 font-display text-2xl font-bold">Enquiry received</h1>
              <p className="mt-2 text-muted-foreground">Thank you. A coordinator will contact you via your preferred method.</p>
              <Button className="mt-6" variant="outline" onClick={() => { setDone(false); m.reset(); }}>Submit another</Button>
            </div>
          ) : (
            <>
              <h1 className="font-display text-2xl font-bold md:text-3xl">Patient enquiry</h1>
              <p className="mt-1 text-sm text-muted-foreground">Tell us what you need help coordinating. Please don't include medical records.</p>
              <DemoNotice className="mt-4" />
              <form onSubmit={onSubmit} className="mt-6 grid gap-4 sm:grid-cols-2" noValidate>
                <Field label="Full name" name="name" error={errors["name"]}><Input id="name" name="name" maxLength={100} /></Field>
                <Field label="Email" name="email" error={errors["email"]}><Input id="email" name="email" type="email" maxLength={255} /></Field>
                <Field label="Phone (optional)" name="phone" error={errors["phone"]}><Input id="phone" name="phone" maxLength={30} /></Field>
                <Field label="Country" name="country" error={errors["country"]}><Input id="country" name="country" maxLength={60} /></Field>
                <Field label="Enquiry category" name="category" error={errors["category"]}>
                  <select id="category" name="category" className={sel} defaultValue="">
                    <option value="" disabled>Select…</option>
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Preferred contact method" name="contact_method" error={errors["contact_method"]}>
                  <select id="contact_method" name="contact_method" className={sel} defaultValue="Email">
                    {CONTACT_METHODS.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Preferred language (optional)" name="preferred_language" error={errors["preferred_language"]}><Input id="preferred_language" name="preferred_language" placeholder="e.g. Arabic" maxLength={40} /></Field>
                <div className="sm:col-span-2">
                  <Field label="How can we help? (optional)" name="message" error={errors["message"]}><Textarea id="message" name="message" rows={4} maxLength={2000} placeholder="e.g. I'd like help comparing hospitals and arranging travel." /></Field>
                </div>
                {m.data && !m.data.ok && <p className="text-sm text-destructive sm:col-span-2">{m.data.error}</p>}
                {m.isError && <p className="text-sm text-destructive sm:col-span-2">Something went wrong. Please try again.</p>}
                <div className="sm:col-span-2">
                  <Button type="submit" size="lg" disabled={m.isPending}>{m.isPending && <Loader2 className="size-4 animate-spin" />} Submit enquiry</Button>
                </div>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function Field({ label, name, error, children }: { label: string; name: string; error?: string | undefined; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
