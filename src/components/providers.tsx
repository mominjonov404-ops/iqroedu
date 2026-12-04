"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

type Locale = "uz" | "ru";
type Theme = "light" | "dark";
type AppContextValue = {
  locale: Locale;
  theme: Theme;
  toggleLocale: () => void;
  toggleTheme: () => void;
  t: (key: keyof typeof copy.uz) => string;
};

const copy = {
  uz: {
    dashboard: "Bosh sahifa", courses: "Kurslar", tests: "Testlar", tutor: "AI ustoz", essay: "Essay tekshirish",
    subscription: "Obuna", admin: "Super Admin", adminAi: "AI boshqaruvi", welcome: "Xush kelibsiz",
    dashboardSubtitle: "Bugungi o‘qish rejangiz va natijalaringiz shu yerda.", myCourses: "Mening kurslarim", myProgress: "Mening rivojlanishim",
    quickActions: "Tezkor amallar", recentActivity: "So‘nggi faollik", noActivity: "Hozircha faollik yo‘q",
    noActivityHelp: "Kurs yoki testni boshlaganingizda natijalar shu yerda ko‘rinadi.", setupNeeded: "Tizim sozlanishi kerak",
    setupHelp: "Haqiqiy ma’lumotlarni ko‘rsatish uchun Supabase loyihasini ulash va hisobga kirish talab qilinadi.",
    profile: "Profil", language: "Til", settings: "Sozlamalar", startLearning: "O‘rganishni boshlash", viewAll: "Barchasini ko‘rish",
    english: "Ingliz tili", russian: "Rus tili", aiLearning: "AI o‘rganish", examPrep: "DTM tayyorgarlik",
  },
  ru: {
    dashboard: "Главная", courses: "Курсы", tests: "Тесты", tutor: "AI-учитель", essay: "Проверка эссе",
    subscription: "Подписка", admin: "Суперадмин", adminAi: "Управление AI", welcome: "Добро пожаловать",
    dashboardSubtitle: "Ваш учебный план и результаты на сегодня.", myCourses: "Мои курсы", myProgress: "Мой прогресс",
    quickActions: "Быстрые действия", recentActivity: "Последняя активность", noActivity: "Пока нет активности",
    noActivityHelp: "Результаты появятся здесь после начала курса или теста.", setupNeeded: "Требуется настройка системы",
    setupHelp: "Для реальных данных подключите проект Supabase и войдите в аккаунт.",
    profile: "Профиль", language: "Язык", settings: "Настройки", startLearning: "Начать обучение", viewAll: "Посмотреть все",
    english: "Английский", russian: "Русский", aiLearning: "Изучение AI", examPrep: "Подготовка к экзамену",
  },
} as const;

const Context = createContext<AppContextValue | null>(null);

export function AppProviders({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("uz");
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const savedLocale = window.localStorage.getItem("iqro-locale");
    const savedTheme = window.localStorage.getItem("iqro-theme");
    if (savedLocale === "uz" || savedLocale === "ru") setLocale(savedLocale);
    if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = locale;
    window.localStorage.setItem("iqro-theme", theme);
    window.localStorage.setItem("iqro-locale", locale);
  }, [theme, locale]);

  const value = useMemo<AppContextValue>(() => ({
    locale,
    theme,
    toggleLocale: () => setLocale((current) => current === "uz" ? "ru" : "uz"),
    toggleTheme: () => setTheme((current) => current === "light" ? "dark" : "light"),
    t: (key) => copy[locale][key],
  }), [locale, theme]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useApp() {
  const context = useContext(Context);
  if (!context) throw new Error("useApp must be used inside AppProviders");
  return context;
}
