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

## Hozirgi integratsiya holati va chegaralari

- Supabase Auth/PostgreSQL integratsiyasi va `iqro_` prefiksli migratsiyalar ulangan. Hisoblar umumiy Supabase Auth’dan foydalanadi; IQRO ma’lumotlari `public` sxemasidagi alohida jadvallarda saqlanadi.
- Qo‘lda obuna to‘lovi backend oqimi mavjud: server 19 000 so‘mlik birinchi yoki 29 000 so‘mlik keyingi oylik summani belgilaydi, chekni private IQRO Storage bucket’iga saqlaydi, admin tasdig‘i to‘lovni va obunani transaction ichida yangilaydi va auditga yozadi. To‘lov usullarini admin qo‘shishi kerak. Click/Payme avtomatik gateway ulanmagan.
- AI ustoz va essay backend’i faol, sog‘lom, biriktirilgan OpenAI-compatible provider’ni serverda chaqirishi, ruxsat berilgan zaxira provider’ga o‘tishi va usage log yozishi mumkin. Essay uchun 2 bepul urinish server-side tekshiriladi. Haqiqiy ishlashi uchun `AI_CREDENTIALS_MASTER_KEY` protected secret sifatida sozlanishi va admin panelda mos provider kalit/modeli qo‘shilishi kerak.
- AI adapteri hozir OpenAI Chat Completions formatiga mos providerlar uchungina ishlaydi; Gemini/Claude’ning alohida protokollari implementatsiya qilinmagan. SSRF xavfini cheklash uchun Base URL allowlist’dagi HTTPS hostlardan bo‘lishi shart. Xarajat faqat provider narxi kiritilganida taxmin qilinadi.
- Password recovery UI vaqtincha o‘chirilgan; Supabase redirect manzili tuzatilgandan keyin qayta yoqiladi. Eski `selloplace.onrender.com` URL umumiy Supabase loyihasiga tegishli bo‘lgani uchun saqlab qolinadi.
- Kurs/test kontenti bazaga qo‘shilmaguncha sahifalar bo‘sh holatni ko‘rsatadi; AI yaratgan savollar rasmiy DTM savoli deb belgilanmaydi. Real to‘lov yoki tashqi AI chaqiruvi bilan bu o‘zgarishlarda sinov qilinmagan.

## Telefonda GitHub’ga joylash

Batafsil ko‘rsatma uchun [`GITHUB_PHONE_GUIDE.md`](./GITHUB_PHONE_GUIDE.md) fayliga qarang. `.env.local`, service-role key, AI kaliti va `AI_CREDENTIALS_MASTER_KEY` ni GitHub’ga joylamang.
