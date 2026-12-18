# SHAFFOF TA'MINOT — Tizim arxitekturasi

## 1. Umumiy tuzilma

```
Brauzer (React / Next.js App Router, Uzbek-L)
   │  HTTP-only cookie sessiya (st_session, 8 soat)
   ▼
Next.js Server (App Router + Route Handlers /api/*)
   ├── src/lib/server/core.ts    — autentifikatsiya, ruxsat, tenant chegarasi, audit yozuvchi
   ├── src/lib/server/rules.ts   — tasdiqlash qoidalari dvigateli
   ├── src/lib/server/ai.ts      — izohlanadigan risk tahlili + zaxira prognozi
   ├── src/lib/server/derive.ts  — bootstrap: risk sinxronlash, bildirishnomalar, prognoz
   └── src/db/schema.ts          — Drizzle ORM sxemasi
   ▼
PostgreSQL (bitta jismoniy baza, muassasa bo'yicha mantiqiy ajratilgan)
```

## 2. Ko'p muassasalik (multi-tenant)

* Har bir jadvalda `institution_id` ustuni mavjud va **barcha so'rovlar** shu ustun bo'yicha filtrlanadi.
* Cheklov **serverda** amalga oshiriladi (`assertTenant`), client filtri emas.
* Super administrator boshqa muassasani ko'rishi mumkin, lekin bu alohida vakolat va audit yozuvi bilan qayd etiladi.
* Yangi muassasa yaratilganda **o'z ombori va tasdiqlash qoidalari** avtomatik shakllanadi.
* Ierarxiya: `institutions.parent_id` — vazirlik → viloyat → tuman → maktab/shifoxona darajalari.
* Agregat (milliy) ko'rinishi faqat `users.supervision = true` bo'lgan foydalanuvchida ochiladi.

## 3. Asosiy oqimlar (data flows)

1. **So'rov oqimi**: xodim → avtomatik qoida tekshiruvi (R-01/02/03) → `approved` yoki `review` →
   tasdiqlash/rad etish → tayyorlash → berish (haqiqiy miqdor, `CHQ-…` hujjati) → xodim qabul tasdig'i
   (`confirmed`). Har bosqichda audit yozuvi (prev → new) va bildirishnoma.
2. **Zaxira oqimi**: kirish (`KIR-…`), chiqish (`CHQ-…`), inventarizatsiya tuzatishi (`TZR-…`) —
   har biri `stock_moves` jadvalida: tranzaksiya ID, sana, mas'ul, mahsulot, miqdor, sabab, tegishli so'rov.
3. **Ta'mir oqimi**: vazifa → boshlash → texnik tasdiqlashi (surat + izoh **majburiy**) →
   mustaqil tekshiruvchi tasdiqlashi (`bajarildi-tasdiqlangan`). Surat yoki GPS **yakuniy dalil emas**.
4. **Risk oqimi**: har bir bootstrapda `analyze()` 8 kategoriya bo'yicha signal generatsiya qiladi →
   `risk_alerts` ga **yozuv qo'shiladi** (mavjud yozuv o'zgartirilmaydi) → inson ko'rib chiqadi →
   holat: ochiq → tekshiruvda → yopilgan.
5. **Maxfiy murojaat**: reportyor kaliti `sha256(institution:user)` shifrli saqlanadi; ro'yxat faqat
   vakolatli tergovchida (super/director).

## 4. Masshtablanish

* Issiq ustunlar bo'yicha indekslar: `requests(inst,status)`, `stock_moves(inst,date)`,
  `audit_log(inst,date)`, `products(inst,kind)`.
* Bootstrap bir marta barcha ma'lumotni oladi (100–300 qator limitlari bilan) — N+1 so'rov yo'q.
* `pg` connection pool (drizzle), serverless-friendly route handler'lar.
* Kelajakda: muassasa bo'yicha `WHERE` + (kerak bo'lsa) shartli jadval bo'linishi (partitioning),
  read-replica hisobotlar uchun, S3 uslubida fayl saqlash.

## 5. Papkalar

```
src/app/api/**            — REST endpointlar (server ruxsat tekshiruvi bilan)
src/lib/server/**         — biznes-logika, xavfsizlik, AI
src/modules/**            — UI modullari (rolga qarab ko'rinish)
src/db/schema.ts          — Drizzle sxemasi
scripts/seed.ts           — demo/bo'sh boshlang'ich ma'lumot
docs/**                   — hujjatlar
uploads/<institution_id>/ — xavfsiz fayllar (public papkada emas)
```
