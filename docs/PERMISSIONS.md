# Ruxsatlar (RBAC) va vakolatlar

## 1. Rollar

| Rol | Kirish | Asosiy vazifalar |
|---|---|---|
| `super` | Platforma | Muassasalar, administratorlar, integratsiyalar, agregat ko'rinish, barcha muassasalar |
| `director` | Muassasa | Ijro tahlili, risk, maxfiy murojaatlar, qoidalar, ruxsatlar, xodimlar |
| `manager` | Muassasa | Ombor, so'rovlarni tasdiqlash/berish, kirish-tuzatish, aktivlar, ta'mir |
| `employee` | Muassasa | So'rov yaratish, qabul tasdiqlashi, berish tarixi, maxfiy murojaat |

## 2. Ruxsat matritsasi (`src/lib/perms.ts`, server `assertPerm`)

| Kalit | super | director | manager | employee |
|---|---|---|---|---|
| request.approve | ✓ | ✓ | ✓ | — |
| request.reject (sabab majburiy) | ✓ | ✓ | ✓ | — |
| request.issue | ✓ | — | ✓ | — |
| stock.adjust (inventarizatsiya) | ✓ | — | ✓ | — |
| stock.receive (kirish) | ✓ | — | ✓ | — |
| item.create | ✓ | — | ✓ | — |
| employee.manage | ✓ | ✓ | — | — |
| report.export | ✓ | ✓ | ✓ | — |
| risk.close | ✓ | ✓ | — | — |
| settings.edit (qoidalar, ruxsatlar) | ✓ | ✓ | — | — |
| asset.transfer | ✓ | ✓ | ✓ | — |
| verify.independent (mustaqil tekshiruv) | ✓ | ✓ | — | — |

**Muassasa darajasidagi o'zgarishlar:** `institutions.perms` (jsonb) orqali saqlanadi. Server
`assertPerm` avval muassasa o'zgarishini, so'ng default matritsani tekshiradi — ya'ni ruxsatni
**bekor qilish ham**, qo'shish ham amal qiladi. Har bir o'zgarish auditda prev → new bilan qayd etiladi.

## 3. Agregat vakolati

`users.supervision = true` — faqat shu bayroq yoqilgan foydalanuvchi milliy agregat ko'rinishini
ko'radi. Boshqa rollar shu panelni ko'ra olmaydi (yopiq holat ko'rsatiladi).

## 4. Maxfiy murojaatga kirish

Ro'yxat va holatni o'zgartirish faqat `super` va `director` uchun. Xodim faqat **o'z** murojaatlarini
ko'radi; reportyor shaxsi hech qayerda ochiq ko'rsatilmaydi.

## 5. Himoyalangan yozuvlar

* `audit_log` — faqat INSERT (append-only). UPDATE/DELETE endpointlari **yo'q**.
* `risk_alerts` — faqat holat o'zgaradi, yozuv o'chirilmaydi.
* `stock_moves`, `request_lines` — tarixiy yozuvlar, tahrirlash endpointi yo'q.
