"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UserRound } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { SetupNotice } from "@/components/system-status";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/browser";
export default function ProfilePage(){const [email,setEmail]=useState("");const [error,setError]=useState("");const router=useRouter();useEffect(()=>{if(!isSupabaseConfigured())return;createSupabaseBrowserClient().auth.getUser().then(({data,error})=>{if(error)setError(error.message);else setEmail(data.user?.email??"");});},[]);async function logout(){try{await createSupabaseBrowserClient().auth.signOut();router.replace("/");router.refresh();}catch(e){setError(e instanceof Error?e.message:"Chiqishda xato.");}}return <AppShell><div className="page-head"><div><div className="eyebrow">SHAXSIY SOZLAMALAR</div><h1 style={{marginTop:9}}>Profil</h1></div></div>{!isSupabaseConfigured()&&<SetupNotice/>}<section className="panel" style={{marginTop:18,maxWidth:650}}><span className="feature-icon"><UserRound size={22}/></span><h3>Hisob ma’lumotlari</h3><p className="muted" style={{marginTop:7}}>Email: {email||"Supabase ulanishini kutmoqda"}</p>{error&&<div className="alert" style={{marginTop:14}}>{error}</div>}<button className="btn btn-outline" onClick={logout} style={{marginTop:20}}>Tizimdan chiqish</button></section></AppShell>;}
