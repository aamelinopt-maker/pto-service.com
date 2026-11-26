(() => {
  'use strict';
  const callback = document.querySelector('#shared-callback');
  let callbackTrigger;
  document.addEventListener('click', event => {
    const trigger = event.target.closest('.app-header__feedback');
    if (!trigger || !callback) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    callbackTrigger = trigger;
    callback.showModal();
  }, true);
  callback?.querySelector('.local-modal__close').addEventListener('click', () => callback.close());
  callback?.addEventListener('click', event => {
    const rect = callback.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) callback.close();
  });
  callback?.addEventListener('close', () => callbackTrigger?.focus({preventScroll:true}));
  const request = document.querySelector('[data-repair-request]');
  const upload = request.elements.photos;
  const fileStatus = request.querySelector('[data-repair-file-status]');
  const previews = request.querySelector('[data-repair-previews]');
  let uploadRevision = 0;
  upload.addEventListener('change', () => {
    const revision = ++uploadRevision;
    upload.setCustomValidity('');
    previews.replaceChildren();
    const files = [...upload.files];
    const invalid = files.length > 3 ? 'Выберите не больше трёх фотографий.' : files.some(file => !file.type.startsWith('image/')) ? 'Допускаются только изображения.' : files.some(file => file.size > 10 * 1024 * 1024) ? 'Каждое изображение должно быть не больше 10 МБ.' : '';
    upload.setCustomValidity(invalid);
    fileStatus.textContent = invalid;
    request.querySelector('[data-repair-upload-label]').textContent = files.length
      ? `Выбрано фото: ${files.length}`
      : 'Прикрепить фото шильдика';
    if (invalid) return;
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        if (revision !== uploadRevision) return;
        const img = new Image();
        img.alt = `Предпросмотр: ${file.name}`;
        img.src = reader.result;
        img.onerror = () => {
          img.remove();
          upload.setCustomValidity('Не удалось прочитать изображение. Выберите JPG, PNG или WebP.');
          fileStatus.textContent = upload.validationMessage;
        };
        previews.append(img);
      };
      reader.onerror = () => {
        if (revision !== uploadRevision) return;
        upload.setCustomValidity('Не удалось прочитать выбранный файл.');
        fileStatus.textContent = upload.validationMessage;
      };
      reader.readAsDataURL(file);
    });
  });
  const contact = request.elements.contact;
  function validateContact() {
    const value = contact.value.trim();
    const digits = value.replace(/\D/g, '');
    const isPhone = /^[+\d\s().-]+$/.test(value) && digits.length >= 10 && digits.length <= 15;
    contact.setCustomValidity(value && !isPhone ? 'Введите телефон с кодом города.' : '');
  }
  contact.addEventListener('input', validateContact);
  const result = request.querySelector('[data-repair-request-result]');
  const error = request.querySelector('[data-repair-error]');
  let prepared = '';
  request.addEventListener('input', () => {result.hidden = true; prepared = ''; error.textContent = '';});
  request.addEventListener('change', () => {result.hidden = true; prepared = '';});
  request.addEventListener('submit', event => {
    event.preventDefault();
    validateContact();
    if (!request.reportValidity()) {
      error.textContent = 'Проверьте имя, телефон и выбранные фотографии.';
      return;
    }
    error.textContent = '';
    prepared = ['Обращение по ремонту теплообменника', '',
      `Имя: ${request.elements.name.value.trim() || 'не указано'}`,
      `Связь: ${contact.value.trim()}`,
      `Производитель и модель: ${request.elements.model.value.trim() || 'не указаны'}`,
       `Тип оборудования: ${request.elements.equipment.value || 'не указан'}`, '',
      `Фотографии (передать отдельно): ${[...upload.files].map(file => file.name).join(', ') || 'нет'}`,
      '', 'Подготовлено в офлайн-копии. Заявка не отправлена.',
      'РемТеплоСервис МСК · office@pto-service.com · +7 (495) 700-62-02'
    ].join('\n');
    result.hidden = false;
    result.scrollIntoView({block:'nearest', behavior:'smooth'});
  });
  request.querySelector('[data-repair-download]').addEventListener('click', () => {
    if (!prepared) return;
    const url = URL.createObjectURL(new Blob(['\ufeff' + prepared], {type:'text/plain;charset=utf-8'}));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'Описание ремонта теплообменника.txt';
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  const lightbox = document.createElement('dialog');
  lightbox.className = 'repair-lightbox';
  lightbox.setAttribute('aria-label', 'Просмотр изображения');
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'repair-lightbox__close';
  close.setAttribute('aria-label', 'Закрыть фотографию');
  close.textContent = '×';
  const photo = new Image();
  lightbox.append(close, photo);
  document.body.append(lightbox);
  let lastPhotoButton;
  document.querySelectorAll('[data-repair-photo], .documents-block__gallery a, .reviews-block__gallery a').forEach(button => button.addEventListener('click', event => {
    event.preventDefault();
    lastPhotoButton = button;
    photo.src = button.dataset.repairPhoto || button.href;
    photo.alt = button.querySelector('img').alt;
    lightbox.showModal();
  }));
  close.addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', event => {
    const box = lightbox.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) lightbox.close();
  });
  lightbox.addEventListener('close', () => lastPhotoButton?.focus({preventScroll:true}));
})();
