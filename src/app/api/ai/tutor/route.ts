import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/guards";
import { AiRuntimeError, completeWithProvider, isServiceAvailable, logAiUsage } from "@/lib/ai/runtime";

const schema = z.object({ message: z.string().trim().min(1).max(4000), language: z.enum(["uz", "ru"]).default("uz") });
export async function GET() {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  return NextResponse.json({ active: await isServiceAvailable("general_tutor") });
}
export async function POST(request: NextRequest) {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  let body: z.infer<typeof schema>;
  try { body = schema.parse(await request.json()); } catch { return NextResponse.json({ error: "Savol 1–4000 belgi bo‘lishi kerak." }, { status: 400 }); }
  const instruction = body.language === "ru"
    ? "Ты — доброжелательный учебный наставник. Объясняй понятно, по шагам, приводи примеры. Не выдумывай факты. Отвечай на русском языке."
    : "Siz mehribon va aniq tushuntiradigan o‘quv ustozisiz. Mavzuni bosqichma-bosqich, misollar bilan tushuntiring. Faktlarni uydirmang. O‘zbek tilida javob bering.";
  let usedProvider;
  try {
    const answer = await completeWithProvider("general_tutor", [{ role: "system", content: instruction }, { role: "user", content: body.message }]);
    usedProvider = answer.provider;
    await logAiUsage({ userId: auth.user!.id, service: "general_tutor", provider: answer.provider, inputTokens: answer.result.inputTokens, outputTokens: answer.result.outputTokens, status: answer.usedFallback ? "fallback" : "success" });
    return NextResponse.json({ answer: answer.result.text });
  } catch (error) {
    const known = error instanceof AiRuntimeError ? error : new AiRuntimeError("provider_unavailable", "AI xizmati hozir faol emas.");
    await logAiUsage({ userId: auth.user!.id, service: "general_tutor", status: "error", errorCode: known.code });
    return NextResponse.json({ error: known.message, code: known.code }, { status: known.httpStatus });
  }
}
