import { FileCheck2 } from "lucide-react";
import { FeaturePage } from "@/components/feature-page";
import { WarningNotice } from "@/components/system-status";
export const metadata = { title: "Testlar" };
export default function TestsPage(){return <FeaturePage title="Test va tayyorgarlik" eyebrow="BILIMNI MUSTAHKAMLASH" subtitle="Fan va mavzu bo‘yicha mashq qiling, natijalarni kuzating." Icon={FileCheck2}><WarningNotice><strong>Kontent holati</strong><p>Test banki hali ulanmagan. AI yaratgan savollar rasmiy DTM savoli sifatida belgilanmaydi.</p></WarningNotice><div style={{height:18}}/><div className="empty-state"><FileCheck2 size={24}/><strong>Testlar bazasi bo‘sh</strong><span>Fanlar, mavzular va tasdiqlangan savollar kiritilgach testni boshlashingiz mumkin.</span></div></FeaturePage>;}
