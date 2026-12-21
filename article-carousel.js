(() => {
  'use strict';
  const root = document.querySelector('[data-article-carousel]');
  if (!root) return;
  const track = root.querySelector('.article-carousel-track');
  const controls = root.querySelector('.article-carousel-controls');
  const slides = Array.from(track.querySelectorAll('.article-carousel-slide'));
  const links = slides.map(slide => slide.querySelector('a'));
  const previous = controls.querySelector('[data-carousel-prev]');
  const next = controls.querySelector('[data-carousel-next]');
  const toggle = controls.querySelector('[data-carousel-toggle]');
  const count = controls.querySelector('[data-carousel-count]');
  if (slides.length < 2) return;

  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const delay = 3000;
  let index = 0;
  let timer = 0;
  let idle = 0;
  let programmatic = false;
  let pauseByChoice = media.matches;
  let keyboardFocus = false;
  let hovered = false;
  let touching = false;

  function setCurrent(n) {
    index = n;
    count.textContent = (n + 1) + ' / ' + slides.length;
    slides.forEach((s, i) => {
      if (i === n) {
        s.setAttribute('data-current', '');
        links[i].removeAttribute('tabindex');
      } else {
        s.removeAttribute('data-current');
        links[i].tabIndex = -1;
      }
    });
  }
  function showMode() {
    toggle.textContent = pauseByChoice ? 'Включить автопоказ' : 'Пауза';
  }
  function restart() {
    clearTimeout(timer);
    timer = 0;
    if (pauseByChoice || keyboardFocus || hovered || touching || document.hidden) return;
    timer = setTimeout(() => turn(index + 1), delay);
  }
  function finishScroll() {
    const wasProgrammatic = programmatic;
    programmatic = false;
    const width = track.clientWidth;
    if (!width) return;
    setCurrent(Math.min(slides.length - 1, Math.max(0, Math.round(track.scrollLeft / width))));
    if (!wasProgrammatic || !timer) restart();
  }
  function postponeFinish() {
    clearTimeout(idle);
    idle = setTimeout(finishScroll, 160);
  }
  function turn(target, keepLinkFocus = false) {
    const n = (target + slides.length) % slides.length;
    const wrapping = target !== n || Math.abs(n - index) > 1;
    const focusedLink = links.includes(document.activeElement);
    const behavior = media.matches || wrapping ? 'instant' : 'smooth';
    programmatic = true;
    setCurrent(n);
    track.scrollTo({ left: n * track.clientWidth, behavior });
    if (keepLinkFocus && focusedLink) links[n].focus({ preventScroll: true });
    postponeFinish();
    restart();
  }

  previous.addEventListener('click', () => turn(index - 1));
  next.addEventListener('click', () => turn(index + 1));
  toggle.addEventListener('click', () => {
    pauseByChoice = !pauseByChoice;
    showMode();
    restart();
  });
  root.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const targets = {ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: slides.length - 1};
    if (!Object.hasOwn(targets, e.key)) return;
    e.preventDefault();
    turn(targets[e.key], true);
  });
  root.addEventListener('pointerenter', e => {
    if (e.pointerType === 'touch') return;
    hovered = true;
    restart();
  });
  root.addEventListener('pointerleave', e => {
    if (e.pointerType === 'touch') return;
    hovered = false;
    restart();
  });
  root.addEventListener('focusin', () => { keyboardFocus = true; restart(); });
  root.addEventListener('focusout', () => queueMicrotask(() => {
    keyboardFocus = root.contains(document.activeElement);
    restart();
  }));
  function release(e) {
    if (e.pointerType !== 'touch') return;
    touching = false;
    postponeFinish();
    restart();
  }
  track.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') return;
    touching = true;
    programmatic = false;
    restart();
  });
  window.addEventListener('pointerup', release, { passive: true });
  window.addEventListener('pointercancel', release, { passive: true });
  track.addEventListener('scroll', () => {
    if (!programmatic) { clearTimeout(timer); timer = 0; }
    postponeFinish();
  }, { passive: true });
  document.addEventListener('visibilitychange', restart);
  media.addEventListener('change', () => {
    if (media.matches) pauseByChoice = true;
    showMode();
    restart();
  });
  const resize = () => {
    track.scrollTo({ left: index * track.clientWidth, behavior: 'instant' });
  };
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(track);
  else window.addEventListener('resize', resize, { passive: true });

  setCurrent(0);
  showMode();
  controls.hidden = false;
  restart();
})();
