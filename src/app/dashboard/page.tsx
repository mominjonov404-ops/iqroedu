import Link from "next/link";
import { BookOpen, Bot, ChartNoAxesCombined, FileCheck2, GraduationCap, Sparkles } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { EmptyState, SetupNotice } from "@/components/system-status";
import { isSupabaseConfigured } from "@/lib/supabase/browser";

export const metadata = { title: "Shaxsiy kabinet" };
const quick = [{ href: "/courses", title: "Kurslarni ko‘rish", Icon: BookOpen }, { href: "/tests", title: "Test ishlash", Icon: FileCheck2 }, { href: "/ai-tutor", title: "AI ustozdan so‘rash", Icon: Bot }];

export default function DashboardPage() {
  const connected = isSupabaseConfigured();
  return <AppShell><div className="page-head"><div><div className="eyebrow">SHAXSIY KABINET</div><h1 style={{marginTop:9}}>Xush kelibsiz</h1><p>O‘qish rejangiz va natijalaringiz shu yerda jamlanadi.</p></div><Link href="/courses" className="btn btn-primary"><Sparkles size={17}/>O‘rganishni boshlash</Link></div>
    {!connected && <SetupNotice/>}
    <div className="grid-4" style={{marginTop:18}}>{[{title:"Ishlangan testlar",Icon:FileCheck2},{title:"To‘g‘ri javoblar",Icon:ChartNoAxesCombined},{title:"Faol kurslar",Icon:BookOpen},{title:"Essay urinishlari",Icon:GraduationCap}].map(({title,Icon})=><article className="stat-card" key={title}><div className="stat-top"><span>{title}</span><span className="stat-icon"><Icon size={18}/></span></div><div className="stat-value">{connected ? "—" : "—"}</div><div className="stat-note">{connected ? "Hozircha natija yo‘q" : "Ma’lumotlar ulanishni kutmoqda"}</div></article>)}</div>
    <section className="panel" style={{marginTop:18}}><div className="panel-title"><div><h3>Tezkor amallar</h3><p className="muted" style={{fontSize:".86rem",marginTop:4}}>Keyingi o‘quv qadamingizni tanlang.</p></div></div><div className="action-grid">{quick.map(({href,title,Icon})=><Link className="action-tile" href={href} key={href}><Icon size={20}/>{title}</Link>)}</div></section>
    <div className="grid-2" style={{marginTop:18}}><section className="panel"><div className="panel-title"><div><h3>Mening kurslarim</h3><p className="muted" style={{fontSize:".86rem",marginTop:4}}>Siz o‘qiyotgan materiallar</p></div><Link href="/courses" className="btn btn-outline btn-sm">Barchasi</Link></div><EmptyState title="Kurs ma’lumotlari mavjud emas">Kurs katalogi Supabase’ga ulangach va materiallar kiritilgach ko‘rinadi.</EmptyState></section>
      <section className="panel"><div className="panel-title"><div><h3>So‘nggi faollik</h3><p className="muted" style={{fontSize:".86rem",marginTop:4}}>Test va darslar tarixi</p></div></div><EmptyState title="Hozircha faollik yo‘q">Test yoki dars boshlaganingizda yozuvlar shu yerda ko‘rinadi.</EmptyState></section></div>
  </AppShell>;
}
