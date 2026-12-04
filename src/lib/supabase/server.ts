import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase server client is not configured");
  const cookieStore = await cookies();
  return createServerClient(url, key, {
    cookieOptions: { sameSite: "none", secure: true },
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll(cookiesToSet) {
        try { cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, { ...options, sameSite: "none", secure: true })); }
        catch { /* Server components cannot always write cookies; middleware refreshes them. */ }
      },
    },
  });
}
