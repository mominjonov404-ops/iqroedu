import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/components/auth-layout";

export const metadata: Metadata = { title: "Parolni tiklash vaqtincha o‘chirilgan" };

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      title="Parolni tiklash vaqtincha o‘chirilgan"
      description="Parolni o‘zgartirish funksiyasi hozircha mavjud emas. Keyinroq qayta yoqiladi."
    >
      <Link href="/login" className="btn btn-primary" style={{ width: "100%", textAlign: "center" }}>
        Kirish sahifasiga qaytish
      </Link>
    </AuthLayout>
  );
}
