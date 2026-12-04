import Link from "next/link";
import { ArrowLeft, BookOpenCheck } from "lucide-react";
import { Brand, ThemeLanguageControls } from "@/components/app-shell";

export function AuthLayout({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <main style={{minHeight:"100vh",display:"grid",gridTemplateRows:"auto 1fr",background:"var(--surface-2)"}}>
    <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px max(20px,calc((100vw - 1120px)/2)"}}><Brand/><div className="top-actions"><ThemeLanguageControls/></div></header>
    <div className="container" style={{display:"grid",placeItems:"center",paddingTop:28,paddingBottom:54}}><section className="form-card" style={{width:"min(100%,520px)"}}>
      <Link href="/" className="muted" style={{display:"inline-flex",alignItems:"center",gap:7,fontSize:".85rem",marginBottom:22}}><ArrowLeft size={15}/> Bosh sahifa</Link>
      <div className="feature-icon"><BookOpenCheck size={22}/></div><h1 style={{fontSize:"2rem"}}>{title}</h1><p className="muted" style={{marginTop:10,marginBottom:22}}>{description}</p>{children}
    </section></div>
  </main>;
}
