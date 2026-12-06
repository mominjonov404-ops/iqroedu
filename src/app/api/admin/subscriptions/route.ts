import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  try {
    const supabase = createSupabaseAdminClient();
    const { data: rows, error } = await supabase.from("iqro_subscriptions")
      .select("id,user_id,plan_code,amount_uzs,starts_at,ends_at,status,payment_status,created_at")
      .order("starts_at", { ascending: false }).limit(100);
    if (error) return NextResponse.json({ error: "Obunalar ro‘yxatini yuklab bo‘lmadi." }, { status: 503 });
    const ids = [...new Set((rows ?? []).map((row) => row.user_id))];
    const { data: profiles, error: profileError } = ids.length
      ? await supabase.from("iqro_profiles").select("id,email,display_name").in("id", ids)
      : { data: [], error: null };
    if (profileError) return NextResponse.json({ error: "Obuna egalarini yuklab bo‘lmadi." }, { status: 503 });
    const byId = new Map((profiles ?? []).map((profile) => [profile.id, profile]));
    return NextResponse.json({ subscriptions: (rows ?? []).map((row) => ({ ...row, student: byId.get(row.user_id) ?? null })) });
  } catch {
    return NextResponse.json({ error: "Server integratsiyasi sozlanmagan." }, { status: 503 });
  }
}
