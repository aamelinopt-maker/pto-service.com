(() => {
  'use strict';

  const panel = document.querySelector('.mobile-panel');
  const overlay = document.querySelector('.app__overlay');
  const header = document.querySelector('.app-header');
  const headerInfo = header.querySelector('.app-header__info');
  const menuBar = header.querySelector('.app-header__menu-and-search');
  const menuContainer = header.querySelector('.app-header__menu-and-search-container');
  const menu = header.querySelector('.app-header__menu');
  const login = header.querySelector('.app-header__login');
  const cart = header.querySelector('.app-header__cart');
  const phones = [...header.querySelectorAll('.app-header__phones-and-feedback')];
  const mobileContent = panel.querySelector('.mobile-panel__content');
  const mobile = window.matchMedia('(max-width:1020px)');
  let menuTop = 0;

  function closeMenu() {
    panel.classList.remove('opened');
    overlay.classList.remove('opened');
    document.documentElement.classList.remove('overflow-hidden');
    document.body.classList.remove('overflow-hidden');
    header.querySelector('.app-header__burger').setAttribute('aria-expanded', 'false');
  }

  function positionHeader() {
    menuBar.classList.remove('fixed');
    header.style.removeProperty('padding-bottom');
    if (mobile.matches) {
      mobileContent.append(login, ...phones, cart, menu);
      closeMenu();
      return;
    }
    headerInfo.append(...phones, cart, login);
    menuContainer.prepend(menu);
    closeMenu();
    menuTop = menuBar.getBoundingClientRect().top + window.scrollY;
    updateStickyMenu();
  }

  function updateStickyMenu() {
    if (mobile.matches) return;
    const fixed = window.scrollY > menuTop;
    menuBar.classList.toggle('fixed', fixed);
    header.style.paddingBottom = fixed ? menuBar.offsetHeight + 21 + 'px' : '';
  }

  header.querySelector('.app-header__burger').addEventListener('click', () => {
    panel.classList.add('opened');
    overlay.classList.add('opened');
    document.documentElement.classList.add('overflow-hidden');
    document.body.classList.add('overflow-hidden');
    header.querySelector('.app-header__burger').setAttribute('aria-expanded', 'true');
  });
  panel.querySelector('.mobile-panel__close').addEventListener('click', closeMenu);
  overlay.addEventListener('click', closeMenu);

  document.querySelectorAll('.has-sublevel').forEach(item => {
    if (!item.querySelector(':scope > ul')) return;
    const link = item.querySelector(':scope > a');
    const arrow = document.createElement('span');
    arrow.className = 'arrow';
    arrow.setAttribute('role', 'button');
    arrow.setAttribute('tabindex', '0');
    arrow.setAttribute('aria-label', 'Раскрыть подменю');
    arrow.setAttribute('aria-expanded', 'false');
    arrow.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 17.2 9.2"><path d="M17.42,6.11a.7.7,0,0,1,1,0,.68.68,0,0,1,0,1l-7.91,7.83a.7.7,0,0,1-1,0L1.6,7.08a.68.68,0,0,1,0-1,.7.7,0,0,1,1,0L10,13.25Z" transform="translate(-1.4 -5.91)"/></svg>';
    const toggle = event => {
      event.preventDefault();
      const expanded = item.classList.toggle('opened');
      arrow.setAttribute('aria-expanded', String(expanded));
    };
    arrow.addEventListener('click', toggle);
    arrow.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') toggle(event);
    });
    link.append(arrow);
  });

  document.querySelectorAll('.arrow-wrapper').forEach(item => {
    item.addEventListener('click', event => {
      if (event.target !== item) return;
      item.classList.toggle('up');
      item.classList.toggle('down');
    });
  });
  document.querySelectorAll('.svg-icon--phones-arrow').forEach(arrow => {
    arrow.addEventListener('click', () => {
      arrow.closest('.app-header__phones').classList.toggle('opened');
    });
  });
  document.addEventListener('click', event => {
    if (event.target.closest('.svg-icon--phones-arrow')) return;
    document.querySelectorAll('.app-header__phones.opened').forEach(item => item.classList.remove('opened'));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
  window.addEventListener('scroll', updateStickyMenu, {passive:true});
  window.addEventListener('resize', positionHeader);
  positionHeader();
  document.fonts.ready.then(positionHeader);
  document.querySelectorAll('.app-header__burger, .mobile-panel__close').forEach(trigger => {
    trigger.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      trigger.click();
    });
  });

  const timer = document.querySelector('#repair-consultation .timer');
  if (timer) {
    const digits = ['hour1', 'hour2', 'minute1', 'minute2', 'second1', 'second2'];
    const tick = () => {
      const now = new Date();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const remaining = Math.floor((midnight - now) / 1000);
      const hours = String(Math.floor(remaining / 3600)).padStart(2, '0');
      const minutes = String(Math.floor(remaining / 60) % 60).padStart(2, '0');
      const seconds = String(remaining % 60).padStart(2, '0');
      [...hours + minutes + seconds].forEach((digit, index) => {
        timer.querySelector('.' + digits[index]).style.backgroundPosition = '0px ' + (-Number(digit) * 77) + 'px';
      });
      timer.setAttribute('aria-label', 'До конца акции ' + hours + ' ч ' + minutes + ' мин ' + seconds + ' с');
    };
    tick();
    window.setInterval(tick, 1000);
  }
})();
