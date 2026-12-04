import type { Metadata } from "next";
import { Database, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { AuthLayout } from "@/components/auth-layout";

export const metadata: Metadata = { title: "Platformani sozlash" };
export default function SetupPage() {
  return <AuthLayout title="IQRO platformasini sozlash kerak" description="Haqiqiy foydalanuvchi hisobi va ma’lumotlar bilan ishlash uchun Supabase ulanishi hali sozlanmagan.">
    <div className="notice" role="status"><Database size={20}/><div><strong>Supabase ulanishi mavjud emas</strong><p>Platforma ma’lumotni uydirib ko‘rsatmaydi. Admin Supabase loyiha URL’i, public anon key va server-only service-role key’ni hosting muhitining himoyalangan sozlamalariga kiritishi, so‘ng migration’ni bir marta qo‘llashi kerak.</p></div></div>
    <div className="setup-card" style={{ margin: "18px 0", padding: 18 }}><div className="security-lock" style={{ color: "var(--gold-deep)" }}><ShieldCheck size={18}/> Xavfsizlik</div><p className="muted" style={{ marginTop: 8 }}>Service-role key va AI master key’ni hech qachon brauzerga, chatga yoki GitHub repozitoriyiga joylamang. Inglizcha: Supabase configuration required. По-русски: для работы платформы нужно подключить Supabase.</p></div>
    <p className="muted">Sozlash bo‘yicha tafsilotlar <Link className="gold-text" href="/">bosh sahifada</Link> va loyiha README faylida keltirilgan.</p>
  </AuthLayout>;
}
