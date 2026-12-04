import { BookOpen, Brain, Languages, Target } from "lucide-react";
import { FeaturePage } from "@/components/feature-page";
import { EmptyState } from "@/components/system-status";
export const metadata = { title: "Kurslar" };
const categories = [{title:"Ingliz tili",Icon:Languages},{title:"Rus tili",Icon:Languages},{title:"AI o‘rganish",Icon:Brain},{title:"DTM tayyorgarlik",Icon:Target}];
export default function CoursesPage(){return <FeaturePage title="Kurslar" eyebrow="O‘QUV MATERIALLARI" subtitle="Matnli darslar, interaktiv mashqlar va bilimni mustahkamlash." Icon={BookOpen}><div className="grid-2">{categories.map(({title,Icon})=><div className="course-row" key={title}><span className="course-icon"><Icon size={20}/></span><div><h3>{title}</h3><p>Kurs materiallari tayyorlangach shu yerda chiqadi.</p></div></div>)}</div><div style={{height:16}}/><EmptyState title="Kurs katalogi hali bo‘sh">Admin paneldan haqiqiy kurslar kiritilgach o‘quvchi bu sahifadan tanlay oladi.</EmptyState></FeaturePage>;}
