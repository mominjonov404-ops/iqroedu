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
  is_active: z.boolean(),
});

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "ID noto‘g‘ri." }, { status: 400 });
  let body: z.infer<typeof schema>;
  try { body = schema.parse(await request.json()); }
  catch { return NextResponse.json({ error: "To‘lov usuli ma’lumotlarini tekshiring." }, { status: 400 }); }
  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase.from("iqro_payment_methods").update(body).eq("id", id)
      .select("id,label,masked_number,account_details,holder_name,instructions_uz,instructions_ru,is_active,created_at").maybeSingle();
    if (error) return NextResponse.json({ error: "To‘lov usulini yangilab bo‘lmadi." }, { status: 503 });
    if (!data) return NextResponse.json({ error: "To‘lov usuli topilmadi." }, { status: 404 });
    await supabase.from("iqro_audit_logs").insert({ actor_id: auth.user!.id, action: "payment_method_updated", entity_type: "payment_method", entity_id: id, metadata: { label: data.label, is_active: data.is_active } });
    return NextResponse.json({ method: data });
  } catch {
    return NextResponse.json({ error: "Server integratsiyasi sozlanmagan." }, { status: 503 });
  }
}
