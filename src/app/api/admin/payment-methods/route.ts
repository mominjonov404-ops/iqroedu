import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const schema = z.object({
  label: z.string().trim().min(1).max(80),
  masked_number: z.string().trim().min(4).max(64),
  account_details: z.string().trim().min(4).max(160),
  holder_name: z.string().trim().max(120).nullable().optional(),
  instructions_uz: z.string().trim().max(1000).nullable().optional(),
  instructions_ru: z.string().trim().max(1000).nullable().optional(),
  is_active: z.boolean().default(true),
});

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  try {
    const { data, error } = await createSupabaseAdminClient().from("iqro_payment_methods")
      .select("id,label,masked_number,account_details,holder_name,instructions_uz,instructions_ru,is_active,created_at")
      .order("created_at", { ascending: false }).limit(100);
    if (error) return NextResponse.json({ error: "To‘lov usullarini yuklab bo‘lmadi." }, { status: 503 });
    return NextResponse.json({ methods: data ?? [] });
  } catch {
    return NextResponse.json({ error: "Server integratsiyasi sozlanmagan." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  let body: z.infer<typeof schema>;
  try { body = schema.parse(await request.json()); }
  catch { return NextResponse.json({ error: "Karta ma’lumotlarini tekshiring." }, { status: 400 }); }
  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase.from("iqro_payment_methods").insert(body)
      .select("id,label,masked_number,account_details,holder_name,instructions_uz,instructions_ru,is_active,created_at").single();
    if (error) return NextResponse.json({ error: "To‘lov usulini saqlab bo‘lmadi." }, { status: 503 });
    await supabase.from("iqro_audit_logs").insert({ actor_id: auth.user!.id, action: "payment_method_created", entity_type: "payment_method", entity_id: data.id, metadata: { label: data.label, is_active: data.is_active } });
    return NextResponse.json({ method: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Server integratsiyasi sozlanmagan." }, { status: 503 });
  }
}
