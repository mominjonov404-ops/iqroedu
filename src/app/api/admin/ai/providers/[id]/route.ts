import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { encryptProviderKey } from "@/lib/ai/crypto";
import { validateProviderBaseUrl } from "@/lib/ai/provider-url";

const idSchema = z.string().uuid();
const serviceSchema = z.object({
  service_code: z.enum(["general_tutor", "english", "russian", "essay", "exam", "other"]),
  priority: z.number().int().min(1).max(10000).default(100),
  is_allowed_fallback: z.boolean().default(false),
});
const editSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  provider: z.string().trim().min(1).max(64).optional(),
  model: z.string().trim().min(1).max(120).optional(),
  baseUrl: z.string().url().nullable().optional(),
  apiKey: z.string().min(8).max(8192).optional(),
  services: z.array(serviceSchema).max(6).optional(),
}).refine((body) => Object.keys(body).length > 0, "Tahrirlash uchun kamida bitta maydon yuboring.");

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  const { id } = await params;
  if (!idSchema.safeParse(id).success) return NextResponse.json({ error: "ID noto‘g‘ri." }, { status: 400 });
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.AI_CREDENTIALS_MASTER_KEY) return NextResponse.json({ error: "Server secrets sozlanmagan." }, { status: 503 });
  let body: z.infer<typeof editSchema>;
  try { body = editSchema.parse(await request.json()); }
  catch { return NextResponse.json({ error: "Tahrirlash ma’lumotlarini tekshiring." }, { status: 400 }); }

  let safeBaseUrl: string | null | undefined;
  if (body.baseUrl !== undefined) {
    try { safeBaseUrl = validateProviderBaseUrl(body.baseUrl); }
    catch (cause) { return NextResponse.json({ error: cause instanceof Error ? cause.message : "API Base URL ruxsat etilmagan." }, { status: 400 }); }
  }
  const supabase = createSupabaseAdminClient();
  if (body.services !== undefined) {
    const codes = body.services.map((s) => s.service_code);
    if (new Set(codes).size !== codes.length) return NextResponse.json({ error: "Bir xizmat takroran tanlangan." }, { status: 400 });
    const primaryCodes = body.services.filter((s) => !s.is_allowed_fallback).map((s) => s.service_code);
    if (primaryCodes.length) {
      const { data: conflicts, error: conflictError } = await supabase.from("iqro_ai_service_assignments")
        .select("service_code").in("service_code", primaryCodes).eq("is_allowed_fallback", false).neq("provider_id", id);
      if (conflictError) return NextResponse.json({ error: "Xizmat biriktirish holatini tekshirib bo‘lmadi." }, { status: 500 });
      if (conflicts?.length) return NextResponse.json({ error: "Tanlangan xizmatda boshqa asosiy provider bor. Uni zaxira qilib belgilang yoki avval assignment’ni o‘zgartiring." }, { status: 409 });
    }
  }
  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (body.name !== undefined) update.name = body.name;
  if (body.provider !== undefined) update.provider = body.provider;
  if (body.model !== undefined) update.model = body.model;
  if (body.baseUrl !== undefined) update.base_url = safeBaseUrl;
  if (body.apiKey) {
    try {
      const encrypted = encryptProviderKey(body.apiKey);
      update.api_key_ciphertext = encrypted.ciphertext;
      update.api_key_iv = encrypted.iv;
      update.api_key_tag = encrypted.tag;
      update.last_status = "untested";
      update.last_error_code = null;
      update.is_active = false;
    } catch { return NextResponse.json({ error: "AI kalitini shifrlab bo‘lmadi." }, { status: 500 }); }
  }
  const { data: provider, error } = await supabase.from("iqro_ai_providers").update(update)
    .eq("id", id).select("id,name,provider,model,base_url,is_active,last_checked_at,last_status,last_error_code").maybeSingle();
  if (error || !provider) return NextResponse.json({ error: "Providerni yangilab bo‘lmadi yoki u topilmadi." }, { status: error ? 500 : 404 });

  if (body.services !== undefined) {
    const codes = [...new Set(body.services.map((s) => s.service_code))];
    if (codes.length !== body.services.length) return NextResponse.json({ error: "Bir xizmat takroran tanlangan." }, { status: 400 });
    const primaryCodes = body.services.filter((s) => !s.is_allowed_fallback).map((s) => s.service_code);
    if (primaryCodes.length) {
      const { data: conflicts, error: conflictError } = await supabase.from("iqro_ai_service_assignments")
        .select("service_code").in("service_code", primaryCodes).eq("is_allowed_fallback", false).neq("provider_id", id);
      if (conflictError) return NextResponse.json({ error: "Xizmat biriktirish holatini tekshirib bo‘lmadi." }, { status: 500 });
      if (conflicts?.length) return NextResponse.json({ error: "Tanlangan xizmatda boshqa asosiy provider bor. Uni zaxira qilib belgilang yoki avval assignment’ni o‘zgartiring." }, { status: 409 });
    }
    const { data: previous } = await supabase.from("iqro_ai_service_assignments").select("service_code,priority,is_allowed_fallback").eq("provider_id", id);
    const { error: clearError } = await supabase.from("iqro_ai_service_assignments").delete().eq("provider_id", id);
    if (clearError) return NextResponse.json({ error: "Eski xizmat biriktirmalarini yangilab bo‘lmadi." }, { status: 500 });
    const { error: insertError } = body.services.length
      ? await supabase.from("iqro_ai_service_assignments").insert(body.services.map((s) => ({ ...s, provider_id: id })))
      : { error: null };
    if (insertError) {
      if (previous?.length) await supabase.from("iqro_ai_service_assignments").insert(previous.map((s) => ({ ...s, provider_id: id })));
      return NextResponse.json({ error: "Xizmat biriktirish bajarilmadi; avvalgi biriktirmalar tiklandi." }, { status: 500 });
    }
  }
  await supabase.from("iqro_audit_logs").insert({ actor_id: auth.user!.id, action: body.apiKey ? "ai_provider_key_rotated" : "ai_provider_updated", entity_type: "ai_provider", entity_id: id, metadata: { changed_fields: Object.keys(body).filter((k) => k !== "apiKey") } });
  const { data: assignments } = await supabase.from("iqro_ai_service_assignments").select("service_code,priority,is_allowed_fallback").eq("provider_id", id);
  return NextResponse.json({ provider: { ...provider, assignments: assignments ?? [] } });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  const { id } = await params;
  if (!idSchema.safeParse(id).success) return NextResponse.json({ error: "ID noto‘g‘ri." }, { status: 400 });
  try {
    const supabase = createSupabaseAdminClient();
    const { data: assignments, error: assignmentError } = await supabase.from("iqro_ai_service_assignments").select("service_code,is_allowed_fallback").eq("provider_id", id);
    if (assignmentError) return NextResponse.json({ error: "Xizmat biriktirmalarini tekshirib bo‘lmadi." }, { status: 500 });
    if (assignments?.some((a) => !a.is_allowed_fallback)) return NextResponse.json({ error: "Provider asosiy xizmatga biriktirilgan. O‘chirishdan oldin uni zaxira qilib belgilang yoki assignment’ni o‘zgartiring." }, { status: 409 });
    const { error } = await supabase.from("iqro_ai_providers").delete().eq("id", id);
    if (error) return NextResponse.json({ error: "Providerni o‘chirib bo‘lmadi." }, { status: 500 });
    await supabase.from("iqro_audit_logs").insert({ actor_id: auth.user!.id, action: "ai_provider_deleted", entity_type: "ai_provider", entity_id: id, metadata: {} });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Server xatosi." }, { status: 500 }); }
}
