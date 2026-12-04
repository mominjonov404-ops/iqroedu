"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const isLogin = mode === "login";
  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(""); setMessage(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim().toLowerCase();
    const password = String(form.get("password") ?? "");
    try {
      const supabase = createSupabaseBrowserClient();
      if (isLogin) {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        const next = params.get("next");
        const destination = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
        router.replace(destination); router.refresh();
      } else {
        const { data, error: authError } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth/callback` } });
        if (authError) throw authError;
        if (data.session) { router.replace("/dashboard"); router.refresh(); }
        else setMessage("Email manzilingizga tasdiqlash havolasi yuborildi. Xatdagi havolani ochib ro‘yxatdan o‘tishni yakunlang.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "So‘rov bajarilmadi. Qayta urinib ko‘ring.");
    } finally { setBusy(false); }
  };
  return <form onSubmit={onSubmit}>
    {error && <div className="alert" role="alert">{error}</div>}
    {message && <div className="success" role="status">{message}</div>}
    <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required placeholder="siz@example.com"/></div>
    <div className="field"><label htmlFor="password">Parol</label><input id="password" name="password" type="password" autoComplete={isLogin ? "current-password" : "new-password"} required minLength={8} placeholder="Kamida 8 ta belgi"/>{!isLogin && <span className="field-help">Kamida 8 ta belgi ishlating.</span>}</div>
    <button className="btn btn-primary" type="submit" disabled={busy} style={{width:"100%",marginTop:8}}>{busy ? "Kuting…" : isLogin ? "Kirish" : "Hisob yaratish"}</button>
    {isLogin && <p className="field-help" style={{textAlign:"center",marginTop:14}}>Parol esdan chiqdimi? <Link href="/forgot-password" className="gold-text">Tiklash</Link></p>}
  </form>;
}
