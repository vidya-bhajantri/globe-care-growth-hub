import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Suspense } from "react";
import { BarChart3, Bot, Building2, LayoutDashboard, Loader2, LogOut, Megaphone, Plane, Settings, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/app/Logo";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    return { userEmail: data.user.email ?? "" };
  },
  component: AppLayout,
});

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/leads", label: "Leads", icon: Users },
  { to: "/assistant", label: "AI Assistant", icon: Bot },
  { to: "/quotations", label: "Quotations", icon: Building2 },
  { to: "/travel", label: "Travel", icon: Plane },
  { to: "/marketing", label: "Marketing Studio", icon: Megaphone },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

function AppLayout() {
  const { userEmail } = Route.useRouteContext();
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  const linkCls = "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground";
  const activeCls = "bg-sidebar-accent text-sidebar-accent-foreground shadow-[inset_3px_0_0_var(--sidebar-primary)]";
  return (
    <div className="min-h-screen bg-background md:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-sidebar p-4 md:flex">
        <Link to="/" className="px-2 py-2"><Logo light /></Link>
        <nav className="mt-6 flex flex-1 flex-col gap-1">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className={linkCls} activeProps={{ className: activeCls }}>
              <n.icon className="size-4" /> {n.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-sidebar-border pt-3">
          <p className="truncate px-3 text-xs text-sidebar-foreground/70">{userEmail}</p>
          <button onClick={signOut} className={`${linkCls} mt-1 w-full`}><LogOut className="size-4" /> Sign out</button>
        </div>
      </aside>
      <div className="sticky top-0 z-20 bg-sidebar md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Logo light />
          <button onClick={signOut} aria-label="Sign out" className="text-sidebar-foreground"><LogOut className="size-5" /></button>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="shrink-0 rounded-full px-3 py-1.5 text-xs font-medium text-sidebar-foreground" activeProps={{ className: "bg-sidebar-primary text-sidebar-primary-foreground" }}>{n.label}</Link>
          ))}
        </nav>
      </div>
      <main className="min-w-0 flex-1 p-4 md:p-8">
        <div className="mb-5 rounded-lg bg-warning/10 px-3 py-1.5 text-xs text-foreground">Demo mode · fictional data only · AI outputs are drafts requiring human review</div>
        <Suspense fallback={<div className="flex items-center gap-2 p-10 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Loading…</div>}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
