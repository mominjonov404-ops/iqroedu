import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { AuthLayout } from "@/components/auth-layout";
export const metadata: Metadata = { title: "Kirish" };
export default function LoginPage() { return <AuthLayout title="IQRO’ga kiring" description="O‘qishni davom ettirish uchun email va parolingizni kiriting."><Suspense><AuthForm mode="login"/></Suspense><p className="muted" style={{textAlign:"center",marginTop:20,fontSize:".9rem"}}>Hisobingiz yo‘qmi? <a className="gold-text" href="/signup">Ro‘yxatdan o‘ting</a></p></AuthLayout>; }
