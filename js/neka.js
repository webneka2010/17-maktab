// ===== Admin paneldagi ma'lumotlarni saytga qo'yish =====
// HTML'dagi data-edit atributli elementlar bazadagi qiymat bilan almashtiriladi.
// Bazada qiymat bo'lmasa HTML'dagi asl matn/rasm qoladi.
function applyContent(c) {
  const has = (k) => c[k] !== undefined && c[k] !== null && c[k] !== '';

  document.querySelectorAll('[data-edit]').forEach((el) => {
    const k = el.dataset.edit;
    if (!has(k)) return;
    el.textContent = c[k];
    if (String(c[k]).includes('\n')) el.style.whiteSpace = 'pre-line';
  });
  document.querySelectorAll('[data-edit-src]').forEach((el) => {
    const k = el.dataset.editSrc;
    if (has(k)) el.src = safeURL(c[k]);
  });
  document.querySelectorAll('[data-edit-href]').forEach((el) => {
    const k = el.dataset.editHref;
    if (has(k)) el.href = safeURL(c[k]);
  });
  document.querySelectorAll('[data-edit-bg]').forEach((el) => {
    const k = el.dataset.editBg;
    if (has(k))
      el.style.backgroundImage = `linear-gradient(rgba(6, 12, 28, 0.72), rgba(6, 12, 28, 0.72)), url("${safeURL(c[k]).replace(/"/g, '%22')}")`;
  });

  // O'qituvchilar slayderi
  const box = document.querySelector('.swiper__items');
  if (box && Array.isArray(c.teachers) && c.teachers.length) {
    box.innerHTML = c.teachers
      .map(
        (t, i) => `
      <div class="swiper__item${i === 0 ? ' active' : ''}">
        <img class="swiper__item__img" src="${escapeHTML(safeURL(t.img))}" alt="${escapeHTML(t.name)}" />
        <div class="swiper__info">
          <h2 class="swiper__info__title">${escapeHTML(t.name)}</h2>
          <span class="swiper__info__span">${escapeHTML(t.role)}</span>
          <p class="swiper__info__text">${escapeHTML(t.bio)}</p>
        </div>
      </div>`,
      )
      .join('');
    current = 0;
  }

  // E'lonlar (bo'lmasa bo'lim yashirin turadi)
  const newsSection = document.querySelector('#news');
  const newsList = document.querySelector('.news__list');
  const news = (Array.isArray(c.news) ? c.news : []).filter((n) => n.published !== false);
  if (newsSection && newsList) {
    newsSection.style.display = news.length ? '' : 'none';
    newsList.innerHTML = news
      .slice()
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .map(
        (n) => `
        <article class="news__card">
          <span class="news__card__date">${escapeHTML(n.date)}</span>
          <h3 class="news__card__title">${escapeHTML(n.title)}</h3>
          <p class="news__card__text">${escapeHTML(n.text)}</p>
        </article>`,
      )
      .join('');
  }
}

document.querySelector('#news').style.display = 'none';
api
  .getContent()
  .then(applyContent)
  .catch((err) => console.error("Sayt ma'lumotlarini yuklab bo'lmadi:", err));

const hamburger = document.querySelector('.navbar__ham');
const rem = document.querySelector('.navbar__rem');
const menu = document.querySelector('.navbar__menu');
const btn = document.querySelector('.navbar__btn');
const menuBTN = document.querySelector('.navbar__menu__button');
const form = document.querySelector('.form');
const nameINPUT = document.querySelector('.name1');
const ageINPUT = document.querySelector('.age1');
const fbtn = document.querySelector('.form__btn');
const f1btn = document.querySelector('.form__btn1');
const adminKEY = document.querySelector('.navbar__img');
const form2 = document.querySelector('.form2');
const form2Chiqish = document.querySelector('.form2__buttons__btn1');
const userName = document.querySelector('.form2__name');
const userPassword = document.querySelector('.form2__password');

hamburger.addEventListener('click', function () {
  rem.style.display = 'block';
  hamburger.style.display = 'none';

  menu.classList.add('show');
});
rem.addEventListener('click', function () {
  hamburger.style.display = 'block';
  rem.style.display = 'none';

  menu.classList.remove('show');
});
btn.addEventListener('click', function () {
  form.style.display = 'block';
});
menuBTN.addEventListener('click', function () {
  form.style.display = 'block';
});

f1btn.addEventListener('click', function () {
  form.style.display = 'none';
});
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name1 = nameINPUT.value.toLowerCase();
  const age1 = ageINPUT.value;
  if (name1.length <= 5 && age1 >= 18) {
    // so'rovni admin panelning "Arizalar" bo'limiga yuboramiz
    try {
      await api.addRequest({
        name: nameINPUT.value.trim(),
        age: ageINPUT.value.trim(),
        email: document.querySelector('.userE').value.trim(),
      });
      form.reset();
      form.style.display = 'none';
      alert('Sorovingiz yuborildi javob berihslarini kuting');
    } catch (err) {
      alert("So'rovni yuborib bo'lmadi, keyinroq urinib ko'ring.");
      console.error(err);
    }
  } else alert('Siz maktab yoshida emassiz yoki xato malumot kirittingiz');
});
form2.addEventListener('submit', async (f) => {
  f.preventDefault();
  const loginBtn = document.querySelector('.form2__buttons__btn2');
  loginBtn.disabled = true;
  try {
    await api.signIn(userName.value, userPassword.value);
    window.location.href = 'admin.html';
  } catch (err) {
    alert(err.message);
  } finally {
    loginBtn.disabled = false;
  }
});
adminKEY.addEventListener('click', () => {
  form2.style.display = 'block';
});
form2Chiqish.addEventListener('click', () => {
  form2.style.display = 'none';
});
const prevBtn = document.querySelector('.swiper__btn--prev');
const nextBtn = document.querySelector('.swiper__btn--next');

let current = 0; // hozirgi ko'rinib turgan slayd raqami

function showSlide(index) {
  // slaydlar admin paneldan o'zgarishi mumkin, shuning uchun har safar qayta olamiz
  const items = document.querySelectorAll('.swiper__item');
  // avvalgi active'ni olib tashlaymiz
  items.forEach((item) => item.classList.remove('active'));

  // agar indeks chegaradan chiqib ketsa, aylantirib qo'yamiz
  if (index >= items.length) index = 0;
  if (index < 0) index = items.length - 1;

  current = index;
  items[current].classList.add('active');
}

nextBtn.addEventListener('click', () => {
  showSlide(current + 1);
});

prevBtn.addEventListener('click', () => {
  showSlide(current - 1);
});

const sections = document.querySelectorAll('.sections');

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        // agar animatsiya faqat bir marta ishlashi kerak bo'lsa:
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.2, // bo'limning 20% ko'rinishi bilanoq ishga tushadi
  },
);

sections.forEach((sec) => observer.observe(sec));
