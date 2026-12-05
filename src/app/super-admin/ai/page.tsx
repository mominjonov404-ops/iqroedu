import { Bot, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { AIProviderManager } from "@/components/ai-provider-manager";
import { SetupNotice } from "@/components/system-status";
import { isCurrentUserSuperAdmin } from "@/lib/auth/admin";

export const metadata = { title: "AI boshqaruvi" };
type Provider = {
  id: string; name: string; provider: string; model: string; base_url: string | null;
  is_active: boolean; last_checked_at: string | null; last_status: string; last_error_code: string | null;
  assignments: { service_code: string; priority: number; is_allowed_fallback: boolean }[];
};

export default async function AIAdminPage() {
  const allowed = await isCurrentUserSuperAdmin();
  if (!allowed) return <AppShell admin><section className="setup-card"><div className="feature-icon"><ShieldCheck size={24}/></div><h2>Ruxsat cheklangan</h2><p className="muted" style={{ marginTop: 10 }}>AI konfiguratsiyasi faqat mominjonov404@gmail.com uchun. Avval shu email bilan Supabase Auth orqali kiring.</p></section></AppShell>;

  const hasServerConfig = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
  let connected = hasServerConfig;
  let providers: Provider[] = [];
  if (connected) {
    try {
      const { createSupabaseAdminClient } = await import("@/lib/supabase/admin");
      const supabase = createSupabaseAdminClient();
      const { data, error } = await supabase.from("iqro_ai_providers")
        .select("id,name,provider,model,base_url,is_active,last_checked_at,last_status,last_error_code,ai_service_assignments(service_code,priority,is_allowed_fallback)")
        .order("created_at", { ascending: false });
      if (error) connected = false;
      else providers = (data ?? []) as unknown as Provider[];
    } catch { connected = false; }
  }

  return <AppShell admin>
    <div className="page-head"><div><div className="eyebrow">PROVIDERLAR VA XIZMATLAR</div><h1 style={{ marginTop: 9 }}>AI boshqaruvi</h1><p>Provider kalitlari shifrlangan; ushbu ro‘yxatda hech qachon ochiq ko‘rsatilmaydi.</p></div><Link className="btn btn-primary" href="#providers"><Bot size={17}/>Providerlar</Link></div>
    {!connected && <SetupNotice title="Supabase server kalitlari ulanmagan" detail="AI provider ro‘yxati haqiqiy database’dan o‘qiladi. Server-side service key va migration qo‘llangach boshqaruv ochiladi."/>}
    <div className="panel" id="providers" style={{ marginTop: 18 }}><div className="panel-title"><div style={{ display: "flex", alignItems: "center", gap: 10 }}><span className="stat-icon"><Bot size={18}/></span><div><h3>Ulangan AI providerlar</h3><p className="muted" style={{ fontSize: ".82rem", marginTop: 3 }}>{providers.length} ta yozuv</p></div></div></div><AIProviderManager initialProviders={providers}/></div>
  </AppShell>;
}
