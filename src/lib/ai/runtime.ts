import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { decryptProviderKey } from "@/lib/ai/crypto";
import { resolveProviderBaseUrl } from "@/lib/ai/provider-url";

export type ServiceCode = "general_tutor" | "essay";
type ProviderRow = {
  id: string; provider: string; model: string; base_url: string | null;
  api_key_ciphertext: string; api_key_iv: string; api_key_tag: string;
  price_input_per_million: number | null; price_output_per_million: number | null;
};
type Completion = { text: string; inputTokens: number | null; outputTokens: number | null };

export class AiRuntimeError extends Error {
  constructor(public code: string, message: string, public httpStatus = 503) { super(message); }
}

function rankAssignments<T extends { provider_id: string; priority: number; is_allowed_fallback: boolean }>(assignments: T[]) {
  const primary = assignments.filter((item) => !item.is_allowed_fallback).sort((a, b) => a.priority - b.priority).slice(0, 1);
  if (!primary.length) return [];
  const fallbacks = assignments.filter((item) => item.is_allowed_fallback).sort((a, b) => a.priority - b.priority);
  return [...primary, ...fallbacks];
}

export async function isServiceAvailable(service: ServiceCode): Promise<boolean> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.AI_CREDENTIALS_MASTER_KEY) return false;
  try {
    const db = createSupabaseAdminClient();
    const { data: assignments, error } = await db.from("iqro_ai_service_assignments").select("provider_id,priority,is_allowed_fallback")
      .eq("service_code", service).order("priority", { ascending: true });
    if (error || !assignments?.length) return false;
    const eligible = rankAssignments(assignments).map((a) => a.provider_id);
    if (!eligible.length) return false;
    const { data } = await db.from("iqro_ai_providers").select("id").in("id", eligible).eq("is_active", true).eq("last_status", "healthy").limit(1);
    return !!data?.length;
  } catch { return false; }
}

export async function completeWithProvider(service: ServiceCode, messages: { role: "system" | "user"; content: string }[]): Promise<{ result: Completion; provider: ProviderRow; usedFallback: boolean }> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.AI_CREDENTIALS_MASTER_KEY) {
    throw new AiRuntimeError("setup_incomplete", "AI xizmati hozir faol emas: server sozlamalari to‘liq emas.");
  }
  const db = createSupabaseAdminClient();
  const { data: assignments, error } = await db.from("iqro_ai_service_assignments")
    .select("provider_id,priority,is_allowed_fallback").eq("service_code", service).order("priority", { ascending: true });
  if (error) throw new AiRuntimeError("provider_unavailable", "AI xizmati hozir faol emas.");
  if (!assignments?.length) throw new AiRuntimeError("provider_unavailable", "AI xizmati hozir faol emas: provider ulanmagan.");
  const ids = assignments.map((a) => a.provider_id);
  const { data: providers, error: providerError } = await db.from("iqro_ai_providers")
    .select("id,provider,model,base_url,api_key_ciphertext,api_key_iv,api_key_tag,price_input_per_million,price_output_per_million")
    .in("id", ids).eq("is_active", true).eq("last_status", "healthy");
  if (providerError || !providers?.length) throw new AiRuntimeError("provider_unavailable", "AI xizmati hozir faol emas: faol va sog‘lom provider topilmadi.");
  const byId = new Map((providers as ProviderRow[]).map((p) => [p.id, p]));
  const ordered = rankAssignments(assignments).map((assignment, index) => ({ assignment, index, provider: byId.get(assignment.provider_id) }))
    .filter((x) => x.provider);
  if (!ordered.length) throw new AiRuntimeError("provider_unavailable", "AI xizmati hozir faol emas.");
  let lastCode = "provider_error";
  for (const { provider, index } of ordered) {
    try {
      const key = decryptProviderKey({ ciphertext: provider!.api_key_ciphertext, iv: provider!.api_key_iv, tag: provider!.api_key_tag });
      const base = resolveProviderBaseUrl(provider!.base_url);
      const response = await fetch(`${base}/chat/completions`, {
        method: "POST", redirect: "error", signal: AbortSignal.timeout(25000),
        headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify({ model: provider!.model, messages, max_tokens: service === "essay" ? 1800 : 900, temperature: 0.35 }),
      });
      if (!response.ok) { lastCode = response.status === 429 ? "provider_rate_limited" : "provider_error"; continue; }
      const payload = await response.json() as { choices?: { message?: { content?: unknown } }[]; usage?: { prompt_tokens?: unknown; completion_tokens?: unknown } };
      const text = payload.choices?.[0]?.message?.content;
      if (typeof text !== "string" || !text.trim()) { lastCode = "invalid_provider_response"; continue; }
      const tokens = (v: unknown) => typeof v === "number" && Number.isSafeInteger(v) && v >= 0 ? v : null;
      return { provider: provider!, usedFallback: index > 0, result: { text: text.slice(0, 24000), inputTokens: tokens(payload.usage?.prompt_tokens), outputTokens: tokens(payload.usage?.completion_tokens) } };
    } catch { lastCode = "provider_connection_error"; }
  }
  throw new AiRuntimeError(lastCode, "AI javobini olishda xatolik yuz berdi. Keyinroq qayta urinib ko‘ring.", 502);
}

export async function logAiUsage(input: { userId: string; service: ServiceCode; provider?: ProviderRow; inputTokens?: number | null; outputTokens?: number | null; status: "success" | "error" | "fallback" | "limited"; errorCode?: string | null }) {
  try {
    const p = input.provider;
    const cost = p && input.inputTokens !== null && input.inputTokens !== undefined && input.outputTokens !== null && input.outputTokens !== undefined && p.price_input_per_million !== null && p.price_output_per_million !== null
      ? (input.inputTokens * Number(p.price_input_per_million) + input.outputTokens * Number(p.price_output_per_million)) / 1_000_000 : null;
    await createSupabaseAdminClient().from("iqro_ai_usage_logs").insert({
      user_id: input.userId, provider_id: p?.id ?? null, service_code: input.service,
      input_tokens: input.inputTokens ?? null, output_tokens: input.outputTokens ?? null,
      estimated_cost: Number.isFinite(cost) ? cost : null, cost_is_estimated: true,
      status: input.status, error_code: input.errorCode ?? null,
    });
  } catch { /* Usage logging must not expose internal details or break a safe response. */ }
}
