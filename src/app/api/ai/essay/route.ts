import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { AiRuntimeError, completeWithProvider, isServiceAvailable, logAiUsage } from "@/lib/ai/runtime";

const schema = z.object({ text: z.string().trim().min(80).max(30000), language: z.enum(["uz", "ru"]).default("uz") });
type BeginResult = { submission_id: string; allowed: boolean; reason: string | null };
export async function GET() {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  return NextResponse.json({ active: await isServiceAvailable("essay") });
}
export async function POST(request: NextRequest) {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  let body: z.infer<typeof schema>;
  try { body = schema.parse(await request.json()); } catch { return NextResponse.json({ error: "Essay 80–30000 belgi bo‘lishi kerak." }, { status: 400 }); }
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return NextResponse.json({ error: "Essay xizmati sozlanmagan." }, { status: 503 });
  const db = createSupabaseAdminClient();
  const { data, error: quotaError } = await db.rpc("iqro_begin_essay", { p_user_id: auth.user!.id, p_text: body.text });
  if (quotaError) return NextResponse.json({ error: "Essay kvotasini tekshirib bo‘lmadi. Keyinroq qayta urinib ko‘ring." }, { status: 503 });
  const begin = (Array.isArray(data) ? data[0] : data) as BeginResult | null;
  if (begin && !begin.allowed) {
    await logAiUsage({ userId: auth.user!.id, service: "essay", status: "limited", errorCode: begin.reason || "free_limit" });
    return NextResponse.json({ error: begin.reason === "free_limit" ? "2 ta bepul urinishdan foydalanildi. Davom etish uchun faol obuna talab qilinadi." : "Essay tekshiruvi uchun ruxsat yo‘q.", code: begin.reason || "not_allowed" }, { status: 403 });
  }
  if (!begin || typeof begin.submission_id !== "string") return NextResponse.json({ error: "Essay tekshiruvini boshlab bo‘lmadi." }, { status: 503 });
  const instruction = body.language === "ru"
    ? "Проверь эссе. Верни полезный структурированный ответ на русском: краткая общая оценка, сильные стороны, ошибки с исправлениями, комментарии о грамматике/лексике/структуре и конкретные следующие шаги. Не утверждай, что оценка официальная."
    : "Essayni tahlil qiling. O‘zbek tilida tartibli va foydali javob bering: qisqa umumiy baho, kuchli tomonlar, xatolar va to‘g‘rilangan shakllar, grammatika/lug‘at/tuzilish izohi hamda aniq keyingi qadamlar. Bahoni rasmiy deb ko‘rsatmang.";
  let provider;
  try {
    const answer = await completeWithProvider("essay", [{ role: "system", content: instruction }, { role: "user", content: body.text }]);
    provider = answer.provider;
    const { error: updateError } = await db.from("iqro_essay_submissions").update({ feedback: { response: answer.result.text, language: body.language }, status: "completed" }).eq("id", begin.submission_id).eq("user_id", auth.user!.id);
    if (updateError) throw new AiRuntimeError("save_failed", "Tahlil natijasini saqlab bo‘lmadi.", 503);
    await logAiUsage({ userId: auth.user!.id, service: "essay", provider, inputTokens: answer.result.inputTokens, outputTokens: answer.result.outputTokens, status: answer.usedFallback ? "fallback" : "success" });
    return NextResponse.json({ feedback: answer.result.text, submissionId: begin.submission_id });
  } catch (error) {
    const known = error instanceof AiRuntimeError ? error : new AiRuntimeError("provider_unavailable", "Essay tahlilida xatolik yuz berdi. Keyinroq qayta urinib ko‘ring.", 502);
    await db.from("iqro_essay_submissions").update({ status: "failed" }).eq("id", begin.submission_id).eq("user_id", auth.user!.id);
    await logAiUsage({ userId: auth.user!.id, service: "essay", provider, status: "error", errorCode: known.code });
    return NextResponse.json({ error: known.message, code: known.code }, { status: known.httpStatus });
  }
}
