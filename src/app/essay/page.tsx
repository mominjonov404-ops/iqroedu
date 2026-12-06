import { FileCheck2 } from "lucide-react";
import type { Metadata } from "next";
import { FeaturePage } from "@/components/feature-page";
import { EssayReviewForm } from "@/components/essay-review-form";
export const metadata: Metadata = { title: "Essay tekshirish" };
export default function EssayPage() {
  return <FeaturePage title="Essay tekshirish" eyebrow="MATN USTIDA ISHLANG" subtitle="Grammatika, imlo, lug‘at, gap tuzilishi va yaxshilash tavsiyalari." Icon={FileCheck2}>
    <EssayReviewForm />
  </FeaturePage>;
}
