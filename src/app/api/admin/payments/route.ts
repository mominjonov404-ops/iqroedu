import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  try {
    const supabase = createSupabaseAdminClient();
    const { data: payments, error } = await supabase.from("iqro_payments")
      .select("id,user_id,subscription_id,payment_method_id,amount_uzs,receipt_path,status,rejection_reason,reviewed_at,created_at")
      .order("created_at", { ascending: false }).limit(100);
    if (error) return NextResponse.json({ error: "To‘lovlar ro‘yxatini yuklab bo‘lmadi." }, { status: 503 });
    const userIds = [...new Set((payments ?? []).map((item) => item.user_id))];
    const methodIds = [...new Set((payments ?? []).map((item) => item.payment_method_id).filter(Boolean))] as string[];
    const [profiles, methods] = await Promise.all([
      userIds.length ? supabase.from("iqro_profiles").select("id,email,display_name").in("id", userIds) : Promise.resolve({ data: [], error: null }),
      methodIds.length ? supabase.from("iqro_payment_methods").select("id,label,masked_number").in("id", methodIds) : Promise.resolve({ data: [], error: null }),
    ]);
    if (profiles.error || methods.error) return NextResponse.json({ error: "To‘lov tafsilotlarini yuklab bo‘lmadi." }, { status: 503 });
    const profileById = new Map((profiles.data ?? []).map((profile) => [profile.id, profile]));
    const methodById = new Map((methods.data ?? []).map((method) => [method.id, method]));
    return NextResponse.json({ payments: (payments ?? []).map((payment) => ({
      ...payment,
      student: profileById.get(payment.user_id) ?? null,
      payment_method: payment.payment_method_id ? methodById.get(payment.payment_method_id) ?? null : null,
    })) });
  } catch {
    return NextResponse.json({ error: "Server integratsiyasi sozlanmagan." }, { status: 503 });
  }
}
