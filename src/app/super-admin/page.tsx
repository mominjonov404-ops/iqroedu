import type { Metadata } from "next";
import { Activity, Bot, CreditCard, Users, Wallet } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { AdminGateNotice, SetupNotice } from "@/components/system-status";
import { PaymentAdminManager } from "@/components/payment-admin-manager";
import { isCurrentUserSuperAdmin } from "@/lib/auth/admin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Super Admin" };
export const dynamic = "force-dynamic";

type Payment = {
  id: string; user_id: string; subscription_id: string | null; payment_method_id: string | null; amount_uzs: number;
  receipt_path: string | null; status: string; rejection_reason: string | null; created_at: string; reviewed_at: string | null;
  student: { id: string; email: string; display_name: string | null } | null;
  payment_method: { id: string; label: string; masked_number: string } | null;
};
type Method = { id: string; label: string; masked_number: string; account_details: string; holder_name: string | null; instructions_uz: string | null; instructions_ru: string | null; is_active: boolean; created_at: string };
type Metrics = { total_users: number; new_users_24h: number; active_subscriptions: number; pending_payments: number; approved_payment_total_uzs: number; ai_requests_24h: number; estimated_ai_cost_24h: number; ai_errors_24h: number };

export default async function SuperAdminPage() {
  const allowed = await isCurrentUserSuperAdmin();
  if (!allowed) return <AppShell admin><AdminGateNotice/></AppShell>;

  let metrics: Metrics | null = null;
  let payments: Payment[] = [];
  let methods: Method[] = [];
  let connected = false;
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const supabase = createSupabaseAdminClient();
      const [summaryResult, paymentResult, methodResult] = await Promise.all([
        supabase.rpc("iqro_admin_summary"),
        supabase.from("iqro_payments").select("id,user_id,subscription_id,payment_method_id,amount_uzs,receipt_path,status,rejection_reason,reviewed_at,created_at").order("created_at", { ascending: false }).limit(100),
        supabase.from("iqro_payment_methods").select("id,label,masked_number,account_details,holder_name,instructions_uz,instructions_ru,is_active,created_at").order("created_at", { ascending: false }).limit(100),
      ]);
      if (!summaryResult.error && summaryResult.data?.[0]) metrics = summaryResult.data[0] as Metrics;
      if (!paymentResult.error) {
        const rows = paymentResult.data ?? [];
        const userIds = [...new Set(rows.map((payment) => payment.user_id))];
        const methodIds = [...new Set(rows.map((payment) => payment.payment_method_id).filter(Boolean))] as string[];
        const [profilesResult, methodsResult] = await Promise.all([
          userIds.length ? supabase.from("iqro_profiles").select("id,email,display_name").in("id", userIds) : Promise.resolve({ data: [], error: null }),
          methodIds.length ? supabase.from("iqro_payment_methods").select("id,label,masked_number").in("id", methodIds) : Promise.resolve({ data: [], error: null }),
        ]);
        if (!profilesResult.error && !methodsResult.error) {
          const profiles = new Map((profilesResult.data ?? []).map((profile) => [profile.id, profile]));
          const paymentMethods = new Map((methodsResult.data ?? []).map((method) => [method.id, method]));
          payments = rows.map((payment) => ({ ...payment, student: profiles.get(payment.user_id) ?? null, payment_method: payment.payment_method_id ? paymentMethods.get(payment.payment_method_id) ?? null : null })) as Payment[];
        }
      }
      if (!methodResult.error) methods = (methodResult.data ?? []) as Method[];
      connected = !!metrics && !paymentResult.error && !methodResult.error;
    } catch { connected = false; }
  }

  const count = (value: number | undefined) => value == null ? "—" : new Intl.NumberFormat("uz-UZ").format(value);
  const amount = (value: number | undefined) => value == null ? "—" : `${new Intl.NumberFormat("uz-UZ").format(value)} so‘m`;
  const cards = [
    { title: "Foydalanuvchilar", value: count(metrics?.total_users), note: `So‘nggi 24 soatda yangi: ${count(metrics?.new_users_24h)}`, Icon: Users },
    { title: "Faol obunalar", value: count(metrics?.active_subscriptions), note: "Muddati amalda va to‘lovi tasdiqlangan", Icon: CreditCard },
    { title: "Kutilayotgan to‘lovlar", value: count(metrics?.pending_payments), note: `Tasdiqlangan jami: ${amount(metrics?.approved_payment_total_uzs)}`, Icon: Wallet },
    { title: "AI · oxirgi 24 soat", value: count(metrics?.ai_requests_24h), note: `Taxminiy xarajat: ${amount(metrics?.estimated_ai_cost_24h)} · xato: ${count(metrics?.ai_errors_24h)}`, Icon: Activity },
  ];

  return <AppShell admin>
    <div className="page-head"><div><div className="eyebrow">SUPER ADMIN</div><h1 style={{marginTop:9}}>Boshqaruv markazi</h1><p>Ko‘rsatkichlar IQRO Supabase ma’lumotlaridan olinadi; taxmin yoki demo raqamlar ko‘rsatilmaydi.</p></div></div>
    {!connected && <SetupNotice title="Admin ma’lumotlari to‘liq ulanmagan" detail="IQRO metrikalari va to‘lovlar ro‘yxati ma’lumotlar bazasida mavjud bo‘lmaganda, raqamlar ko‘rsatilmaydi. Migratsiya va server sozlamalarini tekshiring."/>}
    <div className="grid-4">{cards.map(({title,value,note,Icon})=><article className="stat-card" key={title}><div className="stat-top"><span>{title}</span><span className="stat-icon"><Icon size={18}/></span></div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></article>)}</div>
    <div className="grid-2" style={{marginTop:18}}><section className="panel"><div className="panel-title"><h3>AI konfiguratsiyasi</h3><Bot size={19} color="var(--gold-deep)"/></div><p className="muted">API kalitlari server-side shifrlanadi. Kalit qiymati ro‘yxatda qayta ko‘rsatilmaydi.</p><a href="/super-admin/ai" className="btn btn-primary" style={{marginTop:18}}>AI boshqaruvini ochish</a></section><section className="panel"><div className="panel-title"><h3>Tizim holati</h3><Activity size={19}/></div><div className="notice"><Activity size={19}/><div><strong>{connected?"IQRO server ma’lumotlari ulandi":"Ma’lumotlar mavjud emas"}</strong><p>AI xarajati faqat provider yuborgan token soni va kiritilgan narx asosida taxmin qilinadi; provider narxi kiritilmagan bo‘lsa xarajat 0 sifatida saqlanishi mumkin.</p></div></div></section></div>
    <div id="payments" style={{marginTop:20}}><PaymentAdminManager initialPayments={payments} initialMethods={methods}/></div>
  </AppShell>;
}
