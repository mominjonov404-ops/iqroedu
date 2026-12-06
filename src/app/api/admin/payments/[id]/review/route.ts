import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const schema = z.object({ decision: z.enum(["approved", "rejected"]), reason: z.string().trim().max(500).optional() });

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "To‘lov ID noto‘g‘ri." }, { status: 400 });
  let body: z.infer<typeof schema>;
  try { body = schema.parse(await request.json()); }
  catch { return NextResponse.json({ error: "Qaror yoki izoh ma’lumotini tekshiring." }, { status: 400 }); }
  if (body.decision === "rejected" && !body.reason?.trim()) return NextResponse.json({ error: "Rad etish sababini yozing." }, { status: 400 });
  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase.rpc("iqro_review_payment", {
      p_payment_id: id,
      p_admin_id: auth.user!.id,
      p_decision: body.decision,
      p_reason: body.reason?.trim() || null,
    });
    if (error) {
      const text = error.message ?? "";
      if (text.includes("payment_already_reviewed")) return NextResponse.json({ error: "Bu to‘lov avval ko‘rib chiqilgan." }, { status: 409 });
      if (text.includes("payment_not_found")) return NextResponse.json({ error: "To‘lov topilmadi." }, { status: 404 });
      if (text.includes("rejection_reason_required")) return NextResponse.json({ error: "Rad etish sababini yozing." }, { status: 400 });
      return NextResponse.json({ error: "To‘lovni ko‘rib chiqish bajarilmadi." }, { status: 503 });
    }
    return NextResponse.json({ ok: true, result: Array.isArray(data) ? data[0] : data });
  } catch {
    return NextResponse.json({ error: "Server integratsiyasi sozlanmagan." }, { status: 503 });
  }
}
