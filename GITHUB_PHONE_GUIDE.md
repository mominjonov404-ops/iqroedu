# IQRO loyihasini telefondan GitHub’ga joylash

## GitHub Mobile orqali

1. GitHub ilovasida hisobingizga kiring, `+` tugmasini bosing va **New repository** ni tanlang.
2. Ombor nomini `iqro-platform` deb belgilang va maxfiylik uchun hozircha **Private** ni tanlang.
3. Ombor yaratilgach, telefon brauzerida uni oching. **Add file → Upload files** orqali loyiha fayllarini yuklang. Ko‘p faylli papkalarni telefondan yuklash qiyin bo‘lsa, ZIP’ni ochib fayllarni GitHub veb-sahifasiga yuboring.
4. Quyidagilar kiritilganini tekshiring: `README.md`, `src/`, `public/`, `supabase/migrations/`, `package.json`, `pnpm-lock.yaml`, `.env.example`.
5. Commit xabarini `IQRO MVP boshlang‘ich versiyasi` deb yozib, commit qiling.

## Maxfiy ma’lumotlarni himoyalash

Quyidagilarni GitHub’ga hech qachon yuklamang: `.env.local`, Supabase service-role key, AI provider API kalitlari, `AI_CREDENTIALS_MASTER_KEY`, foydalanuvchi parollari va to‘lov cheklari. Faqat haqiqiy maxfiy qiymatlarsiz namunaviy `.env.example` faylini qoldiring. Kalit ommaga chiqib ketsa, uni darhol tegishli xizmatda bekor qilib, yangisini yarating.

## Hosting muhitini sozlash

Hosting xizmatining maxfiy muhit sozlamalarida quyidagilarni alohida kiriting: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `AI_CREDENTIALS_MASTER_KEY`. Service-role va master key faqat server tomonida qolishi kerak. Production’ga joylashdan oldin migration’ni bir marta qo‘llang va Supabase Auth ruxsat etilgan redirect URL’lariga production saytingizning `/auth/callback` manzilini qo‘shing. Build jurnallariga maxfiy qiymatlarni chiqarmang.
