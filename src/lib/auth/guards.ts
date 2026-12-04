import "server-only";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isCurrentUserSuperAdmin } from "@/lib/auth/admin";

export async function requireUser() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return { supabase: null, user: null, response: NextResponse.json({ error: "Supabase Auth sozlanmagan." }, { status: 503 }) };
  }
  let supabase;
  try { supabase = await createSupabaseServerClient(); }
  catch { return { supabase: null, user: null, response: NextResponse.json({ error: "Supabase Auth hozir mavjud emas." }, { status: 503 }) }; }
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return { supabase, user: null, response: NextResponse.json({ error: "Kirish talab qilinadi." }, { status: 401 }) };
  return { supabase, user, response: null };
}

export async function requireAdmin() {
  const result = await requireUser();
  if (result.response) return result;
  if (!await isCurrentUserSuperAdmin()) return { ...result, response: NextResponse.json({ error: "Ruxsat berilmagan." }, { status: 403 }) };
  return result;
}
