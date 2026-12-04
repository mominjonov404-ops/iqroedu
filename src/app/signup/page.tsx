import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { AuthLayout } from "@/components/auth-layout";
export const metadata: Metadata = { title: "Ro‘yxatdan o‘tish" };
export default function SignupPage() { return <AuthLayout title="IQRO hisobini yarating" description="Emailingizni tasdiqlang va shaxsiy o‘quv kabinetingizga kiring."><Suspense fallback={<div className="muted">Yuklanmoqda…</div>}><AuthForm mode="signup"/></Suspense><p className="muted" style={{textAlign:"center",marginTop:20,fontSize:".9rem"}}>Hisobingiz bormi? <Link className="gold-text" href="/login">Kirish</Link></p></AuthLayout>; }
