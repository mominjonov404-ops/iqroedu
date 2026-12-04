"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BookOpen, Bot, CreditCard, FileCheck2, GraduationCap, LayoutDashboard, Languages, LifeBuoy, LogIn, Menu, Moon, ShieldCheck, Sparkles, Sun, X } from "lucide-react";
import { useApp } from "./providers";

const mainLinks = [
  { href: "/dashboard", key: "dashboard" as const, icon: LayoutDashboard },
  { href: "/courses", key: "courses" as const, icon: BookOpen },
  { href: "/tests", key: "tests" as const, icon: FileCheck2 },
  { href: "/ai-tutor", key: "tutor" as const, icon: Bot },
  { href: "/essay", key: "essay" as const, icon: GraduationCap },
  { href: "/subscription", key: "subscription" as const, icon: CreditCard },
];

export function Brand({ compact = false }: { compact?: boolean }) {
  return <Link href="/" className="brand-lockup" aria-label="IQRO bosh sahifa">
    <Image src="/iqro-logo.webp" alt="IQRO logotipi" width={96} height={96} priority />
    {!compact && <span className="brand-word">IQRO<small>bilimga yo‘l</small></span>}
  </Link>;
}

export function ThemeLanguageControls() {
  const { locale, toggleLocale, theme, toggleTheme } = useApp();
  return <>
    <button className="locale-btn" onClick={toggleLocale} aria-label="Tilni almashtirish"><Languages size={16} /> {locale.toUpperCase()}</button>
    <button className="icon-btn" onClick={toggleTheme} aria-label="Rang mavzusini almashtirish">{theme === "light" ? <Moon size={18} /> : <Sun size={18} />}</button>
  </>;
}

export function LandingHeader() {
  const { locale } = useApp();
  const [open, setOpen] = useState(false);
  const isRu = locale === "ru";
  return <header className="landing-header">
    <div className="container nav-inner">
      <Brand />
      <nav className="nav-links" aria-label="Asosiy navigatsiya">
        <a href="#imkoniyatlar">{isRu ? "Возможности" : "Imkoniyatlar"}</a>
        <a href="#yonalishlar">{isRu ? "Направления" : "Yo‘nalishlar"}</a>
        <a href="#tariflar">{isRu ? "Тарифы" : "Tariflar"}</a>
      </nav>
      <div className="nav-actions">
        <ThemeLanguageControls />
        <Link href="/login" className="btn btn-outline btn-sm">{isRu ? "Войти" : "Kirish"}</Link>
        <Link href="/signup" className="btn btn-primary btn-sm">{isRu ? "Начать" : "Boshlash"}</Link>
        <button className="icon-btn mobile-menu" onClick={() => setOpen(!open)} aria-label="Menyuni ochish">{open ? <X size={19} /> : <Menu size={19} />}</button>
      </div>
    </div>
    {open && <div className="mobile-nav container"><a href="#imkoniyatlar" onClick={() => setOpen(false)}>{isRu ? "Возможности" : "Imkoniyatlar"}</a><a href="#yonalishlar" onClick={() => setOpen(false)}>{isRu ? "Направления" : "Yo‘nalishlar"}</a><a href="#tariflar" onClick={() => setOpen(false)}>{isRu ? "Тарифы" : "Tariflar"}</a><div className="nav-account-actions"><Link href="/login" className="btn btn-outline" onClick={() => setOpen(false)}>{isRu ? "Войти" : "Kirish"}</Link><Link href="/signup" className="btn btn-primary" onClick={() => setOpen(false)}>{isRu ? "Начать" : "Boshlash"}</Link></div></div>}
  </header>;
}

export function AppShell({ children, admin = false }: { children: React.ReactNode; admin?: boolean }) {
  const pathname = usePathname();
  const { t } = useApp();
  const pathActive = (path: string) => pathname === path || pathname.startsWith(`${path}/`);
  return <div className={`app-layout ${admin ? "admin-layout" : ""}`}>
    <aside className="sidebar">
      <Brand />
      {admin ? <>
        <div className="side-label admin-kicker">Boshqaruv markazi</div>
        <nav className="side-nav">
          <Link className={`side-link ${pathActive("/super-admin") && pathname === "/super-admin" ? "active" : ""}`} href="/super-admin"><LayoutDashboard size={18}/>Dashboard</Link>
          <Link className={`side-link ${pathActive("/super-admin/ai") ? "active" : ""}`} href="/super-admin/ai"><Bot size={18}/>{t("adminAi")}</Link>
          <Link className="side-link" href="/super-admin#users"><GraduationCap size={18}/>Foydalanuvchilar</Link>
          <Link className="side-link" href="/super-admin#payments"><CreditCard size={18}/>To‘lovlar</Link>
          <Link className="side-link" href="/super-admin#content"><BookOpen size={18}/>Kurs va testlar</Link>
          <Link className="side-link" href="/super-admin#audit"><ShieldCheck size={18}/>Audit log</Link>
        </nav>
        <div className="security-lock"><ShieldCheck size={16}/> Server-side himoyalangan</div>
      </> : <>
        <div className="side-label">O‘rganish</div>
        <nav className="side-nav">{mainLinks.map(({ href, key, icon: Icon }) => <Link key={href} className={`side-link ${pathActive(href) ? "active" : ""}`} href={href}><Icon size={18}/>{t(key)}</Link>)}</nav>
        <div className="side-label">Shaxsiy</div>
        <nav className="side-nav"><Link className="side-link" href="/profile"><LifeBuoy size={18}/>{t("profile")}</Link></nav>
        <div className="sidebar-bottom"><div className="side-upgrade"><Sparkles size={18} color="#e4a62b"/><strong style={{display:"block",marginTop:8}}>IQRO Plus</strong><p>AI ustoz va barcha kurslar bilan davom eting.</p><Link className="btn btn-primary btn-sm" href="/subscription">Tariflarni ko‘rish</Link></div></div>
      </>}
    </aside>
    <main className="app-main">
      <header className="topbar">
        <div className="crumb"><Link href="/">IQRO</Link> / {admin ? "Super Admin" : t("dashboard")}</div>
        <div className="top-actions"><ThemeLanguageControls/><div className="avatar">A</div></div>
      </header>
      <div className="content-wrap">{children}</div>
    </main>
    <nav className="mobile-bottom" aria-label="Mobil navigatsiya">{mainLinks.slice(0,5).map(({ href,key,icon:Icon }) => <Link key={href} className={pathActive(href)?"active":""} href={href}><Icon size={18}/><span>{t(key)}</span></Link>)}</nav>
  </div>;
}

export function AppProvidersShell({ children }: { children: React.ReactNode }) { return <>{children}</>; }
