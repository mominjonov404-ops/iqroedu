import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/components/auth-layout";

export const metadata: Metadata = { title: "Parolni tiklash vaqtincha o‘chirilgan" };

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      title="Parolni tiklash vaqtincha o‘chirilgan"
      description="Parolni email orqali tiklash funksiyasi hozircha mavjud emas. Keyinroq qayta yoqiladi."
    >
      <p className="muted" style={{ textAlign: "center", marginBottom: 18 }}>
        Hisobingizga kira olmasangiz, keyinroq qayta urinib ko‘ring.
      </p>
      <Link href="/login" className="btn btn-primary" style={{ width: "100%", textAlign: "center" }}>
        Kirish sahifasiga qaytish
      </Link>
    </AuthLayout>
  );
}
