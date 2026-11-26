/* Keep original UI scripts; intercept server-only submissions before their handlers. */
(() => {
  'use strict';
  const notice = (form, text) => {
    let output = form.querySelector('.offline-form-notice');
    if (!output) {
      output = document.createElement('p');
      output.className = 'offline-form-notice';
      output.setAttribute('role', 'status');
      form.appendChild(output);
    }
    output.textContent = text;
    output.scrollIntoView({block: 'nearest', behavior: 'smooth'});
  };
  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!form.matches('form')) return;
    // These local tools validate and handle their own non-sending behavior.
    if (form.matches('[data-repair-request]')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!form.reportValidity()) return;
    if (form.dataset.offlineForm === 'search') {
      notice(form, 'Поиск по сайту доступен на www.pto-service.com. Для поиска на этой странице используйте Ctrl+F (⌘F на Mac).');
    } else {
      notice(form, 'Это офлайн-копия. Заявка не отправлена. Позвоните по номеру +7 (495) 700-62-02 или напишите на office@pto-service.com.');
    }
  }, true);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      document.querySelectorAll('.mobile-panel.opened,.app__overlay.opened').forEach(el => el.classList.remove('opened'));
      document.documentElement.classList.remove('overflow-hidden');
      document.body.classList.remove('overflow-hidden');
    }
  });
})();
