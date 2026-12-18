'use strict';
(() => {
  const box = document.querySelector('.landscape');
  const poster = box.querySelector('img');
  const light = box.querySelector('#light');
  const button = document.querySelector('#motion');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 740px)');
  const key = 'aik.studio.paused';
  let paused = false;
  try { paused = sessionStorage.getItem(key) === '1'; } catch { /* Storage is optional. */ }

  let ready = false, inView = false, initialized = false;
  let sparks, glow, frame, last = 0, time = 0, wind = 0, aim = 0;
  let quality = 1, slowFrames = 0;

  // Both renderers work in the poster's coordinate system, including mobile crops.
  function resize() {
    if (!initialized) return;
    const { left, top, width, height } = box.getBoundingClientRect();
    const rect = poster.getBoundingClientRect();
    const image = { x: rect.left - left, y: rect.top - top, width: rect.width, height: rect.height };
    sparks?.resize(width, height, Math.min(1.5, devicePixelRatio), image);
    glow?.resize(width, height, image, quality);
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    const interval = last ? now - last : 0;
    if (last && interval < (compact.matches ? 31 : 15)) return;
    last = now;
    // Keep motion continuous across pauses. Reduce the shaded area on slower GPUs.
    if (interval > 56 && interval < 260) slowFrames++;
    else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames >= 16 && quality > .56) {
      quality *= .74;
      slowFrames = 0;
      resize();
    }
    const dt = Math.min(interval / 1000, .08);
    time += dt;
    wind += (aim - wind) * (1 - Math.exp(-dt * 2.4));
    const wave = .5 + .5 * Math.sin(time * 1.53 + .73 * Math.sin(time * .57));
    const energy = .12 + .72 * wave * wave + .16 * Math.sin(2.7 * time) ** 2;
    glow?.draw(time, wind, energy);
    sparks?.draw(time, wind, energy);
    if (!box.classList.contains('lit')) box.classList.add('lit');
  }

  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    const still = reduce.matches || paused;
    if (still) document.documentElement.classList.add('entered');
    document.documentElement.classList.toggle('still', still);
    button.hidden = reduce.matches;
    button.setAttribute('aria-pressed', String(paused));
    const label = paused ? 'Включить анимацию' : 'Приостановить анимацию';
    button.setAttribute('aria-label', label);
    button.title = label;
    if (still || !inView || !ready || document.hidden || document.querySelector('dialog[open]')) return;
    if (!initialized) {
      sparks = window.createEmbers?.(box.querySelector('#embers'));
      glow = window.createLight?.(light, poster);
      initialized = true;
      resize();
    }
    if (!sparks && !glow) { button.hidden = true; return; }
    frame = requestAnimationFrame(tick);
  }

  button.addEventListener('click', () => {
    paused = !paused;
    try { sessionStorage.setItem(key, paused ? '1' : '0'); } catch { /* Session-only preference. */ }
    sync();
  });
  const imageReady = () => { ready = poster.naturalWidth > 0; sync(); };
  if (poster.complete) imageReady();
  else poster.addEventListener('load', imageReady, { once: true });
  const size = new ResizeObserver(resize);
  size.observe(box);
  size.observe(poster);
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }).observe(box);
  const dialogs = new MutationObserver(sync);
  for (const dialog of document.querySelectorAll('dialog')) {
    dialogs.observe(dialog, { attributes: true, attributeFilter: ['open'] });
  }
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') aim = e.clientX / innerWidth * 2 - 1;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { aim = 0; });
  document.addEventListener('visibilitychange', sync);
  addEventListener('pageshow', sync);
  reduce.addEventListener('change', sync);
  sync();
})();
