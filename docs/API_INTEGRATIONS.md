# API va integratsiyalar

## 1. Ichki REST API (ishlayapti)

Barcha endpointlar `Cookie: st_session` talab qiladi va **serverda** rol + muassasa tekshiruvini
o'tkazadi. Xatolik formati: `{ ok:false, error, code }` (401/403/404/409/422/500).

| Metod | Yo'l | Vazifa |
|---|---|---|
| POST | `/api/auth/login` | Scrypt parol tekshiruvi, sessiya yaratish |
| POST | `/api/auth/logout` | Sessiyani yopish |
| GET | `/api/auth/me` | Joriy foydalanuvchi + ruxsat matritsasi |
| GET | `/api/bootstrap` | Muassasa bo'yicha to'liq ma'lumot (AI risk + prognoz bilan) |
| POST | `/api/requests` | So'rov yaratish (qoidalar serverda) |
| POST | `/api/requests/[id]` | approve / reject / startPrepare / markReady / issue / confirm / cancel / reportIssue |
| POST | `/api/stock` | receive / adjust (sabab majburiy) |
| POST | `/api/products` | Yangi mahsulot |
| POST | `/api/rules` | Tasdiqlash qoidalarini saqlash |
| POST | `/api/permissions` | Ruxsat matritsasini saqlash |
| POST | `/api/assets/[id]` | Aktivni ko'chirish / qaytarish |
| POST | `/api/maintenance/[id]` | start / complete / verify |
| POST | `/api/upload` + GET `/api/files/[id]` | Xavfsiz fayl yuklash/olish |
| GET/POST | `/api/whistleblow`, `/api/whistleblow/[id]` | Maxfiy murojaatlar |
| GET/POST | `/api/integrations` | Integratsiya konfiguratsiyasi + real sinov |
| GET | `/api/audit` | Audit jurnali (faqat o'qish) |
| GET | `/api/health` | Sog'lik/monitoring |

## 2. Tashqi integratsiyalar — **HOZIRCHA ULANMAGAN**

| Tizim | Usul | Holat | Nima kerak |
|---|---|---|---|
| Buxgalteriya (1C:Enterprise) | REST + mTLS | `not_configured` | Tashchi API hujjati va sertifikat |
| HR / xodimlar bazasi | REST + API key | `configured` (demo) | Tashqi tomonning API kaliti |
| Hukumat autentifikatsiyasi (ID) | OIDC | `external_required` | Klient ID/secret, redirect URI tasdiqlashi |
| Elektron hujjat (EDM) | REST + imzo | `external_required` | Malakali elektron imzo provayderi |
| Davlat xaridlari portali | REST + API key | `external_required` | Ruxsat berilgan API kaliti |

**Muhim:** platforma hech qanday tashqi hukumat tizimiga ruxsatsiz ulanmaydi va ulanishni soxta
«muvaffaqiyatli» ko'rsatmaydi. `POST /api/integrations {action:"test"}` haqiqiy sinov qiladi:
ichki `/api/health` → real javob; tashqi endpoint → ulanishga urinish va **haqiqatga mos** xabar.

**AI modeli:** tashqi LLM ishlatilmaydi — tahlil serverda qoidaviy/statistik modelda bajariladi,
ma'lumot tashqariga chiqmaydi. Kelajakda LLM jalb qilinsa, u alohida, ruxsat berilgan va
hujjatlashtirilgan integratsiya sifatida qo'shilishi kerak.
