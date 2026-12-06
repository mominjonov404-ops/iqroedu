import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "To‘lov ID noto‘g‘ri." }, { status: 400 });
  try {
    const supabase = createSupabaseAdminClient();
    const { data: payment, error } = await supabase.from("iqro_payments").select("receipt_path").eq("id", id).maybeSingle();
    if (error || !payment?.receipt_path) return NextResponse.json({ error: "Chek fayli topilmadi." }, { status: 404 });
    const { data, error: signError } = await supabase.storage.from("iqro-payment-receipts").createSignedUrl(payment.receipt_path, 300);
    if (signError || !data?.signedUrl) return NextResponse.json({ error: "Chek uchun xavfsiz havola yaratilmadi." }, { status: 503 });
    return NextResponse.json({ url: data.signedUrl, expiresIn: 300 });
  } catch {
    return NextResponse.json({ error: "Server integratsiyasi sozlanmagan." }, { status: 503 });
  }
}
