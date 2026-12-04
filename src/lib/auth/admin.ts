import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const INITIAL_ADMIN_EMAIL = "mominjonov404@gmail.com";

export async function isCurrentUserSuperAdmin(): Promise<boolean> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return false;
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user?.email) return false;
    return user.email.toLowerCase() === INITIAL_ADMIN_EMAIL;
  } catch {
    return false;
  }
}
