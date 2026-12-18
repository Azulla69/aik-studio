'use strict';
(() => {
  const one = q => document.querySelector(q);
  const all = q => [...document.querySelectorAll(q)];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mast = one('#mast');
  const menu = one('#menu');
  const rail = one('#nav');
  const home = one('#home');
  const nav = all('#nav a');
  const sections = nav.map(a => one(a.hash));
  const mobile = matchMedia('(max-width:880px)');
  let current = -1;

  function underline() {
    if (mobile.matches) return;
    const active = rail.querySelector('a:hover, a:focus-visible') || nav[current];
    if (active) rail.style.setProperty('--x', active.offsetLeft + 'px');
    rail.style.setProperty('--width', (active?.offsetWidth || 0) + 'px');
    rail.classList.add('tracked');
  }
  for (const event of ['pointerover','pointerleave','focusin','focusout']) {
    rail.addEventListener(event, () => requestAnimationFrame(underline));
  }
  new ResizeObserver(underline).observe(rail);

  function toggleMenu(state) {
    menu.setAttribute('aria-expanded', String(state));
    mast.classList.toggle('expanded', state);
  }
  menu.addEventListener('click', () => toggleMenu(!mast.classList.contains('expanded')));
  document.addEventListener('click', e => {
    if (!e.target.closest('#menu')) toggleMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (!mast.contains(e.target)) toggleMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mast.classList.contains('expanded')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  mobile.addEventListener('change', () => toggleMenu(false));
  function followScroll() {
    mast.classList.toggle('fixed', scrollY > 26);
    const progress = Math.max(0, Math.min(1, scrollY / home.offsetHeight));
    const exit = motion.matches || document.documentElement.classList.contains('still') ? 0 : progress ** 1.65;
    home.style.setProperty('--exit', exit.toFixed(3));
    const y = innerHeight * .4;
    let active = sections.findLastIndex(el => el.getBoundingClientRect().top <= y);
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) active = nav.length - 1;
    if (current === active) return;
    current = active;
    underline();
    nav.forEach((a,i) => {
      if (i === active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  followScroll();
  addEventListener('scroll', followScroll, {passive:true});
  addEventListener('resize', followScroll);
  if (!motion.matches && 'IntersectionObserver' in window) {
    const appear = new IntersectionObserver(items => {
      for (const entry of items) if (entry.isIntersecting) {
        entry.target.classList.remove('waiting');
        appear.unobserve(entry.target);
      }
    }, {rootMargin:'0px 0px -3% 0px'});
    for (const el of all('.chapter .eyebrow,.section-head,.project,.divided>div,.timeline li,.outro .wrap')) {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add('rise', 'waiting');
        appear.observe(el);
      }
    }
  }
  const projects = {
    site: ['Север','Сайт экспедиций', 'Сложно выбрать тур по красивым фотографиям. Нужны данные о маршруте, погоде, цене и подготовке к поездке.',
      'В центре страницы — карта экспедиции с остановками и планом по дням. Путешественник сравнивает даты, видит состав группы и оставляет заявку на конкретный рейс. Менеджер получает параметры поездки вместе с контактами.', 'Составить бриф на сайт'],
    app: ['KORT','Мобильное приложение','Гостям падел-клуба приходится писать администратору, чтобы найти свободный корт и перенести тренировку.',
      'В приложении видно, какие корты свободны в выбранный час. Гость бронирует время, добавляет занятие в календарь и получает напоминание. При переносе прежнее время снова доступно для записи.', 'Составить бриф на приложение'],
    web: ['Контур','Веб-приложение','Покупателю сложно понять по чертежу, поместится ли стол в гостиной и сколько солнца будет в спальне.',
      'Ссылка открывает трёхмерную планировку в браузере. Можно расставить мебель, сменить время суток и сравнить две квартиры. Менеджер получает заявку с выбранным этажом и номером квартиры.', 'Составить бриф на веб-приложение'],
    system: ['Поток','Система управления складом','Магазин принимает заказы из нескольких каналов. Сборщики узнают о нехватке товара только у полки, а поддержка не видит, где остановилась посылка.',
      'Система резервирует остатки при оформлении заказа и строит маршрут сборки. Сканирование штрихкода обновляет статус для склада и поддержки. Расхождения попадают в отдельную очередь на проверку.', 'Составить бриф на систему'],
    project: ['Пульс','Световая инсталляция','Организаторам выставки нужен центральный экспонат, который сразу вызывает у зрителя желание подойти ближе.',
      'Подвесные световые трубки образуют волну. Датчики считывают положение посетителей, и свет следует за их шагами. Когда в зале никого нет, инсталляция возвращается к медленному ритму.', 'Составить бриф на спецпроект'],
    '3d': ['Forma','3D-анимация','Две модели наушников могут выглядеть почти одинаково. Как показать разницу в их устройстве?',
      'Камера обходит чашку наушника. Амбушюр, мембрана и катушка расходятся вдоль одной оси, открывая внутреннюю конструкцию. Из ролика можно взять отдельные кадры для каталога и выставочного стенда.', 'Составить бриф на 3D-анимацию']
  };
  const study = one('#case');
  study.querySelector('.close').onclick = () => study.close();
  study.addEventListener('click', e => { if (e.target === study) study.close(); });
  for (const card of all('.project')) {
    card.onclick = () => {
      const key = card.dataset.project;
      const [name,type,task,solution,button] = projects[key];
      const image = card.querySelector('img');
      one('#case-body').innerHTML = `
        <img src="${image.currentSrc || image.src}" alt="${image.alt}">
        <div class="case-text">
          <div class="eyebrow"><i></i>${type} · Концепт</div>
          <h2 id="case-name">${name}<em>.</em></h2>
          <h3>Задача</h3><p>${task}</p>
          <h3>Решение</h3><p>${solution}</p>
          <button class="pill hot" data-brief="${key}">${button}<svg><use href="#ne"/></svg></button>
        </div>`;
      study.showModal();
      study.scrollTop = 0;
    };
  }
  study.addEventListener('click', e => {
    if (e.target.closest('[data-brief]')) study.close();
  });
  // The actual Telegram handoff always remains a separate user action.
  document.addEventListener('DOMContentLoaded', () => {
    const tools = one('.br-tools');
    if (!tools) return;
    const link = document.createElement('a');
    link.href = 'https://t.me/Azulla_69';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'br-link';
    link.textContent = 'Открыть Telegram ↗';
    tools.append(link);
    const hint = document.createElement('p');
    hint.className = 'br-note';
    hint.textContent = 'Чтобы передать задачу студии, скопируй текст и вставь его в чат с @Azulla_69.';
    tools.after(hint);
  });

})();
