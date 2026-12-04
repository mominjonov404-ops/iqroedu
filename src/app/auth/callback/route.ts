import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function safeNextPath(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const destination = new URL(safeNextPath(request.nextUrl.searchParams.get("next")), request.url);
  if (code) {
    try {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(destination);
    } catch { /* Fall through to a safe login redirect. */ }
  }
  const login = new URL("/login", request.url);
  login.searchParams.set("confirmed", "false");
  return NextResponse.redirect(login);
}
