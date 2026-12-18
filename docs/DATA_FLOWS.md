# Ma'lumotlar oqimlari

## 1. So'rov (request) holatlari

```
pending (Yuborilgan)
   ├─ qoida: limit doirasida + autoApprove ──────────────► approved
   └─ qoida: limitdan oshiq / jihoz ────────────────────► review (Tekshiruvda)
approved ──► preparing (Tayyorlanmoqda) ──► ready (Olib ketishga tayyor)
        ──► issued (Berildi, CHQ hujjati) ──► confirmed (Qabul qilindi)
barcha bosqichlarda: rejected (sabab majburiy) / cancelled (faqat egasi)
```

* Rad etishda `reason` bo'sh bo'lsa server **422 REASON_REQUIRED** qaytaradi.
* Limitdan oshiq so'rov uchun `justification` majburiy (**422 JUSTIFICATION_REQUIRED**).
* 5 barobardan oshiq miqdor — **422 HARD_LIMIT** (rad etiladi, yozuv yaratilmaydi).
* Jihoz (equipment) so'rovini ombor xodimi tasdiqlay olmaydi — **403 SUPERVISOR_REQUIRED**.

## 2. Zaxira harakatlari (`stock_moves`)

| Maydon | Izoh |
|---|---|
| tx_code | `KIR-…` kirish, `CHQ-…` chiqish, `TZR-…` inventarizatsiya |
| prev_qty / new_qty | o'zgarishdan oldin/ keyingi miqdor |
| reason | sabab (majburiy) |
| request_id | tegishli so'rov (chiqish uchun) |
| user_id / user_name | mas'ul shaxs |
| origin | `seed` (demo) yoki `live` (tizimda yaratilgan) |

## 3. Ta'mir va tekshiruv

`maintenance_tasks`: muassasa, bino, xona, ish tavsifi, mas'ul texnik, kerakli materiallar,
**chiqarilgan materiallar**, bajarilgan sana, surat (`photo_file_id`), tekshiruv holati, mustaqil
tekshiruvchi. `verifications` jadvalida har bir tasdiqlash alohida yozuv (texnik / mustaqil / qabul).

## 4. Bildirishnomalar

Avtomatik: yangi so'rov, tasdiqlash, rad etish, tayyor, **45+ daqiqalik kechikkan so'rov**,
minimal zaxira, risk signali, tekshiruv muddati o'tishi. Har biri `code` bilan takrorlanishdan
himoyalangan (idempotent). O'qilganlik foydalanuvchi bo'yicha saqlanadi (`read_by`).

## 5. Prognoz (data flow)

`forecast(d)`: so'nggi 90 kunlik chiqishlar → kunlik sarf → 3 oylik prognoz; kamchilik kunlari =
zaxira / kunlik sarf; tavsiya = 30 kunlik prognoz + minimal − qolgan. **Faqat muassasaning o'z
tarixi** ishlatiladi (boshqa muassasa ma'lumotini tahlil qilmaydi).
