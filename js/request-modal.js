// Адрес обработчика заявок. Пока пустой: заявки никуда не уходят.
const ENDPOINT = '';

const dialog = document.querySelector('#request-modal');
const form = dialog.querySelector('.req-form');
const formView = dialog.querySelector('.req-form-view');
const success = dialog.querySelector('.req-success');
const output = form.querySelector('output');
const submit = form.querySelector('[type="submit"]');
const phone = form.elements.phone;

const showSuccess = done => {
  formView.hidden = done;
  success.hidden = !done;
  dialog.setAttribute('aria-labelledby', done ? 'req-done' : 'req-title');
};

document.addEventListener('click', event => {
  const trigger = event.target.closest('.header-cta, .nav-cta, [data-request], .hero-cta, .preview-start, .service-cta, .elma-cta, .solutions-cta a[href*="#contacts"]');
  if (!trigger) return;
  event.preventDefault();
  showSuccess(false);
  output.textContent = '';
  form.elements.solution.value = trigger.dataset.request || '';
  dialog.showModal();
});

dialog.querySelector('.req-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

// Маска +7(999) 999-99-99
const digits = value => {
  let result = value.startsWith('+7') ? value.slice(2).replace(/\D/g, '') : value.replace(/\D/g, '').replace(/^[78]/, '');
  return result.slice(0, 10);
};
phone.addEventListener('input', event => {
  phone.setCustomValidity('');
  // правку в середине номера не переформатируем, чтобы не прыгал курсор
  if (phone.selectionStart !== phone.value.length) return;
  const d = digits(phone.value);
  if (!d) {
    phone.value = event.inputType?.startsWith('delete') || !phone.value ? '' : '+7(';
    return;
  }
  let value = `+7(${d.slice(0, 3)}`;
  if (d.length > 3) value += `) ${d.slice(3, 6)}`;
  if (d.length > 6) value += `-${d.slice(6, 8)}`;
  if (d.length > 8) value += `-${d.slice(8)}`;
  phone.value = value;
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (digits(phone.value).length !== 10) {
    phone.setCustomValidity('Введите 10 цифр номера после +7');
    phone.reportValidity();
    return;
  }
  output.textContent = '';
  submit.disabled = true;
  try {
    if (ENDPOINT) {
      const response = await fetch(ENDPOINT, { method: 'POST', body: new FormData(form) });
      if (!response.ok) throw new Error(response.status);
    } else if (!import.meta.env.DEV) {
      // без обработчика на сайте не сообщаем об успехе; в npm run dev — демо
      throw new Error('ENDPOINT не задан');
    }
    form.reset();
    showSuccess(true);
    success.querySelector('h2').focus();
  } catch {
    output.textContent = 'Не удалось отправить заявку. Позвоните нам: +7-910-007-33-34';
  } finally {
    submit.disabled = false;
  }
});
