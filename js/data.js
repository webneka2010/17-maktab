// =====================================================================
//  Ma'lumotlar qatlami: sayt va admin panel shu fayl orqali ishlaydi.
//  - config.js to'ldirilgan bo'lsa: Supabase (hamma uchun umumiy baza)
//  - bo'sh bo'lsa: DEMO rejim (brauzerning localStorage xotirasi)
// =====================================================================
const IS_REMOTE =
  typeof SUPABASE_URL === 'string' &&
  SUPABASE_URL.trim() !== '' &&
  typeof SUPABASE_KEY === 'string' &&
  SUPABASE_KEY.trim() !== '';

const sb = IS_REMOTE && window.supabase ? window.supabase.createClient(SUPABASE_URL.trim(), SUPABASE_KEY.trim()) : null;

if (IS_REMOTE && !sb) {
  console.error('Supabase kutubxonasi yuklanmadi (internet aloqasini tekshiring).');
}

const LOCAL_KEYS = {
  content: 'maktab39_content',
  requests: 'maktab39_requests',
  session: 'maktab39_demo_session',
};

// DEMO rejimdagi login (faqat sinab ko'rish uchun!)
const DEMO_LOGIN = { email: 'admin@demo.uz', password: 'demo12345' };

function localGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function localSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    throw new Error("Brauzer xotirasi to'lgan (DEMO rejimda rasmlar ko'p joy oladi).");
  }
}

function check(res) {
  if (res.error) throw new Error(res.error.message || String(res.error));
  return res.data;
}

const api = {
  mode: IS_REMOTE ? 'supabase' : 'demo',

  // ---------- Sayt matnlari va rasmlari ----------
  // { 'hero.title': '...', 'teachers': [...], ... } ko'rinishida qaytaradi
  async getContent() {
    if (!sb) return localGet(LOCAL_KEYS.content, {});
    const rows = check(await sb.from('site_content').select('key, value'));
    const obj = {};
    rows.forEach((r) => (obj[r.key] = r.value));
    return obj;
  },

  async saveContent(values) {
    if (!sb) {
      localSet(LOCAL_KEYS.content, { ...localGet(LOCAL_KEYS.content, {}), ...values });
      return;
    }
    const now = new Date().toISOString();
    const rows = Object.entries(values).map(([key, value]) => ({ key, value, updated_at: now }));
    check(await sb.from('site_content').upsert(rows));
  },

  async resetContent(keys) {
    if (!sb) {
      const c = localGet(LOCAL_KEYS.content, {});
      keys.forEach((k) => delete c[k]);
      localSet(LOCAL_KEYS.content, c);
      return;
    }
    check(await sb.from('site_content').delete().in('key', keys));
  },

  // ---------- Rasm yuklash ----------
  async uploadImage(file, folder = 'misc', maxSize = 1600) {
    const blob = await resizeImage(file, maxSize);
    if (!sb) return blobToDataURL(blob);
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    check(
      await sb.storage
        .from(SUPABASE_BUCKET)
        .upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' }),
    );
    return sb.storage.from(SUPABASE_BUCKET).getPublicUrl(path).data.publicUrl;
  },

  // ---------- Arizalar ----------
  async addRequest(r) {
    if (!sb) {
      const list = localGet(LOCAL_KEYS.requests, []);
      list.unshift({ ...r, id: Date.now(), status: 'yangi', created_at: new Date().toISOString() });
      localSet(LOCAL_KEYS.requests, list);
      return;
    }
    check(await sb.from('requests').insert({ name: r.name, age: r.age, email: r.email }));
  },

  async getRequests() {
    if (!sb) return localGet(LOCAL_KEYS.requests, []);
    return check(await sb.from('requests').select('*').order('created_at', { ascending: false }));
  },

  async updateRequest(id, fields) {
    if (!sb) {
      localSet(
        LOCAL_KEYS.requests,
        localGet(LOCAL_KEYS.requests, []).map((r) => (r.id === id ? { ...r, ...fields } : r)),
      );
      return;
    }
    check(await sb.from('requests').update(fields).eq('id', id));
  },

  async deleteRequest(id) {
    if (!sb) {
      localSet(
        LOCAL_KEYS.requests,
        localGet(LOCAL_KEYS.requests, []).filter((r) => r.id !== id),
      );
      return;
    }
    check(await sb.from('requests').delete().eq('id', id));
  },

  // ---------- Kirish / chiqish ----------
  async signIn(email, password) {
    if (!sb) {
      if (email.trim().toLowerCase() === DEMO_LOGIN.email && password === DEMO_LOGIN.password) {
        sessionStorage.setItem(LOCAL_KEYS.session, email);
        return;
      }
      throw new Error('Login yoki parol xato!');
    }
    const res = await sb.auth.signInWithPassword({ email: email.trim(), password });
    if (res.error) throw new Error('Login yoki parol xato!');
  },

  async getUser() {
    if (!sb) {
      const email = sessionStorage.getItem(LOCAL_KEYS.session);
      return email ? { email } : null;
    }
    const { data } = await sb.auth.getSession();
    return data.session ? data.session.user : null;
  },

  async signOut() {
    if (!sb) return sessionStorage.removeItem(LOCAL_KEYS.session);
    await sb.auth.signOut();
  },
};

// ---------- Yordamchilar ----------
function resizeImage(file, maxSize) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff'; // shaffof PNG qora bo'lib qolmasligi uchun
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Rasmni o'qib bo'lmadi"))),
        'image/jpeg',
        0.85,
      );
    };
    img.onerror = () => reject(new Error("Rasmni o'qib bo'lmadi"));
    img.src = url;
  });
}

function blobToDataURL(blob) {
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.readAsDataURL(blob);
  });
}

// Matnni HTML ichiga xavfsiz qo'yish uchun
function escapeHTML(str) {
  return String(str ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
}

// Faqat xavfsiz manzillarga ruxsat (javascript: kabi manzillar bloklanadi)
function safeURL(url) {
  const u = String(url ?? '').trim();
  if (/^(https?:\/\/|\.{0,2}\/|data:image\/|#|mailto:|tel:)/i.test(u) || /^[\w\-./]+$/.test(u)) return u;
  return '#';
}
