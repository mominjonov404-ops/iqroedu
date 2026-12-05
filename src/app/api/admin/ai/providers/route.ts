import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { encryptProviderKey } from "@/lib/ai/crypto";
import { validateProviderBaseUrl } from "@/lib/ai/provider-url";

const serviceSchema = z.object({
  service_code: z.enum(["general_tutor", "english", "russian", "essay", "exam", "other"]),
  priority: z.number().int().min(1).max(10000).default(100),
  is_allowed_fallback: z.boolean().default(false),
});
const schema = z.object({
  name: z.string().trim().min(1).max(80),
  provider: z.string().trim().min(1).max(64),
  model: z.string().trim().min(1).max(120),
  apiKey: z.string().min(8).max(8192),
  baseUrl: z.string().url().nullable().optional(),
  services: z.array(serviceSchema).max(6).default([]),
});

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.AI_CREDENTIALS_MASTER_KEY) {
    return NextResponse.json({ error: "Server-side Supabase yoki AI kalit shifrlash sozlanmagan." }, { status: 503 });
  }
  let body: z.infer<typeof schema>;
  try { body = schema.parse(await request.json()); }
  catch { return NextResponse.json({ error: "Forma ma’lumotlarini tekshiring." }, { status: 400 }); }
  let safeBaseUrl: string | null;
  try { safeBaseUrl = validateProviderBaseUrl(body.baseUrl ?? null); }
  catch (cause) { return NextResponse.json({ error: cause instanceof Error ? cause.message : "API Base URL ruxsat etilmagan." }, { status: 400 }); }
  const codes = body.services.map((s) => s.service_code);
  if (new Set(codes).size !== codes.length) return NextResponse.json({ error: "Bir xizmat takroran tanlangan." }, { status: 400 });
  const primaryCodes = body.services.filter((s) => !s.is_allowed_fallback).map((s) => s.service_code);
  const supabase = createSupabaseAdminClient();
  if (primaryCodes.length) {
    const { data: conflicts, error } = await supabase.from("iqro_ai_service_assignments").select("service_code")
      .in("service_code", primaryCodes).eq("is_allowed_fallback", false);
    if (error) return NextResponse.json({ error: "Mavjud xizmat biriktirmalarini tekshirib bo‘lmadi." }, { status: 500 });
    if (conflicts?.length) return NextResponse.json({ error: "Tanlangan xizmatda asosiy provider allaqachon bor. Uni zaxira qilib belgilang." }, { status: 409 });
  }
  try {
    const encrypted = encryptProviderKey(body.apiKey);
    const { data: provider, error } = await supabase.from("iqro_ai_providers").insert({
      name: body.name, provider: body.provider, model: body.model, base_url: safeBaseUrl,
      api_key_ciphertext: encrypted.ciphertext, api_key_iv: encrypted.iv, api_key_tag: encrypted.tag,
      config: {}, is_active: false, created_by: auth.user!.id,
    }).select("id,name,provider,model,base_url,is_active,last_checked_at,last_status,last_error_code").single();
    if (error) return NextResponse.json({ error: "Providerni saqlab bo‘lmadi. Database sxemasi/migratsiyasini tekshiring." }, { status: 500 });
    if (body.services.length) {
      const { error: assignmentError } = await supabase.from("iqro_ai_service_assignments").insert(body.services.map((s) => ({ ...s, provider_id: provider.id })));
      if (assignmentError) {
        await supabase.from("iqro_ai_providers").delete().eq("id", provider.id);
        return NextResponse.json({ error: "Xizmat biriktirish bajarilmadi; provider bekor qilindi." }, { status: 500 });
      }
    }
    await supabase.from("iqro_audit_logs").insert({ actor_id: auth.user!.id, action: "ai_provider_created", entity_type: "ai_provider", entity_id: provider.id, metadata: { provider: provider.provider, model: provider.model, services: codes } });
    return NextResponse.json({ provider: { ...provider, assignments: body.services } }, { status: 201 });
  } catch { return NextResponse.json({ error: "Maxfiy AI konfiguratsiyasini saqlab bo‘lmadi." }, { status: 500 }); }
}
