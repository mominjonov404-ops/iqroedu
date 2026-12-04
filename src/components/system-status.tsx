import { AlertTriangle, CircleHelp, Database, LockKeyhole } from "lucide-react";

export function SetupNotice({ title = "Haqiqiy ma’lumot uchun ulanish kerak", detail = "Supabase loyihasi hali ulanmagan. Ma’lumotlar to‘qib ko‘rsatilmaydi." }: { title?: string; detail?: string }) {
  return <div className="notice" role="status"><Database size={20}/><div><strong>{title}</strong><p>{detail}</p></div></div>;
}

export function AdminGateNotice() {
  return <section className="setup-card"><span className="feature-icon"><LockKeyhole size={24}/></span><div className="eyebrow" style={{marginBottom:10}}>SUPER ADMIN · HIMOYALANGAN</div><h2>Admin kirishi hozircha sozlanmagan</h2><p className="muted" style={{marginTop:12}}>Bu bo‘lim faqat <strong>mominjonov404@gmail.com</strong> uchun server-side tekshiruv bilan ochiladi. Supabase Auth va rol siyosati ulanmaguncha admin ma’lumotlari ko‘rsatilmaydi.</p><div style={{height:18}}/><SetupNotice title="Keyingi sozlama" detail="Supabase URL, public anon key va server-side service key’ni loyiha muhitiga xavfsiz qo‘shish kerak. Service Role Key brauzerga yuborilmaydi."/></section>;
}

export function EmptyState({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="empty-state"><CircleHelp size={24}/><strong>{title}</strong><span>{children}</span></div>;
}

export function WarningNotice({ children }: { children: React.ReactNode }) {
  return <div className="notice"><AlertTriangle size={20}/><div>{children}</div></div>;
}
