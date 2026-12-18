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
    app: ['KORT','Telegram Mini App','Игроки хотят быстро найти свободный корт. Администратору приходится вручную сверять расписание и отвечать на одни и те же вопросы в чатах.',
      'Расписание, выбор корта и подтверждение собраны в одном окне Telegram. Игрок может перенести бронь, а клуб — закрыть площадку на тренировку и сразу обновить свободные слоты.', 'Составить бриф на приложение'],
    game: ['Neon Run','Игра для ПК','Как передать скорость ночной гонки и сохранить читаемость дороги в сложных погодных условиях?',
      'Повороты выделены светом, встречный транспорт — контрастным силуэтом. Заезды чередуют скоростные прямые и тесные развязки. На первом этапе в игровом прототипе проверим движение камеры, торможение и поведение мотоцикла на мокрых участках.', 'Составить бриф на игру'],
    '3d': ['Forma','3D-графика','Внешне похожие модели наушников могут сильно отличаться устройством. Как показать разницу до покупки?',
      'Визуальная история начинается с собранного наушника. Слои расходятся вдоль одной оси, открывая амбушюр, мембрану и катушку. Из отдельных кадров можно собрать карточки товара и материалы для выставки.', 'Составить бриф на 3D']
  };
  const study = one('#case');
  const film = one('#film');
  const video = film.querySelector('video');
  for (const d of [study, film]) {
    d.querySelector('.close').onclick = () => d.close();
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
  }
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

  // Soft synthesized chord. No sound or audio context until an explicit click.
  const sound = one('#sound');
  let audio, master, enabled = false;
  function volume() {
    if (!audio) return;
    master.gain.setTargetAtTime(enabled && !document.hidden && !film.open ? .075 : 0, audio.currentTime,.18);
  }
  sound.onclick = async () => {
    if (!audio) {
      audio = new AudioContext();
      master = audio.createGain();
      master.gain.value = 0;
      master.connect(audio.destination);
      [82.407,123.47,164.81,246.94,329.63].forEach((hz,i) => {
        const osc = audio.createOscillator(), envelope = audio.createGain();
        osc.frequency.value = hz; envelope.gain.value = .63/(i+1);
        const lfo = audio.createOscillator(), depth = audio.createGain();
        lfo.frequency.value = .046 + i * .013; depth.gain.value = .38/(i+1);
        lfo.connect(depth).connect(envelope.gain);
        osc.connect(envelope).connect(master);
        osc.start(); lfo.start();
      });
    }
    await audio.resume();
    enabled = !enabled;
    sound.setAttribute('aria-pressed',String(enabled));
    sound.setAttribute('aria-label',(enabled?'Выключить':'Включить')+' фоновый звук');
    sound.lastElementChild.textContent = enabled ? 'Звук вкл.' : 'Звук выкл.';
    volume();
  };
  if (!window.AudioContext) sound.hidden = true;
  one('#watch').onclick = () => {
    film.showModal();volume();
    video.currentTime = 0;
    video.play().catch(() => { /* Keep native controls available. */ });
  };
  film.addEventListener('close', () => { video.pause();volume(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); volume(); });

})();
