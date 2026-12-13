import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/app/Logo";
import { DemoNotice } from "@/components/app/DemoNotice";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Agency Login — MediGlobe AI" },
      { name: "description", content: "Sign in or create a demo agency account." },
      { property: "og:title", content: "Agency Login — MediGlobe AI" },
      { property: "og:description", content: "Sign in or create a demo agency account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const password = String(f.get("password") ?? "");
    if (!email.includes("@") || password.length < 8) { setError("Enter a valid email and a password of at least 8 characters."); return; }
    setLoading(true); setError("");
    const res = mode === "signin"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
    setLoading(false);
    if (res.error) { setError(res.error.message); return; }
    if (res.data.session) navigate({ to: "/dashboard" });
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-hero p-10 text-navy-foreground lg:flex">
        <Link to="/"><Logo light /></Link>
        <div>
          <h2 className="font-display text-3xl font-bold">Your agency's growth command centre.</h2>
          <p className="mt-3 text-navy-foreground/70">Leads, AI drafts, quotations, travel and analytics — in one secure workspace.</p>
        </div>
        <p className="text-xs text-navy-foreground/50">Hackathon prototype</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden"><Link to="/"><Logo /></Link></div>
          <h1 className="mt-6 font-display text-2xl font-bold">{mode === "signin" ? "Agency sign in" : "Create demo agency account"}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{mode === "signin" ? "Access the admin dashboard." : "Any email works — the account opens the demo workspace."}</p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" autoComplete="email" /></div>
            <div className="space-y-1.5"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} /></div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>{loading && <Loader2 className="size-4 animate-spin" />}{mode === "signin" ? "Sign in" : "Create account"}</Button>
          </form>
          <button className="mt-4 text-sm text-primary hover:underline" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(""); }}>
            {mode === "signin" ? "New here? Create a demo account" : "Already have an account? Sign in"}
          </button>
          <DemoNotice className="mt-8" />
        </div>
      </div>
    </div>
  );
}
