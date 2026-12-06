import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { requireUser } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
const BUCKET = "iqro-payment-receipts";
const MAX_RECEIPT_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Map([
  ["application/pdf", "pdf"],
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

function validFileSignature(type: string, bytes: Uint8Array) {
  if (type === "application/pdf") return new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-";
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10";
  if (type === "image/webp") return new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" && new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP";
  return false;
}

export async function GET() {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  if (!auth.user) return NextResponse.json({ error: "Kirish talab qilinadi." }, { status: 401 });
  try {
    const supabase = createSupabaseAdminClient();
    const [methods, subscriptions, payments] = await Promise.all([
      supabase.from("iqro_payment_methods").select("id,label,masked_number,account_details,holder_name,instructions_uz,instructions_ru").eq("is_active", true).order("created_at", { ascending: true }),
      supabase.from("iqro_subscriptions").select("id,plan_code,amount_uzs,starts_at,ends_at,status,payment_status").eq("user_id", auth.user.id).order("starts_at", { ascending: false }).limit(10),
      supabase.from("iqro_payments").select("id,amount_uzs,status,rejection_reason,created_at").eq("user_id", auth.user.id).order("created_at", { ascending: false }).limit(10),
    ]);
    if (methods.error || subscriptions.error || payments.error) return NextResponse.json({ error: "Obuna ma’lumotlarini yuklab bo‘lmadi." }, { status: 503 });
    return NextResponse.json({ methods: methods.data ?? [], subscriptions: subscriptions.data ?? [], payments: payments.data ?? [] });
  } catch {
    return NextResponse.json({ error: "To‘lov xizmati hozir mavjud emas." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  if (!auth.user) return NextResponse.json({ error: "Kirish talab qilinadi." }, { status: 401 });
  let supabase: ReturnType<typeof createSupabaseAdminClient>;
  try { supabase = createSupabaseAdminClient(); }
  catch { return NextResponse.json({ error: "Server integratsiyasi sozlanmagan." }, { status: 503 }); }

  let form: FormData;
  try { form = await request.formData(); }
  catch { return NextResponse.json({ error: "To‘lov shakli noto‘g‘ri." }, { status: 400 }); }
  const methodId = String(form.get("paymentMethodId") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(methodId)) return NextResponse.json({ error: "To‘lov usulini tanlang." }, { status: 400 });
  const receipt = form.get("receipt");
  if (!(receipt instanceof File) || receipt.size < 1 || receipt.size > MAX_RECEIPT_BYTES) return NextResponse.json({ error: "Chek fayli 8 MB dan kichik bo‘lishi kerak." }, { status: 400 });
  const extension = ALLOWED_TYPES.get(receipt.type);
  if (!extension) return NextResponse.json({ error: "Faqat PDF, JPG, PNG yoki WebP chek qabul qilinadi." }, { status: 400 });
  let bytes: Uint8Array;
  try { bytes = new Uint8Array(await receipt.arrayBuffer()); }
  catch { return NextResponse.json({ error: "Chek faylini o‘qib bo‘lmadi." }, { status: 400 }); }
  if (!validFileSignature(receipt.type, bytes)) return NextResponse.json({ error: "Fayl turi tarkibiga mos emas." }, { status: 400 });

  const objectPath = `${auth.user.id}/${randomUUID()}.${extension}`;
  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(objectPath, bytes, { contentType: receipt.type, upsert: false });
  if (uploadError) return NextResponse.json({ error: "Chekni xavfsiz saqlab bo‘lmadi." }, { status: 503 });

  const { data, error } = await supabase.rpc("iqro_create_payment", {
    p_user_id: auth.user.id,
    p_payment_method_id: methodId,
    p_receipt_path: objectPath,
  });
  if (error) {
    await supabase.storage.from(BUCKET).remove([objectPath]);
    const message = error.message ?? "";
    if (message.includes("payment_already_pending")) return NextResponse.json({ error: "Sizda hali tekshirilayotgan to‘lov mavjud." }, { status: 409 });
    if (message.includes("payment_method_unavailable")) return NextResponse.json({ error: "Tanlangan to‘lov usuli hozir faol emas." }, { status: 400 });
    return NextResponse.json({ error: "To‘lov so‘rovini yaratib bo‘lmadi." }, { status: 503 });
  }
  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.payment_id) {
    await supabase.storage.from(BUCKET).remove([objectPath]);
    return NextResponse.json({ error: "To‘lov so‘rovini tasdiqlab bo‘lmadi." }, { status: 503 });
  }
  return NextResponse.json({ ok: true, payment: { id: row.payment_id, amount_uzs: row.amount_uzs, plan_code: row.plan_code, status: "pending" } }, { status: 201 });
}
