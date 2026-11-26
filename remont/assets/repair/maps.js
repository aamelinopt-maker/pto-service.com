/* Original Yandex embeds with a fixed-size offline/loading fallback.
   The host page cannot inspect the cross-origin map. An iframe load only
   reveals the provider document; actual map rendering is verified in browser. */
(() => {
  'use strict';
  const maps = [...document.querySelectorAll('[data-repair-map]')].map(box => {
    const frame = box.querySelector('iframe');
    const fallback = box.querySelector('.repair-map__fallback');
    const status = box.querySelector('[data-map-status]');
    const retry = box.querySelector('[data-map-retry]');
    const source = new URL(box.dataset.mapSrc);
    if (!['https://yandex.ru', 'https://yandex.com'].includes(source.origin)) return null;
    let active = false;
    let revision = 0;
    let timeout;
    let controller;
    let phase = 'idle';
    const showFallback = (message, nextPhase = 'error') => {
      phase = nextPhase;
      box.dataset.mapState = phase;
      fallback.hidden = false;
      frame.hidden = true;
      status.textContent = message;
      retry.disabled = false;
    };
    const load = async () => {
      if (phase === 'loading' || phase === 'embedded') return;
      active = true;
      if (!navigator.onLine) {
        showFallback('Для просмотра карты подключитесь к интернету.', 'offline');
        return;
      }
      const attempt = ++revision;
      clearTimeout(timeout);
      controller?.abort();
      controller = new AbortController();
      phase = 'loading';
      box.dataset.mapState = phase;
      fallback.hidden = false;
      frame.hidden = true;
      retry.disabled = true;
      status.textContent = 'Загружаем карту Яндекса…';
      timeout = setTimeout(() => {
        if (attempt !== revision || phase === 'embedded') return;
        showFallback('Карта пока недоступна. Повторите загрузку или откройте её в Яндекс Картах.');
      }, 12000);
      try {
        // Availability check only: an opaque HEAD response is not map readiness.
        // It catches blocked networking before a browser error page can replace
        // the fallback and avoids treating navigator.onLine as sufficient proof.
        await fetch(source.href, {method:'HEAD', mode:'no-cors', credentials:'omit', cache:'no-store', signal:controller.signal});
        if (attempt !== revision) return;
        frame.onload = () => {
          if (attempt !== revision) return;
          clearTimeout(timeout);
          phase = 'embedded';
          box.dataset.mapState = phase;
          frame.hidden = false;
          fallback.hidden = true;
          retry.disabled = false;
        };
        frame.onerror = () => {
          if (attempt !== revision) return;
          clearTimeout(timeout);
          showFallback('Не удалось загрузить карту. Повторите попытку или откройте её в Яндекс Картах.');
        };
        // IntersectionObserver already deferred this widget until it was near
        // the viewport; load the hidden host now instead of deferring it again.
        frame.loading = 'eager';
        frame.src = source.href;
      } catch (error) {
        if (attempt !== revision) return;
        clearTimeout(timeout);
        showFallback('Карта недоступна без подключения к интернету. Можно повторить загрузку.');
      }
    };
    retry.addEventListener('click', () => { phase = 'idle'; load(); });
    const offline = () => {
      ++revision;
      clearTimeout(timeout);
      controller?.abort();
      frame.onload = null;
      frame.removeAttribute('src');
      showFallback('Для просмотра карты подключитесь к интернету.', 'offline');
    };
    return {box, load, offline, reconnect:() => { if (active) load(); }};
  }).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        maps.find(map => map.box === entry.target)?.load();
        observer.unobserve(entry.target);
      });
    }, {rootMargin:'200px'});
    maps.forEach(map => observer.observe(map.box));
  } else {
    maps.forEach(map => map.load());
  }
  window.addEventListener('offline', () => maps.forEach(map => map.offline()));
  window.addEventListener('online', () => maps.forEach(map => map.reconnect()));
})();
