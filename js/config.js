// =====================================================================
//  SUPABASE SOZLAMALARI (tekin backend)
//  Qanday to'ldirish kerakligi QOLLANMA.md faylida batafsil yozilgan.
//
//  Supabase -> loyihangiz -> Project Settings -> API (yoki "API Keys"):
//    SUPABASE_URL  = "Project URL"           (https://xxxx.supabase.co)
//    SUPABASE_KEY  = "Publishable key" yoki "anon public" kaliti
//
//  Bu kalitlar ochiq bo'lishi mumkin (ular brauzer uchun mo'ljallangan).
//  Hech qachon "service_role" yoki "secret" kalitini bu yerga qo'ymang!
//
//  Ikkalasi bo'sh qolsa, sayt "DEMO rejim"da ishlaydi: o'zgarishlar faqat
//  shu brauzerning o'zida saqlanadi va boshqalarga ko'rinmaydi.
// =====================================================================
const SUPABASE_URL = 'https://ayjqwugnpqpkhphpxfwm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_vybtg8ioT5SVUnXJPgXLow_3LChGVYe';

// Rasmlar saqlanadigan Storage bucket nomi (setup.sql dagi bilan bir xil)
const SUPABASE_BUCKET = 'images';
