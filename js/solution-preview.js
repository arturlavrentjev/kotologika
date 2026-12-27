import { items, bodyHtml } from './solutions-data.js';

const dialog = document.querySelector('#solution-preview');
const $ = selector => dialog.querySelector(selector);

// порядок карточек на главной совпадает с порядком в solutions-data.js
document.querySelector('#s2').addEventListener('click', event => {
  const button = event.target.closest('[data-solution]');
  if (!button) return;
  const item = items[button.dataset.solution];
  $('.preview-hero img').src = item.hero || item.image;
  $('h2').textContent = item.title;
  $('.preview-text').innerHTML = bodyHtml(item);
  dialog.showModal();
  dialog.focus(); // иначе браузер обводит крестик рамкой фокуса сразу при открытии
  dialog.scrollTop = 0;
});

$('.preview-close').addEventListener('click', () => dialog.close());
$('.preview-start').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
