'use strict';
(() => {
  const $ = q => document.querySelector(q);
  const root = document.documentElement;
  const reel = $('#reel');
  const cinema = $('#cinema');
  const thumb = $('.preview');
  const screen = $('.screen');
  const home = $('#home');
  const pause = $('#film-motion');
  const sound = $('#film-sound');
  const heroSound = $('#sound');
  const expand = $('#expand');
  const progressBar = $('.track i');
  const still = () => root.classList.contains('still');
  const blocked = () => document.hidden || Boolean($('dialog[open]'));
  const clamp = n => Math.max(0, Math.min(1, n));

  // Measure the two endpoints without the CSS entrance transforms.
  function position(el) {
    let x = 0, y = 0;
    for (; el; el = el.offsetParent) {
      x += el.offsetLeft;
      y += el.offsetTop;
    }
    return { x, y };
  }
  let dx, dy, ratio, start, end, frame = 0, last;
  function measure() {
    const from = position(thumb);
    const to = position(screen);
    dx = from.x - to.x;
    dy = from.y - to.y;
    ratio = thumb.offsetWidth / screen.offsetWidth;
    start = Math.min(66, home.offsetHeight * .07);
    end = Math.max(start + 180, to.y - Math.min(innerHeight * .21, 174));
    last = -1;
    place();
  }

  // This is one continuously playing video. Its transform moves from the
  // miniature beside the headline into the full-width frame below the fold.
  function place() {
    frame = 0;
    const u = still() ? 1 : clamp((scrollY - start) / (end - start));
    if (u === last) return;
    last = u;
    const zoom = 1 - (1 - u) ** 2;
    const p = zoom * zoom * (3 - 2 * zoom);
    const size = ratio + p * (1 - ratio);
    const x = dx * (1 - p);
    const y = dy * (1 - Math.pow(p, .68));
    reel.style.transform = u === 1 ? 'none' :
      'translate3d(' + x + 'px,' + y + 'px,0) scale(' + size + ')';
    reel.style.borderRadius = (7 + 11 * p) / size + 'px';
    const leave = still() ? 0 : clamp(u * 14);
    home.style.setProperty('--leave', leave);
    home.classList.toggle('leaving', leave === 1);
    cinema.classList.toggle('docked', u === 1);
    cinema.classList.add('placed');
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(place);
  }
  const sizes = new ResizeObserver(measure);
  for (const el of [home, thumb, screen, $('.hero .hot')]) sizes.observe(el);
  measure();
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', measure);
  document.fonts.ready.then(measure);

  // The soundtrack is opt-in. The two speaker controls share the same state.
  function describe(el, text) {
    el.title = text;
    el.setAttribute('aria-label', text);
  }
  function speakers() {
    const on = !reel.muted;
    for (const el of [heroSound, sound]) {
      describe(el, (on ? 'Выключить' : 'Включить') + ' звук шоурила');
      el.setAttribute('aria-pressed', String(on));
    }
    heroSound.lastElementChild.textContent = on ? 'Звук вкл.' : 'Звук выкл.';
  }
  function transport() {
    describe(pause, reel.paused ? 'Продолжить шоурил' : 'Приостановить шоурил');
    pause.classList.toggle('paused', reel.paused);
  }
  let manualPause = false, explicitPlay = false, onScreen = true;
  function playback() {
    const active = (onScreen || document.fullscreenElement) && !blocked()
      && (!still() || explicitPlay) && !manualPause;
    if (!active) {
      reel.pause();
    } else if (reel.paused) {
      reel.play().catch(error => {
        if (error.name === 'AbortError') return;
        // A browser can decline unmuted resumption after switching tabs.
        if (!reel.muted) {
          reel.muted = true;
          reel.play().catch(transport);
        } else transport();
      });
    }
  }
  reel.muted = true;
  reel.addEventListener('volumechange', speakers);
  reel.addEventListener('play', transport);
  reel.addEventListener('pause', transport);
  reel.addEventListener('timeupdate', () => {
    progressBar.style.transform = 'scaleX(' + (reel.currentTime / (reel.duration || 18)) + ')';
  });
  for (const el of [heroSound, sound]) el.onclick = () => {
    reel.muted = !reel.muted;
    speakers();
    playback();
  };
  pause.onclick = () => {
    manualPause = !reel.paused;
    explicitPlay = !manualPause;
    playback();
  };
  expand.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (cinema.requestFullscreen) await cinema.requestFullscreen();
      else reel.webkitEnterFullscreen();
    } catch { reel.controls = true; }
  };
  if (!cinema.requestFullscreen && !reel.webkitEnterFullscreen) expand.hidden = true;
  document.addEventListener('fullscreenchange', () => {
    describe(expand, document.fullscreenElement ? 'Выйти из полноэкранного режима' : 'На весь экран');
    measure();
    playback();
  });
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; playback(); }).observe(reel);
  if (still()) reel.autoplay = false;
  speakers();
  transport();
  playback();

  // Models share a single copy of Three.js, fetched a little before the
  // gallery is reached. Only visible models consume animation frames.
  const libraries = new Map();
  function loadScript(src) {
    if (!libraries.has(src)) libraries.set(src, new Promise((ok, fail) => {
      const script = document.createElement('script');
      script.onload = ok;
      script.onerror = fail;
      script.src = src;
      document.head.append(script);
    }));
    return libraries.get(src);
  }
  function model(canvas, src, factory) {
    let instance, requested = false, near = false, visible = false, lost = false;
    let animation, elapsed = 0, previous = 0;
    function animate(now) {
      animation = requestAnimationFrame(animate);
      if (previous && now - previous < (innerWidth <= 740 ? 31 : 15)) return;
      if (previous) elapsed += Math.min(.09, (now - previous) / 1000);
      previous = now;
      instance.draw(elapsed);
    }
    async function sync() {
      cancelAnimationFrame(animation);
      previous = 0;
      if (still() || blocked() || lost) return;
      if (near && !requested) {
        requested = true;
        const options = {antialias: true, alpha: factory === 'createSculpture', powerPreference: 'low-power'};
        if (!window.WebGLRenderingContext || !(canvas.getContext('webgl2', options)
          || canvas.getContext('webgl', options))) return;
        try {
          await Promise.all([loadScript('vendor/three.min.js'), loadScript(src)]);
          instance = window[factory](canvas);
          if (!instance) return;
          instance.draw(elapsed);
          canvas.classList.add('ready');
          new ResizeObserver(() => {
            if (lost) return;
            instance.resize();
            instance.draw(elapsed);
          }).observe(canvas);
          sync();
        } catch {
          canvas.classList.remove('ready');
          instance = null;
        }
        return;
      }
      if (visible && instance) animation = requestAnimationFrame(animate);
    }
    canvas.addEventListener('webglcontextlost', () => {
      lost = true;
      canvas.classList.remove('ready');
      cancelAnimationFrame(animation);
    });
    canvas.addEventListener('webglcontextrestored', () => {
      lost = false;
      if (instance) canvas.classList.add('ready');
      sync();
    });
    new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      sync();
    }, {rootMargin:'760px'}).observe(canvas);
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    }).observe(canvas);
    return sync;
  }

  const apex = model($('#apex3d'), 'sculpture.js', 'createSculpture');
  const forma = model($('#forma3d'), 'forma.js', 'createForma');
  const gallery = new IntersectionObserver(items => {
    for (const e of items) e.target.classList.toggle('in-view', e.isIntersecting);
  });
  document.querySelectorAll('.project,.timeline,.outro').forEach(el => gallery.observe(el));
  function activity() {
    playback();
    apex();
    forma();
  }
  new MutationObserver(() => {
    explicitPlay = false;
    reel.autoplay = !still() && !manualPause;
    measure();
    activity();
  }).observe(root, {attributes:true, attributeFilter:['class']});
  const modal = new MutationObserver(activity);
  for (const d of document.querySelectorAll('dialog')) modal.observe(d, {attributes:true, attributeFilter:['open']});
  document.addEventListener('visibilitychange', activity);
  addEventListener('pageshow', activity);
})();
