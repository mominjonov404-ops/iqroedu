"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Bot, Check, CheckCircle2, ChevronRight, FileCheck2, Languages, LibraryBig, Target, TrendingUp, WalletCards, type LucideIcon } from "lucide-react";
import { LandingHeader, Brand } from "@/components/app-shell";
import { useApp } from "@/components/providers";

type Feature = { icon: LucideIcon; title: string; desc: string };
type Pathway = { mark: string; title: string; desc: string };

export default function HomePage() {
  const { locale } = useApp();
  const ru = locale === "ru";
  const features: Feature[] = ru ? [
    { icon: Bot, title: "AI-наставник", desc: "Объясняет сложные темы, приводит примеры и разбирает ошибки." },
    { icon: FileCheck2, title: "Проверка эссе", desc: "Грамматика, структура, словарь и рекомендации в одном разборе." },
    { icon: Target, title: "Тесты и подготовка", desc: "Практика по предметам и темам с историей результатов." },
    { icon: TrendingUp, title: "Личный прогресс", desc: "Курсы, результаты и подписка в едином кабинете." },
  ] : [
    { icon: Bot, title: "AI ustoz", desc: "Murakkab mavzuni tushuntiradi, misol keltiradi va xatoni izohlaydi." },
    { icon: FileCheck2, title: "Essay tekshiruvi", desc: "Grammatika, tuzilish, lug‘at va tavsiyalar — bitta tahlilda." },
    { icon: Target, title: "Test va tayyorgarlik", desc: "Fan va mavzu bo‘yicha mashq, natija tarixi bilan." },
    { icon: TrendingUp, title: "Shaxsiy rivojlanish", desc: "Kurslar, natijalar va obuna — yagona kabinetda." },
  ];
  const paths: Pathway[] = ru ? [
    { mark: "EN", title: "Английский язык", desc: "Уровень, практика и новые слова." },
    { mark: "РУ", title: "Русский язык", desc: "Грамматика и разговорная практика." },
    { mark: "AI", title: "Искусственный интеллект", desc: "Основы ИИ через понятные задания." },
    { mark: "DTM", title: "Подготовка к экзамену", desc: "Тематические тесты и разбор ответов." },
    { mark: "+", title: "Другие предметы", desc: "Новые направления будут добавляться постепенно." },
    { mark: "UZ", title: "На двух языках", desc: "Интерфейс на узбекском и русском." },
  ] : [
    { mark: "EN", title: "Ingliz tili", desc: "Daraja, mashqlar va yangi so‘zlar." },
    { mark: "РУ", title: "Rus tili", desc: "Grammatika va muloqot mashqlari." },
    { mark: "AI", title: "Sun’iy intellekt", desc: "AI asoslarini tushunarli topshiriqlar bilan." },
    { mark: "DTM", title: "Imtihonga tayyorlanish", desc: "Mavzuli testlar va javob tahlili." },
    { mark: "+", title: "Boshqa fanlar", desc: "Yangi yo‘nalishlar bosqichma-bosqich qo‘shiladi." },
    { mark: "UZ", title: "Ikki tilda", desc: "Interfeys o‘zbekcha va ruscha." },
  ];

  return <>
    <LandingHeader />
    <main>
      <section className="hero"><div className="container hero-grid">
        <div className="hero-copy"><div className="eyebrow">{ru ? "ОБРАЗОВАНИЕ · ПОНЯТНО · В ОДНОМ МЕСТЕ" : "TA’LIM · TUSHUNARLI · BIR JOYDA"}</div>
          <h1>{ru ? <>Учитесь <span>в своём</span> ритме.</> : <>Bilim sari <span>o‘z</span> sur’atingizda.</>}</h1>
          <p className="hero-lead">{ru ? "AI-наставник, курсы и подготовка к экзаменам — единая учебная среда для школьников Узбекистана." : "AI ustoz, kurslar va imtihon tayyorgarligi — O‘zbekiston o‘quvchilari uchun yagona ta’lim muhiti."}</p>
          <div className="hero-actions"><Link href="/signup" className="btn btn-primary">{ru ? "Создать аккаунт" : "Hisob yaratish"}<ArrowRight size={18}/></Link><a href="#imkoniyatlar" className="btn btn-outline">{ru ? "Узнать о платформе" : "Platforma bilan tanishish"}<ChevronRight size={17}/></a></div>
          <div className="hero-points"><span><CheckCircle2 size={17}/>{ru ? "Узбекский и русский" : "O‘zbekcha va ruscha"}</span><span><CheckCircle2 size={17}/>{ru ? "Первые 2 проверки эссе бесплатно" : "Essayning ilk 2 tahlili bepul"}</span></div>
        </div>
        <div className="hero-art" aria-label="IQRO brend logotipi"><div className="hero-orbit"/><div className="hero-logo-card"><img src="/iqro-logo.webp" alt="IQRO — ochiq kitob va bilim ramzi"/></div>
          <div className="floating-card float-top"><span className="float-icon"><Bot size={19}/></span><span>{ru ? "AI-поддержка" : "AI ko‘magi"}<small>{ru ? "В вашем учебном ритме" : "O‘qish jarayonida"}</small></span></div>
          <div className="floating-card float-bottom"><span className="float-icon"><BookOpen size={19}/></span><span>{ru ? "Ваше пространство знаний" : "Bilimlar makoningiz"}<small>{ru ? "Курсы · тесты · прогресс" : "Kurs · test · natijalar"}</small></span></div>
        </div>
      </div></section>
      <div className="trust-strip"><div className="container trust-inner"><span>{ru ? "Одна среда для повседневного обучения" : "Kundalik ta’lim uchun yagona muhit"}</span><div className="trust-pill"><Languages size={17}/>{ru ? "Два языка" : "Ikki til"}</div><div className="trust-pill"><LibraryBig size={17}/>{ru ? "Курсы и практика" : "Kurs va amaliyot"}</div><div className="trust-pill"><WalletCards size={17}/>{ru ? "Понятные тарифы" : "Aniq tariflar"}</div></div></div>
      <section className="section" id="imkoniyatlar"><div className="container"><div className="section-heading"><div><div className="eyebrow">{ru ? "ЧЕМ ПОМОГАЕТ IQRO" : "IQRO NIMA BERADI"}</div><h2 style={{marginTop:12}}>{ru ? "Весь учебный путь — рядом" : "Ta’lim yo‘li — bir joyda"}</h2></div><p>{ru ? "Переходите от объяснения к практике и отслеживайте свой прогресс." : "Mavzuni tushunishdan mashq qilishgacha — rivojlanishingizni bir joyda kuzating."}</p></div><div className="feature-grid">{features.map(({icon:Icon,title,desc})=><article className="feature-card" key={title}><div className="feature-icon"><Icon size={23}/></div><h3>{title}</h3><p>{desc}</p></article>)}</div></div></section>
      <section className="section pathways" id="yonalishlar"><div className="container"><div className="section-heading"><div><div className="eyebrow">{ru ? "УЧЕБНЫЕ НАПРАВЛЕНИЯ" : "TA’LIM YO‘NALISHLARI"}</div><h2 style={{marginTop:12}}>{ru ? "Выберите свой маршрут" : "O‘zingizga mos yo‘lni tanlang"}</h2></div><p>{ru ? "Начните с нужного направления и добавляйте новые по мере роста." : "Kerakli yo‘nalishdan boshlang, maqsadlaringiz bilan birga kengaytiring."}</p></div><div className="path-grid">{paths.map(({mark,title,desc})=><article className="path-card" key={title}><div className="path-mark">{mark}</div><div><h3>{title}</h3><p>{desc}</p></div></article>)}</div></div></section>
      <section className="section"><div className="container"><div className="ai-banner"><div><div className="eyebrow">{ru ? "ВАШ AI-НАСТАВНИК" : "SIZNING AI USTOZINGIZ"}</div><h2>{ru ? "Не просто ответ — понимание." : "Faqat javob emas — tushuncha."}</h2><p>{ru ? "Задайте вопрос, попросите разобрать пример или создать упражнение. AI-помощник объясняет на узбекском и русском." : "Savol bering, misolni tahlil qildiring yoki mashq so‘rang. AI yordamchi o‘zbekcha va ruscha tushuntira oladi."}</p><Link href="/ai-tutor" className="btn btn-primary" style={{marginTop:24}}>{ru ? "Как работает наставник" : "AI ustozni ko‘rish"}<ArrowRight size={17}/></Link></div>
        <div className="ai-demo"><div className="ai-demo-head"><span className="ai-dot"/><strong>{ru ? "AI-наставник IQRO" : "IQRO AI ustoz"}</strong><span className="badge gold" style={{marginLeft:"auto"}}>{ru ? "Пример" : "Namuna"}</span></div><div className="chat-bubble">{ru ? "Объясни, как образуется Past Simple." : "Past Simple qanday yasalishini tushuntir."}</div><div className="chat-bubble right">{ru ? "В Past Simple к правильному глаголу обычно добавляется -ed. Например: play → played." : "Past Simple’da odatiy fe’lga ko‘pincha -ed qo‘shiladi. Masalan: play → played."}</div><div className="ai-input">{ru ? "Задайте вопрос…" : "Savolingizni yozing…"}</div></div>
      </div></div></section>
      <section className="section pathways" id="tariflar"><div className="container"><div className="section-heading" style={{justifyContent:"center",textAlign:"center"}}><div><div className="eyebrow">{ru ? "ПРОЗРАЧНЫЕ УСЛОВИЯ" : "SHAFFOF SHARTLAR"}</div><h2 style={{marginTop:12}}>{ru ? "Понятная подписка" : "Tushunarli obuna"}</h2><p style={{margin:"12px auto 0"}}>{ru ? "Первые две проверки эссе — бесплатно. Перед оплатой покажем срок и условия." : "Essay tekshiruvining dastlabki ikki martasi bepul. To‘lovdan oldin muddat va shartlar ko‘rsatiladi."}</p></div></div>
        <div className="pricing-grid"><article className="price-card"><span className="price-tag">{ru ? "ПЕРВЫЙ МЕСЯЦ" : "BIRINCHI OY"}</span><div className="price-amount">19 000 <small>so‘m / {ru ? "мес." : "oy"}</small></div><p className="muted" style={{marginTop:8}}>{ru ? "Стартовый тариф IQRO" : "IQRO bilan boshlash tarifi"}</p><div className="price-list"><span><Check size={16}/>{ru ? "Учебные сервисы и AI" : "AI va ta’lim xizmatlari"}</span><span><Check size={16}/>{ru ? "2 бесплатные проверки эссе" : "Essay: 2 ta bepul tahlil"}</span><span><Check size={16}/>{ru ? "Условия до оплаты" : "Obuna shartlari oldindan"}</span></div><Link href="/signup" className="btn btn-outline" style={{width:"100%"}}>{ru ? "Продолжить" : "Davom etish"}</Link></article>
          <article className="price-card featured"><span className="price-tag">{ru ? "СЛЕДУЮЩИЕ МЕСЯЦЫ" : "KEYINGI OYLAR"}</span><div className="price-amount">29 000 <small>so‘m / {ru ? "мес." : "oy"}</small></div><p className="muted" style={{marginTop:8}}>{ru ? "Продолжайте учиться каждый месяц" : "Har oy o‘qishni davom ettiring"}</p><div className="price-list"><span><Check size={16}/>{ru ? "Учебные сервисы и AI" : "AI va ta’lim xizmatlari"}</span><span><Check size={16}/>{ru ? "Курсы и тесты в кабинете" : "Test va kurslar kabineti"}</span><span><Check size={16}/>{ru ? "Статус оплаты в кабинете" : "To‘lov holati kabinetda"}</span></div><Link href="/signup" className="btn btn-primary" style={{width:"100%"}}>{ru ? "Создать аккаунт" : "Hisob yaratish"}<ArrowRight size={17}/></Link></article>
        </div></div></section>
      <section className="section"><div className="container"><div className="cta-band"><div><div className="eyebrow">{ru ? "НАЧНИТЕ С ОДНОГО ШАГА" : "BIR QADAMDAN BOSHLANG"}</div><h2 style={{marginTop:10}}>{ru ? "Ваш следующий урок начинается здесь." : "Keyingi darsingiz shu yerdan boshlanadi."}</h2><p>{ru ? "Создайте аккаунт и выберите направление." : "Hisob oching va yo‘nalishingizni tanlang."}</p></div><Link href="/signup" className="btn btn-dark">{ru ? "Зарегистрироваться" : "Ro‘yxatdan o‘tish"}<ArrowRight size={17}/></Link></div></div></section>
    </main>
    <footer className="footer"><div className="container footer-inner"><Brand/><div>{ru ? "Для обучения и роста, шаг за шагом." : "O‘rganish va rivojlanish uchun, bosqichma-bosqich."}</div><div className="footer-links"><Link href="/login">{ru ? "Войти" : "Kirish"}</Link><Link href="/signup">{ru ? "Регистрация" : "Ro‘yxatdan o‘tish"}</Link></div></div></footer>
  </>;
}
