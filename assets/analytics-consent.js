(() => {
  const id = 113706061;
  const key = 'artem-site-statistics-v2';
  const previousKey = 'artem-3d-statistics-v1';
  const optOut = 'disableYaCounter' + id;
  const notice = document.getElementById('stats-notice');
  const settings = document.getElementById('stats-settings');
  const modes = ['replay', 'stats', 'deny'];
  let choice = null, previous = null, started = null;
  try {
    choice = localStorage.getItem(key);
    previous = localStorage.getItem(previousKey);
  } catch (_) {}
  window[optOut] = true;

  function start(mode) {
    if (started || mode === 'deny') return;
    started = mode;
    window[optOut] = false;
    window.ym = window.ym || function() { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + id;
    document.head.appendChild(script);
    window.ym(id, 'init', {
      ssr: true, webvisor: mode === 'replay', clickmap: false,
      trackLinks: false, accurateTrackBounce: false,
      referrer: document.referrer, url: location.href
    });
  }

  function show() {
    notice.hidden = false;
    settings.setAttribute('aria-expanded', 'true');
  }
  function hide() {
    notice.hidden = true;
    settings.setAttribute('aria-expanded', 'false');
  }

  function select(mode) {
    choice = mode;
    let saved = false;
    try { localStorage.setItem(key, mode); saved = localStorage.getItem(key) === mode; } catch (_) {}
    hide();
    if (started && mode !== started) {
      // A changed choice must take effect before any counter is initialized again.
      window[optOut] = true;
      if (saved) location.reload();
      return;
    }
    if (mode === 'deny') window[optOut] = true;
    else start(mode);
  }

  settings.addEventListener('click', () => {
    if (notice.hidden) { show(); document.getElementById('stats-replay').focus(); }
    else hide();
  });
  document.getElementById('stats-replay').addEventListener('click', () => select('replay'));
  document.getElementById('stats-only').addEventListener('click', () => select('stats'));
  document.getElementById('stats-deny').addEventListener('click', () => select('deny'));

  if (modes.includes(choice)) {
    hide();
    if (choice !== 'deny') start(choice);
  } else if (previous === 'deny') {
    // Never override an earlier explicit refusal.
    hide();
  } else {
    // Earlier consent covered only the old portfolio counter. Ask again for the new scope.
    show();
  }
})();
