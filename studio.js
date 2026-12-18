'use strict';
(() => {
  const one = q => document.querySelector(q);
  const all = q => [...document.querySelectorAll(q)];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mast = one('#mast');
  const menu = one('#menu');
  const nav = all('#nav a');
  const sections = nav.map(a => one(a.hash));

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
  matchMedia('(max-width:880px)').addEventListener('change', () => toggleMenu(false));
  function followScroll() {
    mast.classList.toggle('fixed', scrollY > 26);
    const y = innerHeight * .4;
    let active = sections.findLastIndex(el => el.getBoundingClientRect().top <= y);
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) active = 3;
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
    }, {rootMargin:'90px'});
    for (const el of all('.section-head,.project,.service-list,.timeline li,.outro .wrap')) {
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

  // Ember trajectories are simulated independently from the landscape.
  const canvas = one('#embers'), ctx = canvas.getContext('2d');
  if (!ctx) return;
  const image = one('.landscape img');
  let sparks=[],frame=0,last=0,live=true,wind=0,aim=0;
  function prepare() {
    const ratio = Math.min(1.5,devicePixelRatio);
    const w=canvas.clientWidth,h=canvas.clientHeight;
    canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
    const anchorX=image.offsetLeft+image.clientWidth*.732;
    const anchorY=image.offsetTop+image.clientHeight*.732;
    const spread=image.clientWidth*.23;
    sparks = Array.from({length:Math.min(96,Math.ceil(w/12))},()=>({
      x:anchorX+(Math.random()-.5)*spread*2, y:anchorY+(Math.random()-.5)*image.clientHeight*.15,
      r:Math.random()*1.3+.38, phase:Math.random()*6.28, age:Math.random(),
      range:(.12+Math.random()*.54)*image.clientHeight, rate:.084+Math.random()*.16
    }));
  }
  function draw(now) {
    const dt=Math.min(.06,(now-last)/1000);
    if (dt<.028) {frame=requestAnimationFrame(draw);return}
    last=now;wind+=(aim-wind)*.048;
    ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);
    for(const s of sparks){
      s.age=(s.age+dt*s.rate)%1;
      const x=s.x+Math.sin(s.phase+5*s.age)*19+(wind+12)*s.age;
      const y=s.y-s.range*s.age;
      ctx.globalAlpha=Math.sin(s.age*Math.PI)*(.6+.29*Math.sin(s.phase+now*.004));
      ctx.beginPath();ctx.fillStyle='#ff5a14';ctx.arc(x,y,s.r,0,Math.PI*2);ctx.fill();
      if(s.r>1){ctx.fillStyle='#ffc777';ctx.fillRect(x-.42,y-.9,.84,1.8)}
    }
    frame=requestAnimationFrame(draw);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(live&&!motion.matches&&!document.hidden&&!document.querySelector('dialog[open]'))frame=requestAnimationFrame(draw);
    else ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);
  }
  prepare();sync();
  new ResizeObserver(prepare).observe(image);
  new IntersectionObserver(([entry])=>{live=entry.isIntersecting;sync()}).observe(canvas);
  const observer=new MutationObserver(sync);
  for(const d of all('dialog'))observer.observe(d,{attributes:true,attributeFilter:['open']});
  addEventListener('pointermove',e=>{aim=(e.clientX/innerWidth-.5)*86},{passive:true});
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
})();
