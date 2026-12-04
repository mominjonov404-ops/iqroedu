# IQRO — ta’lim platformasi MVP

IQRO — O‘zbekiston o‘quvchilari uchun o‘zbekcha va ruscha ta’lim platformasi. Ilova Next.js App Router, React, TypeScript va Tailwind CSS v4 asosida yaratilgan. Supabase Auth/PostgreSQL uchun client, migration va RLS tayanchlari mavjud; Storage oqimi hali ulanmagan.

## Mahalliy ishga tushirish

1. Node.js 20+ va pnpm 11 o‘rnating.
2. `pnpm install` buyrug‘ini bajaring.
3. `.env.example` faylidan `.env.local` nusxasini yarating.
4. Supabase loyiha URL’i, anonim/public key va service-role key’ni tegishli qiymatlar bilan sozlang. Service-role key’ni hech qachon `NEXT_PUBLIC_` nomi bilan boshlamang, brauzerga yubormang yoki GitHub’ga yuklamang.
5. Supabase SQL Editor’da `supabase/migrations/0001_initial_schema.sql` migratsiyasini bajaring.
6. Supabase Auth sozlamalarida email tasdiqlashni yoqing va ruxsat etilgan yo‘naltirish manzillariga `http://localhost:3000/auth/callback` ni qo‘shing.
7. `AI_CREDENTIALS_MASTER_KEY` uchun server muhitida `openssl rand -base64 32` bilan alohida 32 baytli kalit yarating. Uni repoga yoki chatga joylamang.
8. `pnpm dev` buyrug‘i bilan ilovani ishga tushiring.

Supabase muhit o‘zgaruvchilari kiritilmaguncha haqiqiy autentifikatsiya va ma’lumotlar bazasi so‘rovlari ishlamaydi. Bu holatda ilova demo statistika yoki soxta ma’lumot ko‘rsatmaydi.

## Birinchi Super Admin

Super Admin uchun ruxsat etilgan email: `mominjonov404@gmail.com`. Ushbu manzil bilan Supabase Auth’da hisob yarating va emailni tasdiqlang. Ma’muriy sahifalar va API’lar emailni serverda tekshiradi; migration ichidagi RLS siyosatlari ham shu manzilni nazorat qiladi. Hech qanday admin paroli kodga kiritilmagan. Production’da email tasdiqlashni va kuchli, alohida parolni talab qiling.

## Hozirgi integratsiya chegaralari

- `.env.local` sozlanmaguncha Supabase Auth va database bilan ishlash tasdiqlanmagan.
- AI provider kalitlari serverda AES-256-GCM bilan shifrlanishi uchun Supabase server kalitlari va `AI_CREDENTIALS_MASTER_KEY` kerak.
- AI provider sinovi hozir OpenAI Chat Completions formatiga mos providerlar uchungina ishlaydi. SSRF xavfini cheklash uchun API Base URL faqat ruxsat etilgan HTTPS provider hostlariga ulanadi; Gemini/Claude kabi alohida protokollar adapteri yoki o‘zboshimcha endpoint ishlaydi deb hisoblamang.
- Tarif sahifasida 19 000 so‘m va 29 000 so‘m shartlari ko‘rsatiladi. Click/Payme avtomatik gateway, chek yuklash/tasdiqlash va obuna muddatini majburiy tekshirish backend oqimlari hali tugallanmagan.
- Kurs/test kontenti bazaga qo‘shilmaguncha sahifalar bo‘sh holatni ko‘rsatadi; AI yaratgan savollar rasmiy DTM savoli deb belgilanmaydi.

## Telefonda GitHub’ga joylash

Batafsil ko‘rsatma uchun [`GITHUB_PHONE_GUIDE.md`](./GITHUB_PHONE_GUIDE.md) fayliga qarang. `.env.local`, service-role key, AI kaliti va `AI_CREDENTIALS_MASTER_KEY` ni GitHub’ga joylamang.
