# IQRO — amalga oshirish rejasi

## Mahsulot va arxitektura
IQRO — O‘zbekiston o‘quvchilari uchun o‘zbek/rus tillarida ishlovchi kengaytiriladigan ta’lim platformasi. Ushbu MVP Next.js App Router, React, TypeScript va Tailwind CSS asosida tuziladi. Ilova Manus Webdev server runtime’ida ishlaydi; PostgreSQL, email/parol autentifikatsiyasi va fayl ombori foydalanuvchi tanlagan Supabase loyihasida bo‘ladi. Supabase manzili, anon/publishable kalit va service-role kaliti faqat server/client uchun tegishli env joylarida saqlanadi; service-role hech qachon client bundle’ga kiritilmaydi. Manus boshqariladigan bazasi ataylab yoqilmaydi: bu Supabase’ni yagona ma’lumot manbai qilib saqlaydi.

Supabase migratsiyalari barcha jadvallar, cheklovlar, indekslar, trigger/funksiyalar va RLS siyosatlarini o‘z ichiga oladi. Client so‘rovlari foydalanuvchi sessiyasi/RLS bilan cheklanadi; privileged admin amallari Route Handler/server-only modullar orqali tekshiriladi. Dastlabki super-admin `mominjonov404@gmail.com` emailiga bog‘lanadi va rolni oddiy foydalanuvchi o‘zgartira olmaydi. AI providerlar kaliti brauzerga qaytmaydi: ilova server-side AES-256-GCM bilan shifrlangan ciphertext saqlaydi, master encryption key esa protected environment secret bo‘ladi. AI chaqiruvlari server orqali, allowlist qilingan faol xizmat/provider assignment va limit/fallback qoidalariga muvofiq amalga oshadi.

## Yetkazish doirasi va cheklovlar
MVP doirasi: premium responsive marketing sahifasi, auth holatlari, o‘quvchi kabineti, i18n uz/ru, dark/light mode, AI ustoz va essay oqimlari, essay uchun server-side 2 bepul urinish qoidasi, test/kurs materiallari tuzilmasi, obuna/to‘lovni qo‘lda tasdiqlash va alohida server-side himoyalangan Super Admin bo‘limi. AI provider konfiguratsiyasini qo‘shish/tahrirlash/yoqish/o‘chirish/testlash, service assignment, fallback tartibi, sarf/foydalanish loglari hamda audit log ko‘zda tutiladi. To‘lovda karta rekvizitlari va chek yuklash/admin tasdiqlash ishlatiladi; Click/Payme avtomatik gateway hozir ulanmaydi. Rasmiy DTM kontenti deb da’vo qilinmaydi.

Haqiqiy tashqi integratsiyalar Supabase loyihasi, email tasdiqlash sozlamalari, server secret’lari va provider API kalitlari talab qiladi. Bular bo‘lmasa, kod va migratsiya tayyor bo‘lsa-da, haqiqiy auth/AI/to‘lovni ishlayapti deb ko‘rsatmaymiz. Admin statistikasi faqat mavjud yozuvlardan hisoblanadi. API narxlari aniq tasdiqlanmagan bo‘lsa, xarajat taxminiy sifatida belgilanadi.

## Tuzilma
- `app/`: landing, auth, dashboard, ta’lim bo‘limlari, `/super-admin` sahifalari va `api/` Route Handler’lar.
- `components/`: navigatsiya, dashboard/admin shell, formalar, holat komponentlari va UI primitives.
- `lib/supabase/`: browser/server client va middleware/session yordamchilari.
- `lib/auth/`, `lib/ai/`, `lib/billing/`, `lib/i18n/`: server authorization, provider adapter/router, limit va obuna qoidalari, tarjimalar.
- `supabase/migrations/`: SQL sxema, RLS va seed/config uchun xavfsiz migratsiyalar.
- `public/manus-routes.json`: ilovaning barcha sahifa route’lari manifesti.
- `README.md`, `.env.example`, `TODO.md`, `plan.md`: ishga tushirish, secrets va ish holati hujjatlari.

## Dizayn yo‘nalishi
Uch dizayn variantidan tanlov: **Central Asian editorial / learning atelier** (ehtimol 0.04): atlas naqshlarini juda nozik geometrik aksent sifatida qo‘llagan, o‘qishga qulay premium ta’lim paneli; **neo-brutalist classroom** (0.03): qalin chiziq va yorqin bloklar; **soft glass academy** (0.02): yengil shaffof kartalar va gradientlar. Tanlangan: Central Asian editorial / learning atelier.

- **Design Movement:** zamonaviy tahririyat dizayni va O‘zbekiston hunarmandchiligining minimal geometrik ishoralari.
- **Core Principles:** ravshan ierarxiya; iliq, ishonchli ranglar; zich ma’lumotni yengil o‘qish; desktop va mobil orasida uzluksiz navigatsiya.
- **Color Philosophy:** foydalanuvchi bergan IQRO logotipiga mos chuqur navy ishonch va diqqatni beradi; oltin urg‘u bilim, yutuq va premium xizmatni ifodalaydi; oqish paper sathlar esa uzoq o‘qishga qulay.
- **Layout Paradigm:** dashboardda chap vertikal navigatsiya va mazmunga mos keng ish maydoni; landingda tahririyatga xos asimmetrik hero; mobil pastki navigatsiya.
- **Signature Elements:** IQRO harfi ichidagi ochiq kitob/yorug‘lik nuri belgisi; kartalarda nozik atlasga ishora qiluvchi burchak chiziqlari; emerald progress halqalari.
- **Interaction Philosophy:** birlamchi amallar aniq, formalar qisqa; muvaffaqiyat/xato/loading/empty holatlari ochiq ko‘rsatiladi; xavfli admin amallar tasdiqlanadi.
- **Animation:** qisqa 160–220 ms opacity/translate; progress yumshoq o‘sadi; `prefers-reduced-motion` hurmat qilinadi; bezakli uzoq animatsiya yo‘q.
- **Typography System:** Inter yoki mos sans-serif UI uchun; serif/editorial display faqat katta sarlavhalarda; Uzbek apostrof va Cyrillic glyphlar to‘liq qo‘llanadi.
- **Brand Essence:** O‘zbekiston o‘quvchilariga bilim, mashq va AI ustozni bir joyga jamlaydigan ishonchli platforma. Shaxsiyati: ziyrak, iliq, intizomli.
- **Brand Voice:** aniq va rag‘batlantiruvchi, balandparvoz emas. Misollar: “Bugun bir mavzuni chuqurroq o‘rganing.” “Xatolar — keyingi qadamni ko‘rsatadi.”
- **Wordmark & Logo:** ochiq kitob sahifalaridan shakllangan minimal IQRO monogramma; logotip matni maxsus oraliq/og‘irlik bilan.
- **Signature Brand Color:** IQRO oltin `#E4A62B`, chuqur navy `#101A2B` bilan juftlangan.

## Amalga oshirish oqimi
1. Ilova skeleti, global dizayn tizimi, landing, i18n/theme va route manifest.
2. Supabase env/clients, auth/session, profile/role, schema migrations/RLS.
3. Admin shell va super-admin himoyasi, AI provider vault, assignment, health test va audit.
4. AI ustoz/essay endpointlari, server-side free quota, usage/cost logging va fallback.
5. Kurs/test o‘quvchi oqimlari, obuna/to‘lov qo‘lda tasdiqlash.
6. README/env namuna, diagnostika/build/HTTP tekshiruvlari, yechilmagan tashqi sozlamalarni aniq qayd etish.
