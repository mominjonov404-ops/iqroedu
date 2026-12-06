import { Bot, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { FeaturePage } from "@/components/feature-page";
import { AiTutorForm } from "@/components/ai-tutor-form";
export const metadata: Metadata = { title: "AI ustoz" };
export default function TutorPage() {
  return <FeaturePage title="AI ustoz" eyebrow="SAVOL BERING, TUSHUNIB OLING" subtitle="Mavzuni tushuntirish, misol, mashq va xatolar tahlili." Icon={Bot}>
    <AiTutorForm />
    <div className="security-lock" style={{color:"var(--green)",marginTop:20}}><ShieldCheck size={16}/> API kaliti brauzerga yuborilmaydi. <span>So‘rovlar serverda qayta ishlanadi.</span></div>
  </FeaturePage>;
}
