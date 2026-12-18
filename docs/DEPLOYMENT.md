# O'rnatish va joylashtirish

## 1. Talablar
* Node.js 22+, PostgreSQL 15+
* Muhit o'zgaruvchilari: `DATABASE_URL` (majburiy), `APP_URL` (ichki sinov uchun), `SEED_PASSWORD` (demo)

## 2. O'rnatish tartibi

```bash
npm ci
npx drizzle-kit push            # sxemani bazaga qo'llash
node --experimental-strip-types scripts/seed.ts   # ixtiyoriy: demo ma'lumot
npm run build
npm start                       # yoki platforma boshqaruvi orqali
```

## 3. Muhit (prod)
* `DATABASE_URL` — maxsus foydalanuvchi, faqat kerakli jadvallarga GRANT.
* Cookie `Secure` (HTTPS) rejimida ishga tushiriladi.
* `uploads/` diskning himoyalangan papkasida; zaxira nusxasi alohida.

## 4. Zaxiralash va tiklash (DR)
```bash
# kunlik avto-zaxira (cron)
pg_dump --format=custom "$DATABASE_URL" > /backup/shaffof-$(date +%F).dump
# tiklash
pg_restore --clean --if-exists -d "$DATABASE_URL" /backup/shaffof-YYYY-MM-DD.dump
```
* RTO ≈ 1 soat, RPO ≈ 24 soat (kunlik dump); haftalik nusxa alohida joyda saqlanadi.
* Oylik tiklash sinovi — qayd etiladi (`docs/MAINTENANCE.md`).

## 5. Monitoring
* `GET /api/health` — { ok, db, latencyMs, counts } (ichki tarmoq uchun).
* Loglar: so'rov ID, foydalanuvchi, muassasa, amal, holat (4xx/50xx alohida).
* Alarm: 5xx > 1%, DB ulanish uzilishi, boot vaqti > 30s, disk ≥ 80%.

## 6. Horizontal masshtab
* Stateless app qatlami — ko'p instansiya (LB ortida).
* DB: bitta yozuvchi + read-replica (hisobotlar uchun), kerak bo'lsa `institution_id` bo'yicha partition.
* Kesh: bootstrap uchun qisqa TTL kesh (5–15 s), risk/prognoz hisobi kechki rejada.
