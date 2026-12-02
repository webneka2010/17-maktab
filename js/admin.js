// =====================================================================
//  ADMIN PANEL
//  Saytdagi har bir matn va rasm shu yerdan tahrirlanadi.
// =====================================================================
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// ---------- Tahrirlanadigan bo'limlar sxemasi ----------
// type: text | textarea | image | url | map
// key: index.html dagi data-edit / data-edit-src / data-edit-href nomi
const SECTIONS = [
  {
    id: 'general',
    icon: '&#9776;',
    title: 'Menyu va logotip',
    desc: 'Brauzer sarlavhasi, logotip va yuqori menyu yozuvlari.',
    fields: [
      { key: 'site.title', label: 'Brauzer oynasidagi sarlavha', type: 'text' },
      { key: 'nav.logo', label: 'Logotip (menyu va forma)', type: 'image', max: 600, logo: 'light' },
      { key: 'nav.menu1', label: '1-menyu', type: 'text', half: true },
      { key: 'nav.menu2', label: '2-menyu', type: 'text', half: true },
      { key: 'nav.menu3', label: '3-menyu', type: 'text', half: true },
      { key: 'nav.menu4', label: '4-menyu', type: 'text', half: true },
      { key: 'nav.menu5', label: '5-menyu', type: 'text', half: true },
      { key: 'nav.button', label: '"Kirish" tugmasi', type: 'text', half: true },
    ],
  },
  {
    id: 'hero',
    icon: '&#9733;',
    title: 'Asosiy ekran',
    desc: 'Sayt ochilganda birinchi ko\'rinadigan katta rasm va yozuvlar.',
    fields: [
      { key: 'hero.title', label: 'Katta sarlavha', type: 'text' },
      { key: 'hero.text', label: 'Pastki yozuv', type: 'text' },
      { key: 'hero.bg', label: 'Fon rasmi', type: 'image', max: 1920 },
    ],
  },
  {
    id: 'about',
    icon: '&#9432;',
    title: 'Biz haqimizda',
    desc: 'Maktab haqidagi matn va rasm.',
    fields: [
      { key: 'about.title', label: 'Bo\'lim sarlavhasi', type: 'text' },
      { key: 'about.text', label: 'Matn', type: 'textarea', rows: 10 },
      { key: 'about.img', label: 'Rasm', type: 'image', max: 1400 },
    ],
  },
  {
    id: 'teachers',
    icon: '&#9786;',
    title: "O'qituvchilar",
    desc: "Slayderdagi o'qituvchilar: rasm, ism, lavozim va ma'lumot.",
    fields: [{ key: 'teachers.title', label: "Bo'lim sarlavhasi", type: 'text' }],
    list: 'teachers',
  },
  {
    id: 'news',
    icon: '&#9993;',
    title: "E'lonlar",
    desc: "Saytdagi \"E'lonlar\" bo'limi. E'lon bo'lmasa bo'lim saytda ko'rinmaydi.",
    fields: [{ key: 'news.title', label: "Bo'lim sarlavhasi", type: 'text' }],
    list: 'news',
  },
  {
    id: 'location',
    icon: '&#9873;',
    title: 'Lokatsiya',
    desc: 'Xarita va aloqa ma\'lumotlari.',
    fields: [
      { key: 'location.title', label: "Bo'lim sarlavhasi", type: 'text' },
      {
        key: 'location.map',
        label: 'Google xarita',
        type: 'map',
        help: 'Google Maps → Ulashish → "Kartani joylashtirish" → HTML kodini to\'liq shu yerga qo\'ying.',
      },
      { key: 'location.item1', label: '1-qator (telefon)', type: 'text' },
      { key: 'location.item2', label: '2-qator (manzil)', type: 'text' },
      { key: 'location.item3', label: '3-qator (email)', type: 'text' },
      { key: 'location.item4', label: '4-qator (telefon)', type: 'text' },
    ],
  },
  {
    id: 'footer',
    icon: '&#9776;',
    title: 'Pastki qism (footer)',
    desc: 'Footerdagi logotip, shior, ijtimoiy tarmoqlar va aloqa.',
    fields: [
      { key: 'footer.logo', label: 'Footer logotipi', type: 'image', max: 600, logo: 'dark' },
      { key: 'footer.text', label: 'Shior matni', type: 'textarea', rows: 3 },
      { key: 'footer.instagram', label: 'Instagram havolasi', type: 'url', half: true },
      { key: 'footer.telegram', label: 'Telegram havolasi', type: 'url', half: true },
      { key: 'footer.youtube', label: 'YouTube havolasi', type: 'url', half: true },
      { key: 'footer.facebook', label: 'Facebook havolasi', type: 'url', half: true },
      { key: 'footer.pagesTitle', label: '"Sahifalar" sarlavhasi', type: 'text', half: true },
      { key: 'footer.contactTitle', label: '"Aloqa" sarlavhasi', type: 'text', half: true },
      { key: 'footer.c1Label', label: '1-aloqa nomi', type: 'text', half: true },
      { key: 'footer.c1Value', label: '1-aloqa qiymati', type: 'text', half: true },
      { key: 'footer.c2Label', label: '2-aloqa nomi', type: 'text', half: true },
      { key: 'footer.c2Value', label: '2-aloqa qiymati', type: 'text', half: true },
      { key: 'footer.c3Label', label: '3-aloqa nomi', type: 'text', half: true },
      { key: 'footer.c3Value', label: '3-aloqa qiymati', type: 'text', half: true },
      { key: 'footer.author', label: '"Created by" ismi', type: 'text', half: true },
      { key: 'footer.authorLink', label: '"Created by" havolasi', type: 'url', half: true },
    ],
  },
];

const PAGE_TITLES = { dashboard: 'Boshqaruv paneli', requests: 'Arizalar', settings: "Ma'lumotlar ombori" };
SECTIONS.forEach((s) => (PAGE_TITLES[s.id] = s.title));

// ---------- Holat ----------
let saved = {}; // bazadagi qiymatlar
let requests = [];
const val = (k) => (saved[k] !== undefined && saved[k] !== null ? saved[k] : DEFAULT_CONTENT[k]);

// ---------- Yordamchilar ----------
const toastBox = $('.toast');
function toast(text, isError = false) {
  toastBox.textContent = text;
  toastBox.classList.toggle('toast--error', isError);
  toastBox.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => toastBox.classList.remove('show'), isError ? 5000 : 2200);
}

function emptyState(text) {
  return `<p class="empty">${text}</p>`;
}

function fmtDate(v) {
  if (!v) return '';
  const d = new Date(v);
  return isNaN(d) ? escapeHTML(v) : d.toLocaleString('uz-UZ', { dateStyle: 'short', timeStyle: 'short' });
}

function extractMapSrc(v) {
  const m = String(v).match(/src="([^"]+)"/);
  return (m ? m[1] : String(v)).trim();
}

async function busy(btn, fn) {
  btn.disabled = true;
  btn.classList.add('is-busy');
  try {
    return await fn();
  } catch (err) {
    console.error(err);
    toast('Xatolik: ' + err.message, true);
  } finally {
    btn.disabled = false;
    btn.classList.remove('is-busy');
  }
}

// ---------- Bo'lim sahifalarini chizish ----------
function fieldHTML(f) {
  const v = val(f.key) ?? '';
  const id = 'f-' + f.key.replace(/\W/g, '-');
  const help = f.help ? `<span class="field__help">${f.help}</span>` : '';
  let input = '';
  if (f.type === 'textarea' || f.type === 'map') {
    input = `<textarea class="field__input" id="${id}" name="${f.key}" rows="${f.rows || 4}">${escapeHTML(v)}</textarea>`;
  } else if (f.type === 'image') {
    input = `
      <div class="image-field">
        <img class="image-field__preview${f.logo ? ' image-field__preview--logo image-field__preview--' + f.logo : ''}" src="${escapeHTML(safeURL(v))}" alt="" />
        <div class="image-field__controls">
          <label class="btn btn--ghost btn--small">
            Yangi rasm yuklash
            <input type="file" accept="image/*" data-upload="${f.key}" data-max="${f.max || 1600}" hidden />
          </label>
          <input class="field__input" id="${id}" name="${f.key}" type="text" value="${escapeHTML(v)}" placeholder="yoki rasm manzili (URL)" />
        </div>
      </div>`;
  } else {
    input = `<input class="field__input" id="${id}" name="${f.key}" type="${f.type === 'url' ? 'url' : 'text'}" value="${escapeHTML(v)}" />`;
  }
  return `<div class="field${f.half ? ' field--half' : ''}"><label class="field__label" for="${id}">${f.label}</label>${input}${help}</div>`;
}

function renderSectionPages() {
  const content = $('.content');
  const settingsPage = $('.page[data-page="settings"]');
  $('.sidebar__sections').innerHTML = SECTIONS.map(
    (s) => `<button class="sidebar__link" data-page="${s.id}" type="button"><span class="sidebar__link__icon">${s.icon}</span> ${s.title}</button>`,
  ).join('');
  $('.shortcuts').innerHTML = SECTIONS.map(
    (s) => `<button class="shortcut" data-go="${s.id}" type="button"><strong class="shortcut__title">${s.title}</strong><span class="shortcut__desc">${s.desc}</span></button>`,
  ).join('');

  SECTIONS.forEach((s) => {
    const page = document.createElement('section');
    page.className = 'page';
    page.dataset.page = s.id;
    page.innerHTML = `
      <form class="box section-form" data-section="${s.id}" novalidate>
        <div class="box__head">
          <div>
            <h2 class="box__title">${s.title}</h2>
            <p class="hint">${s.desc}</p>
          </div>
        </div>
        <div class="fields">${s.fields.map(fieldHTML).join('')}</div>
        <div class="actions actions--end">
          <button class="btn btn--ghost" data-reset="${s.id}" type="button">Asliga qaytarish</button>
          <button class="btn" type="submit">Saqlash</button>
        </div>
      </form>
      ${
        s.list
          ? `<div class="box">
              <div class="box__head">
                <h2 class="box__title">${s.list === 'teachers' ? "O'qituvchilar ro'yxati" : "E'lonlar ro'yxati"}</h2>
                <button class="btn" data-add="${s.list}" type="button">+ Qo'shish</button>
              </div>
              <div class="${s.list === 'teachers' ? 'cards' : 'table-wrap'}" data-list="${s.list}"></div>
            </div>`
          : ''
      }`;
    content.insertBefore(page, settingsPage);
  });
}

function fillSectionForms() {
  SECTIONS.forEach((s) => {
    const form = $(`.section-form[data-section="${s.id}"]`);
    s.fields.forEach((f) => {
      const v = val(f.key) ?? '';
      form.elements[f.key].value = v;
      if (f.type === 'image') $('.image-field__preview', form.elements[f.key].closest('.image-field')).src = safeURL(v);
    });
  });
}

// ---------- Sahifalar orasida o'tish ----------
const sidebar = $('.sidebar');
const overlay = $('.sidebar__overlay');

function openPage(name) {
  $$('.page').forEach((p) => p.classList.toggle('active', p.dataset.page === name));
  $$('.sidebar__link').forEach((l) => l.classList.toggle('active', l.dataset.page === name));
  $('.topbar__title').textContent = PAGE_TITLES[name];
  closeSidebar();
  window.scrollTo(0, 0);
  history.replaceState(null, '', '#' + name);
}

function closeSidebar() {
  sidebar.classList.remove('show');
  overlay.classList.remove('show');
}

// ---------- Ro'yxatlar ----------
function renderStats() {
  const newCount = requests.filter((r) => r.status === 'yangi').length;
  $('[data-stat="teachers"]').textContent = (val('teachers') || []).length;
  $('[data-stat="news"]').textContent = (val('news') || []).length;
  $('[data-stat="requests"]').textContent = requests.length;
  $('[data-stat="newRequests"]').textContent = newCount;
  const badge = $('[data-badge]');
  badge.textContent = newCount;
  badge.style.display = newCount ? '' : 'none';
}

function requestsTable(list, withActions = true) {
  if (!list.length)
    return emptyState(
      "Hozircha arizalar yo'q. Saytdagi \"Kirish\" formasi orqali yuborilgan so'rovlar shu yerda chiqadi.",
    );
  return `
    <table class="table">
      <thead>
        <tr><th>Ism</th><th>Yosh</th><th>Email</th><th>Sana</th><th>Holat</th>${withActions ? '<th></th>' : ''}</tr>
      </thead>
      <tbody>
        ${list
          .map(
            (r) => `
          <tr>
            <td data-label="Ism">${escapeHTML(r.name)}</td>
            <td data-label="Yosh">${escapeHTML(r.age)}</td>
            <td data-label="Email">${escapeHTML(r.email)}</td>
            <td data-label="Sana">${fmtDate(r.created_at)}</td>
            <td data-label="Holat"><span class="tag tag--${r.status === 'yangi' ? 'new' : 'done'}">${r.status === 'yangi' ? 'Yangi' : "Ko'rildi"}</span></td>
            ${
              withActions
                ? `<td class="table__actions">
                    <button class="btn btn--small btn--ghost" data-action="toggleRequest" data-id="${r.id}" type="button">${r.status === 'yangi' ? "Ko'rildi" : 'Yangi'}</button>
                    <button class="btn btn--small btn--danger" data-action="deleteRequest" data-id="${r.id}" type="button">O'chirish</button>
                  </td>`
                : ''
            }
          </tr>`,
          )
          .join('')}
      </tbody>
    </table>`;
}

function renderRequests() {
  const q = ($('[data-search="requests"]').value || '').toLowerCase();
  const list = requests.filter((r) => !q || `${r.name} ${r.email}`.toLowerCase().includes(q));
  $('[data-list="requests"]').innerHTML = requestsTable(list);
  $('[data-list="latestRequests"]').innerHTML = requestsTable(requests.slice(0, 5), false);
}

function renderTeachers() {
  const list = val('teachers') || [];
  $('[data-list="teachers"]').innerHTML = list.length
    ? list
        .map(
          (t, i) => `
      <article class="teacher">
        <img class="teacher__img" src="${escapeHTML(safeURL(t.img))}" alt="${escapeHTML(t.name)}" />
        <div class="teacher__info">
          <h3 class="teacher__name">${escapeHTML(t.name)}</h3>
          <span class="tag">${escapeHTML(t.role)}</span>
          <p class="teacher__bio">${escapeHTML(t.bio)}</p>
        </div>
        <div class="teacher__actions">
          <button class="btn btn--small btn--ghost btn--icon" data-action="moveTeacher" data-dir="-1" data-id="${t.id}" type="button" title="Oldinga" ${i === 0 ? 'disabled' : ''}>&#8592;</button>
          <button class="btn btn--small btn--ghost" data-action="editTeacher" data-id="${t.id}" type="button">Tahrirlash</button>
          <button class="btn btn--small btn--danger" data-action="deleteTeacher" data-id="${t.id}" type="button">O'chirish</button>
          <button class="btn btn--small btn--ghost btn--icon" data-action="moveTeacher" data-dir="1" data-id="${t.id}" type="button" title="Orqaga" ${i === list.length - 1 ? 'disabled' : ''}>&#8594;</button>
        </div>
      </article>`,
        )
        .join('')
    : emptyState("O'qituvchilar yo'q. \"+ Qo'shish\" tugmasini bosing.");
}

function renderNews() {
  const list = val('news') || [];
  $('[data-list="news"]').innerHTML = list.length
    ? `<table class="table">
        <thead><tr><th>Sarlavha</th><th>Sana</th><th>Holat</th><th></th></tr></thead>
        <tbody>
          ${list
            .map(
              (n) => `
            <tr>
              <td data-label="Sarlavha">${escapeHTML(n.title)}</td>
              <td data-label="Sana">${escapeHTML(n.date)}</td>
              <td data-label="Holat"><span class="tag tag--${n.published !== false ? 'done' : 'new'}">${n.published !== false ? 'Saytda' : 'Qoralama'}</span></td>
              <td class="table__actions">
                <button class="btn btn--small btn--ghost" data-action="editNews" data-id="${n.id}" type="button">Tahrirlash</button>
                <button class="btn btn--small btn--danger" data-action="deleteNews" data-id="${n.id}" type="button">O'chirish</button>
              </td>
            </tr>`,
            )
            .join('')}
        </tbody>
      </table>`
    : emptyState("E'lonlar yo'q. Qo'shilgan e'lonlar saytda \"E'lonlar\" bo'limida chiqadi.");
}

function renderStorageInfo() {
  const remote = api.mode === 'supabase';
  const project = remote ? SUPABASE_URL.replace(/^https?:\/\//, '').split('.')[0] : '';
  $('.storage-info').innerHTML = remote
    ? `
      <div class="info-grid">
        <div class="info-grid__item"><span>Rejim</span><strong class="tag tag--done">Supabase (onlayn)</strong></div>
        <div class="info-grid__item"><span>Loyiha manzili</span><strong>${escapeHTML(SUPABASE_URL)}</strong></div>
        <div class="info-grid__item"><span>Matnlar va ro'yxatlar</span><strong>Jadval: <code>site_content</code></strong></div>
        <div class="info-grid__item"><span>Arizalar</span><strong>Jadval: <code>requests</code></strong></div>
        <div class="info-grid__item"><span>Rasmlar</span><strong>Storage bucket: <code>${escapeHTML(SUPABASE_BUCKET)}</code></strong></div>
        <div class="info-grid__item"><span>Admin</span><strong>${escapeHTML($('[data-user-email]').textContent)}</strong></div>
      </div>
      <p class="hint">Ma'lumotlarni ko'rish: <a href="https://supabase.com/dashboard/project/${encodeURIComponent(project)}/editor" target="_blank" rel="noopener">Supabase → Table Editor</a>,
      rasmlar: <a href="https://supabase.com/dashboard/project/${encodeURIComponent(project)}/storage/buckets" target="_blank" rel="noopener">Supabase → Storage</a>.</p>`
    : `
      <div class="info-grid">
        <div class="info-grid__item"><span>Rejim</span><strong class="tag tag--new">DEMO (oflayn)</strong></div>
        <div class="info-grid__item"><span>Qayerda</span><strong>Shu brauzerning localStorage xotirasida</strong></div>
      </div>
      <p class="hint">DEMO rejimda o'zgarishlarni faqat shu kompyuter va shu brauzerda ko'rasiz. Hammaga ko'rinishi uchun
      <code>js/config.js</code> ga Supabase kalitlarini qo'ying (QOLLANMA.md da qadamma-qadam yozilgan).</p>`;
}

function renderAll() {
  renderStats();
  renderTeachers();
  renderNews();
  renderRequests();
}

// ---------- Modal ----------
const modal = $('.modal');
const modalForm = $('.modal__box');
const modalBody = $('.modal__body');
let onSave = null;

function openModal(title, html, saveFn) {
  $('.modal__title').textContent = title;
  modalBody.innerHTML = html;
  onSave = saveFn;
  modal.classList.add('show');
  document.body.classList.add('no-scroll');
}

function closeModal() {
  modal.classList.remove('show');
  document.body.classList.remove('no-scroll');
  onSave = null;
}

function mfield(label, name, value = '', type = 'text', required = true) {
  const v = escapeHTML(value);
  const input =
    type === 'textarea'
      ? `<textarea class="field__input" name="${name}" rows="6" ${required ? 'required' : ''}>${v}</textarea>`
      : `<input class="field__input" name="${name}" type="${type}" value="${v}" ${required ? 'required' : ''} />`;
  return `<label class="field"><span class="field__label">${label}</span>${input}</label>`;
}

function teacherForm(t = {}) {
  let img = t.img || './icons/academic.png';
  openModal(
    t.id ? "O'qituvchini tahrirlash" : "Yangi o'qituvchi",
    `
    <div class="photo">
      <img class="photo__preview" src="${escapeHTML(safeURL(img))}" alt="" />
      <label class="btn btn--ghost btn--small">Rasm tanlash<input class="photo__input" type="file" accept="image/*" hidden /></label>
    </div>
    ${mfield('F.I.Sh.', 'name', t.name)}
    ${mfield('Lavozimi', 'role', t.role)}
    ${mfield("Ma'lumot (biografiya)", 'bio', t.bio, 'textarea')}
  `,
    async () => {
      const el = modalForm.elements;
      const data = { id: t.id, img, name: el.name.value.trim(), role: el.role.value.trim(), bio: el.bio.value.trim() };
      const list = [...(val('teachers') || [])];
      if (t.id) list[list.findIndex((x) => x.id === t.id)] = data;
      else list.push({ ...data, id: list.reduce((m, x) => Math.max(m, x.id || 0), 0) + 1 });
      await saveKeys({ teachers: list });
      toast(t.id ? "O'zgarishlar saqlandi" : "O'qituvchi qo'shildi");
    },
  );
  $('.photo__input', modalForm).addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const label = e.target.closest('label');
    await busy(label, async () => {
      img = await api.uploadImage(file, 'teachers', 900);
      $('.photo__preview', modalForm).src = img;
    });
  });
}

function newsForm(n = {}) {
  const today = new Date().toISOString().slice(0, 10);
  openModal(
    n.id ? "E'lonni tahrirlash" : "Yangi e'lon",
    `
    ${mfield('Sarlavha', 'title', n.title)}
    ${mfield('Sana', 'date', n.date || today, 'date')}
    ${mfield('Matn', 'text', n.text, 'textarea')}
    <label class="check"><input type="checkbox" name="published" ${n.published !== false ? 'checked' : ''} /> Saytda ko'rsatish</label>
  `,
    async () => {
      const el = modalForm.elements;
      const data = {
        id: n.id,
        title: el.title.value.trim(),
        date: el.date.value,
        text: el.text.value.trim(),
        published: el.published.checked,
      };
      const list = [...(val('news') || [])];
      if (n.id) list[list.findIndex((x) => x.id === n.id)] = data;
      else list.unshift({ ...data, id: list.reduce((m, x) => Math.max(m, x.id || 0), 0) + 1 });
      await saveKeys({ news: list });
      toast(n.id ? "E'lon yangilandi" : "E'lon qo'shildi");
    },
  );
}

async function saveKeys(values) {
  await api.saveContent(values);
  Object.assign(saved, values);
  renderAll();
}

// ---------- Hodisalar ----------
function bindEvents() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('.sidebar__link, [data-go]');
    if (link) openPage(link.dataset.page || link.dataset.go);
  });
  $('.topbar__ham').addEventListener('click', () => {
    sidebar.classList.add('show');
    overlay.classList.add('show');
  });
  $('.sidebar__close').addEventListener('click', closeSidebar);
  overlay.addEventListener('click', closeSidebar);
  $('.sidebar__logout').addEventListener('click', async () => {
    await api.signOut();
    window.location.href = 'index.html';
  });
  $('[data-search="requests"]').addEventListener('input', renderRequests);

  // Bo'lim formalarini saqlash
  $$('.section-form').forEach((form) => {
    const s = SECTIONS.find((x) => x.id === form.dataset.section);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      busy($('button[type="submit"]', form), async () => {
        const values = {};
        s.fields.forEach((f) => {
          let v = form.elements[f.key].value.trim();
          if (f.type === 'map') v = extractMapSrc(v);
          values[f.key] = v;
        });
        if (values['location.map'] && !/^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/.test(values['location.map'])) {
          throw new Error('Xarita uchun Google Maps "embed" kodini qo\'ying');
        }
        await saveKeys(values);
        fillSectionForms();
        toast(`"${s.title}" saqlandi. Saytni yangilab ko'ring.`);
      });
    });
  });

  // Asliga qaytarish
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-reset]');
    if (!btn) return;
    const s = SECTIONS.find((x) => x.id === btn.dataset.reset);
    if (!confirm(`"${s.title}" bo'limidagi matn va rasmlar asl holiga qaytarilsinmi?`)) return;
    busy(btn, async () => {
      const keys = s.fields.map((f) => f.key);
      await api.resetContent(keys);
      keys.forEach((k) => delete saved[k]);
      fillSectionForms();
      toast('Asl holiga qaytarildi');
    });
  });

  // Rasm yuklash (bo'lim formalarida)
  document.addEventListener('change', (e) => {
    const input = e.target.closest('[data-upload]');
    if (!input || !input.files[0]) return;
    const wrap = input.closest('.image-field');
    busy(input.closest('label'), async () => {
      const url = await api.uploadImage(input.files[0], input.dataset.upload.split('.')[0], Number(input.dataset.max));
      wrap.querySelector('.field__input').value = url;
      wrap.querySelector('.image-field__preview').src = url;
      toast('Rasm yuklandi. Endi "Saqlash" ni bosing.');
    });
    input.value = '';
  });
  document.addEventListener('input', (e) => {
    const wrap = e.target.closest('.image-field');
    if (wrap && e.target.classList.contains('field__input')) {
      wrap.querySelector('.image-field__preview').src = safeURL(e.target.value);
    }
  });

  // Modal
  $('.modal__close').addEventListener('click', closeModal);
  $('[data-cancel]').addEventListener('click', closeModal);
  modal.addEventListener('mousedown', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeSidebar();
    }
  });
  modalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const empty = $$('[required]', modalForm).filter((el) => !el.value.trim());
    $$('.field__input', modalForm).forEach((el) => el.classList.remove('error'));
    if (empty.length) {
      empty.forEach((el) => el.classList.add('error'));
      toast("Majburiy maydonlarni to'ldiring", true);
      return;
    }
    busy($('button[type="submit"]', modalForm), async () => {
      if (onSave) {
        await onSave();
        closeModal();
      }
    });
  });

  $$('[data-add]').forEach((b) =>
    b.addEventListener('click', () => (b.dataset.add === 'teachers' ? teacherForm() : newsForm())),
  );

  // Ro'yxatlardagi tugmalar
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const a = btn.dataset.action;
    const teachers = [...(val('teachers') || [])];
    const news = [...(val('news') || [])];

    if (a === 'editTeacher') return teacherForm(teachers.find((t) => t.id === id));
    if (a === 'editNews') return newsForm(news.find((n) => n.id === id));

    busy(btn, async () => {
      if (a === 'moveTeacher') {
        const i = teachers.findIndex((t) => t.id === id);
        const j = i + Number(btn.dataset.dir);
        [teachers[i], teachers[j]] = [teachers[j], teachers[i]];
        await saveKeys({ teachers });
      }
      if (a === 'deleteTeacher' && confirm("O'qituvchini o'chirasizmi?")) {
        await saveKeys({ teachers: teachers.filter((t) => t.id !== id) });
        toast("O'chirildi");
      }
      if (a === 'deleteNews' && confirm("E'lonni o'chirasizmi?")) {
        await saveKeys({ news: news.filter((n) => n.id !== id) });
        toast("O'chirildi");
      }
      if (a === 'deleteRequest' && confirm("Arizani o'chirasizmi?")) {
        await api.deleteRequest(id);
        requests = requests.filter((r) => r.id !== id);
        renderAll();
        toast("O'chirildi");
      }
      if (a === 'toggleRequest') {
        const r = requests.find((x) => x.id === id);
        const status = r.status === 'yangi' ? "ko'rildi" : 'yangi';
        await api.updateRequest(id, { status });
        r.status = status;
        renderAll();
      }
    });
  });

  // Zaxira
  $('[data-backup="export"]').addEventListener('click', () => {
    const data = { exported_at: new Date().toISOString(), content: saved, requests };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = `maktab39-zaxira-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $('[data-backup="import"]').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    busy(e.target.closest('label'), async () => {
      const data = JSON.parse(await file.text());
      if (!data.content || typeof data.content !== 'object') throw new Error("Bu zaxira fayli emas");
      if (!confirm("Saytdagi barcha matn va rasmlar zaxiradagi bilan almashtirilsinmi?")) return;
      await saveKeys(data.content);
      fillSectionForms();
      toast('Zaxiradan tiklandi');
    });
    e.target.value = '';
  });
}

// ---------- Ishga tushirish ----------
(async function init() {
  const user = await api.getUser().catch(() => null);
  if (!user) {
    window.location.replace('index.html');
    return;
  }
  $('[data-user-email]').textContent = user.email || 'Administrator';
  $('.topbar__user__avatar').textContent = (user.email || 'A')[0].toUpperCase();
  if (api.mode === 'demo') $('.demo-banner').hidden = false;

  renderSectionPages();
  bindEvents();
  try {
    [saved, requests] = await Promise.all([api.getContent(), api.getRequests()]);
  } catch (err) {
    console.error(err);
    toast("Ma'lumotlarni yuklab bo'lmadi: " + err.message, true);
  }
  fillSectionForms();
  renderStorageInfo();
  renderAll();
  document.body.classList.remove('is-loading');

  const start = location.hash.slice(1);
  if (PAGE_TITLES[start]) openPage(start);
})();
