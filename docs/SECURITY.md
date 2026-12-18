# Xavfsizlik

## 1. Autentifikatsiya
* Parollar **scrypt** (16 bait salt, 32 bait xesh) bilan saqlanadi, tekshirish `timingSafeEqual`.
* Sessiya: 32 bait tasodifiy token, **HttpOnly + SameSite=Lax** cookie, 8 soat amal qiladi.
* Sessiyalar `sessions` jadvalida — serverda yopish mumkin (muassasa to'xtatilganda barcha sessiyalar
  o'chiriladi).
* Parol kamida 6 belgi talab qilinadi (yaratishda), noto'g'ri parol → 401, hisob bloklangan → 403.

## 2. Ruxsat tekshiruvi (server-side)
* Har bir himoyalangan endpoint `readSession` → `assertPerm` → `assertTenant` zanjiridan o'tadi.
* Client matritsasi faqat UI uchun; haqiqiy qaror serverda qabul qilinadi.

## 3. Ma'lumot izolyatsiyasi
* Barcha so'rovlar `institution_id` bo'yicha cheklanadi; boshqa muassasaga urinish → 403 TENANT_DENIED.
* Fayllar `uploads/<institution_id>/` papkasida, `public` papkada emas; olish uchun sessiya + tenant
  tekshiruvi talab qilinadi (`Cache-Control: no-store`, `X-Content-Type-Options: nosniff`).

## 4. Himoyalangan yozuvlar
* `audit_log` append-only: UPDATE/DELETE endpointlari mavjud emas; tuzatish **yangi yozuv** sifatida
  (prev → new) qayd etiladi.
* Risk va so'rov yozuvlari o'chirilmaydi — faqat holat o'zgaradi.

## 5. Xavfsiz fayl yuklash
* Ruxsat etilgan turlar: JPEG/PNG/WebP/PDF; hajm ≤ 5 MB; fayl nomi generatsiya qilinadi
  (path traversal yo'q); papka muassasa bo'yicha ajratilgan.

## 6. Maxfiy murojaat
* Reportyor kaliti `sha256(institution:user)` — ochiq f.I.Sh. saqlanmaydi.
* Ro'yxat faqat `super`/`director` uchun; xodim faqat o'z yozuvini ko'radi.

## 7. Kirish auditi va siyosat
* Barcha amallar `audit_log` ga yoziladi (kim, nima, prev, new, tx_ref, vaqt).
* Saqlash siyosati: audit ≥ 5 yil, bildirishnomalar 90 kun, fayllar 3 yil (sozlamalarda qayd etilgan).
* Zaxiralash: kunlik `pg_dump` + haftalik offsite nusxa (DEPLOYMENT.md).
* Tekshiruv: OWASP ASVS yo'nishida — sessiya, IDOR, ruxsat, yuklash, XSS/CSRF (SameSite cookie).

## 8. Qulaylik (accessibility)
* ARIA-yorliqlar, klavigatura fokusli halqa, `prefers-reduced-motion`, kontrast ≥ 4.5:1,
  mobil pastki navigatsiya, o'lchamlar qatlam moslashuvi.
