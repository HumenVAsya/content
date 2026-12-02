/* =========================================================
   One Day Content — landing page scripts
   ========================================================= */

/* ---------- НАЛАШТУВАННЯ ФОРМИ ----------
   Куди надсилати заявки. Найпростіше — безкоштовний сервіс Formspree:
   1) зареєструйтесь на formspree.io, створіть форму
   2) вставте сюди адресу виду "https://formspree.io/f/xxxxxxx"
   Заявки приходитимуть вам на пошту.
   Поки адреса порожня, форма працює в демо-режимі (нічого не надсилає). */
const FORM_ENDPOINT = '';

/* Якщо у роботи в портфоліо немає відео, відкриваємо Instagram */
const INSTAGRAM_URL = 'https://instagram.com/one.day.content';

document.documentElement.classList.remove('no-js');

document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

  /* ---------- Рік у футері ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Хедер: фон при скролі ---------- */
  const header = $('#header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 20);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Мобільне меню ---------- */
  const burger = $('#burger');
  const nav = $('#nav');

  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    document.body.classList.toggle('no-scroll', open);
  };

  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $$('a', nav).forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 960 && nav.classList.contains('is-open')) setMenu(false);
  });

  /* ---------- Активний пункт меню ---------- */
  const navLinks = $$('.nav__link');
  const sections = navLinks
    .map((l) => document.getElementById(l.getAttribute('href').slice(1)))
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((l) =>
          l.classList.toggle('is-active', l.getAttribute('href') === '#' + entry.target.id)
        );
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => navObserver.observe(s));
  }

  /* ---------- Плавна поява блоків ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        // невелика затримка для сусідніх елементів — ефект «каскаду»
        const siblings = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'));
        const index = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = Math.min(index * 80, 400) + 'ms';
        el.classList.add('is-visible');
        obs.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Таймер REC у телефоні ---------- */
  const timer = $('#recTimer');
  if (timer) {
    let sec = 24;
    setInterval(() => {
      sec = (sec + 1) % 60;
      timer.textContent = '00:' + String(sec).padStart(2, '0');
    }, 1000);
  }

  /* ---------- FAQ-акордеон ---------- */
  const items = $$('.acc-item');
  items.forEach((item) => {
    const btn = $('.acc-item__q', item);
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      items.forEach((other) => {
        other.classList.remove('is-open');
        $('.acc-item__q', other).setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- Кнопки тарифів підставляють вибір у форму ---------- */
  const interest = $('#interest');
  $$('[data-interest]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.interest;
      const option = Array.from(interest.options).find((o) => o.text === value);
      if (option) interest.value = option.value;
    });
  });

  /* ---------- Маска телефону +38 (0XX) XXX-XX-XX ---------- */
  const phone = $('input[name="phone"]');

  const formatPhone = (value) => {
    let digits = value.replace(/\D/g, '');
    if (digits.startsWith('380')) digits = digits.slice(2);       // 380XXXXXXXXX → 0XXXXXXXXX
    else if (digits.startsWith('80')) digits = digits.slice(1);   // 80XXXXXXXXX → 0XXXXXXXXX
    else if (digits && !digits.startsWith('0')) digits = '0' + digits;
    digits = digits.slice(0, 10);
    if (!digits) return '';
    let out = '+38 (' + digits.slice(0, 3);
    if (digits.length >= 3) out += ') ';
    if (digits.length > 3) out += digits.slice(3, 6);
    if (digits.length > 6) out += '-' + digits.slice(6, 8);
    if (digits.length > 8) out += '-' + digits.slice(8, 10);
    return out;
  };

  phone.addEventListener('input', () => { phone.value = formatPhone(phone.value); });
  phone.addEventListener('focus', () => { if (!phone.value) phone.value = '+38 (0'; });
  phone.addEventListener('blur', () => { if (phone.value.replace(/\D/g, '').length <= 3) phone.value = ''; });

  /* ---------- Форма: перевірка та надсилання ---------- */
  const form = $('#leadForm');
  const status = $('#formStatus');
  const submitBtn = $('button[type="submit"]', form);
  const submitLabel = $('.btn__label', submitBtn);

  const validators = {
    name: (v) => v.trim().length >= 2,
    phone: (v) => v.replace(/\D/g, '').length === 12, // 38 + 10 цифр
  };

  const validateField = (input) => {
    const check = validators[input.name];
    if (!check) return true;
    const ok = check(input.value);
    input.closest('.field').classList.toggle('is-invalid', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    return ok;
  };

  Object.keys(validators).forEach((name) => {
    const input = form.elements[name];
    input.addEventListener('blur', () => { if (input.value) validateField(input); });
    input.addEventListener('input', () => {
      if (input.closest('.field').classList.contains('is-invalid')) validateField(input);
    });
  });

  const setStatus = (text, type) => {
    status.textContent = text;
    status.className = 'form__status' + (type ? ' is-' + type : '');
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus('', '');

    const fields = Object.keys(validators).map((n) => form.elements[n]);
    const results = fields.map(validateField);
    if (results.includes(false)) {
      fields[results.indexOf(false)].focus();
      return;
    }

    // антиспам: якщо приховане поле заповнене — це бот
    if (form.elements.website.value) return;

    const data = {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value,
      interest: form.elements.interest.value,
    };

    submitBtn.disabled = true;
    submitLabel.textContent = 'Надсилаємо…';

    try {
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error('Request failed: ' + res.status);
      } else {
        // демо-режим: імітуємо надсилання
        console.info('[One Day Content] Демо-заявка (FORM_ENDPOINT не вказано):', data);
        await new Promise((r) => setTimeout(r, 700));
      }
      form.reset();
      setStatus('Дякуємо! Заявку отримано — ми зв’яжемось з вами найближчим часом.', 'success');
    } catch (err) {
      console.error(err);
      setStatus('Не вдалося надіслати. Напишіть нам в Instagram або зателефонуйте: +38 (068) 614-18-72', 'error');
    } finally {
      submitBtn.disabled = false;
      submitLabel.textContent = 'Відправити заявку';
    }
  });

  /* ---------- Sticky-кнопка на мобільних ---------- */
  const sticky = $('#stickyCta');
  const hero = $('#top');
  const contacts = $('#contacts');
  if (sticky && 'IntersectionObserver' in window) {
    let heroVisible = true;
    let contactsVisible = false;
    const update = () => sticky.classList.toggle('is-visible', !heroVisible && !contactsVisible);
    new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; update(); }).observe(hero);
    new IntersectionObserver(([e]) => { contactsVisible = e.isIntersecting; update(); }, { threshold: 0.1 }).observe(contacts);
  }

  /* ---------- Відео-модалка для портфоліо ---------- */
  const modal = $('#videoModal');
  if (modal) {
  const video = $('#modalVideo');
  let lastFocus = null;

  const openModal = (src) => {
    lastFocus = document.activeElement;
    video.src = src;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    $('.modal__close', modal).focus();
    video.play().catch(() => {});
  };

  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    video.pause();
    video.removeAttribute('src');
    video.load();
    if (lastFocus) lastFocus.focus();
  };

  window.odcOpenVideo = openModal; // використовується каталогом відео

  $$('.work').forEach((work) => {
    work.addEventListener('click', () => {
      const src = work.dataset.video;
      if (src) openModal(src);
      else window.open(INSTAGRAM_URL, '_blank', 'noopener');
    });
  });

  $$('[data-close]', modal).forEach((el) => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
  });
  }
});

/* =========================================================
   CINEMATIC EFFECTS
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  const pad = (n) => String(n).padStart(2, '0');

  /* ---------- Заголовок: розбиваємо на слова ---------- */
  $$('[data-split]').forEach((el) => {
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const word = document.createElement('span');
            word.className = 'word';
            const inner = document.createElement('span');
            inner.textContent = part;
            inner.style.setProperty('--i', i++);
            word.appendChild(inner);
            frag.appendChild(word);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
          walk(child);
        }
      });
    };
    walk(el);
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  });

  /* ---------- Прелоадер: таймкод і відкриття «затвора» ---------- */
  const preCount = $('#preCount');
  const finishLoading = () => document.body.classList.add('is-loaded');
  if (reduceMotion) {
    finishLoading();
  } else {
    const start = performance.now();
    const duration = 1500;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const frames = Math.floor(p * 24 * 25); // до 24 секунд при 25 fps
      if (preCount) preCount.textContent = `00:${pad(Math.floor(frames / 25))}:${pad(frames % 25)}`;
      if (p < 1) requestAnimationFrame(tick);
      else setTimeout(finishLoading, 150);
    };
    requestAnimationFrame(tick);
    setTimeout(finishLoading, 4000); // страховка
  }

  /* ---------- Скремблінг тексту (як «пошук сигналу») ---------- */
  const glyphs = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЮЯ0123456789#/·';
  const scramble = (el) => {
    const finalText = el.dataset.text || el.textContent;
    el.dataset.text = finalText;
    const len = finalText.length;
    const start = performance.now();
    const dur = 900;
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const revealed = Math.floor(p * len);
      let out = finalText.slice(0, revealed);
      for (let k = revealed; k < len; k++) {
        out += finalText[k] === ' ' ? ' ' : glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = finalText;
    };
    requestAnimationFrame(step);
  };
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const so = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        setTimeout(() => scramble(e.target), document.body.classList.contains('is-loaded') ? 0 : 1600);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    $$('[data-scramble]').forEach((el) => so.observe(el));
  }

  /* ---------- Лічильники 0 → N ---------- */
  const countUp = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const start = performance.now();
    const dur = 1400;
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  };
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const co = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        setTimeout(() => countUp(e.target), document.body.classList.contains('is-loaded') ? 150 : 1700);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.5 });
    $$('[data-count]').forEach((el) => co.observe(el));
  }

  /* ---------- Прокрутка: таймлайн, «знімальний день», лінія кроків ---------- */
  const bar = $('#timelineBar');
  const daytime = $('#daytime');
  const clock = $('#daytimeClock');
  const steps = $('.steps');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    if (bar) bar.style.transform = `scaleX(${p})`;
    // 09:00 → 18:00 — знімальний день, поки гортаєте сторінку
    const minutes = Math.round(9 * 60 + p * 9 * 60);
    if (clock) clock.textContent = `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
    if (daytime) daytime.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.6);
    if (steps) {
      const r = steps.getBoundingClientRect();
      const sp = Math.min(Math.max((window.innerHeight - r.top) / (window.innerHeight * 0.7), 0), 1);
      steps.style.setProperty('--steps-progress', sp.toFixed(3));
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------- Бігучий рядок, що прискорюється від скролу ---------- */
  const track = $('#marqueeTrack');
  if (track && !reduceMotion) {
    let x = 0;
    let lastY = window.scrollY;
    let velocity = 0;
    const loop = () => {
      const y = window.scrollY;
      velocity = lerp(velocity, Math.abs(y - lastY), 0.1);
      lastY = y;
      x -= 0.6 + velocity * 0.35;
      const half = track.scrollWidth / 2;
      if (-x >= half) x += half;
      track.style.transform = `translate3d(${x}px,0,0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  if (reduceMotion || !finePointer) return; // далі — ефекти лише для миші

  /* ---------- Кастомний курсор ---------- */
  const cursor = $('#cursor');
  const cursorLabel = $('#cursorLabel');
  let mx = window.innerWidth / 2, my = window.innerHeight / 2, cx = mx, cy = my;
  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    cursor.classList.add('is-ready');
  });
  document.addEventListener('mouseleave', () => cursor.classList.remove('is-ready'));
  const cursorLoop = () => {
    cx = lerp(cx, mx, 0.2);
    cy = lerp(cy, my, 0.2);
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(cursorLoop);
  };
  requestAnimationFrame(cursorLoop);

  document.addEventListener('mouseover', (e) => {
    const reel = e.target.closest('.work, .reel');
    const shot = e.target.closest('.shot__frame');
    const interactive = e.target.closest('a, button, select, input, label');
    cursor.classList.toggle('is-play', !!(reel || shot));
    cursor.classList.toggle('is-hover', !reel && !shot && !!interactive);
    cursorLabel.textContent = reel ? 'Play' : shot ? 'View' : '';
  });

  /* ---------- Магнітні кнопки ---------- */
  $$('.btn, .burger').forEach((btn) => {
    btn.setAttribute('data-magnetic', '');
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      btn.style.translate = `${dx * 0.25}px ${dy * 0.35}px`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.translate = '0 0'; });
  });

  /* ---------- Hero: паралакс телефону та відблисків ---------- */
  const heroMedia = $('#heroMedia');
  const hero = $('#top');
  if (heroMedia && hero) {
    hero.addEventListener('mousemove', (e) => {
      const px = (e.clientX / window.innerWidth - 0.5) * 2;
      const py = (e.clientY / window.innerHeight - 0.5) * 2;
      heroMedia.style.setProperty('--px', px.toFixed(3));
      heroMedia.style.setProperty('--py', py.toFixed(3));
    });
    hero.addEventListener('mouseleave', () => {
      heroMedia.style.setProperty('--px', 0);
      heroMedia.style.setProperty('--py', 0);
    });
  }

  /* ---------- Портфоліо: 3D-нахил і прожектор ---------- */

  $$('.work').forEach((work) => {
    work.addEventListener('mousemove', (e) => {
      const r = work.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      work.style.setProperty('--mx', `${x * 100}%`);
      work.style.setProperty('--my', `${y * 100}%`);
      work.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 10}deg) rotateY(${(x - 0.5) * 12}deg) scale(1.03)`;
    });
    work.addEventListener('mouseleave', () => { work.style.transform = ''; });
  });
});

/* =========================================================
   CATALOGS — VIDEO (Reels) & PHOTO
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const pad = (n) => String(n).padStart(2, '0');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const INSTAGRAM = 'https://instagram.com/one.day.content';

  /* ---------- Фільтри (спільна логіка) ---------- */
  const initFilters = (group, items, onChange) => {
    const box = $(`[data-filter-group="${group}"]`);
    if (!box) return;
    const chips = $$('.chip-filter', box);
    chips.forEach((chip) => chip.addEventListener('click', () => {
      chips.forEach((c) => { c.classList.toggle('is-active', c === chip); c.setAttribute('aria-pressed', String(c === chip)); });
      const f = chip.dataset.filter;
      onChange(items.filter((it) => f === 'all' || it.dataset.category === f), f);
    }));
  };

  /* =========================================================
     VIDEO
     ========================================================= */
  const section = $('#video');
  const viewport = $('#reelsViewport');
  const track = $('#reelsTrack');
  if (section && track) {
    const reels = $$('.reel', track);
    const bg = $('#reelsBg');
    const line = $('#reelsLine');
    const curEl = $('#reelsCurrent');
    const totalEl = $('#reelsTotal');
    const prevBtn = $('#reelsPrev');
    const nextBtn = $('#reelsNext');
    const desktopQuery = window.matchMedia('(min-width: 961px)');
    let visible = reels.slice();
    let activeIndex = 0;
    let maxShift = 0;

    /* медіа: створюємо <video>, якщо вказано data-video */
    reels.forEach((reel) => {
      const media = $('.reel__media', reel);
      const src = media.dataset.video;
      const poster = media.dataset.poster;
      if (poster) {
        const img = document.createElement('img');
        img.src = poster; img.alt = ''; img.loading = 'lazy';
        media.appendChild(img);
        reel.classList.add('has-media');
      }
      if (src) {
        const v = document.createElement('video');
        v.src = src; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'metadata';
        if (poster) v.poster = poster;
        media.appendChild(v);
        reel.classList.add('has-media');
        const bar = $('.reel__progress i', reel);
        v.addEventListener('timeupdate', () => {
          if (v.duration) bar.style.transform = `scaleX(${v.currentTime / v.duration})`;
        });
        reel._video = v;
      }
    });

    const play = (reel) => {
      if (!reel._video || reduceMotion) return;
      reel._video.play().then(() => reel.classList.add('is-playing')).catch(() => {});
    };
    const stop = (reel) => {
      if (!reel._video) return;
      reel._video.pause();
      reel.classList.remove('is-playing');
    };

    /* клік — повноекранний перегляд або Instagram */
    reels.forEach((reel) => {
      reel.addEventListener('click', () => {
        const src = $('.reel__media', reel).dataset.video;
        if (src && window.odcOpenVideo) window.odcOpenVideo(src);
        else window.open(INSTAGRAM, '_blank', 'noopener');
      });
      if (finePointer) {
        reel.addEventListener('mouseenter', () => play(reel));
        reel.addEventListener('mouseleave', () => { if (!reel.classList.contains('is-active')) stop(reel); });
      }
    });

    const isPinned = () => desktopQuery.matches && !reduceMotion;

    /* розмір секції під горизонтальну прокрутку */
    const layout = () => {
      section.classList.toggle('is-pinned', isPinned());
      track.style.transform = '';
      if (isPinned()) {
        maxShift = Math.max(0, track.scrollWidth - window.innerWidth);
        section.style.height = `${window.innerHeight + maxShift}px`;
      } else {
        section.style.height = '';
        maxShift = 0;
      }
      totalEl.textContent = pad(visible.length);
      update();
    };

    /* ефект «coverflow»: картки біля центру — більші, яскравіші */
    const update = () => {
      let progress = 0;
      if (isPinned()) {
        const r = section.getBoundingClientRect();
        const dist = section.offsetHeight - window.innerHeight;
        progress = dist > 0 ? Math.min(Math.max(-r.top / dist, 0), 1) : 0;
        track.style.transform = `translate3d(${-progress * maxShift}px,0,0)`;
      } else {
        const max = viewport.scrollWidth - viewport.clientWidth;
        progress = max > 0 ? viewport.scrollLeft / max : 0;
      }
      if (line) line.style.transform = `scaleX(${progress})`;
      if (bg) bg.style.transform = `translate3d(${-progress * 30}%,0,0)`;

      const center = window.innerWidth / 2;
      let best = 0, bestDist = Infinity;
      visible.forEach((reel, i) => {
        const r = reel.getBoundingClientRect();
        const d = (r.left + r.width / 2 - center) / window.innerWidth; // -1…1
        const ad = Math.min(Math.abs(d), 1);
        if (Math.abs(d) < bestDist) { bestDist = Math.abs(d); best = i; }
        if (!reduceMotion) {
          reel.style.transform = `rotateY(${(-d * 18).toFixed(2)}deg) scale(${(1 - ad * 0.14).toFixed(3)}) translateY(${(ad * 30).toFixed(1)}px)`;
          reel.style.opacity = (1 - ad * 0.45).toFixed(3);
        }
      });
      if (best !== activeIndex || !visible[activeIndex]?.classList.contains('is-active')) {
        visible.forEach((r, i) => {
          const on = i === best;
          if (on && !r.classList.contains('is-active')) { r.classList.add('is-active'); play(r); }
          if (!on && r.classList.contains('is-active')) { r.classList.remove('is-active'); stop(r); }
        });
        activeIndex = best;
      }
      curEl.textContent = pad(visible.length ? activeIndex + 1 : 0);
      prevBtn.disabled = activeIndex <= 0;
      nextBtn.disabled = activeIndex >= visible.length - 1;
    };

    /* стрілки: перехід до попередньої / наступної картки */
    const goTo = (i) => {
      i = Math.max(0, Math.min(visible.length - 1, i));
      const reel = visible[i];
      if (!reel) return;
      if (isPinned()) {
        const first = visible[0];
        const offset = reel.offsetLeft - first.offsetLeft;
        const stepTotal = visible[visible.length - 1].offsetLeft - first.offsetLeft || 1;
        const dist = section.offsetHeight - window.innerHeight;
        const top = section.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + (offset / stepTotal) * dist, behavior: 'smooth' });
      } else {
        viewport.scrollTo({ left: reel.offsetLeft - (viewport.clientWidth - reel.offsetWidth) / 2, behavior: 'smooth' });
      }
    };
    prevBtn.addEventListener('click', () => goTo(activeIndex - 1));
    nextBtn.addEventListener('click', () => goTo(activeIndex + 1));

    initFilters('reels', reels, (list) => {
      visible = list;
      reels.forEach((r) => {
        const show = list.includes(r);
        r.classList.toggle('is-hidden', !show);
        r.classList.remove('is-entering', 'is-active');
        if (!show) stop(r);
      });
      void track.offsetWidth; // перезапуск анімації
      list.forEach((r, i) => { r.style.setProperty('--d', i); r.classList.add('is-entering'); });
      activeIndex = -1;
      viewport.scrollLeft = 0;
      layout();
      const top = section.getBoundingClientRect().top + window.scrollY;
      if (isPinned() && window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
    });

    window.addEventListener('scroll', update, { passive: true });
    viewport.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', layout);
    desktopQuery.addEventListener('change', layout);
    window.addEventListener('load', layout);
    layout();
  }

  /* =========================================================
     PHOTO
     ========================================================= */
  const sheet = $('#sheet');
  if (sheet) {
    const shots = $$('.shot', sheet);
    let visibleShots = shots.slice();

    /* медіа: вставляємо <img>, якщо вказано data-src */
    shots.forEach((shot) => {
      const src = shot.dataset.src;
      if (!src) return;
      const img = document.createElement('img');
      img.src = src; img.alt = shot.dataset.caption || ''; img.loading = 'lazy'; img.decoding = 'async';
      $('.shot__img', shot).appendChild(img);
      shot.classList.add('has-media');
    });

    /* поява з «проявкою»: каскадом по рядку */
    const reveal = (list) => list.forEach((s, i) => s.style.setProperty('--d', i % 4));
    reveal(shots);
    if ('IntersectionObserver' in window && !reduceMotion) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
      }, { threshold: 0.15 });
      shots.forEach((s) => io.observe(s));
    } else {
      shots.forEach((s) => s.classList.add('is-visible'));
    }

    /* фільтр з плавною перебудовою сітки (FLIP) */
    initFilters('photos', shots, (list) => {
      const before = new Map(shots.map((s) => [s, s.getBoundingClientRect()]));
      shots.forEach((s) => s.classList.toggle('is-hidden', !list.includes(s)));
      visibleShots = list;
      list.forEach((s, i) => {
        const a = before.get(s);
        const b = s.getBoundingClientRect();
        const wasHidden = a.width === 0;
        if (reduceMotion || !s.animate) return;
        if (wasHidden) {
          s.classList.add('is-visible');
          s.animate([{ opacity: 0, transform: 'scale(.85) translateY(30px)' }, { opacity: 1, transform: 'none' }],
            { duration: 700, delay: i * 50, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
        } else {
          const dx = a.left - b.left, dy = a.top - b.top, sx = a.width / b.width, sy = a.height / b.height;
          s.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, transformOrigin: 'top left' },
                     { transform: 'none', transformOrigin: 'top left' }],
            { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' });
        }
      });
    });

    /* ---------- Lightbox ---------- */
    const lb = $('#lightbox');
    const stage = $('#lbStage');
    const counter = $('#lbCounter');
    const caption = $('#lbCaption');
    let lbIndex = 0;
    let lastFocus = null;

    const render = (dir) => {
      const shot = visibleShots[lbIndex];
      if (!shot) return;
      lb.classList.toggle('dir-prev', dir === 'prev');
      stage.innerHTML = '';
      if (shot.dataset.src) {
        const img = document.createElement('img');
        img.src = shot.dataset.src; img.alt = shot.dataset.caption || '';
        stage.appendChild(img);
      } else {
        const ph = document.createElement('div');
        ph.className = 'lightbox__placeholder';
        ph.textContent = 'Тут буде ваше фото';
        stage.appendChild(ph);
      }
      counter.textContent = `${pad(lbIndex + 1)} / ${pad(visibleShots.length)}`;
      caption.textContent = shot.dataset.caption || '';
    };
    const openLb = (i) => {
      lastFocus = document.activeElement;
      lbIndex = i;
      render();
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      $('[data-lb-close].round-btn', lb).focus();
    };
    const closeLb = () => {
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
      if (lastFocus) lastFocus.focus();
    };
    const step = (d) => {
      lbIndex = (lbIndex + d + visibleShots.length) % visibleShots.length;
      render(d < 0 ? 'prev' : 'next');
    };

    shots.forEach((shot) => $('.shot__frame', shot).addEventListener('click', () => openLb(visibleShots.indexOf(shot))));
    $$('[data-lb-close]', lb).forEach((el) => el.addEventListener('click', closeLb));
    $('#lbPrev').addEventListener('click', () => step(-1));
    $('#lbNext').addEventListener('click', () => step(1));
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
    /* свайп на телефоні */
    let touchX = null;
    stage.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      touchX = null;
    });
  }
});
