import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { EmptyState, SetupNotice } from "@/components/system-status";
import { isSupabaseConfigured } from "@/lib/supabase/browser";

export function FeaturePage({ title, subtitle, eyebrow, Icon, children, action }: { title: string; subtitle: string; eyebrow: string; Icon: LucideIcon; children?: React.ReactNode; action?: { label: string; href: string } }) {
  const configured = isSupabaseConfigured();
  return <AppShell><div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1 style={{marginTop:9}}>{title}</h1><p>{subtitle}</p></div>{action && <Link className="btn btn-primary" href={action.href}>{action.label}</Link>}</div>
    {!configured && <SetupNotice/>}
    <section className="panel" style={{marginTop:18}}><div className="panel-title"><div style={{display:"flex",alignItems:"center",gap:12}}><span className="stat-icon"><Icon size={20}/></span><div><h3>{title}</h3><p className="muted" style={{fontSize:".85rem",marginTop:3}}>Xizmat holati</p></div></div><span className="badge">{configured ? "Sozlash kutilmoqda" : "Ulanmagan"}</span></div>{children ?? <EmptyState title="Hozircha material yo‘q">Ma’lumotlar Supabase katalogiga kiritilgach, shu yerda ko‘rinadi. Soxta dars yoki test ko‘rsatilmaydi.</EmptyState>}</section>
  </AppShell>;
}
