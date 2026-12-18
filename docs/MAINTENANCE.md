# Texnik xizmat va qo'llab-quvvatlash

## 1. Kundalik
* `GET /api/health` nazorati; ochiq risk signallari va kechikkan so'rovlar ko'rinishi tekshiriladi.
* Minimal zaxira bildirishnomalari bo'yicha yetkazib berish buyurtmasi.

## 2. Haftalik
* Zaxira dump fayllarining saqlanishi va o'lchami tekshiriladi.
* `risk_alerts` — yopilgan signallar soni va o'rtacha yopish vaqti tahlil qilinadi.
* Integratsiya sinovlari (`/api/integrations` → Sinash) — natijalar qayd etiladi.

## 3. Oylik
* Inventarizatsiya: `TZR-…` tuzatishlari ko'rib chiqiladi, farqlar uchun mustaqil tekshiruv o'tkaziladi.
* Ruxsatlar matritsasi qayta ko'rib chiqiladi (kimda qanday huquq bor).
* Saqlash siyosati bajariladi: eski bildirishnomalar (90 kun), fayllar (3 yil) tozalanadi —
  **faqat ruxsat bilan va audit yozuvi bilan**.
* Tiklash sinovi (DR drill) — qayd etiladi.

## 4. Yangilash tartibi
1. Zaxira dump olish.
2. `git pull` → `npm ci` → `npx drizzle-kit push` (orqaga qaytariladigan migratsiya bilan).
3. `npm run build` → health check → canary.
4. Xato bo'lsa: oldingi dump bilan tiklash va oldingi versiyaga qaytish.

## 5. Ma'lumotlarni tozalash (retention)
* Audit jurnali **tozalanmaydi** (append-only, 5 yil+).
* Bildirishnomalar 90 kundan eski → arxiv.
* Chiqarilgan fayllar 3 yildan eski → arxiv (maxfiy murojaat fayllari istisno).

## 6. Xato bilan ishlash
* Server xatolari foydalanuvchiga aniq kod bilan ko'rsatiladi (`422 JUSTIFICATION_REQUIRED` va h.k.).
* Hech qanday muvaffaqiyatli javob **soxta** qaytarilmaydi: API xato qaytarsa, UI holatni o'zgartirmaydi.
* Integratsiyalar tashqi tizimsiz «ready» ko'rsatilmaydi — faqat real sinovdan o'tganda.

## 7. Dokumentatsiya
* `docs/ARCHITECTURE.md`, `PERMISSIONS.md`, `DATA_FLOWS.md`, `API_INTEGRATIONS.md`,
  `SECURITY.md`, `DEPLOYMENT.md`, `MAINTENANCE.md` — kod o'zgarganida yangilanadi.
