# 39-maktab sayti: admin panel va tekin backend bo'yicha qo'llanma

## 1. Qisqacha: nima qayerda saqlanadi

| Nima | Qayerda | Qanday ko'rish mumkin |
|---|---|---|
| Saytdagi barcha matnlar, havolalar, o'qituvchilar va e'lonlar | Supabase → **`site_content`** jadvali | Supabase → *Table Editor* → `site_content` |
| Saytdan kelgan arizalar | Supabase → **`requests`** jadvali | *Table Editor* → `requests` (yoki admin paneldagi "Arizalar") |
| Admin paneldan yuklangan rasmlar | Supabase → *Storage* → **`images`** papkasi | *Storage* → `images` |
| Kim admin ekanligi | Supabase → **`admins`** jadvali + *Authentication → Users* | *Table Editor* → `admins` |
| Saytning o'zi (HTML, CSS, JS) | Sizning kompyuteringiz yoki hosting (Netlify va h.k.) | — |

**Supabase** — tekin backend xizmati (PostgreSQL ma'lumotlar bazasi, rasm ombori va login tizimi).
Tekin tarifda bank kartasi so'ralmaydi: 500 MB baza, 1 GB rasm ombori. Bu maktab sayti uchun bemalol yetadi.

Admin paneldagi **"Ma'lumotlar ombori"** bo'limida ham shu ma'lumotlar ko'rsatilgan. U yerdan Supabase'ga
to'g'ridan-to'g'ri havolalar bor, **zaxira nusxani (JSON) yuklab olish** va undan tiklash ham mumkin.

---

## 2. Hozirgi holat: DEMO rejim

`js/config.js` bo'sh bo'lsa, sayt **DEMO rejimda** ishlaydi:

- Admin panelga kirish: saytdagi **logotipni bosing**
  - Email: `admin@demo.uz`
  - Parol: `demo12345`
- O'zgarishlar faqat **shu brauzerda** saqlanadi va boshqa odamlarga ko'rinmaydi.

Hammaga ko'rinishi uchun pastdagi 3-bo'limda yozilganidek Supabase'ni ulang (taxminan 10 daqiqa ketadi).

---

## 3. Supabase'ni ulash (qadamma-qadam)

### 3.1. Akkaunt va loyiha ochish
1. https://supabase.com saytiga kiring → **Start your project** → GitHub yoki email orqali ro'yxatdan o'ting.
2. **New project** tugmasini bosing:
   - *Name*: `maktab39`
   - *Database Password*: kuchli parol yozing va **saqlab qo'ying**
   - *Region*: **Central EU (Frankfurt)** (O'zbekistonga eng yaqini)
   - *Plan*: **Free**
3. **Create new project** ni bosing va 1–2 daqiqa kuting.

### 3.2. Admin foydalanuvchini yaratish
1. Chap menyudan **Authentication** → **Users** → **Add user** → **Create new user**.
2. Email va parol yozing (shu ma'lumotlar bilan admin panelga kirasiz).
3. **Auto Confirm User** belgisini qo'ying → **Create user**.

### 3.3. Jadvallar va rasm omborini yaratish
1. Loyihadagi `supabase/setup.sql` faylini oching.
2. Undagi `SIZNING_EMAIL@gmail.com` ni **3.2-qadamda yozgan emailingizga** almashtiring.
3. Supabase'da chap menyudan **SQL Editor** → **New query** ni oching, faylning butun matnini joylang va **Run** ni bosing.
4. "Success" chiqishi kerak. Endi *Table Editor*da `admins`, `site_content`, `requests` jadvallari,
   *Storage*da esa `images` papkasi paydo bo'ladi.

> Yana admin qo'shmoqchi bo'lsangiz: *Authentication*da yangi foydalanuvchi yarating, keyin
> *Table Editor* → `admins` jadvaliga uning emailini qo'shing.

### 3.4. Kalitlarni saytga ulash
1. **Project Settings** (pastdagi tishli g'ildirak) → **API Keys** (yoki **Data API**) bo'limini oching.
2. Quyidagi ikkitasini nusxalang:
   - **Project URL**: `https://xxxxxxxx.supabase.co`
   - **Publishable key** (`sb_publishable_...`) yoki eski ko'rinishda **anon public** kaliti
3. Loyihadagi `js/config.js` faylini ochib, ularni qo'ying:
   ```js
   const SUPABASE_URL = 'https://xxxxxxxx.supabase.co';
   const SUPABASE_KEY = 'sb_publishable_xxxxxxxxxxxx';
   ```
   ⚠️ **`service_role` yoki `secret` kalitini hech qachon qo'ymang!** U kalit bazaga to'liq ruxsat beradi.
   Publishable/anon kalitini esa ochiq qo'ysa bo'ladi: bazani `setup.sql` dagi qoidalar himoya qiladi.

### 3.5. Tekshirish
1. Saytni Live Server orqali oching → logotipni bosing → 3.2-qadamdagi email va parol bilan kiring.
2. Admin panelda yuqoridagi sariq "DEMO rejim" yozuvi ko'rinmasligi kerak.
3. Masalan "Asosiy ekran" sarlavhasini o'zgartirib **Saqlash**ni bosing va saytni yangilang.
   Endi o'zgarish boshqa kompyuter va telefonlarda ham ko'rinadi.

---

## 4. Admin panelda nimalar qilsa bo'ladi

| Bo'lim | Nima o'zgaradi |
|---|---|
| Menyu va logotip | Brauzer sarlavhasi, logotip, menyu yozuvlari, "Kirish" tugmasi |
| Asosiy ekran | Katta sarlavha, pastki yozuv, fon rasmi |
| Biz haqimizda | Sarlavha, matn (Enter bilan yangi abzats), rasm |
| O'qituvchilar | Qo'shish, tahrirlash, o'chirish, tartibini ← → bilan o'zgartirish, rasm yuklash |
| E'lonlar | Yangi e'lon, qoralama/saytda, tahrirlash, o'chirish |
| Lokatsiya | Google xarita (embed kodi), 4 ta aloqa qatori |
| Pastki qism | Logotip, shior, Instagram/Telegram/YouTube/Facebook havolalari, aloqa ma'lumotlari |
| Arizalar | Saytdagi formadan kelgan arizalar: qidirish, "Ko'rildi" deb belgilash, o'chirish |
| Ma'lumotlar ombori | Ma'lumotlar qayerda saqlanayotgani, zaxira nusxa yuklab olish va tiklash |

Har bir bo'limda **"Asliga qaytarish"** tugmasi bor: u shu bo'limni saytning dastlabki holatiga qaytaradi.
Yuklangan rasmlar avtomatik kichraytiriladi, shuning uchun ombor tez to'lmaydi.

---

## 5. Muhim eslatmalar

- **Tekin Supabase loyihasi 7 kun ishlatilmasa "uxlab qoladi" (pause).** Bunda sayt ochilaveradi,
  lekin dastlabki (asl) matnlar ko'rinadi va admin panelga kirib bo'lmaydi. Tiklash uchun supabase.com'ga
  kirib, loyihada **Restore project** ni bosasiz. Sayt har kuni ochilib tursa, loyiha uxlamaydi.
- Haftada bir marta admin paneldan **zaxira nusxa** yuklab oling.
- Admin parolini hech kimga bermang. Parolni *Authentication → Users* bo'limida o'zgartirish mumkin.

---

## 6. Saytni internetga chiqarish (tekin hosting)

Domen sotib olishdan oldin saytni tekin joylab qo'yish mumkin:

1. https://app.netlify.com/drop sahifasini oching.
2. `maktab-39` papkasini sahifaga sudrab tashlang. Sayt `https://...netlify.app` manzilida ochiladi.
3. Domen sotib olgach: Netlify → *Domain management* → **Add a domain** orqali domeningizni ulaysiz.

Shu tarzda GitHub Pages yoki Vercel'dan ham foydalansa bo'ladi.

---

## 7. Fayllar tuzilmasi

```
index.html            sayt
admin.html            admin panel
js/config.js          Supabase kalitlari  <-- shu faylni to'ldirasiz
js/data.js            ma'lumotlar bilan ishlash (Supabase yoki DEMO)
js/defaults.js        saytning asl matn va rasmlari
js/neka.js            sayt skripti (menyu, slayder, formalar, bazadan o'qish)
js/admin.js           admin panel skripti
sass/main.scss        sayt stillari     -> css/main.css
sass/admin.scss       admin stillari    -> css/admin.css
supabase/setup.sql    baza, ruxsatlar va rasm omborini yaratuvchi SQL
```

Saytga yangi tahrirlanadigan matn qo'shish uchun HTML elementiga `data-edit="nom"` atributini yozing
(rasm uchun `data-edit-src`, havola uchun `data-edit-href`), keyin `js/admin.js` dagi `SECTIONS`
ro'yxatiga shu nom bilan maydon qo'shing.
